import { it, expect } from "vitest";
import { predict, rows, runs, cost } from "./inference";
for (const run of runs)
  it(run.name + " replays each Python prediction", () => {
    expect(cost(run)).toBeGreaterThan(0);
    expect(run.predictions).toHaveLength(400);
    rows.forEach((r, i) => {
      const { steps, value } = predict(run, r);
      expect(Math.abs(value - run.predictions[i])).toBeLessThan(1e-9);
      if (run.nodes.length)
        expect(steps.length - 1).toBeLessThanOrEqual(
          Number(run.name.split(" ")[1]),
        );
    });
  });
