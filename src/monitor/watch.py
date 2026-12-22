def monitor(train, check, change):  # Receive two lists of deliveries and one change to simulate.
    def average(values):  # Name a calculation we will reuse.
        return sum(values) / len(values)  # Divide the total by the number of items.
    groups = [[], []]  # Keep separate lists of short and long delivery times.
    for row in train:  # Learn only from earlier deliveries.
        group = int(row["km"] >= 25)  # A true comparison becomes 1 for long, false becomes 0 for short.
        groups[group].append(row["minutes"])  # Add the known time to its list.
    model = [average(times) for times in groups]  # Learn one typical time for each group.
    distances = [row["km"] for row in check]  # Copy later distances into a new list.
    if change == "Negative":  # Simulate one impossible reading.
        distances[0] = -1  # Change only the first value in the copy.
    if change == "Offset":  # Simulate a reporting bug across the batch.
        distances = [km + 20 for km in distances]  # Add 20 to every reading while keeping answers fixed.
    if any(km < 0 for km in distances):  # Stop if even one distance is negative.
        return None  # Withhold predictions until the input is repaired.
    shift = average(distances) - average([r["km"] for r in train])  # Compare the two average distances.
    alert = abs(shift) > 10  # Warn if the gap exceeds ten kilometres in either direction.
    guesses = [model[int(km >= 25)] for km in distances]  # Pick the learned time for each new reading.
    misses = [abs(p - r["minutes"]) for p, r in zip(guesses, check)]  # Pair each guess with its answer and count minutes missed.
    return dict(model=model, shift=shift, alert=alert, guesses=guesses, mae=average(misses))  # Return the learned times, warning, predictions and average miss.
