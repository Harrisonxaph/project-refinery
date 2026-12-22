"""Generate reproducible pairs, or verify an exported run from the original Python."""
import argparse
import json
import math
from pathlib import Path
from src.experiments.paired import paired, summarise

VERSIONS = dict(format=1, data="parcel-v1", split="chronological-140-40-v1",
                model="linear-km-kg-traffic-stops-v1")
SEEDS = list(range(42, 52))


def manifest(change, count):
    if count not in (1, 5, 10):
        raise ValueError("Unsupported repetition count")
    pairs = [paired(seed, change) for seed in SEEDS[:count]]
    return dict(**VERSIONS, change=change, pairs=pairs, summary=summarise(pairs))


def verify(saved):
    for field, version in VERSIONS.items():
        if saved.get(field) != version:
            raise ValueError(f"Incompatible {field} version")
    expected = manifest(saved["change"], len(saved["pairs"]))
    for actual, target in zip(saved["pairs"] + [saved["summary"]], expected["pairs"] + [expected["summary"]], strict=True):
        for field, value in target.items():
            if value is None:
                if actual[field] is not None:
                    raise ValueError("Spread requires repeated runs")
            elif not math.isclose(actual[field], value, abs_tol=1e-9, rel_tol=0):
                raise ValueError(f"Result mismatch in {field}")
    return expected["summary"]


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--verify", type=Path)
    args = parser.parse_args()
    if args.verify:
        print(json.dumps(verify(json.loads(args.verify.read_text())), indent=2))
    else:
        runs = [manifest(change, 10) for change in ("repeat", "shuffle")]
        Path("src/experiments/reference.json").write_text(json.dumps(runs, indent=2) + "\n")
