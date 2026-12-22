import { it, expect } from "vitest";
import {
  baseline,
  derive,
  select,
  pair,
  groups,
  records,
  report,
} from "./model";
import ref from "./reference.json";
it("matches NumPy over all hours and nontrivial interactions", () => {
  expect(ref.probes).toHaveLength(24);
  ref.probes.forEach((r, hour) => {
    const v = derive({ hour, km: hour + 1, traffic: hour * 4 });
    expect(v.hour_sin).toBeCloseTo(r.hour_sin, 12);
    expect(v.hour_cos).toBeCloseTo(r.hour_cos, 12);
    expect(v.traffic_km).toBeCloseTo(r.traffic_km, 12);
    expect(v.hour_sin ** 2 + v.hour_cos ** 2).toBeCloseTo(1, 12);
  });
});
it("compares only one feature group for every configuration", () => {
  for (const focus of groups)
    for (const cycle of [true, false])
      for (const interaction of [true, false]) {
        const p = { ...baseline, focus, cycle, interaction };
        const { off, on, fixed } = pair(p);
        expect(off.groups.includes(fixed)).toBe(p[fixed]);
        expect(on.groups.includes(fixed)).toBe(p[fixed]);
        expect(off.groups).not.toContain(focus);
        expect(on.groups).toContain(focus);
        expect(select(select(p, focus), focus)).toEqual(p);
      }
});
it("rejects unavailable features and preserves original inputs", () => {
  const snapshot = structuredClone(records[0]);
  for (const name of ["minutes", "speed", "minutes_per_km", "unknown"])
    expect(() => select(baseline, name)).toThrow();
  expect(report(baseline).record).not.toHaveProperty("minutes");
  expect(records[0]).toEqual(snapshot);
});
