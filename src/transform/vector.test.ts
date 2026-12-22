import { it, expect } from "vitest";
import { transform, levels, rows, train } from "./vector";
import data from "./reference.json";
for (const r of data.trials)
  it(r.mode + " with indicators " + r.encode, () => {
    const snapshot = JSON.stringify(rows);
    const out = transform(r.mode, r.encode);
    expect(out.offset).toBeCloseTo(r.offset, 11);
    expect(out.width).toBeCloseTo(r.width, 11);
    expect(levels).toEqual(r.levels);
    const vector = data.trials.find(
      (t) => t.mode === r.mode && !t.encode,
    )!.vector;
    expect(vector).toHaveLength(rows.length);
    out.vector.forEach((n, i) => expect(n).toBeCloseTo(vector[i], 11));
    if (r.encode) expect(out.flags).toEqual(r.flags);
    else expect(out.flags.every((a) => a.length === 0)).toBe(true);
    expect(JSON.stringify(rows)).toBe(snapshot);
  });
it("keeps unknowns outside fit and safely centres constant values", () => {
  expect(train).toHaveLength(140);
  const out = transform("Min–max", true);
  expect(out.vector.at(-1)!).toBeGreaterThan(1);
  expect(out.flags.at(-1)).toEqual([0, 0]);
  for (const mode of ["Standard", "Min–max"]) {
    const result = transform(mode, false, true);
    expect(result.width).toBe(0);
    expect(result.vector.every((x) => x === 0)).toBe(true);
  }
});
