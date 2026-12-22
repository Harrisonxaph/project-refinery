import { useState } from "react";
import { tabs } from "../lesson";
import { download, save, type Evidence } from "../store";
import {
  runs,
  rows,
  predict,
  cost,
  history,
  report,
  type Run,
  type Trial,
} from "./inference";
import timing from "./timing.json";
import code from "./fit.py?raw";
import "./training.css";
const fixed = (n: number) => n.toFixed(3);
const maxError =
  Math.ceil(
    Math.max(
      ...runs.flatMap((r) =>
        r.predictions.map((v, i) => Math.abs(v - rows[i].minutes)),
      ),
    ) / 10,
  ) * 10;
const maxTime =
  Math.ceil(Math.max(...runs.flatMap((r) => r.predictions)) / 20) * 20;
function Plot({ run, index }: { run: Run; index: number }) {
  const points = run.predictions.map((value, i) => ({
    x: 43 + (408 * value) / maxTime,
    y: 102 - (85 * (value - rows[i].minutes)) / maxError,
  }));
  return (
    <figure className="residual">
      <svg
        viewBox="0 0 470 224"
        role="img"
        aria-label={`400 validation errors, predicted minus actual minutes. ${rows[index].id} has error ${fixed(run.predictions[index] - rows[index].minutes)} minutes.`}
      >
        {[-1, -0.5, 0, 0.5, 1].map((n) => (
          <g key={n}>
            <path
              d={`M43 ${102 - n * 85}H451`}
              stroke={n ? "#35424f" : "#93a4b7"}
            />
            <text x="34" y={106 - n * 85} textAnchor="end">
              {n * maxError}
            </text>
          </g>
        ))}
        {[0, 0.25, 0.5, 0.75, 1].map((n) => (
          <text key={n} x={43 + n * 408} y="210" textAnchor="middle">
            {n * maxTime}
          </text>
        ))}
        {points.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r="2.7"
            fill={p.y < 102 ? "#ffc05a" : "#6fe3d0"}
            opacity=".66"
          />
        ))}
        <circle
          cx={points[index].x}
          cy={points[index].y}
          r="6"
          stroke="white"
          fill="#151c23"
          strokeWidth="2.5"
        />
      </svg>
      <figcaption>
        Predicted minutes → · Vertical error = prediction − actual. Amber means
        too high, teal means at or below actual. The ring marks your delivery.
      </figcaption>
    </figure>
  );
}
function Quiz({ assess }: { assess: (e: Evidence) => void }) {
  const [answer, mark] = useState(""),
    [hint, show] = useState(false),
    [mode, set] = useState("Guided");
  const [a, b] = runs.slice(3);
  return (
    <>
      <h2>Predict before comparing</h2>
      <p>
        A deeper tree can follow more rules. Training MAE falls from{" "}
        {fixed(a.training.MAE)} to {fixed(b.training.MAE)} minutes at depth 10
        versus 7. What happens to validation MAE on these routes?
      </p>
      <select
        aria-label="Practice mode"
        value={mode}
        onChange={(e) => {
          set(e.target.value);
          mark("");
          show(false);
        }}
      >
        <option>Guided</option>
        <option>Independent</option>
      </select>
      <div className="actions">
        {["Falls", "Rises", "Stays identical"].map((v) => (
          <button
            key={v}
            disabled={!!answer}
            onClick={() => {
              mark(v);
              assess({
                station: 10,
                mode,
                answer: v,
                prediction: v,
                correct:
                  v ===
                  (b.validation.MAE > a.validation.MAE
                    ? "Rises"
                    : b.validation.MAE < a.validation.MAE
                      ? "Falls"
                      : "Stays identical"),
                date: new Date().toISOString(),
              });
            }}
          >
            {v}
          </button>
        ))}
      </div>
      {!answer && mode === "Guided" && (
        <button onClick={() => show(true)}>Hint</button>
      )}
      {hint && !answer && (
        <p>
          Smaller leaves can fit random variation in training. Will that same
          variation appear on later routes?
        </p>
      )}
      {answer && (
        <>
          <p role="status">
            Your prediction · {answer}. Recorded Python validation MAE rose from{" "}
            {fixed(a.validation.MAE)} to {fixed(b.validation.MAE)} min. This is
            consistent with overfitting on this split.
          </p>
          <p>
            Independently write a mean predictor using only training answers.
            Calculate validation MAE and explain why fitting the mean on
            validation would invalidate your comparison.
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
function Leaderboard({
  model,
  select,
}: {
  model: number;
  select: (m: number) => void;
}) {
  return (
    <>
      <h2>Fit and validation</h2>
      <small>Scikit-learn · recorded Python</small>
      <table className="fit-table">
        <thead>
          <tr>
            <th>Model</th>
            <th>
              Train
              <br />
              MAE
            </th>
            <th>
              Valid.
              <br />
              MAE
            </th>
            <th>
              Fit
              <br />
              ms
            </th>
          </tr>
        </thead>
        <tbody>
          {runs.map((r, i) => (
            <tr key={r.name} className={model === i ? "active" : ""}>
              <th>
                <button aria-pressed={model === i} onClick={() => select(i)}>
                  {r.name}
                </button>
              </th>
              <td>{fixed(r.training.MAE)}</td>
              <td>{fixed(r.validation.MAE)}</td>
              <td>{fixed(cost(r))}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        MAE in minutes. Fit times are medians of {timing.repeats} recorded runs
        on {timing.platform}, Python {timing.python}, Scikit-learn{" "}
        {timing.sklearn}. Device and load affect timings.
      </p>
    </>
  );
}
export default function Training({
  assess,
}: {
  assess: (e: Evidence) => void;
}) {
  const [tab, open] = useState(0),
    [trial, set] = useState<Trial>({ model: 3, row: 0 }),
    [saved, log] = useState(history),
    [message, say] = useState("");
  const { model, row } = trial,
    r = runs[model],
    delivery = rows[row],
    { value, steps } = predict(r, delivery);
  function update(t: Partial<Trial>) {
    set({ ...trial, ...t });
    say("");
  }
  function store() {
    const next = [trial, ...saved];
    log(next);
    say(
      save("training1", next)
        ? "Trial saved."
        : "Storage unavailable. Export before closing.",
    );
  }
  return (
    <div className="training">
      <div className="tabs">
        {tabs.map((name, i) => (
          <button key={name} aria-pressed={tab === i} onClick={() => open(i)}>
            {name}
          </button>
        ))}
      </div>
      {tab === 6 ? (
        <Quiz assess={assess} />
      ) : (
        <>
          {tab === 0 || tab === 5 ? (
            <>
              <div className="fit-audit">
                <span>Seed 42</span>
                <span>1,400 training</span>
                <span>400 validation</span>
                <span>200 final · locked</span>
              </div>
              <div className="fit-grid">
                <div>
                  <Leaderboard
                    model={model}
                    select={(model) => update({ model })}
                  />
                  <div className="actions">
                    <button className="primary" onClick={store}>
                      Save trial
                    </button>
                    <button onClick={() => update({ model: 0, row: 0 })}>
                      Reset to mean
                    </button>
                  </div>
                  <p role="status">{message}</p>
                </div>
                <div>
                  <h2>{r.name} · validation errors</h2>
                  <small>Residual plot · minutes</small>
                  <Plot run={r} index={row} />
                  <div className="fit-metrics">
                    {(["MAE", "RMSE", "R2"] as const).map((k) => (
                      <div key={k}>
                        <small>{k === "R2" ? "R²" : k + " · min"}</small>
                        <strong>{fixed(r.validation[k])}</strong>
                      </div>
                    ))}
                  </div>
                  <p>
                    Lower errors and higher R² are better. Validation MAE minus
                    training MAE is {fixed(r.validation.MAE - r.training.MAE)}{" "}
                    min.
                  </p>
                </div>
              </div>
              <section className="prediction">
                <div className="line">
                  <h2>Trace a prediction</h2>
                  <select
                    aria-label="Validation delivery"
                    value={row}
                    onChange={(e) => update({ row: +e.target.value })}
                  >
                    {rows.map((d, i) => (
                      <option key={d.id} value={i}>
                        {d.id}
                      </option>
                    ))}
                  </select>
                </div>
                <p>
                  {delivery.route} · {delivery.km} km · {delivery.kg} kg ·{" "}
                  {delivery.traffic}% traffic · {delivery.stops} stops
                </p>
                <div className="fit-metrics">
                  <div>
                    <small>Predicted</small>
                    <strong>{fixed(value)}</strong>
                  </div>
                  <div>
                    <small>Actual</small>
                    <strong>{delivery.minutes}</strong>
                  </div>
                  <div>
                    <small>Error · min</small>
                    <strong>{fixed(value - delivery.minutes)}</strong>
                  </div>
                </div>
                <p>
                  Live JavaScript applies the fitted Python parameters. Values
                  shown are rounded. Only the four departure inputs can affect a
                  prediction.
                </p>
                <details>
                  <summary>
                    How {r.name} predicted {fixed(value)} minutes
                  </summary>
                  {steps.map((step, i) => (
                    <code key={i}>
                      {i + 1}. {step}
                    </code>
                  ))}
                </details>
              </section>
              <details>
                <summary>Training history ({saved.length})</summary>
                {saved.length ? (
                  <>
                    <button
                      onClick={() =>
                        download("training-trials", saved.map(report))
                      }
                    >
                      Export trials
                    </button>
                    {saved.map((s, i) => (
                      <div key={i}>
                        <button onClick={() => update(s)}>
                          Restore {runs[s.model].name} · {rows[s.row].id}
                        </button>
                      </div>
                    ))}
                  </>
                ) : (
                  <p>Save a trial to replay the model and selected delivery.</p>
                )}
              </details>
              {tab === 5 && (
                <>
                  <h2>Change only the model</h2>
                  <p>
                    Reset to the mean and save the reference. Compare Linear
                    with Tree 3 on the same parcel. Increase maximum depth to 7
                    and 10. Look for a lower training error paired with a higher
                    validation error. Restore a shallower model and explain your
                    decision.
                  </p>
                </>
              )}
            </>
          ) : tab === 1 ? (
            <>
              <h2>Fit once, test on later routes</h2>
              <p>
                Training adjusts a model to known answers. Validation asks how
                far its estimates miss on deliveries from later routes. The
                final test is reserved for a future locked evaluation. No rows
                from it enter this station.
              </p>
              <p>
                Mean ignores inputs and always returns the average training
                time. Linear adds weighted contributions to a starting value. A
                decision tree learns yes-or-no questions that reduce squared
                error. Each final group, called a leaf, predicts its training
                average. A depth limit of 7 permits up to seven questions per
                path.
              </p>
              <p>
                A deeper tree can memorise quirks of familiar deliveries. Watch
                the gap between training and validation. A low training error
                alone cannot establish performance on new routes. The depths
                were chosen after exploring validation results, so this is a
                teaching comparison.
              </p>
            </>
          ) : tab === 2 ? (
            <>
              <h2>From a prediction to a score</h2>
              <p>
                For {delivery.id}, {r.name} predicts {fixed(value)} minutes.
                Subtract {delivery.minutes} actual minutes to get{" "}
                {fixed(value - delivery.minutes)}. Its absolute error is{" "}
                {fixed(Math.abs(value - delivery.minutes))} minutes.
              </p>
              <p>
                For actual [10, 20] and predicted [12, 16], mean absolute error
                is (2 + 4) ÷ 2 = 3 min. Root mean squared error is √((4 + 16) ÷
                2) ≈ 3.162 min. It gives larger misses extra weight.
              </p>
              <p>
                R² = 1 − (4 + 16) ÷ (25 + 25) = 0.6. The denominator uses the
                actual mean of 15. A model that predicts the training mean can
                score below zero when the validation mean differs.
              </p>
            </>
          ) : tab === 3 ? (
            <>
              <h2>Recorded Python</h2>
              <p>
                Each run starts with fresh training and validation tables. The
                timing profile repeats fitting separately from deterministic
                score generation.
              </p>
              {code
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
          ) : (
            <>
              <h2>Execution and controls</h2>
              <p>
                Scikit-learn fits DummyRegressor, LinearRegression and
                DecisionTreeRegressor in Python. Pandas copies the source into
                tables. No scaling or imputation is fitted here. The generator
                checks every record against the approved partition manifest,
                then checks route, ID and date separation.
              </p>
              <p>
                JavaScript replays coefficients or tree splits for your selected
                row. SVG plots the recorded Python errors on fixed axes. The
                browser never reruns training. Fit times exclude feature
                preparation and prediction.
              </p>
              <p>
                Linear regression is easy to inspect but misses interactions
                without extra features. Trees can represent thresholds and
                interactions but can be unstable. A forest could average several
                trees at greater cost.
              </p>
            </>
          )}
        </>
      )}
    </div>
  );
}
