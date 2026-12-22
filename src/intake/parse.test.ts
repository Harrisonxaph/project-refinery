import { it, expect } from "vitest";
import { inspect, sample, audit } from "./parse";
import reference from "./reference.json";
import csv from "./sample.csv?raw";
const file = (body: string, name = "file.csv") => new File([body], name);
it("matches Python including leading zeros, quoted comma, BOM and CRLF", async () => {
  for (const f of [
    sample(0),
    sample(1),
    file("\ufeff" + csv.replaceAll("\n", "\r\n")),
  ]) {
    const bytes = await f.arrayBuffer(),
      data = await inspect(f);
    expect(data.rows).toEqual(reference);
    expect(data.counts).toEqual([7, 2, 1]);
    expect(data.issues).toEqual([]);
    expect(await data.file.arrayBuffer()).toEqual(bytes);
  }
});
it("reports recoverable sample failures", async () => {
  for (const [i, reason] of [
    "6 cells",
    "id needs",
    "UTF-8",
    "minutes needs",
  ].entries())
    await expect(inspect(sample(i + 2))).rejects.toThrow(reason);
  expect((await inspect(sample(6))).issues.join()).toContain("Shared route");
});
it("blocks split leakage and unordered records", () => {
  for (const patch of [
    { date: reference[6].date },
    { date: reference[1].date },
    { route: reference[0].route },
    { id: reference[0].id },
  ]) {
    const rows = structuredClone(reference);
    Object.assign(rows[7], patch);
    expect(audit(rows).issues.length).toBeGreaterThan(0);
  }
  expect(audit(reference.slice(0, 4)).issues.length).toBeGreaterThan(0);
});
it("rejects bad headers, quoting, dates, format, size and shape", async () => {
  for (const f of [
    file(csv.replace("km", "id")),
    file(csv.replace("2025-01-01", "2025-02-30")),
    file(csv.replace('A"', "A")),
    file("", "x.json"),
    file("{}", "x.json"),
    file("[null]", "x.json"),
    file(csv, "x.bin"),
    file("x".repeat(524289)),
  ])
    await expect(inspect(f)).rejects.toThrow();
});
