"""Generate M3 traces with the same source and validation protocol as M1."""
import json
from pathlib import Path

from generate import benchmark, split
from src.cleaning.repair import inject, repair

SEED = 73
METHODS = {
    "Missing": ["Flag", "Drop", "Median"],
    "Invalid": ["Flag", "Drop", "Median"],
    "Duplicate": ["Flag", "Drop"],
    "Incorrect label": ["Flag", "Drop", "Correct label"],
    "Outlier": ["Flag", "Drop", "Median"],
    "Mixed units": ["Flag", "Drop", "Convert"],
}


def score(rows, validation):
    if any(row["km"] is None for row in rows):
        return None
    metrics = benchmark(rows, False, validation)
    metrics.pop("errors")
    return metrics


def build():
    train, validation, _ = split(2000)
    cases = []
    originals = {r["id"]: r for r in train}
    for problem, methods in METHODS.items():
        rows, affected = inject(train, problem, SEED)
        key = "minutes" if problem == "Incorrect label" else "km"
        log = [dict(id=rows[i]["id"], position=i + 1, before=originals[rows[i]["id"]][key],
                    damaged=rows[i][key]) for i in affected]
        runs = []
        for method in methods:
            output, fill = repair(rows, affected, method)
            values = [] if method == "Drop" else [output[i][key] for i in affected]
            runs.append(dict(method=method, count=len(output), fill=fill, values=values,
                             metrics=score(output, validation)))
        cases.append(dict(problem=problem, key=key, log=log, count=len(rows), runs=runs))
    return dict(seed=SEED, sourceSeed=42, baseline=score(train, validation),
                validation=len(validation), cases=cases)


if __name__ == "__main__":
    Path("src/cleaning/traces.json").write_text(json.dumps(build(), indent=1) + "\n")
