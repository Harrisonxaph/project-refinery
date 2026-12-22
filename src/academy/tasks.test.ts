import { expect, it } from "vitest";
import { tasks, cases, expected } from "./tasks";
import { readEvidence } from "../store";
it.each([0, 1, 2])(
  "checks the sample and five separate batches for task %i",
  (task) => {
    const inputs = cases(task);
    const before = structuredClone(inputs);
    expect(inputs).toHaveLength(6);
    const outputs = inputs.map((input) => expected(task, input));
    expect(outputs[0]).toEqual(
      [
        [2, 4],
        [30, 0, 5],
        [0, 4],
      ][task],
    );
    expect(outputs[0]).toHaveLength(Number(tasks[task].answer));
    expect(outputs[1]).toEqual([]);
    expect(outputs[2]).toEqual([]);
    expect(inputs).toEqual(before);
  },
);
it("keeps the first valid reading even when zero and preserves order", () => {
  expect(expected(2, cases(2)[3])).toEqual([0, 30, 1]);
  expect(expected(2, cases(2)[4])).toEqual([12, 12, 30]);
});
it("preserves retry evidence and rejects relabelled guided work", () => {
  const attempt = {
    station: 14,
    mode: "Guided",
    answer: "def prepare(rows): return []",
    fault: "1",
    prediction: "2",
    correct: false,
    date: new Date().toISOString(),
  };
  const history = [attempt, { ...attempt, correct: true }];
  expect(readEvidence(JSON.stringify(history))).toEqual(history);
  for (const change of [
    { mode: "Independent" },
    { fault: "0" },
    { station: 16 },
    { answer: "" },
  ]) {
    expect(() =>
      readEvidence(JSON.stringify([{ ...attempt, ...change }])),
    ).toThrow();
  }
});
