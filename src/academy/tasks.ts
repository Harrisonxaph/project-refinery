export const tasks = [
  {
    name: "Parcel weights",
    field: "kg",
    rule: "Keep weights above zero. A missing or non-positive weight is invalid.",
    values: [2, null, 0, 4],
    answer: "2",
    reason: "Only 2 and 4 are positive.",
  },
  {
    name: "Library loans",
    field: "days",
    rule: "Keep loan lengths from 0 to 30 days, including both ends. Missing lengths are unknown.",
    values: [30, 31, 0, null, 5],
    answer: "3",
    reason: "30, 0 and 5 are valid. The upper limit includes 30.",
  },
  {
    name: "Solar output",
    field: "watts",
    rule: "Keep the first valid reading per ID. Zero or more watts is valid. A missing or negative reading must leave the ID available for a later valid reading.",
    values: [null, 0, 7, 4],
    answer: "2",
    reason:
      "A starts missing, then records 0. Skip its next reading of 7. B contributes 4.",
  },
];
export const ids = ["A", "A", "A", "B"];
type Value = number | null;
export function rows(task: number, values: Value[], names: string[] = ids) {
  return values.map((v, i) => ({
    id: task === 2 ? names[i] : String.fromCharCode(65 + i),
    [tasks[task].field]: v,
  }));
}
export function cases(task: number) {
  return [
    rows(task, tasks[task].values),
    [],
    rows(task, [null, -1, null], ["X", "Y", "Z"]),
    rows(task, [0, 30, 31, -1, 1], ["X", "Y", "X", "Z", "Z"]),
    rows(task, [12, 12, 0, null, 29, 30], ["P", "Q", "P", "R", "Q", "R"]),
    rows(task, [-4, null, 35, 0, 2], ["M", "M", "M", "N", "M"]),
  ];
}
export function expected(task: number, input: ReturnType<typeof rows>) {
  const seen = new Set<string>(),
    out: number[] = [];
  for (const r of input) {
    const v = r[tasks[task].field];
    if (
      typeof v !== "number" ||
      (task === 0 ? v <= 0 : v < 0) ||
      (task === 1 && v > 30) ||
      (task === 2 && seen.has(r.id))
    )
      continue;
    seen.add(r.id);
    out.push(v);
  }
  return out;
}
export const literal = (value: unknown) =>
  JSON.stringify(value).replaceAll("null", "None");
export const faults = [
  [
    "A missing weight becomes zero.",
    "Unknown becomes a measurement",
    "Two deliveries merge",
  ],
  [
    "A filter keeps only days above zero.",
    "Duplicate IDs get through",
    "Same-day loans disappear",
  ],
  [
    "A filter marks IDs as seen before checking the reading.",
    "A missing first reading hides a valid one",
    "Zero becomes negative",
  ],
];
export const diagnosis = [1, 2, 1];
