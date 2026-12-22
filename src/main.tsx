import { lazy, Suspense } from "react";
import { Guide, FirstModel, guides } from "./principles";
const Chamber = lazy(() => import("./experiments/Chamber"));
import { tasks, diagnosis } from "./academy/tasks";
import Offline from "./Offline";
const Final = lazy(() => import("./qualification/Final"));
const Academy = lazy(() => import("./academy/Academy"));
const Monitor = lazy(() => import("./monitor/Monitor"));
const Storage = lazy(() => import("./storage/Storage"));
const Training = lazy(() => import("./training/Training"));
const Quality = lazy(() => import("./quality/Quality"));
const Workshop = lazy(() => import("./features/Workshop"));
const SQL = lazy(() => import("./sql/SQL"));
const Transform = lazy(() => import("./transform/Transform"));
const Cleaning = lazy(() => import("./cleaning/Station"));
const Explorer = lazy(() =>
  import("./intake/Explorer").then((m) => ({ default: m.Explorer })),
);
import { useState, useMemo } from "react";
import { createRoot } from "react-dom/client";
import data from "./data.json";
import { processRows } from "./pipeline";
import { Machine } from "./Machine";
import {
  names,
  tabs,
  math,
  tech,
  explanations,
  Python,
  questions,
} from "./lesson";
import { levels, readEvidence, save, download, type Evidence } from "./store";
import "./style.css";
const pages = [
  "Factory",
  "Dataset Explorer",
  "Experiment Lab",
  "Python Workshop",
  "Challenges",
  "Learning Progress",
  "Reference Library",
  "Settings",
  "Cleaning station",
  "Transformations",
  "SQL Lab",
  "Feature Engineering Workshop",
  "Quality Control",
  "Training Facility",
  "Data Storage",
  "Monitoring",
  "Final qualification",
];
const metrics = ["MAE", "RMSE", "R2"] as const;
const fmt = (n: number) => n.toLocaleString("en-US");
type Run = {
  size: number;
  enabled: boolean;
  date: string;
  seed: number;
  prediction: string;
  results: (typeof data.sets)[0]["traces"];
};
let initial: Evidence[] = [],
  history: Run[] = [],
  warning = "";
try {
  initial = readEvidence(localStorage.getItem("learning1") || "[]");
  const stored = JSON.parse(localStorage.getItem("runs1") || "[]");
  if (
    !Array.isArray(stored) ||
    stored.some(
      (r) =>
        !r ||
        typeof r.date !== "string" ||
        typeof r.enabled !== "boolean" ||
        !data.sets.some((s) => s.size === r.size),
    )
  )
    throw Error();
  history = stored;
} catch {
  warning = "Local records unavailable. Export before closing.";
}
function App() {
  const [visited, visit] = useState(false);
  const [expanded, expand] = useState(true);
  const [page, go] = useState(0),
    [menu, show] = useState(false),
    [dataset, choose] = useState(0),
    [stage, select] = useState(1),
    [tab, open] = useState(0);
  const [enabled, toggle] = useState(false),
    [index, track] = useState(1400),
    [mode, setMode] = useState("Guided"),
    [hint, help] = useState(false);
  const [prediction, predict] = useState(""),
    [answer, mark] = useState(""),
    [runs, log] = useState(history),
    [records, record] = useState(initial),
    [message, say] = useState(warning);
  const set = data.sets[dataset],
    rows = useMemo(() => processRows(set, enabled), [set, enabled]),
    row = rows[index],
    original = set.train.findIndex((r) => r.id === row.record.id),
    copy = set.copies.indexOf(row.record.id);
  const count = rows.filter((r) => r.kept).length;
  const [before, after] = set.traces,
    current = set.traces[Number(enabled)];
  const labels = [
    fmt(rows.length) + " rows",
    enabled ? fmt(rows.length - count) + " removed" : "Copies kept",
    fmt(count) + " rows",
    current.MAE.toFixed(3) + " min avg. miss",
  ];
  const q = questions[stage];
  function reset(d = 0) {
    expand(true);
    choose(d);
    track(data.sets[d].train.length);
    toggle(false);
    predict("");
    mark("");
    help(false);
    select(1);
    open(0);
    say("");
  }
  function persist(key: string, value: unknown, msg: string) {
    say(
      save(key, value)
        ? msg
        : "Storage unavailable. Export this session before closing.",
    );
  }
  function saveRun() {
    const next = [
      {
        size: set.size,
        seed: data.seed,
        enabled,
        prediction,
        date: new Date().toISOString(),
        results: enabled ? set.traces : [before],
      },
      ...runs,
    ];
    log(next);
    persist("runs1", next, "Experiment saved · Experiment Lab");
  }
  function assess(a: string) {
    mark(a);
    const next = [
      ...records,
      {
        station: stage,
        mode,
        answer: a,
        prediction,
        correct: a === q[1],
        date: new Date().toISOString(),
      },
    ];
    record(next);
    persist("learning1", next, "Answer recorded · Learning Progress");
  }
  const control = (
    <button
      className="switch"
      role="switch"
      aria-checked={enabled}
      onClick={() => {
        toggle(!enabled);
        say("");
      }}
    >
      <b />
      Remove duplicates
    </button>
  );
  const compare = (
    <div className="compare">
      <small>Validation · {set.validation} unseen rows</small>
      <h3>How close were the guesses?</h3>
      <p>
        MAE is the average miss in minutes. A guess of 30 minutes for a
        35-minute job misses by 5. Smaller is better.
      </p>
      <p>Recorded Python · Scikit-learn</p>
      <table>
        <thead>
          <tr>
            <th>Metric</th>
            <th>Keep copies</th>
            <th>Remove</th>
          </tr>
        </thead>
        <tbody>
          {metrics.map((k) => (
            <tr key={k}>
              <th>{k === "R2" ? "R²" : k + " (min)"}</th>
              <td>{before[k].toFixed(5)}</td>
              <td>{enabled ? after[k].toFixed(5) : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <figure>
        <figcaption>Prediction − actual · minutes</figcaption>
        <svg
          viewBox="0 0 300 100"
          role="img"
          aria-label={`Validation errors range from ${Math.min(...current.errors)} to ${Math.max(...current.errors)} minutes, in date order`}
        >
          {[-20, 0, 20].map((n) => (
            <g key={n}>
              <text x="0" y={54 - n * 2} fill="#b0bdc9" fontSize="11">
                {n}
              </text>
              <path
                stroke={n ? "#36424e" : "#85919a"}
                d={`M24 ${50 - n * 2}h275`}
              />
            </g>
          ))}
          {current.errors.map((e, i) => (
            <circle
              key={i}
              cx={26 + (270 * i) / (current.errors.length - 1)}
              cy={50 - e * 2}
              r="1.9"
              opacity=".8"
              fill={e > 0 ? "#ffbc54" : "#64e0c8"}
            />
          ))}
        </svg>
        <small>{enabled ? "Clean" : "Bypass"} · earliest → latest</small>
      </figure>
      <p>
        {enabled
          ? `MAE ${after.MAE > before.MAE ? "rose" : "fell"} by ${Math.abs(after.MAE - before.MAE).toFixed(5)} min. Reweighting may help or hurt. The final test stays sealed.`
          : "Enable removal to compare. Lower MAE and RMSE are better. Higher R² is better."}
      </p>
    </div>
  );
  const observation = (
    <>
      <div className="line">
        <small>Record trace · JavaScript</small>
        <select
          aria-label="Track input row"
          value={index}
          onChange={(e) => track(+e.target.value)}
        >
          {rows.map((r, i) => (
            <option key={i} value={i}>
              #{i + 1} · {r.record.id}
              {r.duplicate ? " · Copy" : ""}
            </option>
          ))}
        </select>
      </div>
      <h3>
        {row.record.id}{" "}
        <em>
          {row.duplicate ? "Duplicate" : copy >= 0 ? "Original" : "Unique"}
        </em>
      </h3>
      <p>
        {
          [
            `Input row #${index + 1} belongs to the training split. Source unchanged.`,
            copy >= 0
              ? `Rows #${original + 1} and #${set.train.length + copy + 1} share an ID. ${row.kept ? "This row passes through." : "This copy stops here."}`
              : "One occurrence. This row passes through.",
            row.kept
              ? "The model uses this row to learn from its mistake. It sees distance, weight, traffic and stops, then checks its guess against the recorded minutes."
              : "Removed upstream. This occurrence has no influence.",
            "Training rows never enter validation. Only the fitted model travels here.",
          ][stage]
        }
      </p>
      <div className="fields">
        {Object.entries(row.record)
          .slice(1)
          .map(([k, v], i) => (
            <div key={k}>
              <small>
                {
                  [
                    "Distance · km",
                    "Weight · kg",
                    "Traffic · %",
                    "Weather",
                    "Vehicle",
                    "Hour",
                    "Stops",
                    "Time · min",
                    "Route",
                    "Date",
                  ][i]
                }
              </small>
              {v}
            </div>
          ))}
      </div>
      <div className="actions">
        {copy >= 0 && (
          <button
            onClick={() =>
              track(row.duplicate ? original : set.train.length + copy)
            }
          >
            Inspect {row.duplicate ? "original" : "copy"}
          </button>
        )}
        <button onClick={() => track((index + 1) % rows.length)}>
          Next row →
        </button>
      </div>
    </>
  );
  const experiment = (
    <>
      <h3>Change one variable</h3>
      <p>
        Keep routes, seed {data.seed}, features and regression fixed. Change
        only duplicate removal.
      </p>
      {control}
      <p>
        {fmt(rows.length)} input → {fmt(count)} training rows ·{" "}
        {row.kept ? "Selected row retained" : "Selected copy removed"}
      </p>
      <p>{explanations[stage]}</p>
      <button onClick={() => toggle(false)}>Restore bypass</button>
    </>
  );
  const challenge = (
    <>
      <h3>Predict, then test</h3>
      <select
        aria-label="Learning mode"
        value={mode}
        onChange={(e) => {
          setMode(e.target.value);
          mark("");
          help(false);
        }}
      >
        <option>Guided</option>
        <option>Independent</option>
      </select>
      {mode === "Guided" && (
        <p>
          Find two matching IDs. Consider how many times each contributes to
          training.
        </p>
      )}
      {!prediction ? (
        <>
          <p>
            After removing copies, what will happen to the average miss on new
            deliveries (validation MAE)?
          </p>
          {["Rise", "Fall", "Stay identical"].map((a) => (
            <button
              key={a}
              onClick={() => {
                predict(a);
                toggle(true);
              }}
            >
              {a}
            </button>
          ))}
        </>
      ) : (
        <>
          <p>
            Your prediction · {prediction}.{" "}
            {enabled
              ? "Compare it with the measured change."
              : "Enable removal to check again."}
          </p>
          {!enabled && control}
          <h3>{q[0]}</h3>
          {(stage % 2 ? [q[2], q[1]] : [q[1], q[2]]).map((a) => (
            <button key={a} onClick={() => assess(a)}>
              {a}
            </button>
          ))}
          {mode === "Guided" && (
            <button onClick={() => help(true)}>Hint</button>
          )}
          {hint && <p>{q[3]}</p>}
          {answer && (
            <p role="status">
              {answer === q[1] ? "Correct." : "Try again."}{" "}
              {explanations[stage]}
            </p>
          )}
          <p>
            Explain the change in your own words. Restore bypass, then repair
            it. Independently write a Python function to keep the first delivery
            per ID and test it on A, B, A.
          </p>
        </>
      )}
    </>
  );
  const blocked = tab === 6 && !prediction;
  const LessonStation =
    page === 16
      ? Final
      : page === 4
        ? Academy
        : page === 15
          ? Monitor
          : page === 14
            ? Storage
            : page === 13
              ? Training
              : page === 12
                ? Quality
                : page === 11
                  ? Workshop
                  : page === 10
                    ? SQL
                    : page === 9
                      ? Transform
                      : Cleaning;
  return (
    <>
      <header>
        <div className="bar">
          <button
            aria-label="Navigation"
            aria-expanded={menu}
            onClick={() => show(!menu)}
          >
            ☰
          </button>
          <strong>
            <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
              <path
                fill="#ffba50"
                d="M1 4h28l-5 7H6zm6 10h16l-5 7h-6zm6 10h5v5h-5z"
              />
            </svg>
            Refinery
          </strong>
          <span className="crumb">/　{pages[page]}</span>
          <span className="spacer" />
          <button
            onClick={() => {
              show(false);
              go(2);
            }}
          >
            Saved ({runs.length})
          </button>
          {!page && (
            <button className="primary" onClick={saveRun}>
              Save experiment
            </button>
          )}
        </div>
        {menu && (
          <nav
            onKeyDown={(e) => {
              if (e.key === "Escape") show(false);
            }}
          >
            {pages.map((p, i) => (
              <button
                key={p}
                onClick={() => {
                  if (i === 1) visit(true);
                  go(i);
                  show(false);
                  say("");
                }}
              >
                {p}
              </button>
            ))}
          </nav>
        )}
      </header>
      <main>
        <div role="status">{message}</div>
        {visited && (
          <article hidden={page !== 1}>
            <Suspense fallback={<p>Opening Explorer…</p>}>
              <button onClick={() => go(0)}>← Factory</button>
              <h1>Dataset Explorer</h1>
              <Guide id={4} />
              <Explorer
                assess={(e) => {
                  const next = [...records, e];
                  record(next);
                  persist(
                    "learning1",
                    next,
                    "Answer recorded · Learning Progress",
                  );
                }}
              />
            </Suspense>
          </article>
        )}
        {page === 1 ? null : page ? (
          <article>
            <button onClick={() => go(0)}>← Factory</button>
            <h1>{pages[page]}</h1>
            {page >= 8 && (
              <Guide id={page === 16 ? 15 : page >= 14 ? page - 2 : page - 3} />
            )}
            {page === 4 && <Guide id={14} />}
            {page === 4 || (page >= 8 && page <= 16) ? (
              <Suspense fallback={<p>Opening station…</p>}>
                <LessonStation
                  assess={(e) => {
                    const next = [...records, e];
                    record(next);
                    persist(
                      "learning1",
                      next,
                      "Answer recorded · Learning Progress",
                    );
                  }}
                />
              </Suspense>
            ) : page === 2 ? (
              <>
                <Guide id={11} />
                <Suspense fallback={<p>Loading comparisons…</p>}>
                  <Chamber
                    assess={(e) => {
                      const next = [...records, e];
                      record(next);
                      persist(
                        "learning1",
                        next,
                        "Answer recorded · Learning Progress",
                      );
                    }}
                  />
                </Suspense>
                <h2>Saved Factory experiments</h2>
                <button onClick={() => download("experiments", runs)}>
                  Export results
                </button>
                {!runs.length && <p>No saved experiments yet.</p>}
                {runs.map((r, i) => (
                  <section key={i}>
                    <button
                      onClick={() => {
                        reset(data.sets.findIndex((s) => s.size === r.size));
                        toggle(r.enabled);
                        predict(r.prediction);
                        go(0);
                        open(5);
                      }}
                    >
                      Restore · {r.size} · {r.enabled ? "Clean" : "Bypass"} ·{" "}
                      {new Date(r.date).toLocaleString()}
                    </button>
                  </section>
                ))}
              </>
            ) : page === 6 ? (
              <>
                <h2>AI principles in plain English</h2>
                <FirstModel />
                <p>
                  Choose any question. You can explore each example without
                  doing the maths first.
                </p>
                {Object.entries(guides).map(([key, lesson]) => {
                  const i = Number(key);
                  const target =
                    i < 4
                      ? 0
                      : i === 4
                        ? 1
                        : i === 11
                          ? 2
                          : i === 15
                            ? 16
                            : i === 14
                              ? 4
                              : i >= 12
                                ? i + 2
                                : i + 3;
                  return (
                    <details key={key}>
                      <summary>{lesson[0]}</summary>
                      <p>{lesson[1]}</p>
                      <p>{lesson[3]}</p>
                      <button
                        onClick={() => {
                          if (i < 4) {
                            select(i);
                            expand(true);
                            open(0);
                          }
                          if (target === 1) visit(true);
                          go(target);
                          say("");
                        }}
                      >
                        Explore {i < 4 ? names[i] : pages[target]} →
                      </button>
                    </details>
                  );
                })}
              </>
            ) : page === 5 ? (
              <>
                <p>
                  Station questions measure recognition. Academy results below
                  show separate practical evidence.
                </p>
                {[
                  ...names,
                  "File ingestion",
                  "Cleaning",
                  "Transformations",
                  "SQL joins",
                  "Feature engineering",
                  "Sampling bias",
                  "Model generalisation",
                  "Fair comparisons",
                  "Storage integrity",
                  "Monitoring",
                  "Final evaluation",
                ].map((n, i) => {
                  const attempts = records.filter(
                    (r) => r.station === (i === 14 ? 17 : i),
                  );
                  return (
                    <p key={n}>
                      {n} ·{" "}
                      {attempts.some((r) => r.correct)
                        ? "1 Recognition"
                        : "0 Unfamiliar"}{" "}
                      · {attempts.length} answers {attempts.at(-1)?.mode}
                    </p>
                  );
                })}
                <h2>Academy evidence</h2>
                <p>
                  Counts show successful attempts. Diagnosis is a marked choice.
                  Code checks measure performance on these tasks only.
                  Independent means hints were off. Authorship is self-reported.
                </p>
                {tasks.map((t, i) => {
                  const a = records.filter((r) => r.station === 14 + i);
                  return (
                    <details key={i}>
                      <summary>
                        {t.name} · {a.length} attempts
                      </summary>
                      <p>
                        {
                          [
                            "Guided practice",
                            "Independent implementation",
                            "Transfer",
                          ][i]
                        }{" "}
                        · {a.filter((r) => r.correct).length} passed · Diagnosis{" "}
                        {
                          a.filter((r) => Number(r.fault) === diagnosis[i])
                            .length
                        }{" "}
                        correct · Prediction{" "}
                        {a.filter((r) => r.prediction === t.answer).length}{" "}
                        correct
                      </p>
                      {a.map((r, j) => (
                        <details key={j}>
                          <summary>
                            Attempt {j + 1} · {r.correct ? "Passed" : "Retry"}
                          </summary>
                          <p>
                            {r.mode} · {r.date} · Predicted {r.prediction} ·
                            Diagnosis{" "}
                            {Number(r.fault) === diagnosis[i]
                              ? "correct"
                              : "incorrect"}
                          </p>
                          <code>{r.answer}</code>
                        </details>
                      ))}
                    </details>
                  );
                })}
                <details>
                  <summary>Mastery scale</summary>
                  {levels.map((l, i) => (
                    <p key={l}>
                      {i} · {l}
                    </p>
                  ))}
                </details>
                <button onClick={() => download("learning", records)}>
                  Export learning
                </button>
                <label>
                  Import and replace learning
                  <input
                    type="file"
                    accept=".json"
                    onChange={async (e) => {
                      try {
                        const next = readEvidence(
                          await e.target.files![0].text(),
                        );
                        record(next);
                        persist("learning1", next, "Learning imported");
                      } catch {
                        say("Invalid learning file. No changes made.");
                      }
                    }}
                  />
                </label>
              </>
            ) : page === 7 ? (
              <Offline />
            ) : (
              <p>
                Planned for a future milestone. The first guided lesson is
                available in Factory.
              </p>
            )}
          </article>
        ) : (
          <>
            <div className="factory-intro">
              <small>AI foundations · first lesson</small>
              <h1>How does AI learn from examples?</h1>
              <p>
                A model is a rule for making a guess. Here it learns from past
                deliveries to predict how many minutes a new one will take.
              </p>
              <FirstModel />
            </div>
            <div className="toolbar">
              <div>
                <small>Factory floor　 /　 01</small>
                <h2>Parcel delivery</h2>
              </div>
              <span className="spacer" />
              <select
                aria-label="Dataset"
                value={dataset}
                onChange={(e) => reset(+e.target.value)}
              >
                {data.sets.map((s, i) => (
                  <option value={i} key={i}>
                    Synthetic · {fmt(s.size)} deliveries
                  </option>
                ))}
              </select>
              <button onClick={() => reset()}>↺ Reset</button>
            </div>
            <div className="floor">
              <div className="line">
                <small>
                  <i /> Pipeline live
                </small>
                <small>
                  Seed {data.seed}　·　{row.record.id}{" "}
                  {row.duplicate ? "copy" : ""}
                </small>
              </div>
              <div className="stations">
                {names.map((name, i) => (
                  <button
                    key={name}
                    aria-pressed={stage === i}
                    onClick={() => {
                      select(i);
                      expand(true);
                      open(0);
                      mark("");
                      help(false);
                    }}
                  >
                    <Machine index={i} active={stage === i} />
                    <span>
                      <small>0{i + 1}</small> {name}
                      <sub>
                        {blocked && i > 0 ? "Prediction pending" : labels[i]}
                      </sub>
                    </span>
                    {i < 3 && (
                      <b className={i === 1 && !row.kept ? "stop" : ""} />
                    )}
                  </button>
                ))}
              </div>
              <div className="line base">
                <span>
                  {blocked
                    ? "Assessment"
                    : fmt(set.copies.length) + " duplicate rows"}
                  　·　{blocked ? "Predict first" : "Training only"}
                </span>
                {!blocked && control}
              </div>
            </div>
            <div className="station-links lessons">
              <button
                onClick={() => {
                  say("");
                  go(8);
                }}
              >
                Cleaning station →
              </button>
              <button
                onClick={() => {
                  say("");
                  go(9);
                }}
              >
                Transformations →
              </button>
              <button
                onClick={() => {
                  say("");
                  go(10);
                }}
              >
                SQL Lab →
              </button>
              <button
                onClick={() => {
                  say("");
                  go(11);
                }}
              >
                Features →
              </button>
              <button
                onClick={() => {
                  say("");
                  go(12);
                }}
              >
                Quality →
              </button>
              <button
                onClick={() => {
                  say("");
                  go(13);
                }}
              >
                Training →
              </button>
              <button
                onClick={() => {
                  say("");
                  go(2);
                }}
              >
                Experiments →
              </button>
              <button
                onClick={() => {
                  say("");
                  go(14);
                }}
              >
                Storage →
              </button>
              <button
                onClick={() => {
                  say("");
                  go(15);
                }}
              >
                Monitoring →
              </button>
              <button
                onClick={() => {
                  say("");
                  go(4);
                }}
              >
                Academy →
              </button>
              <button
                onClick={() => {
                  say("");
                  go(16);
                }}
              >
                Final report →
              </button>
            </div>
            <article>
              <div className="line">
                <h2>
                  <small>0{stage + 1} / </small>
                  {names[stage]}
                </h2>
                <small>{stage < 2 ? "Live JS" : "Python trace"}</small>
              </div>
              <button
                className="sheet"
                aria-expanded={expanded}
                onClick={() => expand(!expanded)}
              >
                {expanded ? "− Collapse" : "+ Expand"} inspector
              </button>
              <div className={expanded ? "" : "folded"}>
                <Guide id={stage} />
                <div className="tabs">
                  {tabs.map((t, i) => (
                    <button
                      key={t}
                      aria-pressed={i === tab}
                      onClick={() => {
                        open(i);
                        if (i === 6) {
                          predict("");
                          mark("");
                          help(false);
                          toggle(false);
                        }
                      }}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <div className={tab === 5 ? "content trial" : "content"}>
                  <div>
                    {
                      [
                        observation,
                        <>
                          <h3>How it works</h3>
                          <p>{explanations[stage]}</p>
                          <p>{tech[stage]}</p>
                        </>,
                        <>
                          <h3>Work it out</h3>
                          <p>{math[stage]}</p>
                          {stage !== 3 && <p>{math[3]}</p>}
                        </>,
                        <Python intake={stage === 0} />,
                        <>
                          <h3>Under the hood</h3>
                          <p>{tech[stage]}</p>
                        </>,
                        experiment,
                        challenge,
                      ][tab]
                    }
                  </div>
                  {!blocked && compare}
                </div>
              </div>
            </article>
          </>
        )}
      </main>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
if (
  "serviceWorker" in navigator &&
  location.protocol !== "file:" &&
  !document.querySelector('script[src*="@vite"]')
)
  navigator.serviceWorker.register(import.meta.env.BASE_URL + "sw.js").catch(() => {
    document
      .querySelector("main")
      ?.insertAdjacentText("beforeend", "Offline cache unavailable.");
  });
