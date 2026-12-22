import { it, expect } from "vitest";
import { audit, trials, sandbox, tests, weighted } from "./model";
it("matches Python and all expected failures for every sandbox combination", () => {
  expect(sandbox).toHaveLength(16);
  sandbox.forEach((s, mask) => {
    const copy = structuredClone(s.case);
    expect(audit(s.case)).toEqual(s.findings);
    expect(Object.keys(audit(s.case))).toEqual(
      tests.filter((_, i) => mask & (1 << i)),
    );
    expect(s.case).toEqual(copy);
  });
});
it("computes audit findings from arbitrary IDs and availability", () => {
  const c = structuredClone(sandbox[0].case);
  c.validation[0].id = c.train[1].id;
  c.fitIds.push("Z");
  c.fields.push({ name: "receipt", available: "later" });
  expect(audit(c)).toEqual({ id: ["B"], fit: ["Z"], future: ["receipt"] });
});
it("reconstructs full MAE from validation-weighted means", () => {
  trials.forEach((t, i) => {
    expect(weighted(i)).toBeCloseTo(t.MAE, 12);
    expect(t.groups.reduce((n, g) => n + g.train, 0)).toBe(1000);
    expect(t.groups.reduce((n, g) => n + g.validation, 0)).toBe(200);
  });
});
