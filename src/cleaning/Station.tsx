import { useState } from "react";
import data from "./traces.json";
import source from "./repair.py?raw";
import { tabs, Python } from "../lesson";
import { download, save, type Evidence } from "../store";
import "./station.css";
const { baseline, cases } = data;
const explanations = [
  "The distance was never recorded. Zero would invent a journey of no length. A median is a typical observed distance, but assigning it to many records hides variation.",
  "A negative distance violates the data contract. Flagging preserves the impossible value, so regression can still fit a misleading relationship. Check the recording system before replacing it.",
  "Each appended copy counts as another training example. Drop only the new occurrence. A matching ID in validation would be a separate leakage problem.",
  "Duration is the answer used during training. A verified clock fault added an hour to each affected label. Correct only a documented offset. Never fill unknown answers with a typical duration.",
  "A very large distance may be real. Here we know which readings were changed because we injected them. In practice, investigate unusual routes before dropping them.",
  "One device reported metres in a column meant for kilometres. Only convert readings whose original unit is known. A large value alone cannot prove a unit mismatch.",
];
const maths = [
  "Sort the 1,330 observed training distances and average positions 665 and 666. For a smaller example, [4, 8, 10, 16] has median (8 + 10) ÷ 2 = 9 km.",
  "For a 12 km trip, changing the sign produces −12 km. The value fails the distance > 0 rule. We exclude flagged distances before computing a median.",
  "1,400 + 70 copies = 1,470 rows. A copied delivery contributes twice to the sum of squared errors. A 4 minute miss contributes 16 + 16 = 32 instead of 16.",
  "An observed 95 minute label with a verified +60 minute offset becomes 95 − 60 = 35 minutes. This changes the training target, leaving validation untouched.",
  "Adding 300 km to a 12 km trip gives 312 km. One large input can strongly influence the fitted slope. Replacing it with a median also loses the original information.",
  "One kilometre equals 1,000 metres. A 12,500 metre reading needs 12,500 ÷ 1,000 = 12.5 km.",
];
type Scenario = (typeof cases)[number];
type Run = Scenario["runs"][number];
type Saved = { problem: string; method: string; time: string };
function history(): Saved[] {
  try {
    const a = JSON.parse(localStorage.getItem("cleaning1") || "[]");
    if (
      Array.isArray(a) &&
      a.every(
        (s) =>
          typeof s?.time === "string" &&
          cases.some(
            (c) =>
              c.problem === s.problem &&
              c.runs.some((r) => r.method === s.method),
          ),
      )
    )
      return a;
  } catch {}
  return [];
}
function report(s: Saved) {
  const c = cases.find((c) => c.problem === s.problem)!;
  const r = c.runs.find((r) => r.method === s.method)!;
  return {
    ...s,
    seed: data.seed,
    sourceSeed: data.sourceSeed,
    baseline,
    validation: data.validation,
    key: c.key,
    input: c.count,
    log: c.log,
    output: r,
  };
}
const fmt = (n: number | null) =>
  n === null ? "Missing" : String(+n.toFixed(4));
function Scores({ scenario: c, run }: { scenario: Scenario; run: Run }) {
  const rows = [{ method: "Clean", metrics: baseline }, ...c.runs];
  const max = Math.max(...rows.map((r) => r.metrics?.MAE ?? 0));
  return (
    <section className="scores">
      <small>Recorded Python · Scikit-learn</small>
      <h2>Validation · {data.validation} deliveries</h2>
      <p>
        Same routes and linear regression. Clean uses the original training set.
      </p>
      <table>
        <thead>
          <tr>
            <th>Action</th>
            <th>MAE</th>
            <th>RMSE</th>
            <th>R²</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr
              key={r.method}
              className={run.method === r.method ? "chosen" : ""}
            >
              <th>{r.method}</th>
              {r.metrics ? (
                <>
                  {[r.metrics.MAE, r.metrics.RMSE, r.metrics.R2].map((n, i) => (
                    <td key={i}>{n.toFixed(5)}</td>
                  ))}
                </>
              ) : (
                <td colSpan={3}>Missing input · no fit</td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      <p>Lower MAE and RMSE in minutes are better. Higher R² is better.</p>
      <small>Mean absolute error · minutes</small>
      {rows.map(
        (r) =>
          r.metrics && (
            <div className="meter" key={r.method}>
              <span>{r.method}</span>
              <div>
                <div
                  style={{
                    width: (100 * r.metrics.MAE) / max + "%",
                    background:
                      r.method === run.method ? "var(--gold)" : "var(--mint)",
                  }}
                />
              </div>
              <span>{r.metrics.MAE.toFixed(3)}</span>
            </div>
          ),
      )}
      <p role="status">
        {run.metrics
          ? `${run.method} changes MAE by ${(run.metrics.MAE - baseline.MAE).toFixed(5)} min compared with clean training. This result applies to this sample.`
          : "Flagging leaves missing distances. Linear regression cannot fit them. Try Drop or Median."}
      </p>
    </section>
  );
}
function Challenge({ assess }: { assess: (e: Evidence) => void }) {
  const [prediction, predict] = useState(""),
    [answer, mark] = useState(""),
    [mode, choose] = useState("Guided"),
    [hint, show] = useState(false);
  function reset() {
    predict("");
    mark("");
    show(false);
  }
  return (
    <>
      <h2>Predict the row count</h2>
      <p>
        70 of 1,400 training distances are missing. How many rows remain after
        filling those cells with the training median?
      </p>
      <select
        value={mode}
        aria-label="Cleaning mode"
        onChange={(e) => {
          choose(e.target.value);
          reset();
        }}
      >
        <option>Guided</option>
        <option>Independent</option>
      </select>
      {!prediction ? (
        <div className="actions">
          {["1,330", "1,400", "1,470"].map((v) => (
            <button key={v} onClick={() => predict(v)}>
              {v}
            </button>
          ))}
          {mode === "Guided" && (
            <button onClick={() => show(true)}>Hint</button>
          )}
          {hint && <p>Does filling a cell remove its row?</p>}
        </div>
      ) : (
        <>
          <p>
            Your prediction · {prediction}. Median keeps{" "}
            {cases[0].runs
              .find((r) => r.method === "Median")!
              .count.toLocaleString("en-US")}{" "}
            rows. Dropping loses 70.
          </p>
          <h2>Which distances can determine the median?</h2>
          {["All splits", "Unmarked training only", "Validation only"].map(
            (v) => (
              <button
                key={v}
                disabled={!!answer}
                onClick={() => {
                  mark(v);
                  assess({
                    station: 5,
                    mode,
                    prediction,
                    answer: v,
                    correct:
                      v === "Unmarked training only" && prediction === "1,400",
                    date: new Date().toISOString(),
                  });
                }}
              >
                {v}
              </button>
            ),
          )}
          {answer && (
            <>
              <p role="status">
                {answer === "Unmarked training only" && prediction === "1,400"
                  ? "Both correct."
                  : "Review both steps."}{" "}
                Fit only on observed training distances. Including future
                deliveries leaks evaluation information.
              </p>
              <p>
                Independently write a Python function that returns a repaired
                copy of [2, None, 8]. Explain why the original list should
                remain unchanged.
              </p>
              <button onClick={reset}>Retry</button>
            </>
          )}
        </>
      )}
    </>
  );
}
export default function Station({ assess }: { assess: (e: Evidence) => void }) {
  const [clean, reset] = useState(false);
  const [tab, open] = useState(0),
    [problem, select] = useState(0),
    [method, choose] = useState(0),
    [index, track] = useState(0),
    [runs, log] = useState(history),
    [message, say] = useState("");
  const c = cases[problem],
    run = c.runs[method],
    row = c.log[index],
    unit = c.key === "km" ? "km" : "min";
  function change(i: number, m = 0) {
    reset(false);
    select(i);
    choose(m);
    track(0);
    say("");
  }
  function store() {
    const next = [
      {
        problem: c.problem,
        method: run.method,
        time: new Date().toISOString(),
      },
      ...runs,
    ];
    log(next);
    say(
      save("cleaning1", next)
        ? "Saved in cleaning history."
        : "Storage unavailable. Export before closing.",
    );
  }
  const controls = (
    <div className="clean-controls">
      <label>
        Training fault
        <select
          value={clean ? -1 : problem}
          onChange={(e) => change(+e.target.value)}
        >
          {clean && <option value={-1}>Clean baseline</option>}
          {cases.map((v, i) => (
            <option key={i} value={i}>
              {v.problem}
            </option>
          ))}
        </select>
      </label>
      <div>
        {clean ? (
          <p>No fault injected</p>
        ) : (
          <>
            <small>Action</small>
            <div className="actions">
              {c.runs.map((r, i) => (
                <button
                  key={i}
                  aria-pressed={method === i}
                  onClick={() => {
                    choose(i);
                    say("");
                  }}
                >
                  {r.method}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
      <button
        onClick={() => {
          change(0);
          reset(true);
          open(0);
        }}
      >
        Reset to clean
      </button>
    </div>
  );
  return (
    <div className="clean">
      <div className="tabs">
        {tabs.map((name, i) => (
          <button
            key={i}
            aria-pressed={tab === i}
            onClick={() => {
              open(i);
            }}
          >
            {name}
          </button>
        ))}
      </div>
      {tab === 6 ? (
        <Challenge assess={assess} />
      ) : (
        <>
          {controls}
          <p>
            Recorded Python · source seed {data.sourceSeed} · fault seed{" "}
            {data.seed} · {clean ? "0%" : "5%"} of training deliveries. Separate
            from Explorer files.
          </p>
          {tab === 0 || tab === 5 ? (
            <>
              {clean ? (
                <>
                  <h2>Clean baseline · {baseline.count} training rows</h2>
                  <p>
                    No changes. Validation MAE {baseline.MAE.toFixed(5)} min ·
                    RMSE {baseline.RMSE.toFixed(5)} min · R²{" "}
                    {baseline.R2.toFixed(5)}. Select a training fault to begin.
                  </p>
                </>
              ) : (
                <div className="clean-grid">
                  <section>
                    <div className="line">
                      <small>Injection log · {c.log.length} affected</small>
                      <select
                        aria-label="Affected delivery"
                        value={index}
                        onChange={(e) => track(+e.target.value)}
                      >
                        {c.log.map((r, i) => (
                          <option key={r.id} value={i}>
                            {r.id}
                          </option>
                        ))}
                      </select>
                    </div>
                    <h2>
                      {row.id} · {c.key === "km" ? "Distance" : "Duration"} (
                      {unit})
                    </h2>
                    <p>
                      Training row #{row.position}
                      {problem === 2 ? " · added copy, original retained" : ""}
                    </p>
                    <div className="trace">
                      {[
                        ["Source", fmt(row.before)],
                        ["Injected", problem === 2 ? "Copy" : fmt(row.damaged)],
                        [
                          run.method,
                          run.method === "Drop"
                            ? "Dropped"
                            : fmt(run.values[index]),
                        ],
                      ].map(([label, value]) => (
                        <div key={label}>
                          <small>{label}</small>
                          <strong>{value}</strong>
                        </div>
                      ))}
                    </div>
                    <h2>
                      {c.count.toLocaleString("en-US")} →{" "}
                      {run.count.toLocaleString("en-US")} rows
                    </h2>
                    <p>
                      {c.count - run.count} removed ·{" "}
                      {run.method === "Flag"
                        ? "Marked for review. The flag is excluded from model inputs."
                        : run.fill !== null
                          ? `Training median ${run.fill} km, fitted on ${c.count - c.log.length} unmarked rows.`
                          : run.method === "Drop"
                            ? "Every listed occurrence is excluded from fitting."
                            : "Applied the documented correction only to affected rows."}
                    </p>
                    <p>{explanations[problem]}</p>
                    <div className="actions">
                      <button className="primary" onClick={store}>
                        Save trial
                      </button>
                      <button
                        onClick={() => {
                          choose(0);
                          say("");
                        }}
                      >
                        Undo repair
                      </button>
                    </div>
                    <p role="status">{message}</p>
                  </section>
                  <Scores scenario={c} run={run} />
                </div>
              )}
              <details>
                <summary>Cleaning history ({runs.length})</summary>
                {runs.length === 0 ? (
                  <p>Save a trial to replay it here.</p>
                ) : (
                  <>
                    <button
                      onClick={() => download("cleaning", runs.map(report))}
                    >
                      Export results and IDs
                    </button>
                    {runs.map((s, i) => (
                      <div key={i}>
                        <button
                          onClick={() => {
                            const j = cases.findIndex(
                              (v) => v.problem === s.problem,
                            );
                            change(
                              j,
                              cases[j].runs.findIndex(
                                (r) => r.method === s.method,
                              ),
                            );
                            say("Restored trial.");
                          }}
                        >
                          Restore {s.problem} · {s.method} ·{" "}
                          {new Date(s.time).toLocaleString()}
                        </button>
                      </div>
                    ))}
                  </>
                )}
              </details>
              {tab === 5 && (
                <>
                  <h2>Change only the repair</h2>
                  <p>
                    Keep the fault fixed. Save Flag, then try Drop. Compare lost
                    rows and measured errors against clean training. Where
                    available, try the third action and explain its trade-off.
                    Undo restores the damaged inputs. Return to Factory for the
                    original benchmark.
                  </p>
                </>
              )}
            </>
          ) : clean && (tab === 1 || tab === 2) ? (
            <p>
              Choose a training fault to inspect its mechanism and worked
              example.
            </p>
          ) : tab === 1 ? (
            <>
              <h2>{c.problem}</h2>
              <p>{explanations[problem]}</p>
              <p>
                We start with copies of 1,400 clean training deliveries. The
                injection log tells us exactly which rows changed. This exercise
                compares repairs with known faults. Real data requires
                independent evidence to identify them. Dropping reduces sample
                size and may bias the remaining sample. Flagging records a
                warning without fixing the value.
              </p>
            </>
          ) : tab === 2 ? (
            <>
              <h2>Work through the change</h2>
              <p>{maths[problem]}</p>
              <p>
                1,400 × 0.05 = 70 affected deliveries. Output count = {c.count}{" "}
                − {c.count - run.count} = {run.count}. Keep the same 400
                validation deliveries for every score.
              </p>
            </>
          ) : tab === 3 ? (
            <>
              <p>
                Actual Python source · recorded offline. The benchmark receives
                the repaired rows with its separate deduplication switch
                disabled.
              </p>
              {source
                .trim()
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
              <Python intake={false} />
            </>
          ) : (
            <>
              <h2>Recorded Python</h2>
              <p>
                inject uses random.Random.sample to choose distinct training
                positions. repair builds new dictionaries and uses
                statistics.median for imputation. Explicit loops make every copy
                and exclusion visible. Pandas or a Scikit-learn SimpleImputer
                pipeline can scale this approach.
              </p>
              <p>
                LinearRegression.fit uses km, kg, traffic and stops. predict
                scores unchanged validation inputs. JavaScript selects stored
                traces and calculates differences. No live Python runs here. A
                median ignores relationships between features and cannot recover
                the true lost measurement.
              </p>
            </>
          )}
        </>
      )}
    </div>
  );
}
