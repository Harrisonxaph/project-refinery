from time import perf_counter  # Read a high-resolution timer to measure elapsed seconds.
from statistics import median  # Take the middle timing to reduce the influence of a slow run.
import pandas as pd  # Build tables with named inputs and a separate target column.
from sklearn.dummy import DummyRegressor  # Predict the training mean as a simple benchmark.
from sklearn.linear_model import LinearRegression  # Learn a starting value and one coefficient per input.
from sklearn.tree import DecisionTreeRegressor  # Learn yes-or-no questions about input values.
from sklearn.metrics import mean_absolute_error, root_mean_squared_error, r2_score  # Measure three aspects of regression quality.


def estimator(name):  # Build a fresh model for a requested experiment.
    if name == "Mean":  # This baseline cannot distinguish parcels.
        return DummyRegressor(strategy="mean")  # Estimate one constant from training answers.
    if name == "Linear":  # Use a straight-line contribution for each feature.
        return LinearRegression(fit_intercept=True)  # Fit a starting offset as well as the slopes.
    depth = {"Tree 3": 3, "Tree 7": 7, "Tree 10": 10}[name]  # Limit the number of questions along a path.
    return DecisionTreeRegressor(max_depth=depth, random_state=42)  # Use squared error and reproducible split choices.


def score(actual, predicted):  # Receive known durations and estimates in the same order.
    mae = mean_absolute_error(actual, predicted)  # Average the absolute misses in minutes.
    rmse = root_mean_squared_error(actual, predicted)  # Square first so large misses count more.
    r2 = r2_score(actual, predicted)  # Compare squared error to predicting this group's mean.
    return dict(MAE=mae, RMSE=rmse, R2=r2)  # Return two errors in minutes and one unitless score.


def train_model(training, validation, name, repeats=1):  # Use pre-audited rows and a model choice.
    train = pd.DataFrame(training)  # Copy training dictionaries into a table.
    check = pd.DataFrame(validation)  # Make a separate table for later routes.
    fields = ["km", "kg", "traffic", "stops"]  # Use the same four departure inputs for every trial.
    x, y = train[fields], train["minutes"]  # Separate inputs from known training durations.
    timings = []  # Collect the measured cost of fitting only.
    for _ in range(repeats):  # Repeat with a fresh model when profiling.
        model = estimator(name)  # Create the unfitted estimator outside the timed region.
        start = perf_counter()  # Record the starting time.
        model.fit(x, y)  # Learn from training inputs and answers only.
        timings.append((perf_counter() - start) * 1000)  # Convert elapsed seconds to milliseconds.
    fitted = model.predict(x)  # Estimate durations for the rows used to learn.
    predicted = model.predict(check[fields])  # Apply the learned rules to unseen validation inputs.
    seen = score(y, fitted)  # Measure performance on familiar deliveries.
    unseen = score(check["minutes"], predicted)  # Read validation answers only for evaluation.
    return model, seen, unseen, predicted, median(timings)  # Return the fitted object, scores, predictions and median fit time.
