"""Create a closed set of SQL statements and independently checked Pandas answers."""
import json
from pathlib import Path

import duckdb
import pandas as pd

from generate import split
from src.sql.equivalent import equivalent


def tables(fault):
    train, _, _ = split(200)
    parcels = [dict(id=r["id"], km=r["km"], route=r["route"], vehicle=r["vehicle"],
                    part="train") for r in train[:12]]
    routes = [dict(route=f"R00{i}", zone=z, part="train")
              for i, z in enumerate(["North", "West", "South"], 1)]
    if fault == "Duplicate key":
        routes.append(dict(route="R001", zone="East", part="train"))
    if fault == "Null keys":
        parcels[0]["route"] = None
        routes.append(dict(route=None, zone="East", part="train"))
    if fault == "Other partition":
        routes.append(dict(route="R001", zone="Blocked", part="validation"))
    return parcels, routes


def statement(task, minimum, join):
    fields = {"Filter": "d.id, d.km, d.vehicle",
              "Group": "d.vehicle, COUNT(*)::INTEGER AS parcels,\n       AVG(d.km) AS mean_km",
              "Join": "d.id, d.route, r.zone"}
    query = f"SELECT {fields[task]}\nFROM deliveries AS d\n"
    if task == "Join":
        query += f"{join.upper()} JOIN routes AS r\n  ON d.route = r.route\n AND d.part = r.part\n"
    query += f"WHERE d.part = 'train'\n  AND d.km >= {minimum}\n"
    query += {"Filter": "ORDER BY d.id", "Group": "GROUP BY d.vehicle\nORDER BY d.vehicle",
              "Join": "ORDER BY d.id, r.zone"}[task]
    return query + ";"


def build():
    fixtures, trials = [], []
    with duckdb.connect() as engine:
        for fault in ["Clean", "Duplicate key", "Null keys", "Other partition"]:
            parcels, routes = tables(fault)
            fixtures.append(dict(fault=fault, deliveries=parcels, routes=routes))
            engine.register("deliveries", pd.DataFrame(parcels))
            engine.register("routes", pd.DataFrame(routes))
            for task in (["Filter", "Group", "Join"] if fault == "Clean" else ["Join"]):
                for minimum in [0, 20, 35]:
                    for join in (["left", "inner"] if task == "Join" else ["left"]):
                        sql = statement(task, minimum, join)
                        expected = equivalent(parcels, routes, task, minimum, join)
                        actual = engine.sql(sql).df()
                        expected = expected.where(expected.notna(), None)
                        pd.testing.assert_frame_equal(actual, expected.reset_index(drop=True),
                                                      check_dtype=False, atol=1e-10, rtol=0)
                        trials.append(dict(task=task, minimum=minimum, join=join, fault=fault,
                                           sql=sql, expected=json.loads(expected.to_json(
                                               orient="records", double_precision=13))))
    return dict(fixtures=fixtures, trials=trials)


if __name__ == "__main__":
    Path("src/sql/lab.json").write_text(json.dumps(build(), indent=1) + "\n")
