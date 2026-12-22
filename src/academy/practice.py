def prepare(rows):  # Define a function that receives a list of delivery records.
    weights = []  # Start a new list so we can leave the input untouched.
    for row in rows:  # Visit each dictionary in the original order.
        value = row["kg"]  # Look up this parcel’s weight by its column name.
        if value is not None and value > 0:  # Check for missing data before comparing numbers.
            weights.append(value)  # Add the valid number to the end of our list.
    return weights  # Send the finished list back after the loop ends.
