from copy import deepcopy
import json
import unittest

from monitoring import build, FILE, monitor, split


class Monitoring(unittest.TestCase):
    def test_reproduction(self):
        run = build()
        self.assertEqual(run, json.loads(FILE.read_text()))
        train, check, sealed = split(200)
        for left, right in [(train, check), (check, sealed), (train, sealed)]:
            self.assertLess(left[-1]["date"], right[0]["date"])
            for key in ("route", "id"):
                self.assertTrue({r[key] for r in left}.isdisjoint(r[key] for r in right))
        self.assertEqual([r["id"] for r in run["train"] + run["check"]],
                         [r["id"] for r in train + check])

    def test_alerts(self):
        train, check, _ = split(200)
        original = deepcopy((train, check))
        base = monitor(train, check, "Original")
        self.assertFalse(base["alert"])
        self.assertIsNone(monitor(train, check, "Negative"))
        drift = monitor(train, check, "Offset")
        self.assertTrue(drift["alert"])
        self.assertEqual(drift["model"], base["model"])
        self.assertAlmostEqual(drift["shift"] - base["shift"], 20)
        self.assertEqual(original, (train, check))
        self.assertEqual(base, monitor(train, check, "Original"))

    def test_threshold(self):
        train = [dict(km=10, minutes=30), dict(km=30, minutes=60)]
        for km, warn in [(30, False), (31, True), (9, True), (10, False)]:
            result = monitor(train, [dict(km=km, minutes=45)], "Original")
            self.assertEqual(result["alert"], warn)
            self.assertEqual(result["mae"], 15)
