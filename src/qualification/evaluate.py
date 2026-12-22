from sklearn.metrics import mean_absolute_error, root_mean_squared_error, r2_score  # Load three ways to measure prediction quality.


def evaluate(rows, candidate):  # Receive the held-out deliveries and a model fixed before this check.
    guesses = []  # Keep predictions in order without editing the deliveries.
    for row in rows:  # Visit each final delivery once.
        guess = candidate["offset"]  # Start with the model's learned starting value.
        for field, weight in zip(candidate["fields"], candidate["weights"]):  # Pair each input name with its learned multiplier.
            guess += row[field] * weight  # Add that input's contribution in minutes.
        guesses.append(guess)  # Store the estimate before looking up the answer.
    actual = [row["minutes"] for row in rows]  # Collect the true times in the same order.
    mae = mean_absolute_error(actual, guesses)  # Average the size of each miss in minutes.
    rmse = root_mean_squared_error(actual, guesses)  # Square misses, average them and take the square root.
    r2 = r2_score(actual, guesses)  # Compare squared misses with using the final group's average time.
    return dict(MAE=mae, RMSE=rmse, R2=r2)  # Release only the three summary numbers.
