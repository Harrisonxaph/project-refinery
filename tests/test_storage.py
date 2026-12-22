from copy import deepcopy
import json
import unittest

import pyarrow as pa
import pyarrow.csv as csv

from storage import ROOT, SIZES, SEED, source, table, read, write


class StorageTest(unittest.TestCase):
    def test_files(self):
        report = json.loads((ROOT / "profile.json").read_text())
        self.assertEqual(report["seed"], SEED)
        self.assertEqual([s["rows"] for s in report["samples"]], list(SIZES))
        for sample in report["samples"]:
            n = sample["rows"]
            rows = list(source(n, SEED))
            before = deepcopy(rows)
            original = table(rows)
            self.assertEqual(before, rows)
            self.assertEqual(original.slice(0, 2).to_pylist(), sample["example"])
            self.assertEqual(original["kg"].null_count, sample["nulls"])
            self.assertEqual(original["kg"].is_null().to_pylist(), [i % 10 == 0 for i in range(n)])
            for kind in ("CSV", "Parquet"):
                payload = (ROOT / "files" / f"delivery-{n}.{kind.lower()}").read_bytes()
                self.assertEqual(payload, write(original, kind).to_pybytes())
                decoded = read(payload, kind, original.schema)
                self.assertTrue(decoded.equals(original))
                self.assertEqual(len(payload), sample[kind]["size"])
                self.assertEqual(decoded.get_total_buffer_size(), sample[kind]["memory"])
                self.assertGreater(sample[kind]["ms"], 0)

    def test_guessing(self):
        data = table(source(12, SEED))
        guessed = csv.read_csv(pa.BufferReader(write(data, "CSV")))
        self.assertEqual(data["id"][0].as_py(), "00001")
        self.assertEqual(guessed["id"][0].as_py(), 1)
