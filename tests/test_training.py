import copy
import json
import unittest
from pathlib import Path

import numpy as np

from training import audit, build, MODELS, parameters, partitions, train_model
from generate import split


class TrainingTests(unittest.TestCase):
    def test_manifest(self):
        train, validation, final = split(2000)
        self.assertEqual(partitions(), (train, validation))
        audit(train, validation)
        for bad in (final, validation + final, train[:400], validation[::-1]):
            with self.assertRaises(ValueError):
                audit(train, bad)
        with self.assertRaises(ValueError):
            audit(train[:-1] + validation[:1], validation)

    def test_validation_cannot_change_fit(self):
        train, check = partitions()
        original = copy.deepcopy((train, check))
        for name in MODELS:
            first = train_model(train, check, name)
            second = train_model(train, [dict(r, minutes=-100) for r in check], name)
            self.assertEqual(parameters(first[0], name), parameters(second[0], name))
            np.testing.assert_equal(first[3], second[3])
            self.assertNotEqual(first[2], second[2])
        self.assertEqual(original, (train, check))

    def test_reproduction(self):
        reference = json.loads(Path('src/training/trace.json').read_text())
        current, _ = build()
        self.assertEqual(reference['rows'], current['rows'])
        self.assertEqual(len(reference['runs']), len(MODELS))
        train, check = partitions()
        for old, new in zip(reference['runs'], current['runs'], strict=True):
            self.assertEqual(old['name'], new['name'])
            for key in ('weights', 'offset', 'nodes', 'predictions'):
                np.testing.assert_allclose(old[key], new[key], atol=1e-9, rtol=0)
            for part in ('training', 'validation'):
                for key in ('MAE', 'RMSE', 'R2'):
                    self.assertAlmostEqual(old[part][key], new[part][key], places=9)
            actual = np.array([r['minutes'] for r in check])
            errors = old['predictions'] - actual
            self.assertAlmostEqual(np.abs(errors).mean(), old['validation']['MAE'], places=9)
            self.assertAlmostEqual(np.sqrt(np.mean(errors**2)), old['validation']['RMSE'], places=9)
            self.assertAlmostEqual(1 - np.sum(errors**2)/np.sum((actual-actual.mean())**2),
                                   old['validation']['R2'], places=9)
        self.assertAlmostEqual(reference['runs'][0]['offset'], np.mean([r['minutes'] for r in train]))
