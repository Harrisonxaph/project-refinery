import json
import unittest
from pathlib import Path
import duckdb
import pandas as pd
from sql_lab import build, statement, tables
from src.sql.equivalent import equivalent


class SQL(unittest.TestCase):
    def test_replay(self):
        self.assertEqual(build(), json.loads(Path("src/sql/lab.json").read_text()))

    def test_guard_both_sides(self):
        parcels, routes = tables("Other partition")
        parcels.append(dict(parcels[0], id="forbidden", part="validation"))
        with duckdb.connect() as engine:
            engine.register("deliveries", pd.DataFrame(parcels))
            engine.register("routes", pd.DataFrame(routes))
            for task in ("Filter", "Group", "Join"):
                result = engine.sql(statement(task, 0, "left")).fetchall()
                if task == "Group":
                    self.assertEqual(sum(r[1] for r in result), 12)
                else:
                    self.assertEqual(len(result), 12)
                    self.assertNotIn("forbidden", str(result))
                    self.assertNotIn("Blocked", str(result))

    def test_null_semantics(self):
        parcels, routes = tables("Null keys")
        naive = pd.DataFrame(parcels).merge(pd.DataFrame(routes), on=["route", "part"])
        self.assertEqual(len(naive), 12)
        self.assertEqual(len(equivalent(parcels, routes, "Join", 0, "inner")), 11)
        self.assertTrue(pd.isna(equivalent(parcels, routes, "Join", 0, "left").iloc[0]["zone"]))
