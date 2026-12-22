import { it, expect } from "vitest";
import { manifest, restore } from "./manifest";
import reference from "./reference.json";
it("replays Python uncertainty measurements and round-trips both conditions", () => {
  reference.forEach((r, i) => {
    for (const n of [1, 5, 10]) {
      const m = manifest(i, n);
      expect(restore(JSON.parse(JSON.stringify(m)))).toEqual(m);
      if (n === 1) expect(m.summary.spread).toBeNull();
      if (n === 10) {
        expect(m.summary.average).toBeCloseTo(r.summary.average, 12);
        expect(m.summary.spread).toBeCloseTo(r.summary.spread!, 12);
      }
    }
  });
});
it("rejects incompatible or modified imports before restore", () => {
  const r = manifest(0, 10);
  for (const key of ["data", "model", "format", "split"])
    expect(() => restore({ ...r, [key]: "changed" })).toThrow(/Incompatible/);
  for (const v of [
    null,
    {},
    { ...r, change: "unknown" },
    { ...r, pairs: [] },
    { ...r, pairs: [...r.pairs].reverse() },
    { ...r, summary: { ...r.summary, low: 100 } },
  ])
    expect(() => restore(v)).toThrow();
});
