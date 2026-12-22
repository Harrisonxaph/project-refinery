import json
import unittest
from pathlib import Path
from src.intake.read_delivery import parse


class Ingestion(unittest.TestCase):
    raw = Path("src/intake/sample.csv").read_bytes()

    def test_formats(self):
        original = self.raw
        expected = Path("src/intake/reference.json").read_bytes()
        for data, kind in [(self.raw, "csv"), (expected, "json"),
                           (b"\xef\xbb\xbf" + self.raw.replace(b"\n", b"\r\n"), "csv")]:
            rows = parse(data, kind)
            self.assertEqual(rows, json.loads(expected))
            self.assertEqual(rows[0]["id"], "001")
            self.assertEqual(rows[0]["route"], "North, A")
        self.assertEqual(original, self.raw)

    def test_failures(self):
        for invalid in [b"\xff" + self.raw, self.raw.replace(b"001", b""),
                        self.raw.replace(b"47.4", b"late"), self.raw.replace(b"47.4", b"47,4")]:
            with self.assertRaises(ValueError):
                parse(invalid, "csv")
