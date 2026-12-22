import copy
import json
import unittest
from pathlib import Path

import numpy as np

from cleaning import METHODS, SEED, build, inject, repair, split


class Repairs(unittest.TestCase):
    def test_isolation_and_replay(self):
        train, valid, final = split(2000)
        original = copy.deepcopy((train, valid, final))
        for problem, methods in METHODS.items():
            damaged, marked = inject(train, problem, SEED)
            self.assertEqual((damaged, marked), inject(train, problem, SEED))
            self.assertNotEqual(damaged, inject(train, problem, SEED + 1)[0])
            self.assertEqual(len(set(marked)), 70)
            snapshot = copy.deepcopy(damaged)
            for method in methods:
                result, fill = repair(damaged, marked, method)
                self.assertEqual(damaged, snapshot)
                self.assertEqual(len(result), len(damaged) - (70 if method == 'Drop' else 0))
                if method == 'Median':
                    self.assertEqual(fill, np.median([r['km'] for i, r in enumerate(train) if i not in marked]))
                if method == 'Flag':
                    self.assertEqual(sum(bool(r.get('flagged')) for r in result), 70)
                if method in ['Convert', 'Correct label'] or (problem, method) == ('Duplicate', 'Drop'):
                    for actual, expected in zip(result, train, strict=True):
                        for k in expected:
                            self.assertAlmostEqual(actual[k], expected[k])
                self.assertTrue({r['route'] for r in result}.isdisjoint(r['route'] for r in valid + final))
        self.assertEqual(original, (train, valid, final))

    def test_scores(self):
        ref = json.loads(Path('src/cleaning/traces.json').read_text())
        train, valid, _ = split(2000)
        def design(rows):
            return np.array([[1, r['km'], r['kg'], r['traffic'], r['stops']] for r in rows])
        y = np.array([r['minutes'] for r in valid])
        original = copy.deepcopy(valid)
        replay = build()
        for case, fresh in zip(ref['cases'], replay['cases'], strict=True):
            self.assertEqual(case['log'], fresh['log'])
            dirty, indices = inject(train, case['problem'], SEED)
            for run, regenerated in zip(case['runs'], fresh['runs'], strict=True):
                output, _ = repair(dirty, indices, run['method'])
                self.assertEqual(run['values'], regenerated['values'])
                if (case['problem'], run['method']) == ('Missing', 'Flag'):
                    self.assertIsNone(run['metrics'])
                    continue
                w = np.linalg.lstsq(design(output), [r['minutes'] for r in output], rcond=None)[0]
                residual = design(valid) @ w - y
                for key, n in dict(MAE=np.abs(residual).mean(), RMSE=np.sqrt((residual**2).mean()),
                                   R2=1-(residual**2).sum()/((y-y.mean())**2).sum()).items():
                    self.assertAlmostEqual(run['metrics'][key], n, places=9)
                    self.assertAlmostEqual(regenerated['metrics'][key], n, places=9)
        self.assertEqual(original, valid)
