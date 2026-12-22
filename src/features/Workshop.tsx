import { useState } from "react";
import { tabs } from "../lesson";
import { download, save, type Evidence } from "../store";
import {
  baseline,
  derive,
  groups,
  loadTrials,
  pair,
  records,
  report,
  select,
  type Plan,
} from "./model";
import source from "./engineering.py?raw";
import "./workshop.css";

const names = { cycle: "Hour cycle", interaction: "Distance × traffic" };
const fmt = (n: number) => Number(n.toFixed(4));
function Clock({ hour }: { hour: number }) {
  const { hour_sin: x, hour_cos: y } = derive({ hour, km: 0, traffic: 0 });
  return (
    <svg
      className="hour-clock"
      viewBox="0 0 180 180"
      role="img"
      aria-label={`Hour ${hour}, sine ${fmt(x)}, cosine ${fmt(y)}`}
    >
      <circle cx="90" cy="90" r="64" fill="#101720" stroke="#566574" />
      {Array.from({ length: 24 }, (_, i) => (
        <path
          key={i}
          transform={`rotate(${15 * i} 90 90)`}
          stroke={i % 6 ? "#718191" : "#d5e2ec"}
          strokeWidth="2"
          d={i % 6 ? "M90 26v5" : "M90 26v10"}
        />
      ))}
      <path stroke="#435366" d="M26 90h128M90 26v128" />
      <path
        stroke="var(--mint)"
        strokeDasharray="4 3"
        fill="none"
        d={`M90 90h${x * 64}v${-y * 64}`}
      />
      <path
        stroke="var(--gold)"
        strokeWidth="3"
        d={`M90 90l${x * 64} ${-y * 64}`}
      />
      <circle cx={90 + x * 64} cy={90 - y * 64} r="5" fill="var(--gold)" />
      <g textAnchor="middle" fill="#cad4df" fontSize="12">
        <text x="90" y="17">
          00
        </text>
        <text x="168" y="94">
          06
        </text>
        <text x="90" y="173">
          12
        </text>
        <text x="12" y="94">
          18
        </text>
      </g>
    </svg>
  );
}
function Comparison({ plan }: { plan: Plan }) {
  const { fixed, off, on } = pair(plan);
  const delta = on.MAE - off.MAE;
  return (
    <section>
      <small>Recorded Python · Scikit-learn</small>
      <h2>{names[plan.focus]}</h2>
      <p>
        {names[fixed]} stays {plan[fixed] ? "on" : "off"}. Both models use the
        same 1,400 training and 400 validation deliveries.
      </p>
      <table className={plan[plan.focus] ? "with" : "without"}>
        <thead>
          <tr>
            <th>Metric</th>
            <th>Without{!plan[plan.focus] && <small>Active</small>}</th>
            <th>With{plan[plan.focus] && <small>Active</small>}</th>
          </tr>
        </thead>
        <tbody>
          {(["MAE", "RMSE", "R2"] as const).map((k) => (
            <tr key={k}>
              <th>{k === "R2" ? "R²" : k + " (min)"}</th>
              <td>{off[k].toFixed(5)}</td>
              <td>{on[k].toFixed(5)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p role="status">
        Adding this group {delta < 0 ? "lowers" : "raises"} MAE by{" "}
        {Math.abs(delta).toFixed(5)} min on these routes.
      </p>
      <small>
        Active inputs · {(plan[plan.focus] ? on : off).columns.length}
      </small>
      <code>{(plan[plan.focus] ? on : off).columns.join(" · ")}</code>
      <p>
        Lower MAE and RMSE are better. Higher R² is better. Tiny changes can
        reflect sampling noise.
      </p>
    </section>
  );
}
function Challenge({ assess }: { assess: (e: Evidence) => void }) {
  const [answer, mark] = useState(""),
    [mode, set] = useState("Guided"),
    [hint, show] = useState(false);
  function reset() {
    mark("");
    show(false);
  }
  const { off, on } = pair(baseline);
  return (
    <>
      <h2>Predict the effect of an interaction</h2>
      <p>
        Start with the four base inputs. Keep hour features off. What happens to
        validation MAE when we add distance × traffic?
      </p>
      <select
        aria-label="Challenge mode"
        value={mode}
        onChange={(e) => {
          set(e.target.value);
          reset();
        }}
      >
        <option>Guided</option>
        <option>Independent</option>
      </select>
      <div className="actions">
        {["Falls", "Rises", "Stays identical"].map((a) => (
          <button
            key={a}
            disabled={!!answer}
            onClick={() => {
              mark(a);
              assess({
                station: 8,
                mode,
                answer: a,
                prediction: a,
                correct:
                  a ===
                  (on.MAE < off.MAE
                    ? "Falls"
                    : on.MAE > off.MAE
                      ? "Rises"
                      : "Stays identical"),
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
      {!answer && hint && (
        <p>
          In this fictional company, congestion adds more minutes to a long trip
          than to a short one. Can addition alone express that?
        </p>
      )}
      {answer && (
        <>
          <p role="status">
            Your prediction · {answer}. Recorded Python MAE moves from{" "}
            {off.MAE.toFixed(5)} to {on.MAE.toFixed(5)} min. Our synthetic
            generator includes this product. A new dataset might behave
            differently.
          </p>
          <p>
            Now write a Python function that returns the interaction for a 30 km
            trip at 40% traffic. Test zero traffic. Explain why actual trip
            speed cannot be an input at departure.
          </p>
          <button onClick={reset}>Retry</button>
        </>
      )}
    </>
  );
}
export default function Workshop({
  assess,
}: {
  assess: (e: Evidence) => void;
}) {
  const [tab, open] = useState(0),
    [plan, set] = useState<Plan>({ ...baseline, interaction: true }),
    [runs, log] = useState(loadTrials),
    [notice, say] = useState(""),
    [blocked, warn] = useState(""),
    [hour, move] = useState(23);
  const row = records[plan.index],
    v = derive(row);
  function change(p: Plan) {
    set(p);
    say("");
    warn("");
  }
  function toggle(name: string) {
    try {
      change(select(plan, name));
    } catch (e) {
      warn((e as Error).message);
    }
  }
  function store() {
    const next = [plan, ...runs];
    log(next);
    say(
      save("features1", next)
        ? "Trial saved."
        : "Session only. Export before closing.",
    );
  }
  return (
    <div className="workshop">
      <div className="tabs">
        {tabs.map((name, i) => (
          <button key={name} aria-pressed={i === tab} onClick={() => open(i)}>
            {name}
          </button>
        ))}
      </div>
      {tab === 6 ? (
        <Challenge assess={assess} />
      ) : (
        <>
          <div className="feature-controls">
            {groups.map((g) => (
              <button key={g} aria-pressed={plan[g]} onClick={() => toggle(g)}>
                {names[g]} · {plan[g] ? "On" : "Off"}
              </button>
            ))}
            <button onClick={() => toggle("speed")}>Try actual speed</button>
            <button
              onClick={() => {
                change(baseline);
                move(23);
              }}
            >
              Reset trial
            </button>
          </div>
          {blocked && <p role="alert">{blocked}</p>}
          {tab === 0 || tab === 5 ? (
            <>
              <div className="feature-grid">
                <section>
                  <small>Live JavaScript · seed 42</small>
                  <div className="line">
                    <h2>At departure</h2>
                    <select
                      aria-label="Training delivery"
                      value={plan.index}
                      onChange={(e) =>
                        change({ ...plan, index: +e.target.value })
                      }
                    >
                      {records.map((r, i) => (
                        <option key={r.id} value={i}>
                          {r.id}
                        </option>
                      ))}
                    </select>
                  </div>
                  <p>
                    {row.route} · {row.kg} kg · {row.stops} planned stops
                  </p>
                  <div className="clock-panel">
                    <Clock hour={row.hour} />
                    <div>
                      <small>
                        Hour · {plan.cycle ? "included" : "preview"}
                      </small>
                      <strong>{String(row.hour).padStart(2, "0")}:00</strong>
                      <div>Across {fmt(v.hour_sin)}</div>
                      <div>Up {fmt(v.hour_cos)}</div>
                      <small>Clock position</small>
                    </div>
                  </div>
                  <p>
                    Midnight sits next to 11 pm on a clock. Giving the model two
                    numbers for the clock position keeps those hours close
                    together.
                  </p>
                  <div className="product">
                    <small>
                      Traffic exposure ·{" "}
                      {plan.interaction ? "included" : "preview"}
                    </small>
                    <strong>
                      {row.km} km × {row.traffic}% = {fmt(v.traffic_km)} km
                    </strong>
                    <div className="track">
                      <div style={{ width: row.traffic + "%" }} />
                    </div>
                  </div>
                  <p>
                    Planned distance × departure congestion estimate. The
                    product is a model input, not extra distance driven.
                    Choosing another delivery changes this preview only.
                  </p>
                </section>
                <Comparison plan={plan} />
              </div>
              <div className="actions">
                <button className="primary" onClick={store}>
                  Save trial
                </button>
                <button onClick={() => open(3)}>Inspect Python</button>
                <span role="status">{notice}</span>
              </div>
              <details>
                <summary>Feature history ({runs.length})</summary>
                {runs.length ? (
                  <>
                    <button
                      onClick={() =>
                        download("feature-trials", runs.map(report))
                      }
                    >
                      Export trials
                    </button>
                    {runs.map((r, i) => (
                      <div key={i}>
                        <button onClick={() => change(r)}>
                          Restore {records[r.index].id} · Hour{" "}
                          {r.cycle ? "on" : "off"} · Interaction{" "}
                          {r.interaction ? "on" : "off"}
                        </button>
                      </div>
                    ))}
                  </>
                ) : (
                  <p>Save a trial to replay the feature choices.</p>
                )}
              </details>
              {tab === 5 && (
                <>
                  <h2>Remove one group at a time</h2>
                  <p>
                    Enable both groups. Save a trial, then remove the hour pair.
                    Inspect the change. Repeat with the interaction instead. Try
                    actual speed, then replace it with the departure traffic
                    estimate. Explain why the comparison must keep validation
                    routes fixed.
                  </p>
                  <h2>Practice clock · unscored</h2>
                  <label>
                    Departure hour {hour}:00
                    <input
                      type="range"
                      min="0"
                      max="23"
                      value={hour}
                      onChange={(e) => move(+e.target.value)}
                    />
                  </label>
                  <div className="clock-panel">
                    <Clock hour={hour} />
                    <div>
                      sin {fmt(Math.sin((hour * Math.PI) / 12))}
                      <br />
                      cos {fmt(Math.cos((hour * Math.PI) / 12))}
                    </div>
                  </div>
                  <p>
                    Compare 23 and 0. Their positions are one hour apart. This
                    practice clock does not alter the fixed records or model
                    scores.
                  </p>
                </>
              )}
            </>
          ) : tab === 1 ? (
            <>
              <h2>Give the model a useful relationship</h2>
              <p>
                A feature is one input column. A linear model normally adds a
                fixed traffic effect regardless of trip length. Multiplying
                traffic by distance lets the same congestion matter more on a
                longer route.
              </p>
              <p>
                Hours repeat each day. A clock places 23:00 beside midnight.
                Sine and cosine describe that position together. One coordinate
                alone can map two hours to the same number.
              </p>
              <p>
                An ablation removes one feature group and refits the model,
                keeping the other choices fixed. Compare the same later routes.
                The original deliveries are copied and the final test remains
                outside this experiment.
              </p>
              <p>
                Prediction happens at departure. We assume planned distance,
                parcel weight, departure traffic estimate, planned stops and
                hour are available then. Actual speed needs elapsed minutes, the
                answer we are predicting. Using it would leak the target.
              </p>
            </>
          ) : tab === 2 ? (
            <>
              <h2>Optional maths · one day is one turn</h2>
              <p>
                The two numbers are called sine (across) and cosine (up).
                Radians measure turns. One full turn is 2π, about 6.28. Angle =
                hour × 2π ÷ 24 radians. At 06:00 this is π ÷ 2, giving sine 1
                and cosine 0. For hour {row.hour}, the pair is (
                {fmt(v.hour_sin)}, {fmt(v.hour_cos)}).
              </p>
              <h2>Distance and traffic</h2>
              <p>
                {row.km} km × ({row.traffic} ÷ 100) = {fmt(v.traffic_km)} km. At
                50% congestion, 10 km contributes 5 km of exposure while 40 km
                contributes 20 km. The regression learns the conversion to
                predicted minutes.
              </p>
              <p>
                Paired change = MAE with the feature − MAE without it. A
                negative change means smaller average errors. Use unrounded
                scores before subtraction.
              </p>
            </>
          ) : tab === 3 ? (
            <>
              <h2>Recorded Python</h2>
              <p>
                design builds a fresh table. evaluate refits the same regression
                for each choice. The comments explain the source line by line.
              </p>
              {source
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
              <h2>Live and recorded calculations</h2>
              <p>
                JavaScript derive uses Math.sin and Math.cos for the clock and
                multiplies distance by the congestion fraction. The browser
                selects a recorded score pair and subtracts MAEs.
              </p>
              <p>
                Python uses Pandas for named columns and NumPy for vector
                operations. Scikit-learn LinearRegression fits the four feature
                combinations ahead of time. A tree can learn some interactions
                without an explicit product. One sine and cosine pair cannot
                describe every traffic pattern.
              </p>
              <p>
                The reviewed list permits only known formulas. It blocks
                unsupported requests before fitting. For real data, check how
                and when each source field was collected.
              </p>
            </>
          )}
        </>
      )}
    </div>
  );
}
