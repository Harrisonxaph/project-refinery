import copy
import json
import math
import unittest
from pathlib import Path

import numpy as np

from features import build, split
from src.features.engineering import design


class FeatureTests(unittest.TestCase):
    def test_target_exclusion(self):
        train, _, _ = split(2000)
        changed = [dict(r, minutes=-1, speed=300) for r in train]
        for bad in ("minutes", "speed", "minutes_per_km", "actual_duration"):
            with self.assertRaises(ValueError):
                design(train, ["cycle", bad])
        groups = ["cycle", "interaction"]
        self.assertTrue(design(train, groups).equals(design(changed, groups)))
        self.assertEqual(design([dict(train[0], traffic=0)], groups)["traffic_km"][0], 0)

    def test_pair_scores(self):
        train, valid, final = split(2000)
        snapshot = copy.deepcopy((train, valid, final))
        ref = json.loads(Path("src/features/reference.json").read_text())
        fresh = build()
        self.assertEqual((len(train), len(valid)), (ref["training"], ref["validation"]))
        self.assertTrue(set(r["route"] for r in train).isdisjoint(r["route"] for r in valid + final))
        self.assertEqual(len(ref["trials"]), 4)
        for trial, new in zip(ref["trials"], fresh["trials"], strict=True):
            groups = trial["groups"]
            self.assertEqual(trial["columns"], new["columns"])
            def vector(row):
                values = [row[k] for k in ("km", "kg", "traffic", "stops")]
                if "cycle" in groups:
                    a = math.radians(15 * row["hour"])
                    values.extend([math.sin(a), math.cos(a)])
                if "interaction" in groups:
                    values.append(row["km"] * row["traffic"] / 100)
                return values
            matrices = []
            for rows in (train, valid):
                x = np.array([vector(r) for r in rows])
                np.testing.assert_allclose(design(rows, groups).values, x, rtol=0, atol=1e-12)
                matrices.append(np.column_stack([np.ones(len(rows)), x]))
            weights = np.linalg.lstsq(matrices[0], [r["minutes"] for r in train], rcond=None)[0]
            actual = np.array([r["minutes"] for r in valid])
            errors = matrices[1] @ weights - actual
            for key, expected in dict(MAE=np.abs(errors).mean(), RMSE=np.sqrt((errors**2).mean()),
                                      R2=1-(errors**2).sum()/((actual-actual.mean())**2).sum()).items():
                self.assertAlmostEqual(expected, trial[key], places=9)
                self.assertAlmostEqual(expected, new[key], places=9)
        self.assertEqual(snapshot, (train, valid, final))
