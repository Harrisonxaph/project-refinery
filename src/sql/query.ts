import lab from "./lab.json";
export const { fixtures, trials } = lab;
export type Trial = (typeof trials)[number];
export type Row = Record<string, string | number | null>;
export function fixture(t: Trial) {
  return fixtures.find((f) => f.fault === t.fault)!;
}
export function agrees(actual: Row[], expected: Row[]) {
  return (
    actual.length === expected.length &&
    expected.every((row, i) => {
      const keys = Object.keys(row);
      return (
        Object.keys(actual[i]).length === keys.length &&
        keys.every((k) => {
          const a = actual[i][k],
            b = row[k];
          return typeof a === "number" && typeof b === "number"
            ? Math.abs(a - b) <= 1e-10
            : a === b;
        })
      );
    })
  );
}
export function audit(t: Trial, rows: Row[]) {
  const f = fixture(t);
  const input = f.deliveries.filter(
    (r) => r.part === "train" && r.km >= t.minimum,
  );
  const missing = input.filter((r) => r.route === null).length;
  const counts = new Map<string, number>();
  for (const row of rows)
    if (typeof row.id === "string")
      counts.set(row.id, (counts.get(row.id) ?? 0) + 1);
  const repeated = [...counts].filter(([, n]) => n > 1).map(([id]) => id);
  const blocked = f.routes.filter((r) => r.part !== "train").length;
  return {
    input: input.length,
    missing,
    repeated,
    blocked,
    lost: t.task === "Join" ? input.length - counts.size : 0,
  };
}
