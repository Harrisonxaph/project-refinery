import * as duckdb from "@duckdb/duckdb-wasm";
import wasm from "@duckdb/duckdb-wasm/dist/duckdb-mvp.wasm?url";
import worker from "@duckdb/duckdb-wasm/dist/duckdb-browser-mvp.worker.js?url";
import { fixture, type Row, type Trial } from "./query";

// Only internal, versioned fixtures reach the SQL builder.
function values(rows: Row[], fields: string[]) {
  return rows
    .map(
      (r) =>
        "(" +
        fields
          .map((k) => {
            const v = r[k];
            return v === null
              ? "NULL"
              : typeof v === "string"
                ? "'" + v.replaceAll("'", "''") + "'"
                : String(v);
          })
          .join(",") +
        ")",
    )
    .join(",");
}
export async function start() {
  // DuckDB's initializer can remain pending after a failed worker fetch.
  // Fetch explicitly so a missing offline asset reaches the retry UI.
  const response = await fetch(wasm);
  if (!response.ok) throw new Error("DuckDB module unavailable");
  const binary = await response.blob();
  const thread = new Worker(worker);
  const url = URL.createObjectURL(binary);
  const db = new duckdb.AsyncDuckDB(new duckdb.VoidLogger(), thread);
  try {
    await db.instantiate(url);
  } catch (error) {
    thread.terminate();
    throw error;
  } finally {
    URL.revokeObjectURL(url);
  }
  return db;
}
export async function execute(
  db: duckdb.AsyncDuckDB,
  t: Trial,
): Promise<Row[]> {
  const conn = await db.connect();
  try {
    const f = fixture(t);
    await conn.query(`CREATE TEMP TABLE deliveries(id VARCHAR,km DOUBLE,route VARCHAR,vehicle VARCHAR,part VARCHAR);
 INSERT INTO deliveries VALUES ${values(f.deliveries, ["id", "km", "route", "vehicle", "part"])};
 CREATE TEMP TABLE routes(route VARCHAR,zone VARCHAR,part VARCHAR);
 INSERT INTO routes VALUES ${values(f.routes, ["route", "zone", "part"])};`);
    const result = await conn.query(t.sql);
    return result.toArray().map((r) => r.toJSON());
  } finally {
    await conn.close();
  }
}
