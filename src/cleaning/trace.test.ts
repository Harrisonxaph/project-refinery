import { expect, it } from "vitest";
import data from "./traces.json";
import source from "../data.json";
const train = source.sets[0].train;
it("matches the original clean Factory fit", () => {
  const { errors, ...metrics } = source.sets[0].traces[1];
  expect(data.baseline).toEqual(metrics);
});
for (const c of data.cases)
  it(c.problem + " preserves row trace and repair counts", () => {
    const impacted = new Set(c.log.map((r) => r.id));
    expect(impacted.size).toBe(70);
    const distances = train
      .filter((r) => !impacted.has(r.id))
      .map((r) => r.km)
      .sort((a, b) => a - b);
    for (const run of c.runs) {
      expect(run.count).toBe(c.count - (run.method === "Drop" ? 70 : 0));
      expect(run.values.length).toBe(run.method === "Drop" ? 0 : 70);
      if (run.method === "Median")
        expect(run.fill).toBe((distances[664] + distances[665]) / 2);
      c.log.forEach((r, i) => {
        const original = train.find((v) => v.id === r.id)!;
        expect(r.before).toBe(c.key === "km" ? original.km : original.minutes);
        if (run.method === "Flag") expect(run.values[i]).toBe(r.damaged);
        if (run.method === "Median") expect(run.values[i]).toBe(run.fill);
        if (["Convert", "Correct label"].includes(run.method))
          expect(run.values[i]).toBeCloseTo(r.before, 9);
      });
    }
  });
