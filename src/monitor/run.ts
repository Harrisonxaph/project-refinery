import data from "./v1.json";
export const changes = ["Original", "Negative", "Offset"] as const;
export type Change = (typeof changes)[number];
const mean = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length;
const group = (km: number) => Number(km >= 25);
export function run(change: Change) {
  const { train, check } = data;
  const model = [0, 1].map((i) =>
    mean(train.filter((r) => group(r.km) === i).map((r) => r.minutes)),
  );
  const distances = check.map((r, i) =>
    change === "Negative" && !i ? -1 : r.km + (change === "Offset" ? 20 : 0),
  );
  const shift = mean(distances) - mean(train.map((r) => r.km));
  if (distances.some((k) => k < 0)) return { change, distances, result: null };
  const guesses = distances.map((k) => model[group(k)]);
  const result = {
    model,
    shift,
    alert: Math.abs(shift) > 10,
    guesses,
    mae: mean(guesses.map((v, i) => Math.abs(v - check[i].minutes))),
  };
  return { change, distances, result };
}
export function verified(change: Change) {
  const expected = data.results[change],
    actual = run(change).result;
  if (!expected || !actual) return actual === expected;
  const close = (a: number, b: number) => Math.abs(a - b) < 1e-9;
  return (
    expected.alert === actual.alert &&
    close(expected.shift, actual.shift) &&
    close(expected.mae, actual.mae) &&
    (["model", "guesses"] as const).every(
      (k) =>
        actual[k].length === expected[k].length &&
        actual[k].every((v, i) => close(v, expected[k][i])),
    )
  );
}
export function bundle(change: Change) {
  return { reference: data, replay: run(change) };
}
export function restore(value: unknown): Change {
  const change = (value as ReturnType<typeof bundle>)?.replay?.change;
  if (
    !changes.includes(change) ||
    JSON.stringify(value) !== JSON.stringify(bundle(change)) ||
    !verified(change)
  )
    throw Error("Invalid replay");
  return change;
}
