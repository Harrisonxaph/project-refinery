import copy
import json
from pathlib import Path
import random
import unittest

import numpy as np

from quality import build, sandbox, split
from src.quality.measure import sample


class QualityTests(unittest.TestCase):
    def test_audit_combinations(self):
        for mask in range(16):
            expected = {key for i, key in enumerate(("id", "route", "future", "fit"))
                        if mask & (1 << i)}
            self.assertEqual(set(sandbox(mask)["findings"]), expected)

    def test_partition_integrity(self):
        train, valid, test = split(2000)
        orig = copy.deepcopy((train, valid, test))
        draws = [sample(train, 1000, n, 73) for n in (250, 50)]
        checks = [sample(valid, 200, n, 74) for n in (50, 110)]
        for left in draws:
            self.assertEqual(left.id.nunique(), 1000)
            for right in checks:
                self.assertEqual(right.id.nunique(), 200)
                self.assertTrue(set(left.route).isdisjoint(right.route))
                self.assertLess(left.date.max(), right.date.min())
                self.assertTrue(set(left.route).union(right.route).isdisjoint(r["route"] for r in test))
        self.assertEqual(len(set(draws[0].id) - set(draws[1].id)), 200)
        self.assertEqual(len(set(checks[0].id) - set(checks[1].id)), 60)
        self.assertFalse(draws[0].equals(sample(train, 1000, 250, 76)))
        self.assertEqual(orig, (train, valid, test))

    def test_scores(self):
        ref = json.loads(Path('src/quality/reference.json').read_text())
        fresh = build()
        self.assertEqual(ref["sandbox"], fresh["sandbox"])
        train, valid, _ = split(2000)
        for i, trial in enumerate(ref["trials"]):
            left = sample(train, 1000, 50 if i == 1 else 250, 73)
            right = sample(valid, 200, 110 if i == 2 else 50, 74)
            rng = random.Random(75)
            def matrix(frame):
                cols = frame[["km", "kg", "traffic", "stops"]].to_numpy()
                result = np.column_stack([np.ones(len(frame)), cols])
                if i == 3:
                    result = np.column_stack([result, [rng.random() for _ in range(len(frame))]])
                return result
            weights = np.linalg.lstsq(matrix(left), left.minutes, rcond=None)[0]
            y = right.minutes.to_numpy()
            errors = matrix(right) @ weights - y
            for key, expected in dict(MAE=np.abs(errors).mean(), RMSE=np.sqrt((errors**2).mean()),
                                      R2=1-(errors**2).sum()/((y-y.mean())**2).sum()).items():
                self.assertAlmostEqual(trial[key], expected, places=9)
                self.assertAlmostEqual(fresh["trials"][i][key], expected, places=9)
            for j, rain in enumerate((True, False)):
                group = trial["groups"][j]
                mask = (right.weather == 'Rain') == rain
                self.assertEqual(group["validation"], mask.sum())
                self.assertEqual(group["train"], ((left.weather == "Rain") == rain).sum())
                self.assertAlmostEqual(group["MAE"], np.abs(errors[mask]).mean(), places=9)
