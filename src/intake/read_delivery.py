import csv
import io
import json
import re
from datetime import date


def parse(raw, kind):
    text = raw.decode("utf-8-sig")
    fields = {"id", "route", "date", "km", "minutes"}
    if kind == "csv":
        reader = csv.reader(io.StringIO(text, newline=""), strict=True)
        header = next(reader)
        if len(header) != 5 or set(header) != fields:
            raise ValueError("Check column names")
        rows = [dict(zip(header, cells, strict=True)) for cells in reader]
    else:
        rows = json.loads(text)
    if not isinstance(rows, list) or not rows:
        raise ValueError("Expected records")
    for number, row in enumerate(rows, 1):
        if not isinstance(row, dict) or set(row) != fields:
            raise ValueError(f"Record {number} needs five fields")
        for key in ("id", "route", "date"):
            if not isinstance(row[key], str) or not row[key].strip():
                raise ValueError(f"Check {key} in record {number}")
        if date.fromisoformat(row["date"]).isoformat() != row["date"]:
            raise ValueError("Use YYYY-MM-DD")
        for key in ("km", "minutes"):
            if not re.fullmatch(r"[0-9]+(?:\.[0-9]+)?", str(row[key])):
                raise ValueError(f"Check {key} in record {number}")
            row[key] = float(row[key])
            if not 0 < row[key] < float("inf"):
                raise ValueError("Use positive numbers")
    return rows
