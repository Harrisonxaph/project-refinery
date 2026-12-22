import Papa from "papaparse";
import csv from "./sample.csv?raw";
import json from "./reference.json?raw";
export const columns = ["id", "route", "date", "km", "minutes"] as const;
export type Delivery = {
  id: string;
  route: string;
  date: string;
  km: number;
  minutes: number;
};
export const examples = [
  "CSV sample",
  "JSON sample",
  "Broken line",
  "Missing field",
  "Wrong encoding",
  "Mixed types",
  "Shared route",
];
export function sample(i: number) {
  const lines = csv.trimEnd().split("\n");
  if (i === 2) lines[3] += ",extra";
  if (i === 3) lines[3] = lines[3].replace(/^[^,]+/, "");
  if (i === 5) lines[3] = lines[3].replace(/,[^,]+$/, ",late");
  if (i === 6) lines[8] = lines[8].replace(/,[^,]+,/, ",R006,");
  const bytes = new TextEncoder().encode(
    i === 1 ? json : lines.join("\n") + "\n",
  );
  if (i === 4) bytes[0] = 255;
  return new File([bytes], i === 1 ? "sample.json" : examples[i] + ".csv");
}
function readCsv(text: string) {
  const { data, errors } = Papa.parse<string[]>(
    text.replace(/(\r\n|\n|\r)$/, ""),
    { delimiter: ",", skipEmptyLines: false },
  );
  if (errors.length)
    throw Error(
      "Malformed CSV near record " +
        (errors[0].row ?? 1) +
        ". Check closing quotes.",
    );
  const [header, ...rows] = data;
  if (header?.length !== 5 || !columns.every((k) => header.includes(k)))
    throw Error("Use five comma-separated headers: " + columns.join(", "));
  return rows.map((cells, i) => {
    if (cells.length !== 5)
      throw Error(
        `Record ${i + 1} has ${cells.length} cells. Expect 5. Quote commas inside text.`,
      );
    return Object.fromEntries(header.map((k, n) => [k, cells[n]]));
  });
}
function convert(row: Record<string, unknown>, index: number): Delivery {
  const fail = (why: string): never => {
    throw Error("Record " + (index + 1) + " · " + why);
  };
  if (
    !row ||
    typeof row !== "object" ||
    Object.keys(row).length !== 5 ||
    !columns.every((k) => Object.hasOwn(row, k))
  )
    fail("Expected id, route, date, km and minutes.");
  function label(k: string) {
    const value = row[k];
    if (typeof value !== "string" || !value.trim())
      return fail(
        k + " needs non-empty text. Keep identifiers in quotes in JSON.",
      );
    return value;
  }
  function number(k: string) {
    const v = row[k];
    if (
      (typeof v !== "number" && typeof v !== "string") ||
      !/^\d+(\.\d+)?$/.test(String(v)) ||
      !Number.isFinite(+v) ||
      +v <= 0
    )
      return fail(
        k + " needs a positive decimal without units. Check the source value.",
      );
    return +v;
  }
  const date = label("date");
  if (
    !/^(?!0000)\d{4}-\d\d-\d\d$/.test(date) ||
    isNaN(Date.parse(date)) ||
    new Date(date).toISOString().slice(0, 10) !== date
  )
    fail("Use a real date in YYYY-MM-DD format.");
  return {
    id: label("id"),
    route: label("route"),
    date,
    km: number("km"),
    minutes: number("minutes"),
  };
}
export function audit(rows: Delivery[]) {
  const n = rows.length,
    a = Math.floor((n * 7) / 10),
    b = Math.floor((n * 9) / 10);
  const groups = rows.map((_, i) =>
    i < a ? "Train" : i < b ? "Validation" : "Test",
  );
  const issues = new Set<string>(),
    ids = new Set<string>(),
    routes = new Map<string, string>();
  if (n < 10) issues.add("Supply at least 10 records for the split preview.");
  rows.forEach((r, i) => {
    const id = r.id.trim(),
      route = r.route.trim();
    if (ids.has(id)) issues.add("Repeated ID · check the source for copies.");
    ids.add(id);
    if (routes.has(route) && routes.get(route) !== groups[i])
      issues.add("Shared route · keep related deliveries in one partition.");
    routes.set(route, groups[i]);
    if (i && r.date < rows[i - 1].date)
      issues.add("Supply rows in chronological order.");
    if (i && (i === a || i === b) && r.date === rows[i - 1].date)
      issues.add("A day crosses a boundary. Keep whole days together.");
  });
  return { groups, issues: [...issues], counts: [a, b - a, n - b] };
}
export async function inspect(file: File) {
  if (file.size > 512 * 1024)
    throw Error("Choose a file up to 512 KiB for this local exercise.");
  const kind = file.name.split(".").pop()?.toLowerCase();
  if (kind !== "csv" && kind !== "json")
    throw Error("Choose a .csv or .json file.");
  const raw = await file.arrayBuffer();
  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(raw);
  } catch {
    throw Error("Invalid UTF-8. Re-export the source as UTF-8 and retry.");
  }
  let cells;
  if (kind === "csv") cells = readCsv(text);
  else
    try {
      cells = JSON.parse(text);
    } catch {
      throw Error("Malformed JSON. Check quotes, commas and brackets.");
    }
  if (!Array.isArray(cells) || !cells.length)
    throw Error("Supply a non-empty list of delivery records.");
  const rows = cells.map(convert);
  return { file, kind, rows, cells, ...audit(rows) };
}
export type Preview = Awaited<ReturnType<typeof inspect>>;
