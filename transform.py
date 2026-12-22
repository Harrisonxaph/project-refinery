"""Build transformation traces after checking both column engines."""
import json
from pathlib import Path

import numpy as np
import pandas as pd

from generate import split
from src.transform.operations import fit, apply, alternative, evaluate


def build():
    train, valid, _ = split(200)
    rows = train + valid + [dict(valid[0], id="Probe", vehicle="Bike", km=60)]
    table = pd.DataFrame(rows)
    records = table[["id", "km", "vehicle"]].to_dict("records")
    trials = []
    for mode in ("Raw", "Standard", "Min–max"):
        state = fit(pd.DataFrame(train), "km", mode)
        for encode in (False, True):
            reference = apply(table, state, encode)
            other = alternative(table, state, encode)
            assert list(reference.columns) == other.columns
            delta = float(np.max(np.abs(reference.to_numpy() - other.to_numpy())))
            assert delta <= 1e-12
            trials.append(dict(mode=mode, encode=encode, offset=state[0], width=state[1],
                               levels=state[2], delta=delta,
                               vector=reference["km"].tolist() if not encode else [],
                               flags=reference[state[2]].values.tolist() if encode else [],
                               metrics=evaluate(train, valid, mode, encode)))
    return dict(seed=42, train=len(train), validation=len(valid), records=records, trials=trials)


if __name__ == "__main__":
    Path("src/transform/reference.json").write_text(json.dumps(build(), indent=1) + "\n")
