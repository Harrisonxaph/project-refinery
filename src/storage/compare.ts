import { parquetReadObjects } from "hyparquet";
import Papa from "papaparse";

export const columns = ["id", "kg", "stops", "vehicle", "minutes"] as const;
export type RecordValues = Record<(typeof columns)[number], unknown>;
export function parseCSV(csv: ArrayBuffer, guess: boolean) {
  const parsed = Papa.parse<string[]>(
    new TextDecoder("utf-8", { fatal: true }).decode(csv),
    { delimiter: ",", skipEmptyLines: true },
  );
  const [header, ...records] = parsed.data;
  if (parsed.errors.length || header?.join(",") !== columns.join(","))
    throw Error("Unexpected CSV structure");
  return records.map((cells) => {
    if (cells.length !== columns.length) throw Error("Missing cells");
    const [id, kg, stops, vehicle, minutes] = cells;
    return {
      id: guess ? Number(id) : id,
      kg: kg === "" ? null : Number(kg),
      stops: Number(stops),
      vehicle,
      minutes: Number(minutes),
    };
  });
}
export async function compare(
  csv: ArrayBuffer,
  parquet: ArrayBuffer,
  guess: boolean,
  count: number,
) {
  const start = performance.now();
  const left = parseCSV(csv, guess);
  const middle = performance.now();
  const right = await parquetReadObjects({ file: parquet });
  const end = performance.now();
  if (left.length !== count || right.length !== count)
    throw Error("Unexpected row count");
  let changes = 0,
    missing = 0;
  for (let i = 0; i < count; i++) {
    const a = left[i],
      b = right[i];
    if (a.kg === null) missing++;
    for (const key of columns) if (a[key] !== b[key]) changes++;
  }
  return {
    changes,
    missing,
    csvMs: middle - start,
    parquetMs: end - middle,
    rows: count,
    guess,
  };
}
export type Live = Awaited<ReturnType<typeof compare>>;
