"""Generate M6 paired trials and reference vectors. Never score the final test."""
import json
from pathlib import Path

from generate import split
from src.features.engineering import design, evaluate


def build():
    train, validation, _ = split(2000)
    groups = [[], ["cycle"], ["interaction"], ["cycle", "interaction"]]
    trials = [dict(groups=g, **evaluate(train, validation, g)) for g in groups]
    probes = [dict(hour=h, km=h+1, traffic=h*4, kg=1, stops=1) for h in range(24)]
    derived = design(probes, groups[-1])[["hour_sin", "hour_cos", "traffic_km"]]
    return dict(seed=42, training=len(train), validation=len(validation), trials=trials,
                probes=derived.to_dict("records"))


if __name__ == "__main__":
    Path("src/features/reference.json").write_text(json.dumps(build(), indent=1) + "\n")
