import numpy as np  # NumPy performs arithmetic on whole arrays of numbers.
import pandas as pd  # Pandas gives our table named columns and row labels.
import polars as pl  # Polars provides a second column engine for comparison.


def fit(train, column, mode):  # Learn two numbers and a list of categories from training rows only.
    x = train[column].to_numpy(dtype=float)  # Read the named column as a floating-point vector.
    offset, width = 0.0, 1.0  # Subtract zero and divide by one to leave raw values alone.
    if mode == "Standard":  # Express each value in standard deviations from the mean.
        offset = float(np.mean(x))  # Average all training values and convert to a Python number.
        width = float(np.std(x, ddof=0))  # Population spread divides the squared deviations by the row count.
    elif mode == "Min–max":  # Express each value as a fraction of the observed range.
        offset = float(np.min(x))  # The smallest training value becomes the origin.
        width = float(np.max(x) - offset)  # Subtract the smallest from the largest to obtain the range.
    levels = sorted(train["vehicle"].unique())  # Sort distinct vehicle names once to fix output column order.
    return offset, width, levels  # Return a reusable tuple. No input cell changes.


def apply(frame, state, encode):  # Use fitted values on a new table without learning again.
    offset, width, levels = state  # Unpack the same training parameters for every split.
    result = frame[["kg", "traffic", "stops"]].copy()  # Keep three other model inputs unchanged in a new table.
    result["km"] = (frame["km"] - offset) / (width or 1.0)  # Subtract then divide the whole column. Substitute one for zero spread.
    if encode:  # Optionally add one binary indicator per known vehicle.
        for name in levels:  # Reuse training order even if a category is absent here.
            result[name] = (frame["vehicle"] == name).astype(int)  # True becomes one. Unknown names produce all zeros.
    return result  # Return numeric model inputs with the original row order.


def alternative(frame, state, encode):  # Check the same calculation using Polars expressions.
    offset, width, levels = state  # Keep the fitted state fixed across engines.
    numeric = (pl.col("km") - offset) / (width or 1.0)  # Build an expression without editing the source.
    fields = ["kg", "traffic", "stops", numeric.alias("km")]  # Name the computed column and specify output order.
    if encode:  # Include indicators only when requested.
        for name in levels:  # Visit the fixed vocabulary in order.
            fields.append((pl.col("vehicle") == name).cast(pl.Int64).alias(name))  # Compare text, convert the Boolean to an integer and name the column.
    return pl.DataFrame(frame.to_dict("list")).select(fields)  # Build a Polars table from column lists and evaluate the expressions.


def evaluate(training, validation, mode, encode):  # Measure only real rows, leaving practice probes out of the score.
    from sklearn.linear_model import LinearRegression  # Import the ordinary least squares estimator.
    from sklearn.metrics import mean_absolute_error, root_mean_squared_error, r2_score  # Import three regression metrics.
    train, check = pd.DataFrame(training), pd.DataFrame(validation)  # Materialise separate tables from the delivery dictionaries.
    state = fit(train, "km", mode)  # Fit distance scaling and vehicle vocabulary on training alone.
    inputs = apply(train, state, encode)  # Build the training matrix.
    held = apply(check, state, encode)  # Replay the same state on validation.
    model = LinearRegression().fit(inputs, train["minutes"])  # Learn coefficients from training inputs and durations.
    predicted = model.predict(held)  # Produce one estimated duration per validation row.
    y = check["minutes"]  # Read the known validation answers only for scoring.
    mae = mean_absolute_error(y, predicted)  # Mean absolute difference in minutes.
    rmse = root_mean_squared_error(y, predicted)  # Square errors before averaging and taking the square root.
    score = r2_score(y, predicted)  # Measure squared error relative to predicting the validation mean.
    return dict(MAE=mae, RMSE=rmse, R2=score)  # Return three numbers for the recorded comparison.
