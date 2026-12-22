import random  # Load Python’s repeatable random number tools.
from statistics import median  # Import the function that finds the middle of sorted values.


def inject(train, problem, seed):  # Receive clean training dictionaries, one fault name and an integer seed.
    rows = [r.copy() for r in train]  # Copy each flat dictionary to protect the clean source.
    rng = random.Random(seed)  # Start a private random sequence for reproducible comparisons.
    chosen = rng.sample(range(len(rows)), len(rows) // 20)  # Select 5% of training positions without replacement.
    if problem == "Duplicate":  # A repeat adds a row instead of changing a measurement.
        rows.extend(train[i].copy() for i in chosen)  # Append new dictionaries with the original IDs.
        return rows, list(range(len(train), len(rows)))  # Return the table and only the new copy positions.
    for i in chosen:  # Visit each selected training position.
        row = rows[i]  # This variable refers to the working dictionary.
        if problem == "Incorrect label":  # The label is the duration we want to predict.
            row["minutes"] += 60  # Simulate recording the answer one hour too high.
        elif problem == "Missing":  # Represent an absent distance explicitly.
            row["km"] = None  # None means no measurement, which differs from zero.
        elif problem == "Invalid":  # Introduce a physically impossible distance.
            row["km"] *= -1  # Reverse the sign of the positive distance.
        elif problem == "Outlier":  # Introduce a suspicious but positive value.
            row["km"] += 300  # Add 300 km to simulate a recording error.
        elif problem == "Mixed units":  # A subset of devices sends metres.
            row["km"] *= 1000  # Store a metre reading in a kilometre column.
        else:  # Catch unknown fault names.
            raise ValueError(problem)  # Stop rather than silently using the wrong experiment.
    return rows, chosen  # Return the working rows and their affected positions.


def repair(rows, affected, method):  # Take only training data, known affected positions and one action.
    marked = set(affected)  # Use a set for quick position checks.
    output = []  # Start a new list for rows that survive.
    fill = None  # No fitted value unless we choose imputation.
    if method == "Median":  # Imputation replaces suspect distances with an estimate.
        fill = median(r["km"] for i, r in enumerate(rows) if i not in marked)  # Fit on unmarked training distances only.
    for i, source in enumerate(rows):  # Read each position and its source dictionary.
        row = source.copy()  # Never edit the damaged table in place.
        if i in marked:  # Change only the positions in our injection log.
            if method == "Drop":  # Exclude affected rows from fitting.
                continue  # Skip the append below and move to the next row.
            if method == "Median":  # Use the same fitted statistic for each marked distance.
                row["km"] = fill  # Write the estimate into the new copy.
            elif method == "Convert":  # Only apply when the unit log confirms metres.
                row["km"] /= 1000  # Divide by 1,000 to return to kilometres.
            elif method == "Correct label":  # Only apply to the known one-hour logging offset.
                row["minutes"] -= 60  # Undo the verified offset without estimating the answer.
            elif method == "Flag":  # Preserve the suspect observation for investigation.
                row["flagged"] = True  # Attach a Boolean note excluded from the model inputs.
        output.append(row)  # Keep this copy in its original order.
    return output, fill  # Return both the resulting list and any fitted median.
