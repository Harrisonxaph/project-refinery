import { it, expect } from "vitest";
import data from "./data.json";
import { processRows } from "./pipeline";
import { readEvidence } from "./store";
for (const set of data.sets)
  it(
    "preserves source, occurrence identity and Python counts " + set.size,
    () => {
      const snapshot = JSON.stringify(set);
      for (const on of [false, true]) {
        const rows = processRows(set, on);
        expect(rows.filter((r) => r.kept)).toHaveLength(
          set.traces[Number(on)].count,
        );
        expect(rows.filter((r) => r.duplicate).map((r) => r.record.id)).toEqual(
          set.copies,
        );
        expect(rows.filter((r) => !r.duplicate).map((r) => r.record)).toEqual(
          set.train,
        );
        expect(rows[set.train.length].record).not.toBe(rows[0].record);
        expect(rows[set.train.length].record).toEqual(rows[0].record);
        expect(Object.isFrozen(rows[0].record)).toBe(true);
      }
      expect(JSON.stringify(set)).toBe(snapshot);
    },
  );
it("rejects malformed records", () => {
  for (const raw of ["[{}]", "null", "no"])
    expect(() => readEvidence(raw)).toThrow();
});
import { intakeNotes } from "./lesson";
it("explains each intake line", () =>
  expect(intakeNotes).toHaveLength(data.intake.trim().split("\n").length));
