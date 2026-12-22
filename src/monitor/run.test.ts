import { expect, it } from "vitest";
import { bundle, changes, restore, run, verified } from "./run";
import data from "./v1.json";
it.each(changes)("rebuilds %s and verifies Python parity", (change) => {
  expect(verified(change)).toBe(true);
  expect(restore(structuredClone(bundle(change)))).toBe(change);
});
it("rejects changed inputs, scores and unknown versions", () => {
  const copy = () => structuredClone(bundle("Original"));
  const a = copy(),
    b = copy(),
    c = copy();
  a.reference.train[0].minutes++;
  b.replay.result!.mae++;
  c.reference.version = "older";
  for (const bad of [a, b, c, null]) expect(() => restore(bad)).toThrow();
});
it("keeps each intervention isolated and rolls back every guess", () => {
  const before = structuredClone(data);
  const baseline = run("Original");
  expect(run("Negative").result).toBeNull();
  const offset = run("Offset").result!;
  expect(offset.alert).toBe(true);
  expect(offset.model).toEqual(baseline.result!.model);
  expect(offset.shift - baseline.result!.shift).toBeCloseTo(20, 9);
  expect(run("Original")).toEqual(baseline);
  expect(data).toEqual(before);
});
