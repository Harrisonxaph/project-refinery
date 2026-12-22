"""One authorised parcel-v1 score. No reruns, alternate candidates or output paths."""
import json
from datetime import datetime, timezone
from pathlib import Path
import subprocess
import sklearn

from generate import split
from src.qualification.evaluate import evaluate

ROOT = Path("src/qualification")
REPORT = ROOT / "report.json"
LOCK = Path("qualification-access.json")


def audit(groups):
    if list(map(len, groups)) != [1400, 400, 200]:
        raise ValueError("Partition sizes changed")
    for a, b in zip(groups, groups[1:]):
        if max(r["date"] for r in a) >= min(r["date"] for r in b):
            raise ValueError("Dates overlap")
    for key in ("id", "route"):
        sets = [set(r[key] for r in rows) for rows in groups]
        if sum(map(len, sets)) != len(set.union(*sets)):
            raise ValueError("Shared records or routes")


def git(*args):
    return subprocess.check_output(["git", *args], text=True).strip()


def qualify():
    if LOCK.exists() or REPORT.exists() or git("log", "-1", "--format=%H", "--", str(LOCK)):
        raise RuntimeError("Final evaluation closed")
    candidate = json.loads((ROOT / "candidate.json").read_text())
    if (git("status", "--porcelain") or git("rev-parse", "HEAD^") != candidate["source"]
            or git("log", "-1", "--format=%s") != "Freeze parcel-v1 linear candidate before final evaluation"):
        raise RuntimeError("Run only from the clean freeze commit")
    receipt = dict(freeze=git("rev-parse", "HEAD"), opened=datetime.now(timezone.utc).isoformat(),
                   purpose="parcel-v1 single final evaluation", sklearn=sklearn.__version__)
    with LOCK.open("x") as handle:
        json.dump(receipt, handle, indent=2)
        handle.write("\n")
    groups = split(2000)
    audit(groups)
    result = evaluate(groups[-1], candidate)
    with REPORT.open("x") as handle:
        json.dump(dict(freeze=receipt["freeze"], scores=result), handle, indent=2, allow_nan=False)
        handle.write("\n")


if __name__ == "__main__":
    qualify()
