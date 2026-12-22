import pandas as pd  # Import Pandas for table operations in Python.


def equivalent(deliveries, routes, task, minimum, join):  # Receive two lists of records and the three query choices.
    source = pd.DataFrame(deliveries)  # Copy delivery dictionaries into a new table.
    keep = (source["part"] == "train") & (source["km"] >= minimum)  # Combine training membership and the distance threshold.
    rows = source.loc[keep].copy()  # Keep matching records without changing the source.
    if task == "Filter":  # The SQL WHERE example returns individual deliveries.
        return rows[["id", "km", "vehicle"]].sort_values("id")  # Select columns and return rows in ID order.
    if task == "Group":  # This branch makes one summary per vehicle type.
        groups = rows.groupby("vehicle", as_index=False)  # Keep the vehicle name as a regular column.
        return groups.agg(parcels=("id", "size"), mean_km=("km", "mean"))  # Count rows and average distances in each group.
    lookup = pd.DataFrame(routes).dropna(subset=["route"])  # Remove null keys on the right. Pandas can match two nulls but SQL equality cannot.
    paired = rows.merge(lookup, how=join, on=["route", "part"])  # Match both route and partition with a left or inner join.
    result = paired[["id", "route", "zone"]]  # Keep the delivery ID, route key and matching zone.
    return result.sort_values(["id", "zone"])  # Return deterministic order even when an ID has two matches.
