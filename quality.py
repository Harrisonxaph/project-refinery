"""Create independent quality trials and isolated audit fixtures."""
import json
from pathlib import Path

from generate import split
from src.quality.measure import evaluate
from src.quality.checks import audit


def sandbox(mask):
    case = dict(train=[dict(id="A", route="N", km=10), dict(id="B", route="S", km=20)],
                validation=[dict(id="A" if mask & 1 else "C",
                                 route="N" if mask & 2 else "W", km=30),
                            dict(id="D", route="E", km=90)],
                fields=[dict(name="km", available="departure")], fitIds=["A", "B"])
    if mask & 4:
        case["fields"].append(dict(name="arrival_time", available="arrival"))
    if mask & 8:
        case["fitIds"].append("D")
    return dict(case=case, findings=audit(case))


def build():
    train, validation, _ = split(2000)
    seed = 73
    return dict(sourceSeed=42, seed=seed,
                trials=[evaluate(train, validation, s, seed)
                        for s in ("Reference", "Bias", "Shift", "Noise")],
                sandbox=[sandbox(i) for i in range(16)])


if __name__ == "__main__":
    Path("src/quality/reference.json").write_text(json.dumps(build(), indent=1) + "\n")
