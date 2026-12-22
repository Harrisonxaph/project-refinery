def audit(case):  # Inspect an isolated teaching fixture without training any model.
    train = case["train"]  # Read fictional training IDs and routes.
    valid = case["validation"]  # Read the separate evaluation records.
    findings = {}  # Map each failed check to its evidence.
    for key in ("id", "route"):  # Check exact records and related journeys separately.
        known = {r[key] for r in train}  # Collect distinct training values.
        overlap = known.intersection(r[key] for r in valid)  # Keep values present on both sides.
        if overlap:  # A non-empty set signals a boundary failure.
            findings[key] = sorted(overlap)  # Report the shared values in stable order.
    late = [f["name"] for f in case["fields"] if f["available"] != "departure"]  # Find inputs unavailable at prediction time.
    if late:  # Future information could reveal the target.
        findings["future"] = late  # Report the offending names.
    ids = {r["id"] for r in train}  # Only these rows may contribute to a fitted statistic.
    outside = set(case["fitIds"]) - ids  # Subtract the allowed IDs from the preprocessing log.
    if outside:  # Any remaining ID came from outside training.
        findings["fit"] = sorted(outside)  # Identify which rows contaminated the statistic.
    return findings  # An empty dictionary means these four checks passed.
