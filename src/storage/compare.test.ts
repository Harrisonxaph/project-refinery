import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { compare, parseCSV } from "./compare";
import profile from "./profile.json";

it.each(profile.samples)(
  "checks all $rows rows against Python files",
  async ({ rows, nulls, example }) => {
    const file = (ext: string) =>
      Uint8Array.from(
        readFileSync("src/storage/files/delivery-" + rows + "." + ext),
      ).buffer;
    const csv = file("csv"),
      parquet = file("parquet");
    expect(parseCSV(csv, false).slice(0, 2)).toEqual(example);
    for (const guess of [false, true]) {
      const result = await compare(csv, parquet, guess, rows);
      expect(result).toMatchObject({
        changes: guess ? rows : 0,
        missing: nulls,
        rows,
        guess,
      });
    }
    await expect(compare(csv, parquet, false, rows + 1)).rejects.toThrow(
      "row count",
    );
  },
);
it("rejects broken files", async () => {
  const empty = new ArrayBuffer(0);
  expect(() => parseCSV(empty, false)).toThrow();
  await expect(
    compare(
      Uint8Array.from(readFileSync("src/storage/files/delivery-12.csv")).buffer,
      empty,
      false,
      12,
    ),
  ).rejects.toThrow();
});
