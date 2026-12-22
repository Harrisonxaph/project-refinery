import { useState } from "react";
import { levels, rows, transform, modes } from "./vector";
import data from "./reference.json";
import code from "./operations.py?raw";
import { tabs } from "../lesson";
import { download, save, type Evidence } from "../store";
import "./transform.css";
type Trial = {
  mode: string;
  encode: boolean;
  constant: boolean;
  index: number;
};
const baseline: Trial = {
  mode: "Raw",
  encode: false,
  constant: false,
  index: 0,
};
const fmt = (n: number) => Number(n.toFixed(5)).toString();
function trace(t: Trial) {
  return data.trials.find((r) => r.mode === t.mode && r.encode === t.encode)!;
}
function history(): Trial[] {
  try {
    const list = JSON.parse(localStorage.getItem("vectors1") || "[]");
    if (
      Array.isArray(list) &&
      list.every(
        (t) =>
          t &&
          modes.includes(t.mode) &&
          typeof t.encode === "boolean" &&
          typeof t.constant === "boolean" &&
          Number.isInteger(t.index) &&
          rows[t.index],
      )
    )
      return list;
  } catch {}
  return [];
}
function exportTrial(t: Trial) {
  const { mode, encode, constant, index } = t;
  const { offset, width, vector, flags } = transform(mode, encode, constant);
  return {
    ...t,
    seed: data.seed,
    record: rows[index].id,
    input: constant ? 8 : rows[index].km,
    offset,
    width,
    output: vector[index],
    levels,
    flags: flags[index],
    metrics: constant ? null : trace(t).metrics,
    comparisons: constant
      ? []
      : data.trials
          .filter((r) => r.mode === mode || r.encode === encode)
          .map(({ mode, encode, metrics }) => ({ mode, encode, metrics })),
  };
}
function Plot({ values, index }: { values: number[]; index: number }) {
  const low = Math.min(...values, 0),
    high = Math.max(...values, 0);
  const x = (v: number) => 14 + (452 * (v - low)) / (high - low || 1);
  return (
    <figure className="distribution">
      <svg
        viewBox="0 0 480 136"
        role="img"
        aria-label={`Training and validation distances on the same scale. Selected value ${fmt(values[index])}. Range ${fmt(low)} to ${fmt(high)} including zero and probe.`}
      >
        {[14, 127, 240, 353, 466].map((p) => (
          <path key={p} d={`M${p} 7v105`} stroke="#313e4d" />
        ))}
        <path d={`M${x(0)} 7v105`} stroke="#c8d2df" strokeDasharray="3 4" />
        {values.slice(0, -1).map((v, i) => (
          <circle
            key={i}
            cx={x(v)}
            cy={i < data.train ? 17 + (i % 6) * 7 : 75 + (i % 4) * 7}
            r="3.6"
            fill={i < data.train ? "#64e0c8" : "#a0bbff"}
            opacity=".7"
          />
        ))}
        <path
          d={`M${x(values[index])} 5v105`}
          stroke="#ffbc54"
          strokeWidth="2"
        />
        <circle
          cx={x(values[index])}
          cy={
            index < data.train
              ? 17 + (index % 6) * 7
              : index === values.length - 1
                ? 107
                : 75 + (index % 4) * 7
          }
          r="6"
          stroke="#151c25"
          fill="#ffbc54"
        />
        <text x="8" y="131">
          {fmt(low)}
        </text>
        <text x="472" y="131" textAnchor="end">
          {fmt(high)}
        </text>
      </svg>
      <figcaption>
        Training (top) · Validation (bottom) · Selected in amber. Axis includes
        zero and the practice probe.
      </figcaption>
    </figure>
  );
}
function Quiz({ assess }: { assess: (e: Evidence) => void }) {
  const [mode, set] = useState("Guided"),
    [answer, mark] = useState(""),
    [hint, show] = useState(false);
  const right = "Above 1";
  const result = transform("Min–max", true);
  return (
    <>
      <h2>Predict a new delivery</h2>
      <p>
        The training distances range from 2.1 to 50 km. A bike courier travels
        60 km. Where will the min–max value land without clipping?
      </p>
      <select
        value={mode}
        aria-label="Practice mode"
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
        {["Below 0", "Between 0 and 1", right].map((v) => (
          <button
            key={v}
            disabled={!!answer}
            onClick={() => {
              mark(v);
              assess({
                station: 6,
                mode,
                answer: v,
                prediction: v,
                correct: v === right,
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
        <p>Compare 60 − 2.1 with the training range of 50 − 2.1.</p>
      )}
      {answer && (
        <>
          <p role="status">
            {answer === right ? "Correct." : "Try the calculation."} (60 − 2.1)
            ÷ 47.9 = {fmt(result.vector.at(-1)!)}. A future delivery can exceed
            the training maximum. Refitting on it would leak information.
          </p>
          <p>
            Independently implement a Python function that accepts training
            distances and a new value. Test an unfamiliar distance and a
            constant training column. Explain your zero-range policy.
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
export default function Transform({
  assess,
}: {
  assess: (e: Evidence) => void;
}) {
  const [tab, open] = useState(0),
    [trial, set] = useState<Trial>({
      ...baseline,
      mode: "Standard",
      encode: true,
      index: data.train,
    }),
    [runs, log] = useState(history),
    [msg, say] = useState("");
  const [factor, compare] = useState("Vehicle indicators");
  const { mode, encode, constant, index } = trial;
  const { offset, width, vector, flags } = transform(mode, encode, constant);
  const row = rows[index],
    input = constant ? 8 : row.km,
    ref = trace(trial);
  const byVehicle = factor === "Vehicle indicators";
  const left = trace({
    ...trial,
    encode: byVehicle ? false : encode,
    mode: byVehicle ? mode : "Raw",
  });
  const right = trace({ ...trial, encode: byVehicle ? true : encode });
  const probe = index === rows.length - 1;
  function update(change: Partial<Trial>) {
    set({ ...trial, ...change });
    say("");
  }
  function store() {
    const next = [trial, ...runs];
    log(next);
    say(
      save("vectors1", next)
        ? "Trial saved."
        : "In memory only. Export before closing.",
    );
  }
  const controls = (
    <div className="vect-controls">
      <div>
        <small>Distance scale</small>
        <div className="actions">
          {modes.map((m) => (
            <button
              key={m}
              aria-pressed={m === mode}
              onClick={() => {
                update({ mode: m });
                compare("Distance scale");
              }}
            >
              {m}
            </button>
          ))}
        </div>
      </div>
      <button
        aria-pressed={encode}
        onClick={() => {
          update({ encode: !encode });
          compare("Vehicle indicators");
        }}
      >
        Vehicle indicators · {encode ? "On" : "Off"}
      </button>
      <button
        aria-pressed={constant}
        onClick={() => update({ constant: !constant })}
      >
        Constant 8 km · {constant ? "On" : "Off"}
      </button>
      <button
        onClick={() => {
          update(baseline);
          compare("Vehicle indicators");
        }}
      >
        Reset trial
      </button>
    </div>
  );
  return (
    <div className="vectors">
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
          {controls}
          {tab === 0 || tab === 5 ? (
            <>
              <div className="vect-grid">
                <div>
                  <small>Live JavaScript · seed 42</small>
                  <h2>Trace a delivery</h2>
                  <div className="actions">
                    <select
                      aria-label="Trace delivery"
                      value={index}
                      onChange={(e) => update({ index: +e.target.value })}
                    >
                      {rows.map((r, i) => (
                        <option value={i} key={i}>
                          {i < data.train
                            ? "Train"
                            : i === rows.length - 1
                              ? "Practice"
                              : "Validation"}{" "}
                          · {r.id}
                        </option>
                      ))}
                    </select>
                    <button onClick={() => update({ index: rows.length - 1 })}>
                      Try unseen bike
                    </button>
                  </div>
                  <div className="vect-stage">
                    <div>
                      <small>Input</small>
                      <strong>{input} km</strong>
                    </div>
                    <span>→</span>
                    <div>
                      <small>{mode}</small>
                      <strong>
                        {fmt(vector[index])}
                        {mode === "Raw" ? " km" : ""}
                      </strong>
                    </div>
                  </div>
                  <p>
                    ({input} − {fmt(offset)}) ÷ {fmt(width || 1)} ={" "}
                    {fmt(vector[index])}
                  </p>
                  {width === 0 && (
                    <p role="status">
                      No spread. Divide by 1 after centring to avoid division by
                      zero. All equal inputs map to zero.
                    </p>
                  )}
                  <div className="vect-stage">
                    <div>
                      <small>Vehicle</small>
                      <strong>{row.vehicle}</strong>
                    </div>
                    <span>→</span>
                    {encode ? (
                      levels.map((l, i) => (
                        <div key={l}>
                          <small>{l}</small>
                          <strong>{flags[index][i]}</strong>
                        </div>
                      ))
                    ) : (
                      <span>Excluded</span>
                    )}
                  </div>
                  <p>
                    {probe
                      ? "Practice only. Bike was absent from training. No new column is learned. This row never enters the scores."
                      : encode
                        ? "One-hot encoding creates one column per training category. A match becomes 1."
                        : "Enable vehicle indicators to add category information."}
                  </p>
                  <div className="actions">
                    <button className="primary" onClick={store}>
                      Save trial
                    </button>
                    <button onClick={() => open(3)}>Inspect Python</button>
                  </div>
                  <p role="status">{msg}</p>
                </div>
                <div>
                  <small>Fit on 140 · replay on 40</small>
                  <h2>{mode} distance</h2>
                  <Plot values={vector} index={index} />
                  {constant ? (
                    <p>
                      Constant-column practice is unscored. Turn it off to
                      restore the recorded comparison.
                    </p>
                  ) : (
                    <>
                      <h2>Validation results</h2>
                      <small>Recorded Python · Scikit-learn</small>
                      <label>
                        Compare{" "}
                        <select
                          value={factor}
                          onChange={(e) => compare(e.target.value)}
                        >
                          <option>Vehicle indicators</option>
                          <option>Distance scale</option>
                        </select>
                      </label>
                      <table>
                        <thead>
                          <tr>
                            <th>Metric</th>
                            <th>{byVehicle ? "Off" : "Raw"}</th>
                            <th>{byVehicle ? "On" : mode}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(["MAE", "RMSE", "R2"] as const).map((k) => (
                            <tr key={k}>
                              <th>{k === "R2" ? "R²" : k + " (min)"}</th>
                              <td>{left.metrics[k].toFixed(5)}</td>
                              <td>{right.metrics[k].toFixed(5)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <p>
                        {byVehicle
                          ? "Scale fixed at " + mode + "."
                          : "Vehicle indicators fixed " +
                            (encode ? "on." : "off.")}{" "}
                        Lower MAE and RMSE are better. Higher R² is better.
                      </p>
                      <p>
                        Recorded Pandas vs Polars · maximum absolute difference{" "}
                        {ref.delta.toExponential(2)} across the transformed
                        table.
                      </p>
                    </>
                  )}
                </div>
              </div>
              <details>
                <summary>Transformation history ({runs.length})</summary>
                {runs.length ? (
                  <>
                    <button
                      onClick={() =>
                        download("transformation-trials", runs.map(exportTrial))
                      }
                    >
                      Export trials
                    </button>
                    {runs.map((t, i) => (
                      <div key={i}>
                        <button
                          onClick={() => {
                            update(t);
                            compare("Vehicle indicators");
                          }}
                        >
                          Restore {t.mode} ·{" "}
                          {t.encode ? "Encoded" : "No vehicle"} ·{" "}
                          {t.constant ? "Constant" : rows[t.index].id}
                        </button>
                      </div>
                    ))}
                  </>
                ) : (
                  <p>Save a trial to replay it here.</p>
                )}
              </details>
              {tab === 5 && (
                <>
                  <h2>Change one choice at a time</h2>
                  <p>
                    Reset and save the raw trial. Change only the scale and
                    compare errors. With an intercept, linear regression can
                    adjust its coefficients to compensate for a shift and
                    rescaling. Now keep the scale fixed and add vehicle
                    indicators. Does validation error improve here? Turn them
                    off to reverse the change.
                  </p>
                </>
              )}
            </>
          ) : tab === 1 ? (
            <>
              <h2>Learn once, apply twice</h2>
              <p>
                A vector is an ordered column of numbers. Subtracting the same
                number from every distance shifts the whole vector. Dividing by
                the same positive width changes the spacing while keeping the
                order.
              </p>
              <p>
                Fit means learning those numbers from training rows. Apply means
                using the saved numbers on another table. Learning again on
                validation would expose future information. The source stays
                unchanged.
              </p>
              <p>
                Vehicles are names without a natural order. One-hot encoding
                uses separate yes-or-no columns. The all-zero fallback preserves
                the training layout for an unknown name, but cannot teach the
                model anything about that new type.
              </p>
            </>
          ) : tab === 2 ? (
            <>
              <h2>Work through the vector</h2>
              <p>
                For [2, 4, 6], the mean is 4. Subtract it to get [−2, 0, 2].
                Population standard deviation is √((4 + 0 + 4) ÷ 3) ≈ 1.633.
                Dividing gives [−1.225, 0, 1.225].
              </p>
              <p>
                Min–max subtracts the minimum and divides by the range. (4 − 2)
                ÷ (6 − 2) = 0.5. A constant column has zero range and spread.
                Here we substitute a denominator of one.
              </p>
              <p>
                Current {mode} calculation · ({input} − {fmt(offset)}) ÷{" "}
                {fmt(width || 1)} = {fmt(vector[index])}. Display values are
                rounded.
              </p>
            </>
          ) : tab === 3 ? (
            <>
              <p>
                Actual offline Python · the browser replays the calculation in
                JavaScript. Constant practice replaces every distance with 8
                before fitting.
              </p>
              {code
                .split("\n")
                .filter(Boolean)
                .map((l, i) => {
                  const [line, note] = l.split("  # ");
                  return (
                    <section key={i}>
                      <code>{line}</code>
                      <p>{note}</p>
                    </section>
                  );
                })}
            </>
          ) : (
            <>
              <h2>Two column engines</h2>
              <p>
                Live JavaScript uses fit and transform for the selected vector.
                In the Python generator NumPy calculates the mean, standard
                deviation and extrema. The apply function in this lesson uses
                Pandas to build a new table with copied kg, traffic and stops plus
                distance and optional indicators. The Polars alternative selects
                equivalent expressions using the same fitted values. Their
                agreement checks this fixture, not relative speed.
              </p>
              <p>
                Scikit-learn LinearRegression fits minutes on those columns. A
                production pipeline could use StandardScaler and OneHotEncoder
                with unknown categories ignored. Sparse encoding suits large
                vocabularies. These small dense tables trade memory for
                visibility.
              </p>
            </>
          )}
        </>
      )}
    </div>
  );
}
