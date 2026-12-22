import random  # Python can repeat a random sequence when we supply a starting number.
from statistics import mean, stdev  # Compute an average and the typical spread around it.
from generate import source, benchmark  # Reuse the Factory's fictional deliveries and regression model.


def paired(seed, change):  # Make two comparable runs using one repeatable batch of examples.
    data = list(source(180, seed))  # Generate only the first 180 of 200 planned deliveries.
    train, check = data[:140], data[140:]  # Use the first 140 to learn and the next 40 to check both versions.
    start = benchmark(train, False, check)  # Train the starting model with one row per delivery.
    if change == "repeat":  # Test how extra copies change what the model learns.
        revised = train + [row.copy() for row in train[::10]]  # Copy every tenth example into training alone.
    elif change == "shuffle":  # Break the link between examples and their answers.
        labels = [row["minutes"] for row in train]  # Collect the known durations in a separate list.
        random.Random(seed).shuffle(labels)  # Mix up the answers without changing the original rows.
        revised = [dict(row, minutes=y) for row, y in zip(train, labels)]  # Give each copy its shuffled answer.
    else:  # Reject any change that this experiment does not support.
        raise ValueError("Unsupported change")  # Stop before reporting a misleading comparison.
    end = benchmark(revised, False, check)  # Fit again with the same method and check the same 40 deliveries.
    return dict(seed=seed, before=start["MAE"], after=end["MAE"])  # Keep the two average misses in minutes.


def summarise(pairs):  # Combine the comparisons without losing which results belong together.
    differences = [p["after"] - p["before"] for p in pairs]  # A negative difference means a smaller mistake.
    spread = stdev(differences) if len(pairs) > 1 else None  # One run cannot tell us how much the result varies.
    return dict(average=mean(differences), spread=spread, low=min(differences), high=max(differences))  # Report the average, spread and range.
