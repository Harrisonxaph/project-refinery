import inspect
import json
import unittest
from pathlib import Path
import numpy as np
from generate import source, fixture, split, benchmark


class Pipeline(unittest.TestCase):
    def test_seeds(self):
        self.assertEqual(list(source(80)), list(source(80)))
        self.assertNotEqual(list(source(80)), list(source(80, 7)))

    def test_isolation(self):
        with self.assertRaises(AssertionError):
            split(40)
        for size in (200, 2000, 20000):
            groups = split(size)
            for i, left in enumerate(groups):
                for right in groups[i+1:]:
                    self.assertLess(left[-1]['date'], right[0]['date'])
                    for key in ('id', 'route'):
                        self.assertTrue({r[key] for r in left}.isdisjoint(r[key] for r in right))

    def test_benchmark(self):
        data = json.loads(Path('src/data.json').read_text())
        self.assertEqual(inspect.getsource(benchmark), data['code'])
        for case in data['sets']:
            train, valid, _ = split(case['size'])
            clean = json.dumps(train)
            fresh = fixture(case['size'])
            self.assertEqual(case['train'], train)
            self.assertEqual(case['copies'],fresh['copies'])
            self.assertEqual(case['validation'],len(valid))
            target = np.array([r['minutes'] for r in valid])
            for i, trace in enumerate(case['traces']):
                rows = train if i else train + train[::10]
                self.assertEqual(trace['count'],len(rows))
                def design(items):
                    return np.array([[1,r['km'],r['kg'],r['traffic'],r['stops']] for r in items])
                weights = np.linalg.lstsq(design(rows),[r['minutes'] for r in rows],rcond=None)[0]
                residual = design(valid) @ weights - target
                np.testing.assert_allclose(trace['errors'], residual, atol=.000501, rtol=0)
                for key, expected in dict(MAE=np.abs(residual).mean(),
                                          RMSE=np.sqrt(np.mean(residual**2)),
                                          R2=1-np.sum(residual**2)/np.sum((target-target.mean())**2)).items():
                    self.assertAlmostEqual(trace[key],expected,places=9)
                    self.assertAlmostEqual(trace[key],fresh['traces'][i][key],places=9)
            benchmark(train, True, valid)
            self.assertEqual(clean,json.dumps(train))
