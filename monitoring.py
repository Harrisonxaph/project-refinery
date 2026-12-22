"""Rebuild the offline teaching run or optionally track it locally."""
import json
from pathlib import Path
import sys

from generate import split
from src.monitor.watch import monitor

FILE = Path("src/monitor/v1.json")


def build():
    earlier, later, _ = split(200)
    train, check = [[{k: row[k] for k in ("id", "km", "minutes")} for row in rows]
                    for rows in (earlier, later)]
    results = {name: monitor(train, check, name) for name in ("Original", "Negative", "Offset")}
    return dict(version="distance-v1", seed=42, train=train, check=check, results=results)


def track(run):
    import mlflow
    mlflow.set_tracking_uri(Path("mlruns").resolve().as_uri())
    mlflow.set_experiment("Refinery monitoring")
    with mlflow.start_run():
        mlflow.log_params(dict(version=run["version"], seed=run["seed"]))
        for name, result in run["results"].items():
            if result:
                mlflow.log_metric(name + "_mae", result["mae"])
        mlflow.log_artifact(str(FILE))
        mlflow.log_artifact("src/monitor/watch.py")


if __name__ == "__main__":
    run = build()
    if "--generate" in sys.argv:
        FILE.write_text(json.dumps(run, indent=2) + "\n")
    if json.loads(FILE.read_text()) != run:
        raise ValueError("Reference differs")
    if "--log" in sys.argv:
        track(run)
