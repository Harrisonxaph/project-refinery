import data from "./data.json";
export type Dataset = (typeof data.sets)[number];
export function processRows(set: Dataset, enabled: boolean) {
  const originals = new Map(set.train.map((r) => [r.id, Object.freeze(r)]));
  const input = [
    ...set.train,
    ...set.copies.map((id) => ({ ...originals.get(id)! })),
  ];
  const seen = new Set<string>();
  return input.map((record, i) => {
    const duplicate = seen.has(record.id);
    seen.add(record.id);
    return { record, row: i + 1, duplicate, kept: !enabled || !duplicate };
  });
}
