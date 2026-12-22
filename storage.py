"""Generate independent M10 files. Timing is refreshed only on explicit request."""
import argparse
import json
import platform
from pathlib import Path

import pyarrow as pa

from generate import source
from src.storage.roundtrip import measure, read, table, write

ROOT = Path("src/storage")
SIZES = (12, 1400, 20000)
SEED = 81


def build(profile=False):
    samples = []
    for size in SIZES:
        original = table(source(size, SEED))
        sample = dict(rows=size, nulls=original["kg"].null_count, example=original.slice(0, 2).to_pylist())
        for kind in ("CSV", "Parquet"):
            payload = write(original, kind)
            if not read(payload, kind, original.schema).equals(original):
                raise ValueError("Invalid file")
            (ROOT / "files" / f"delivery-{size}.{kind.lower()}").write_bytes(payload.to_pybytes())
            if profile:
                sample[kind] = measure(original, payload, kind)
        samples.append(sample)
    if profile:
        report = dict(seed=SEED, device=platform.machine(), system=platform.system(),
                      python=platform.python_version(), arrow=pa.__version__, samples=samples)
        (ROOT / "profile.json").write_text(json.dumps(report, indent=2) + "\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--profile", action="store_true")
    build(parser.parse_args().profile)
