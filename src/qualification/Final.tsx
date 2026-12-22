import { useState } from "react";
import { tabs } from "../lesson";
import { download, type Evidence } from "../store";
import candidate from "./candidate.json";
import report from "./report.json";
import python from "./evaluate.py?raw";
import access from "../../qualification-access.json";
const metrics = ["MAE", "RMSE", "R2"] as const;
export default function Final({ assess }: { assess: (e: Evidence) => void }) {
  const [tab, open] = useState(0),
    [answer, mark] = useState(""),
    [hint, help] = useState(false),
    [mode, choose] = useState("Guided"),
    [miss, change] = useState(6);
  return (
    <>
      <div className="tabs">
        {tabs.map((name, i) => (
          <button key={name} aria-pressed={tab === i} onClick={() => open(i)}>
            {name}
          </button>
        ))}
      </div>
      {tab === 0 ? (
        <>
          <small>Recorded Python · One completed evaluation</small>
          <h2>Off by {report.scores.MAE.toFixed(2)} minutes on average</h2>
          <p>
            We chose the linear model because it had the smallest average miss
            among five models on the practice deliveries. We kept its rules
            fixed and checked it once on later routes.
          </p>
          <div
            style={{
              display: "flex",
              height: 12,
              borderRadius: 4,
              overflow: "hidden",
            }}
            aria-hidden="true"
          >
            {[
              candidate.train,
              candidate.validationCount,
              candidate.finalCount,
            ].map((n, i) => (
              <div
                key={n}
                style={{
                  flex: n,
                  background: ["#7994af", "var(--gold)", "var(--mint)"][i],
                }}
              />
            ))}
          </div>
          <p>
            {candidate.train.toLocaleString("en-US")} to learn ·{" "}
            {candidate.validationCount} to choose · {candidate.finalCount} to
            check once
          </p>
          <table>
            <thead>
              <tr>
                <th>Measure</th>
                <th>Validation</th>
                <th>Final</th>
              </tr>
            </thead>
            <tbody>
              {metrics.map((k, i) => (
                <tr key={k}>
                  <th>{["MAE · min", "RMSE · min", "R²"][i]}</th>
                  <td>{candidate.validation[k].toFixed(i === 2 ? 3 : 2)}</td>
                  <td>{report.scores[k].toFixed(i === 2 ? 3 : 2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            MAE averages the size of each miss. RMSE gives larger misses more
            influence. Lower is better for both. R² compares squared misses with
            guessing the group average. A value of 1 means a perfect fit.
          </p>
          <p>
            The average miss fell on the final group. The model stayed the same.
            Different deliveries can be easier or harder to predict. This result
            describes fictional routes only.
          </p>
          <details>
            <summary>Inspect the frozen model and access record</summary>
            <p>
              Training Facility · {candidate.name} · seed {candidate.seed}.
              Routes, delivery IDs and dates stayed separate. The test is
              closed. No final rows or individual guesses are included.
            </p>
            <p>
              Starting value {candidate.offset.toFixed(4)} minutes. Each input
              adds its value times the multiplier below.
            </p>
            {candidate.fields.map((f, i) => (
              <p key={f}>
                {f} × {candidate.weights[i].toFixed(4)}
              </p>
            ))}
            <p>
              Frozen revision {report.freeze.slice(0, 12)} · recorded{" "}
              {access.opened.slice(0, 10)} UTC · scikit-learn {access.sklearn}
            </p>
            <button
              onClick={() =>
                download("parcel-v1-final", { candidate, access, report })
              }
            >
              Export final report
            </button>
          </details>
        </>
      ) : tab === 1 ? (
        <>
          <h2>Why stop after one check?</h2>
          <p>
            Training finds patterns. Validation helps choose between models. The
            final group answers a different question. How well does our chosen
            model handle deliveries that played no part in those decisions?
          </p>
          <p>
            If we keep changing the model until this score looks good, we are
            learning from the test. That makes the score less trustworthy. A new
            candidate needs fresh examples. Opening this page just reads the
            saved result.
          </p>
        </>
      ) : tab === 2 ? (
        <>
          <h2>Two practice deliveries</h2>
          <p>
            Suppose both took 20 minutes. Guesses of 18 and 26 miss by 2 and 6
            minutes. Ignore direction for mean absolute error. (2 + 6) ÷ 2 = 4
            minutes.
          </p>
          <p>
            Root mean squared error squares the misses first. (4 + 36) ÷ 2 = 20.
            The square root of 20 is about 4.47 minutes. The larger miss counts
            more.
          </p>
          <p>
            For R², try actual times 10 and 20 and predictions 12 and 16.
            Squared misses total 4 + 16 = 20. Guessing the average of 15 gives
            25 + 25 = 50. R² = 1 − 20 ÷ 50 = 0.6. This measures improvement over
            the average guess on this group, not the percentage of correct
            predictions.
          </p>
        </>
      ) : tab === 3 ? (
        <>
          <h2>Python used for the single check</h2>
          <p>
            The candidate dictionary stores the fixed rules. Each row is a
            dictionary of delivery details. The browser shows recorded results.
          </p>
          {python
            .split("\n")
            .filter(Boolean)
            .map((s, i) => {
              const [line, note] = s.split("  # ");
              return (
                <section key={i}>
                  <code>{line}</code>
                  <p>{note}</p>
                </section>
              );
            })}
        </>
      ) : tab === 4 ? (
        <>
          <h2>Who measured the misses?</h2>
          <p>
            Python applied the stored multipliers. Scikit-learn calculated all
            three scores with the same functions used during validation. NumPy
            could compute them from the individual misses. Only summaries were
            saved, so this page cannot tell us which routes were hardest.
          </p>
          <p>
            JavaScript displays the recorded values and runs the separate
            two-delivery exercise. You can repeat the exercise freely.
          </p>
        </>
      ) : tab === 5 ? (
        <>
          <h2>Does one large miss matter?</h2>
          <small>Practice only · Live JavaScript</small>
          <p>
            The first guess misses by 2 minutes. Predict which measure will rise
            faster as the second miss grows above 2.
          </p>
          <label>
            Second miss · {miss} minutes
            <input
              style={{ width: "100%", minHeight: 44 }}
              type="range"
              min={2}
              max={20}
              value={miss}
              onChange={(e) => change(+e.target.value)}
            />
          </label>
          <p aria-live="polite">
            MAE {((2 + miss) / 2).toFixed(2)} min · RMSE{" "}
            {Math.sqrt((4 + miss ** 2) / 2).toFixed(2)} min
          </p>
          <p>
            Squaring a large miss gives it extra influence. The final report
            stays fixed.
          </p>
          <button onClick={() => change(6)}>Reset practice</button>
        </>
      ) : (
        <>
          <h2>Can we reuse this test?</h2>
          <p>
            A team changes the model after seeing its final score. What should
            they use to check the new model independently?
          </p>
          <select
            aria-label="Practice mode"
            value={mode}
            onChange={(e) => {
              choose(e.target.value);
              mark("");
              help(false);
            }}
          >
            <option>Guided</option>
            <option>Independent</option>
          </select>
          <div className="actions">
            {["The same final group", "Fresh untouched deliveries"].map((a) => (
              <button
                key={a}
                disabled={!!answer}
                onClick={() => {
                  mark(a);
                  assess({
                    station: 17,
                    mode,
                    prediction: a,
                    answer: a,
                    correct: a.startsWith("Fresh"),
                    date: new Date().toISOString(),
                  });
                }}
              >
                {a}
              </button>
            ))}
          </div>
          {!answer && mode === "Guided" && (
            <button onClick={() => help(true)}>Hint</button>
          )}
          {hint && !answer && (
            <p>Which group has already influenced the team’s decisions?</p>
          )}
          {answer && (
            <>
              <p role="status">
                {answer.startsWith("Fresh")
                  ? "Correct."
                  : "Consider what guided the change."}{" "}
                The old score influenced the new model. A fresh group keeps the
                next check independent.
              </p>
              <p>
                Write one sentence reporting the average miss, the sample size
                and one limitation. Explain why the result cannot guarantee
                future performance.
              </p>
              <button
                onClick={() => {
                  mark("");
                  help(false);
                }}
              >
                Retry
              </button>
            </>
          )}
        </>
      )}
    </>
  );
}
