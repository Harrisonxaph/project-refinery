import reference from "./reference.json";
type Pair = (typeof reference)[number]["pairs"][number];
export type Run = ReturnType<typeof manifest>;
export const changes = ["Repeated examples", "Mixed-up answers"];
export function summarise(pairs: Pair[]) {
  const differences = pairs.map((p) => p.after - p.before);
  const average = differences.reduce((a, b) => a + b, 0) / pairs.length;
  const spread =
    pairs.length === 1
      ? null
      : Math.sqrt(
          differences.reduce((s, d) => s + (d - average) ** 2, 0) /
            (pairs.length - 1),
        );
  return {
    average,
    spread,
    low: Math.min(...differences),
    high: Math.max(...differences),
  };
}
export function manifest(index: number, count: number) {
  const source = reference[index];
  if (!source || ![1, 5, 10].includes(count))
    throw Error("Choose 1, 5 or 10 comparisons.");
  const pairs = source.pairs.slice(0, count);
  return { ...source, pairs, summary: summarise(pairs) };
}
export function restore(raw: unknown): Run {
  if (!raw || typeof raw !== "object")
    throw Error("Choose an exported comparison.");
  const candidate = raw as Run;
  for (const key of ["format", "data", "split", "model"] as const) {
    if (reference[0][key] !== candidate[key])
      throw Error(
        "Incompatible " +
          key +
          " version. Start a new comparison with the current settings.",
      );
  }
  if (!Array.isArray(candidate.pairs)) throw Error("Missing measurements.");
  const run = manifest(
    reference.findIndex((r) => r.change === candidate.change),
    candidate.pairs.length,
  );
  const close = (x: number | null, y: unknown) =>
    x === null ? y === null : typeof y === "number" && Math.abs(x - y) <= 1e-9;
  if (
    !run.pairs.every((p, i) => {
      const q = candidate.pairs[i];
      return (
        q &&
        p.seed === q.seed &&
        close(p.before, q.before) &&
        close(p.after, q.after)
      );
    }) ||
    !(["average", "low", "high", "spread"] as const).every((k) =>
      close(run.summary[k], candidate.summary?.[k]),
    )
  )
    throw Error("The measurements or summary do not match the recorded runs.");
  return run;
}
