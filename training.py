"""Generate training traces and optionally refresh machine-dependent timings."""
import argparse
import json
import platform
from pathlib import Path

import sklearn
from generate import source
from src.training.fit import train_model

ROOT = Path("src/training")
MODELS = ("Mean", "Linear", "Tree 3", "Tree 7", "Tree 10")


def partitions():
    # Only synthesise the first 90% of the 2,000-delivery stream.
    rows = list(source(1800, 42))
    return rows[:1400], rows[1400:]


def audit(train, validation):
    if train + validation != list(source(1800, 42)) or len(train) != 1400:
        raise ValueError("Only the locked training and validation manifest is accepted")
    for key in ("id", "route"):
        if {r[key] for r in train}.intersection(r[key] for r in validation):
            raise ValueError("Overlapping partitions")
    if max(r["date"] for r in train) >= min(r["date"] for r in validation):
        raise ValueError("Time boundary violated")


def parameters(model, name):
    if name == "Mean":
        return dict(offset=float(model.constant_[0, 0]), weights=[], nodes=[])
    if name == "Linear":
        return dict(offset=float(model.intercept_), weights=model.coef_.tolist(), nodes=[])
    tree = model.tree_
    nodes = [[int(tree.feature[i]), float(tree.threshold[i]), int(tree.children_left[i]),
              int(tree.children_right[i]), float(tree.value[i, 0, 0]), int(tree.n_node_samples[i])]
             for i in range(tree.node_count)]
    return dict(offset=0, weights=[], nodes=nodes)


def build(profile=False):
    train, validation = partitions()
    audit(train, validation)
    runs, times = [], {}
    for name in MODELS:
        model, seen, unseen, predictions, cost = train_model(
            train, validation, name, 11 if profile else 1)
        runs.append(dict(name=name, training=seen, validation=unseen,
                         predictions=predictions.tolist(), **parameters(model, name)))
        times[name] = cost
    trace = dict(seed=42, training=len(train), runs=runs, rows=validation)
    return trace, times


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--timing", action="store_true")
    args = parser.parse_args()
    trace, times = build(args.timing)
    (ROOT / "trace.json").write_text(json.dumps(trace, separators=(",", ":")) + "\n")
    if args.timing:
        profile = dict(python=platform.python_version(), platform=platform.machine(),
                       sklearn=sklearn.__version__, repeats=11, milliseconds=times)
        (ROOT / "timing.json").write_text(json.dumps(profile, indent=2) + "\n")
