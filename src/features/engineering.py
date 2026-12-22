import numpy as np  # NumPy calculates angles and trigonometric functions on whole columns.
import pandas as pd  # Pandas gives names to columns and preserves row order.
from sklearn.linear_model import LinearRegression  # Import a model that adds weighted feature contributions.
from sklearn.metrics import mean_absolute_error, root_mean_squared_error, r2_score  # Import three regression scores.


def design(rows, extras):  # Accept a list of delivery dictionaries and the requested feature groups.
    if not set(extras) <= {"cycle", "interaction"}:  # Require every group to come from our reviewed list.
        raise ValueError("Only departure-time features are allowed")  # Reject unknown or answer-derived inputs before fitting.
    source = pd.DataFrame(rows)  # Build a new table without editing the delivery dictionaries.
    x = source[["km", "kg", "traffic", "stops"]].copy()  # Start with planned distance, weight, forecast traffic and planned stops.
    if "cycle" in extras:  # Add two columns together to describe the hour on a circle.
        angle = source["hour"] * (2 * np.pi / 24)  # Convert each departure hour into radians, one full turn per day.
        x["hour_sin"] = np.sin(angle)  # Horizontal position on a clock, with no units.
        x["hour_cos"] = np.cos(angle)  # Vertical position distinguishes hours with the same sine.
    if "interaction" in extras:  # Allow the traffic effect to depend on trip length.
        x["traffic_km"] = x["km"] * (x["traffic"] / 100)  # Multiply kilometres by a unitless congestion fraction.
    return x  # Return numeric features only. Duration is never an input.


def evaluate(train, validation, extras):  # Keep both chronological partitions fixed and change only the features.
    x = design(train, extras)  # Construct the training inputs.
    check = design(validation, extras)  # Apply the same formulas and column order to later routes.
    target = np.array([r["minutes"] for r in train])  # Collect known training durations as a separate array.
    model = LinearRegression().fit(x, target)  # Fit coefficients and a starting value using training rows alone.
    predicted = model.predict(check)  # Predict one duration for each validation delivery.
    actual = np.array([r["minutes"] for r in validation])  # Read held-out answers only for evaluation.
    mae = mean_absolute_error(actual, predicted)  # Average the absolute misses in minutes.
    rmse = root_mean_squared_error(actual, predicted)  # Average squared misses then take the square root.
    score = r2_score(actual, predicted)  # Compare squared error against predicting the validation mean.
    return dict(columns=list(x), MAE=mae, RMSE=rmse, R2=score)  # Return the feature names and three measured scores.
