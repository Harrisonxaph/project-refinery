"""Write a tiny independent ingestion exercise and Python reference output."""
import csv
import json
from pathlib import Path
from generate import source
from src.intake.read_delivery import parse

folder = Path("src/intake")
fields = ["id", "route", "date", "km", "minutes"]
sample = [{k: row[k] for k in fields} for row in list(source(200, 73))[::20]]
for i, row in enumerate(sample):
    row["id"] = f"{i+1:03}"
sample[0]["route"] = "North, A"
with (folder / "sample.csv").open("w", newline="") as output:
    writer = csv.DictWriter(output, fields, lineterminator="\n")
    writer.writeheader()
    writer.writerows(sample)
(folder / "reference.json").write_text(json.dumps(parse(
    (folder / "sample.csv").read_bytes(), "csv"), indent=2) + "\n")
