import { useState } from "react";
import { tabs } from "../lesson";
import { download, save, type Evidence } from "../store";
import { audit, loadTrials, sandbox, tests, trials, weighted } from "./model";
import source from "./measure.py?raw";
import checks from "./checks.py?raw";
import "./quality.css";
const labels = [
  "Reference",
  "Sampling bias",
  "Distribution shift",
  "Irrelevant feature",
];
const descriptions = [
  "The reference sample is 25% rain in both partitions. Weather defines the groups we audit. The model sees distance, weight, traffic and stops.",
  "Rain falls from 25% to 5% of training. We replace 200 rainy training trips with non-rain trips. The same validation deliveries let us compare both models.",
  "Rain rises from 25% to 55% of validation. Training stays identical. This measures performance on a different mix of later deliveries, so it cannot rank two models.",
  "Add one independent random number to every row. Both sets of IDs stay fixed. A noise feature can appear useful by chance on a finite sample.",
];
const issues = [
  "Shared ID",
  "Shared route",
  "Future field",
  "Leaked statistic",
];
const advice = [
  "Separate source deliveries before making copies.",
  "Keep each route entirely on one side.",
  "Remove the arrival field. The prediction is due at departure.",
  "Fit the mean on training IDs only. Reuse it on validation.",
];
const ref = trials[0];
const fmt = (n: number) => n.toFixed(5);
function Sandbox() {
  const [mask, set] = useState(0);
  const c = sandbox[mask].case,
    found = audit(c);
  const included = c.fitIds.map((id) =>
    [...c.train, ...c.validation].find((r) => r.id === id)!,
  );
  const mean = included.reduce((s, r) => s + r.km, 0) / included.length;
  return (
    <div className="isolation">
      <small>Leakage sandbox · live JavaScript</small>
      <h2>Can these records cross the boundary?</h2>
      <p>
        Isolated toy data. Switch on one or more faults. No model is trained and
        no sandbox data enters experiments.
      </p>
      <div className="actions">
        {issues.map((name, i) => (
          <button
            key={name}
            aria-pressed={!!(mask & (1 << i))}
            onClick={() => set(mask ^ (1 << i))}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="quality-grid">
        <div>
          <table>
            <thead>
              <tr>
                <th>Partition</th>
                <th>ID</th>
                <th>Route</th>
                <th>km</th>
              </tr>
            </thead>
            <tbody>
              {[...c.train, ...c.validation].map((r, i) => (
                <tr key={i}>
                  <th>{i < c.train.length ? "Training" : "Validation"}</th>
                  <td>{r.id}</td>
                  <td>{r.route}</td>
                  <td>{r.km}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>Inputs at prediction</p>
          {c.fields.map((f) => (
            <code key={f.name}>
              {f.name} · available at {f.available}
            </code>
          ))}
          <p>
            Mean fitted using {c.fitIds.join(", ")} · (
            {included.map((r) => r.km).join(" + ")}) ÷ {included.length} ={" "}
            {mean} km
          </p>
        </div>
        <div>
          <h2 aria-live="polite" aria-atomic="true">
            {Object.keys(found).length} of 4 checks failed
          </h2>
          {tests.map((k, i) => (
            <p key={k}>
              <b>{issues[i]}</b> ·{" "}
              {found[k] ? (
                <span className="fault">
                  Detected {found[k].join(", ")}. {advice[i]}
                </span>
              ) : (
                "Clear"
              )}
            </p>
          ))}
          <button onClick={() => set(0)}>Repair all</button>
          <p>
            Passing these checks cannot prove the absence of every leak. Audit
            the source logs too.
          </p>
        </div>
      </div>
      <details>
        <summary>Inspect Python checks</summary>
        <Python code={checks} />
      </details>
    </div>
  );
}
function Python({ code }: { code: string }) {
  return (
    <>
      {code
        .trim()
        .split("\n")
        .filter(Boolean)
        .map((line, i) => {
          const [text, note] = line.split("  # ");
          return (
            <section key={i}>
              <code>{text}</code>
              <p>{note}</p>
            </section>
          );
        })}
    </>
  );
}
function Challenge({ assess }: { assess: (e: Evidence) => void }) {
  const [answer, mark] = useState(""),
    [mode, set] = useState("Guided"),
    [hint, show] = useState(false);
  const rain = trials[1].groups[0].MAE,
    base = ref.groups[0].MAE;
  return (
    <>
      <h2>Predict the rainy-day error</h2>
      <p>
        Only 50 rainy deliveries remain in training instead of 250. Validation
        stays fixed. What happens to rainy-day MAE in this experiment?
      </p>
      <select
        aria-label="Challenge mode"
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
        {["Falls", "Rises", "Unchanged"].map((a) => (
          <button
            key={a}
            disabled={!!answer}
            onClick={() => {
              mark(a);
              assess({
                station: 9,
                mode,
                answer: a,
                prediction: a,
                correct:
                  a ===
                  (rain > base ? "Rises" : rain < base ? "Falls" : "Unchanged"),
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
          The generator adds seven minutes for rain, but weather is absent from
          the model. Think about which deliveries now dominate the fit.
        </p>
      )}
      {answer && (
        <>
          <p role="status">
            You predicted {answer.toLowerCase()}. Recorded Python · rain MAE
            moves from {fmt(base)} to {fmt(rain)} min. Overall MAE changes by
            only {fmt(trials[1].MAE - ref.MAE)} min. This result depends on the
            sample.
          </p>
          <p>
            Independently write Python to count each weather group and average
            its absolute errors. Explain how a small overall change can hide a
            larger group change.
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
function Compare({ index }: { index: number }) {
  const trial = trials[index];
  return (
    <div className="quality-grid">
      <div>
        <small>Weather mix · delivery counts</small>
        {(["train", "validation"] as const).map((k) => (
          <div key={k}>
            <h2>{k === "train" ? "Training" : "Validation"}</h2>
            {[ref, trial].map((t, i) => {
              const [a, b] = t.groups;
              return (
                <div key={i} className="mix">
                  <div className="line">
                    <span>{i ? "Selected" : "Reference"}</span>
                    <span>
                      {a[k]} rain · {b[k]} other
                    </span>
                  </div>
                  <div className="mixbar" aria-hidden="true">
                    <div
                      style={{ width: (100 * a[k]) / (a[k] + b[k]) + "%" }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ))}
        <p>{descriptions[index]}</p>
        <small>Model inputs</small>
        <code>{trial.inputs.join(" · ")}</code>
      </div>
      <div>
        <small>Recorded Python · Scikit-learn</small>
        <h2>Validation errors</h2>
        <table>
          <thead>
            <tr>
              <th>MAE · min</th>
              <th>Reference</th>
              <th>Selected</th>
            </tr>
          </thead>
          <tbody>
            {["Rain", "Other", "Overall"].map((label, i) => (
              <tr key={label}>
                <th>{label}</th>
                <td>{fmt(i === 2 ? ref.MAE : ref.groups[i].MAE)}</td>
                <td>{fmt(i === 2 ? trial.MAE : trial.groups[i].MAE)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p role="status">
          Rain MAE change · {fmt(trial.groups[0].MAE - ref.groups[0].MAE)} min
          <br />
          Overall change · {fmt(trial.MAE - ref.MAE)} min
        </p>
        <table>
          <thead>
            <tr>
              <th>Overall</th>
              <th>Reference</th>
              <th>Selected</th>
            </tr>
          </thead>
          <tbody>
            {(["RMSE", "R2"] as const).map((k) => (
              <tr key={k}>
                <th>{k === "R2" ? "R²" : "RMSE · min"}</th>
                <td>{fmt(ref[k])}</td>
                <td>{fmt(trial[k])}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          Lower MAE and RMSE are better. Higher R² is better. Other combines
          clear and cloudy trips.
        </p>
      </div>
    </div>
  );
}
export default function Quality({ assess }: { assess: (e: Evidence) => void }) {
  const [tab, open] = useState(0),
    [index, choose] = useState(1),
    [runs, log] = useState(loadTrials),
    [message, say] = useState("");
  const t = trials[index],
    [wet, dry] = t.groups;
  function change(i: number) {
    choose(i);
    say("");
  }
  function store() {
    const next = [index, ...runs];
    log(next);
    say(
      save("quality1", next)
        ? "Trial saved."
        : "Storage unavailable. Export before closing.",
    );
  }
  return (
    <div className="quality">
      <div className="tabs">
        {[...tabs, "Leakage sandbox"].map((name, i) => (
          <button key={i} aria-pressed={tab === i} onClick={() => open(i)}>
            {name}
          </button>
        ))}
      </div>
      {tab === 7 ? (
        <Sandbox />
      ) : tab === 6 ? (
        <Challenge assess={assess} />
      ) : (
        <>
          <div className="quality-controls">
            {labels.map((name, i) => (
              <button
                key={name}
                aria-pressed={i === index}
                onClick={() => change(i)}
              >
                {name}
              </button>
            ))}
          </div>
          <p>
            Source seed 42 · training draw 73 · validation draw 74 · noise 75.
            Separate samples from the original training and validation
            partitions.
          </p>
          {tab === 0 || tab === 5 ? (
            <>
              <Compare index={index} />
              <div className="actions">
                <button className="primary" onClick={store}>
                  Save trial
                </button>
                <button onClick={() => change(0)}>Reset to reference</button>
                <button onClick={() => open(7)}>Inspect leakage</button>
                <span role="status">{message}</span>
              </div>
              <details>
                <summary>Quality history ({runs.length})</summary>
                {runs.length ? (
                  <>
                    <button
                      onClick={() =>
                        download("quality-trials", {
                          seeds: {
                            source: 42,
                            training: 73,
                            validation: 74,
                            noise: 75,
                          },
                          groupOrder: ["Rain", "Other"],
                          reference: ref,
                          results: runs.map((i) => trials[i]),
                        })
                      }
                    >
                      Export results
                    </button>
                    {runs.map((i, n) => (
                      <div key={n}>
                        <button onClick={() => change(i)}>
                          Restore {labels[i]}
                        </button>
                      </div>
                    ))}
                  </>
                ) : (
                  <p>Save a trial to replay it.</p>
                )}
              </details>
              {tab === 5 && (
                <>
                  <h2>Change the population or the inputs</h2>
                  <p>
                    Save the reference. Try sampling bias. Compare rain and
                    other errors before reading the overall score. Reset to
                    restore representation. Switch to distribution shift and
                    identify which population changed. Finally test noise. A
                    single seed cannot establish that a random column is useful.
                  </p>
                </>
              )}
            </>
          ) : tab === 1 ? (
            <>
              <h2>{labels[index]}</h2>
              <p>{descriptions[index]}</p>
              <p>
                Sampling bias occurs when the selected training examples do not
                represent the intended population. A distribution shift means
                the conditions the model faces have changed. A random feature
                can capture coincidences that do not generalise.
              </p>
              <p>
                Rain adds time in this fictional system. The model cannot see
                weather, so an average over many dry trips can hide poor
                rainy-day performance. Group sizes matter because each delivery
                contributes one error. These weather groups describe operating
                conditions.
              </p>
              <p>
                Leakage is a separate failure. Information unavailable at
                prediction time reaches training or evaluation. Open the
                labelled sandbox to investigate without touching the benchmark.
              </p>
            </>
          ) : tab === 2 ? (
            <>
              <h2>Rebuild overall MAE</h2>
              <p>
                Add absolute errors, then divide by the number of deliveries. A
                group mean multiplied by its size recovers the group's total
                error.
              </p>
              <code>
                ({wet.validation} × {fmt(wet.MAE)} + {dry.validation} ×{" "}
                {fmt(dry.MAE)}) ÷ 200 ≈ {fmt(weighted(index))} min
              </code>
              <p>
                Live JavaScript uses unrounded Python means. Giving each group
                half the weight would instead give{" "}
                {fmt((wet.MAE + dry.MAE) / 2)} minutes. These answer different
                questions.
              </p>
              <p>
                Training rain share · {wet.train} ÷ 1,000 = {wet.train / 10}%.
                Validation rain share · {wet.validation} ÷ 200 ={" "}
                {wet.validation / 2}%.
              </p>
            </>
          ) : tab === 3 ? (
            <>
              <h2>Recorded Python</h2>
              <p>
                evaluate receives the original training and validation lists, “
                {t.scenario}” and seed 73. The leakage checks have their own
                Python view inside the sandbox.
              </p>
              <Python code={source} />
            </>
          ) : (
            <>
              <h2>Who calculated what?</h2>
              <p>
                Python random.Random shuffles new lists and supplies independent
                noise. Pandas builds new tables and selects weather groups.
                Scikit-learn fits LinearRegression and measures validation
                errors offline. The browser subtracts recorded scores and
                recomputes weighted means in JavaScript.
              </p>
              <p>
                Sampling without replacement avoids repeated IDs. Reweighting
                could retain all rows but would answer a different question. The
                fixed draws give repeatable comparisons, not uncertainty
                estimates. The final test set stays outside this experiment.
              </p>
              <p>
                The sandbox uses JavaScript sets and timing metadata. Its Python
                equivalent checks the same cases. These checks rely on accurate
                provenance and cannot detect every hidden dependency.
              </p>
            </>
          )}
        </>
      )}
    </div>
  );
}
