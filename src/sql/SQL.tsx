import { useEffect, useState } from "react";
import { tabs } from "../lesson";
import { download, save, type Evidence } from "../store";
import {
  agrees,
  audit,
  fixture,
  fixtures,
  trials,
  type Row,
  type Trial,
} from "./query";
import { start, execute } from "./engine";
import source from "./equivalent.py?raw";
import "./sql.css";

function Table({ rows, label }: { rows: Row[]; label: string }) {
  const keys = Object.keys(rows[0] ?? {});
  return (
    <table aria-label={label}>
      <thead>
        <tr>
          {keys.map((k) => (
            <th key={k}>{k}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>
            {keys.map((k) => (
              <td key={k}>
                {r[k] === null ? (
                  <em>NULL</em>
                ) : typeof r[k] === "number" ? (
                  Number(r[k].toFixed(4))
                ) : (
                  r[k]
                )}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
type Saved = { index: number; actual: Row[] };
function history(): Saved[] {
  try {
    const a = JSON.parse(localStorage.getItem("sql1") || "[]");
    if (
      Array.isArray(a) &&
      a.every(
        (s) =>
          s &&
          Number.isInteger(s.index) &&
          trials[s.index] &&
          Array.isArray(s.actual) &&
          s.actual.every((r: unknown) => r && typeof r === "object"),
      )
    )
      return a;
  } catch {}
  return [];
}
function Challenge({ assess }: { assess: (e: Evidence) => void }) {
  const [answer, mark] = useState(""),
    [mode, set] = useState("Guided"),
    [hint, show] = useState(false);
  const demo = trials.find(
    (t) => t.fault === "Duplicate key" && t.join === "left" && t.minimum === 0,
  )!;
  return (
    <>
      <h2>Predict the join size</h2>
      <p>
        Twelve deliveries each match one route. Four use R001. A second route
        entry appears for R001. How many rows will the left join return?
      </p>
      <select
        aria-label="Practice mode"
        value={mode}
        onChange={(e) => {
          set(e.target.value);
          show(false);
          mark("");
        }}
      >
        <option>Guided</option>
        <option>Independent</option>
      </select>
      <div className="actions">
        {["12", "13", "16"].map((a) => (
          <button
            key={a}
            disabled={!!answer}
            onClick={() => {
              mark(a);
              assess({
                station: 7,
                mode,
                prediction: a,
                answer: a,
                correct: +a === demo.expected.length,
                date: new Date().toISOString(),
              });
            }}
          >
            {a}
          </button>
        ))}
      </div>
      {mode === "Guided" && !answer && (
        <button onClick={() => show(true)}>Hint</button>
      )}
      {hint && !answer && (
        <p>
          Count matches for each delivery, not just the number of new lookup
          rows.
        </p>
      )}
      {answer && (
        <>
          <p role="status">
            {+answer === demo.expected.length
              ? "Correct."
              : "Count the four affected IDs again."}{" "}
            Recorded Pandas result · {demo.expected.length} rows. Eight
            deliveries match once and four match twice.
          </p>
          <p>
            Reproduce this with Join and Duplicate key. Restore Clean.
            Independently write SQL to count occurrences per delivery ID and
            return only IDs appearing more than once.
          </p>
          <button
            onClick={() => {
              mark("");
              show(false);
            }}
          >
            Retry
          </button>
        </>
      )}
    </>
  );
}
function Results({ t, rows }: { t: Trial; rows: Row[] }) {
  const a = audit(t, rows),
    same = agrees(rows, t.expected);
  return (
    <>
      <div role={same ? "status" : "alert"}>
        {same ? "Matches recorded Pandas" : "Mismatch with recorded Pandas"} ·{" "}
        {rows.length} rows
      </div>
      <div className="flow">
        <div>
          <small>Source</small>
          <strong>12</strong>
        </div>
        →
        <div>
          <small>Filtered</small>
          <strong>{a.input}</strong>
        </div>
        →
        <div>
          <small>Result</small>
          <strong>{rows.length}</strong>
        </div>
      </div>
      {t.task === "Join" && (
        <div className="join-log">
          {a.repeated.length > 0 && (
            <p>
              Repeated IDs · {a.repeated.join(", ")}. Multiple route matches
              give these deliveries extra weight.
            </p>
          )}
          {a.missing > 0 && (
            <p>
              Null route keys · {a.missing}. SQL equality cannot match two
              unknowns. A direct Pandas merge would pair the missing keys with
              East. Our reference removes empty lookup keys first.{" "}
              {t.join === "left"
                ? "The delivery stays with a NULL zone."
                : "The inner join excludes the delivery."}
            </p>
          )}
          {a.blocked > 0 && (
            <p>
              Excluded lookup rows from another partition · {a.blocked}. The
              partition condition prevents a false match.
            </p>
          )}
          <p>
            {a.lost} {a.lost === 1 ? "delivery" : "deliveries"} lost ·{" "}
            {a.repeated.length} repeated IDs · {a.missing} null delivery keys
          </p>
        </div>
      )}
      <Table rows={rows} label="DuckDB result" />
      <details>
        <summary>Compare Pandas output</summary>
        <Table rows={t.expected} label="Pandas result" />
      </details>
    </>
  );
}
export default function SQL({ assess }: { assess: (e: Evidence) => void }) {
  const [tab, open] = useState(0),
    [index, choose] = useState(0),
    [engine, ready] = useState<Awaited<ReturnType<typeof start>>>(),
    [attempt, retry] = useState(0),
    [error, fail] = useState(""),
    [result, receive] = useState<{ trial: Trial; rows: Row[] }>(),
    [runs, log] = useState(history),
    [message, say] = useState("");
  const t = trials[index],
    f = fixture(t);
  useEffect(() => {
    let active = true,
      db: Awaited<ReturnType<typeof start>> | undefined;
    start()
      .then((d) => {
        if (active) {
          db = d;
          ready(d);
        } else void d.terminate();
      })
      .catch(() => {
        if (active)
          fail(
            "Cannot start DuckDB. Reconnect once to cache the local engine, then retry.",
          );
      });
    return () => {
      active = false;
      if (db) void db.terminate();
    };
  }, [attempt]);
  useEffect(() => {
    if (!engine) return;
    let active = true;
    execute(engine, t)
      .then((rows) => {
        if (active) receive({ trial: t, rows });
      })
      .catch(() => {
        if (active)
          fail("Query failed. Restart the local engine to try again.");
      });
    return () => {
      active = false;
    };
  }, [engine, t]);
  function change(i: number) {
    choose(i);
    say("");
  }
  function pick(patch: Partial<Trial>) {
    const next = { ...t, ...patch };
    if (next.task !== "Join") {
      next.join = "left";
      next.fault = "Clean";
    }
    change(
      trials.findIndex(
        (v) =>
          v.task === next.task &&
          v.minimum === next.minimum &&
          v.fault === next.fault &&
          v.join === next.join,
      ),
    );
  }
  function store() {
    if (result?.trial !== t) return;
    const next = [{ index, actual: result.rows }, ...runs];
    log(next);
    say(
      save("sql1", next)
        ? "Query saved."
        : "Session only. Export before closing.",
    );
  }
  return (
    <div className="sql">
      <div className="tabs">
        {tabs.map((name, i) => (
          <button key={name} aria-pressed={tab === i} onClick={() => open(i)}>
            {name}
          </button>
        ))}
      </div>
      {tab === 6 ? (
        <Challenge assess={assess} />
      ) : (
        <>
          <div className="query-controls">
            <div className="actions">
              {["Filter", "Group", "Join"].map((task) => (
                <button
                  key={task}
                  aria-pressed={t.task === task}
                  onClick={() => pick({ task })}
                >
                  {task}
                </button>
              ))}
            </div>
            <label>
              Minimum km
              <select
                value={t.minimum}
                onChange={(e) => pick({ minimum: +e.target.value })}
              >
                {[0, 20, 35].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
            {t.task === "Join" && (
              <>
                <label>
                  Join type
                  <select
                    value={t.join}
                    onChange={(e) => pick({ join: e.target.value })}
                  >
                    <option value="left">Left</option>
                    <option value="inner">Inner</option>
                  </select>
                </label>
                <label>
                  Route lookup
                  <select
                    value={t.fault}
                    onChange={(e) => pick({ fault: e.target.value })}
                  >
                    {fixtures.map((v) => (
                      <option key={v.fault}>{v.fault}</option>
                    ))}
                  </select>
                </label>
              </>
            )}
            <button onClick={() => change(0)}>Reset query</button>
          </div>
          {tab === 0 || tab === 5 ? (
            <div className="sql-grid">
              <div>
                <small>SQL · live DuckDB WebAssembly</small>
                <h2>Query</h2>
                <code>{t.sql}</code>
                <p>
                  Each change runs locally on copies of 12 training deliveries.
                  Seed 42. The source stays unchanged.
                </p>
                {tab === 5 && (
                  <p>
                    Save a clean left join at 0 km. Change only the lookup to
                    Duplicate key. Check which IDs repeat. Return to Clean to
                    repair the lookup. Try Null keys and switch to Inner to see
                    which delivery disappears.
                  </p>
                )}
                <div className="actions">
                  <button
                    className="primary"
                    disabled={!!error || result?.trial !== t}
                    onClick={store}
                  >
                    Save query
                  </button>
                  <button onClick={() => open(3)}>Inspect Python</button>
                </div>
                <p role="status">{message}</p>
                <details>
                  <summary>
                    Deliveries · {f.deliveries.length} training rows
                  </summary>
                  <Table
                    label="Deliveries"
                    rows={f.deliveries.map(({ id, route, km, vehicle }) => ({
                      id,
                      route,
                      km,
                      vehicle,
                    }))}
                  />
                </details>
                {t.task === "Join" && (
                  <details open>
                    <summary>Routes · {f.routes.length} rows</summary>
                    <Table label="Routes" rows={f.routes} />
                  </details>
                )}
                <details>
                  <summary>Query history ({runs.length})</summary>
                  {runs.length > 0 ? (
                    <>
                      <button
                        onClick={() =>
                          download(
                            "sql-trials",
                            runs.map(({ index: i, actual }) => ({
                              seed: 42,
                              ...trials[i],
                              inputs: fixture(trials[i]),
                              actual,
                              matches: agrees(actual, trials[i].expected),
                            })),
                          )
                        }
                      >
                        Export SQL and results
                      </button>
                      {runs.map(({ index: i }, n) => (
                        <div key={n}>
                          <button onClick={() => change(i)}>
                            Restore {trials[i].task} · {trials[i].minimum} km ·{" "}
                            {trials[i].fault}{" "}
                            {trials[i].task === "Join" ? trials[i].join : ""}
                          </button>
                        </div>
                      ))}
                    </>
                  ) : (
                    <p>Save a query to replay it here.</p>
                  )}
                </details>
              </div>
              <div>
                <h2>Result</h2>
                {error ? (
                  <div role="alert">
                    {error}
                    <button
                      onClick={() => {
                        ready(undefined);
                        receive(undefined);
                        fail("");
                        retry(attempt + 1);
                      }}
                    >
                      Retry engine
                    </button>
                  </div>
                ) : result?.trial === t ? (
                  <Results t={t} rows={result.rows} />
                ) : (
                  <p role="status">
                    {engine
                      ? "Running query…"
                      : "Starting the local DuckDB worker…"}
                  </p>
                )}
              </div>
            </div>
          ) : tab === 1 ? (
            <>
              <h2>From a table to a result</h2>
              <p>
                FROM picks the source. The alias d is a short name for
                deliveries. WHERE keeps training rows at or above your distance.
                SELECT names the columns to return. ORDER BY makes comparisons
                reproducible.
              </p>
              <p>
                GROUP BY combines rows sharing a vehicle. COUNT(*) counts
                deliveries and AVG calculates their mean distance. The result
                represents vehicle types, so individual IDs disappear.
              </p>
              <p>
                JOIN pairs deliveries with routes. ON requires both matching
                route and matching partition. Left keeps unmatched deliveries
                with missing lookup fields. Inner keeps only matches. One
                delivery with two matches appears twice. Verify key uniqueness
                before training or averages may give one delivery extra
                influence.
              </p>
              <code>{t.sql}</code>
            </>
          ) : tab === 2 ? (
            <>
              <h2>Count contributions</h2>
              <p>
                At 35 km the qualifying trucks travel 40.7, 37 and 42.5 km.
                Their mean is (40.7 + 37 + 42.5) ÷ 3 ≈ 40.067 km. Compare Group
                at 35 km.
              </p>
              <p>
                For each delivery with m matches, an inner join emits m rows. A
                left join emits max(1, m). With match counts [2, 0, 1], inner
                gives 3 rows and left gives 4. An unchanged total can hide a
                missing ID and a duplicate.
              </p>
            </>
          ) : tab === 3 ? (
            <>
              <h2>Recorded Python · Pandas</h2>
              <code>{t.sql}</code>
              <p>
                Task {t.task} · minimum {t.minimum} km · {t.join} join argument.
                This reference runs during generation. The live result uses
                DuckDB.
              </p>
              {source
                .split("\n")
                .filter(Boolean)
                .map((line, i) => {
                  const [code, note] = line.split("  # ");
                  return (
                    <section key={i}>
                      <code>{code}</code>
                      <p>{note}</p>
                    </section>
                  );
                })}
              <Table label="Recorded Python output" rows={t.expected} />
            </>
          ) : (
            <>
              <h2>Language and engine</h2>
              <p>
                SQL describes the requested result. DuckDB executes it in a
                local WebAssembly worker. A temporary connection creates two
                in-memory tables from the exercise and closes after each query.
                These controls select predefined SQL, keeping the partition
                condition in place.
              </p>
              <p>
                Pandas is a Python alternative for dataframes. Unlike SQL
                equality, merge can pair null keys. The reference filters
                missing lookup keys first. JavaScript checks ordered values
                against that reference within 10⁻¹⁰ and counts repeated or
                missing IDs. A database server could handle shared tables, but
                this small lesson needs no account.
              </p>
            </>
          )}
        </>
      )}
    </div>
  );
}
