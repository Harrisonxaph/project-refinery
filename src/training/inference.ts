import trace from "./trace.json";
import timing from "./timing.json";
export const { runs, rows } = trace;
export const fields = ["km", "kg", "traffic", "stops"] as const;
export type Run = (typeof runs)[number];
export type Input = Pick<(typeof rows)[number], (typeof fields)[number]>;
export type Trial = { model: number; row: number };
export const cost = (run: Run) =>
  timing.milliseconds[run.name as keyof typeof timing.milliseconds];
export function predict(run: Run, input: Input) {
  const steps: string[] = [];
  if (run.nodes.length) {
    let node = 0;
    while (true) {
      const [column, cut, left, right, value, n] = run.nodes[node];
      if (left < 0) {
        steps.push(
          `Leaf · mean of ${n} training deliveries = ${value.toFixed(3)} min`,
        );
        return { value, steps };
      }
      const key = fields[column],
        goLeft = Math.fround(input[key]) <= cut;
      steps.push(
        `${key} · ${input[key]} ${goLeft ? "≤" : ">"} ${Number(cut.toFixed(4))} → ${goLeft ? "left" : "right"}`,
      );
      node = goLeft ? left : right;
    }
  }
  let value = run.offset;
  steps.push(
    `${run.weights.length ? "Intercept" : "Training mean"} · ${value.toFixed(4)} min`,
  );
  run.weights.forEach((w, i) => {
    const key = fields[i],
      v = input[key];
    value += w * v;
    steps.push(`${key} · ${w.toFixed(4)} × ${v} = ${(w * v).toFixed(4)} min`);
  });
  return { value, steps };
}
export function report(t: Trial) {
  const run = runs[t.model],
    row = rows[t.row];
  return {
    seed: trace.seed,
    model: run.name,
    inputs: fields,
    training: run.training,
    validation: run.validation,
    fitMs: cost(run),
    repeats: timing.repeats,
    sklearn: timing.sklearn,
    delivery: row,
    ...predict(run, row),
  };
}
export function history(): Trial[] {
  try {
    const list = JSON.parse(localStorage.getItem("training1") || "[]");
    if (
      Array.isArray(list) &&
      list.every(
        (t) =>
          t &&
          Number.isInteger(t.model) &&
          runs[t.model] &&
          Number.isInteger(t.row) &&
          rows[t.row],
      )
    )
      return list;
  } catch {}
  return [];
}
