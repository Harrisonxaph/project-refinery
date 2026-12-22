import copy
import json
from pathlib import Path
import unittest
from unittest.mock import patch

from experiments import manifest, verify
from src.experiments.paired import paired
from generate import benchmark, split


class ExperimentTests(unittest.TestCase):
    def test_regenerate(self):
        for run in json.loads(Path('src/experiments/reference.json').read_text()):
            self.assertEqual(len(run["pairs"]), 10)
            verify(run)
            for pair in run["pairs"]:
                train, valid, _ = split(200)
                if pair["seed"] == 42:
                    self.assertAlmostEqual(benchmark(train, False, valid)["MAE"], pair["before"])
        self.assertIsNone(manifest("repeat", 1)["summary"]["spread"])

    def test_only_training_changes(self):
        for kind in ("shuffle", "repeat"):
            with patch("src.experiments.paired.benchmark", wraps=benchmark) as fit:
                paired(42, kind)
            left, right = [call.args for call in fit.call_args_list]
            self.assertEqual(left[2], right[2])
            self.assertEqual(len(left[2]), 40)
            self.assertTrue({r["route"] for r in right[0]}.isdisjoint(r["route"] for r in left[2]))
            if kind == "shuffle":
                self.assertEqual(sorted(r["minutes"] for r in left[0]), sorted(r["minutes"] for r in right[0]))
                for a, b in zip(left[0], right[0], strict=True):
                    self.assertEqual(a, dict(b, minutes=a["minutes"]))
            else:
                self.assertEqual(right[0], left[0]+left[0][::10])

    def test_reject_bad_manifest(self):
        original = manifest("shuffle", 5)
        for key in ("data", "model", "split", "format"):
            with self.assertRaises(ValueError):
                verify(dict(original, **{key: "old"}))
        changed = copy.deepcopy(original)
        changed["summary"]["average"] = 0
        with self.assertRaises(ValueError):
            verify(changed)
