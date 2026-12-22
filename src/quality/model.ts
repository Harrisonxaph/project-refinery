import data from "./reference.json";
export const { trials, sandbox } = data;
export type Case = (typeof sandbox)[number]["case"];
export const tests = ["id", "route", "future", "fit"] as const;
export type Test = (typeof tests)[number];
export function audit(c: Case) {
  const findings: Partial<Record<Test, string[]>> = {};
  for (const key of ["id", "route"] as const) {
    const train = new Set(c.train.map((r) => r[key]));
    const common = [
      ...new Set(c.validation.map((r) => r[key]).filter((x) => train.has(x))),
    ].sort();
    if (common.length) findings[key] = common;
  }
  const late = c.fields
    .filter((f) => f.available !== "departure")
    .map((f) => f.name);
  if (late.length) findings.future = late;
  const outside = [
    ...new Set(c.fitIds.filter((id) => !c.train.some((r) => r.id === id))),
  ].sort();
  if (outside.length) findings.fit = outside;
  return findings;
}
export function weighted(index: number) {
  const groups = trials[index].groups;
  return (
    groups.reduce((n, g) => n + g.validation * g.MAE, 0) /
    groups.reduce((n, g) => n + g.validation, 0)
  );
}
export function loadTrials(): number[] {
  try {
    const list = JSON.parse(localStorage.getItem("quality1") || "[]");
    if (
      Array.isArray(list) &&
      list.every((i) => Number.isInteger(i) && trials[i])
    )
      return list;
  } catch {}
  return [];
}
