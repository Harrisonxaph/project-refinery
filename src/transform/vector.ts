import data from "./reference.json";
export const modes = ["Raw", "Standard", "Min–max"];
export const rows = data.records;
export const train = rows.slice(0, data.train);
export const levels = [...new Set(train.map((r) => r.vehicle))].sort();
export function fit(x: number[], mode: string) {
  const mean = x.reduce((a, b) => a + b, 0) / x.length;
  const min = Math.min(...x);
  const std = Math.sqrt(x.reduce((a, v) => a + (v - mean) ** 2, 0) / x.length);
  if (mode === "Standard") return { offset: mean, width: std };
  if (mode === "Min–max") return { offset: min, width: Math.max(...x) - min };
  return { offset: 0, width: 1 };
}
export function transform(mode: string, encode: boolean, constant = false) {
  const distances = rows.map((r) => (constant ? 8 : r.km));
  const { offset, width } = fit(distances.slice(0, data.train), mode);
  return {
    offset,
    width,
    vector: distances.map((x) => (x - offset) / (width || 1)),
    flags: rows.map((r) =>
      encode ? levels.map((name) => Number(name === r.vehicle)) : [],
    ),
  };
}
