import random  # Use a private random sequence so every learner can reproduce the same draw.
import pandas as pd  # Build new tables with named columns.
from sklearn.linear_model import LinearRegression  # Use the same ordinary least squares model in every trial.
from sklearn.metrics import mean_absolute_error, root_mean_squared_error, r2_score  # Import three regression metrics.


def sample(rows, total, rainy, seed):  # Choose a fixed number of deliveries from one existing partition.
    rng = random.Random(seed)  # Restart the draw at the same seed for each comparison.
    wet = [r for r in rows if r["weather"] == "Rain"]  # Collect deliveries with rain.
    dry = [r for r in rows if r["weather"] != "Rain"]  # Combine clear and cloudy trips into the other group.
    rng.shuffle(wet)  # Randomise the new list without changing source order.
    rng.shuffle(dry)  # Randomise the second group using the same generator.
    picked = wet[:rainy] + dry[:total - rainy]  # Take prefixes without replacement so both groups sum to the requested size.
    if len(picked) != total:  # Check for an undersized group.
        raise ValueError("Insufficient rows")  # Refuse an incomplete comparison.
    return pd.DataFrame(picked).sort_values("id").reset_index(drop=True)  # Return a new table in stable ID order with fresh row labels.


def evaluate(train, validation, scenario, seed):  # Change just one condition relative to the reference trial.
    fit = sample(train, 1000, 50 if scenario == "Bias" else 250, seed)  # Underrepresent rain in training only for the bias trial.
    check = sample(validation, 200, 110 if scenario == "Shift" else 50, seed + 1)  # A wetter validation mix simulates a changed environment.
    inputs = ["km", "kg", "traffic", "stops"]  # Keep the baseline inputs fixed. Weather is for auditing only.
    if scenario == "Noise":  # Test one feature unrelated to journey duration.
        rng = random.Random(seed + 2)  # Use a separate sequence so the selected rows stay fixed.
        for frame in (fit, check):  # Visit training and validation copies in order.
            frame["noise"] = [rng.random() for _ in range(len(frame))]  # Draw one unitless number from zero up to but excluding one per row.
        inputs.append("noise")  # Add the random column to the model inputs.
    model = LinearRegression().fit(fit[inputs], fit["minutes"])  # Learn only from the selected training rows.
    check["prediction"] = model.predict(check[inputs])  # Write estimated minutes into the validation copy.
    groups = []  # Collect group sizes and average absolute errors.
    for rain in (True, False):  # Measure rain and non-rain separately.
        selected = check.loc[(check["weather"] == "Rain") == rain]  # Filter validation rows by weather.
        count = int(((fit["weather"] == "Rain") == rain).sum())  # Count training rows in the same group.
        error = mean_absolute_error(selected["minutes"], selected["prediction"])  # Average absolute misses within the group.
        groups.append(dict(train=count, validation=len(selected), MAE=error))  # Store the sizes alongside the error.
    y, pred = check["minutes"], check["prediction"]  # Read validation answers and estimates for scoring.
    mae = mean_absolute_error(y, pred)  # Average absolute errors across all validation rows.
    rmse = root_mean_squared_error(y, pred)  # Give larger misses more weight by squaring first.
    score = r2_score(y, pred)  # Compare squared error against a constant mean prediction.
    return dict(scenario=scenario, inputs=inputs, groups=groups, MAE=mae, RMSE=rmse, R2=score)  # Return aggregate measurements only.
