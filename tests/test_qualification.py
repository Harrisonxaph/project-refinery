"""Verify the receipt and refusal paths without opening any final rows."""
import json
import unittest
from unittest.mock import patch

from qualify import ROOT, LOCK, REPORT, audit, evaluate, qualify


class Qualification(unittest.TestCase):
    def test_closed(self):
        with patch("qualify.split") as split:
            with self.assertRaisesRegex(RuntimeError, "closed"):
                qualify()
            split.assert_not_called()

    def test_receipt(self):
        receipt = json.loads(LOCK.read_text())
        report = json.loads(REPORT.read_text())
        self.assertEqual(receipt["freeze"], report["freeze"])
        self.assertEqual(set(report), {"freeze", "scores"})
        self.assertEqual(set(report["scores"]), {"MAE", "RMSE", "R2"})
        self.assertGreaterEqual(report["scores"]["RMSE"], report["scores"]["MAE"])
        candidate = json.loads((ROOT / "candidate.json").read_text())
        runs = json.loads((ROOT.parent / "training/trace.json").read_text())["runs"]
        best = min(runs, key=lambda run: run["validation"]["MAE"])
        for key in ("name", "offset", "weights", "validation"):
            self.assertEqual(candidate[key], best[key])

    def test_toy(self):
        rows = [dict(x=1, minutes=10), dict(x=2, minutes=20)]
        result = evaluate(rows, dict(fields=["x"], weights=[4], offset=8))
        self.assertEqual(result["MAE"], 3)
        self.assertAlmostEqual(result["RMSE"], 10**0.5)
        self.assertAlmostEqual(result["R2"], 0.6)

    def test_overlap(self):
        groups = [[dict(date=d, id=(d,i), route=(d,i//4)) for i in range(n)]
                  for d,n in enumerate((1400,400,200))]
        audit(groups)
        for k in ("date", "id", "route"):
            old = groups[-1][0][k]
            groups[-1][0][k] = groups[1][0][k]
            with self.assertRaises(ValueError):
                audit(groups)
            groups[-1][0][k] = old
