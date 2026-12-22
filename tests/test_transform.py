import json
import unittest
from pathlib import Path

import numpy as np
import pandas as pd

from transform import build, split
from src.transform.operations import apply, fit, alternative


class Transformations(unittest.TestCase):
    def test_replay(self):
        reference = json.loads(Path('src/transform/reference.json').read_text())
        new = build()
        self.assertEqual(reference['records'], new['records'])
        train, valid, _ = split(200)
        check = pd.DataFrame(valid)
        original = check.copy()
        for trial, fresh in zip(reference['trials'], new['trials'], strict=True):
            self.assertLessEqual(fresh['delta'], 1e-12)
            for k in ('offset', 'width', 'vector', 'flags'):
                np.testing.assert_allclose(trial[k], fresh[k], atol=1e-12, rtol=0)
            for k in trial['metrics']:
                self.assertAlmostEqual(trial['metrics'][k], fresh['metrics'][k], places=9)
            state = fit(pd.DataFrame(train), 'km', trial['mode'])
            saved = (state[0], state[1], state[2].copy())
            apply(check, state, trial['encode'])
            self.assertEqual(saved, state)
            pd.testing.assert_frame_equal(original, check)

    def test_constant_and_unseen(self):
        train, valid, _ = split(200)
        frame = pd.DataFrame(train).assign(km=8)
        external = pd.DataFrame(valid).assign(vehicle='Bike', km=8)
        for mode in ('Standard', 'Min–max'):
            state = fit(frame, 'km', mode)
            self.assertEqual(state, (8, 0, ['Truck', 'Van']))
            actual = apply(external, state, True)
            self.assertTrue((actual[['km', 'Truck', 'Van']] == 0).all().all())
            np.testing.assert_allclose(actual.to_numpy(), alternative(external, state, True).to_numpy())
            self.assertEqual(apply(external.assign(km=9), state, True)['km'][0], 1)
