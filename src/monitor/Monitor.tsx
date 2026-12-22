import { useState } from "react";
import { tabs } from "../lesson";
import { download, save, type Evidence } from "../store";
import data from "./v1.json";
import python from "./watch.py?raw";
import { bundle, changes, restore, run, verified, type Change } from "./run";
const baseline = run("Original").result!;
const key = "monitor-v1";
function history(): Change[] {
  try {
    const a = JSON.parse(localStorage.getItem(key) || "[]");
    if (Array.isArray(a) && a.every((c) => changes.includes(c))) return a;
  } catch {}
  return [];
}
export default function Monitor({ assess }: { assess: (e: Evidence) => void }) {
  const [tab, open] = useState(0),
    [change, set] = useState<Change>("Original"),
    [status, say] = useState(""),
    [runs, log] = useState(history),
    [index, pick] = useState(1);
  const [answer, mark] = useState(""),
    [mode, choose] = useState("Guided"),
    [hint, show] = useState(false);
  const { distances, result } = run(change);
  const row = data.check[index];
  function replay(c: Change, message: string) {
    if (!verified(c)) {
      say("Reference mismatch. Replay stopped.");
      return;
    }
    set(c);
    say(message);
  }
  return (
    <div>
      <div className="tabs">
        {tabs.map((t, i) => (
          <button key={t} aria-pressed={tab === i} onClick={() => open(i)}>
            {t}
          </button>
        ))}
      </div>
      {tab === 0 || tab === 5 ? (
        <>
          <h2>Can we trust today’s distances?</h2>
          <p>
            Our model learned two typical times from {data.train.length} earlier
            deliveries. Below 25 km it predicts {baseline.model[0].toFixed(1)}{" "}
            minutes. From 25 km it predicts {baseline.model[1].toFixed(1)}. Try
            changing what the model sees for the same {data.check.length} later
            deliveries.
          </p>
          <div className="actions">
            {changes.map((c, i) => (
              <button
                key={c}
                aria-pressed={change === c}
                onClick={() => replay(c, "")}
              >
                {["Original", "One negative distance", "Add 20 km to all"][i]}
              </button>
            ))}
          </div>
          <article aria-live="polite">
            <small>
              Live JavaScript · {data.version} · {change}
            </small>
            <h2
              style={{
                color: !result
                  ? "#ff9999"
                  : result.alert
                    ? "var(--gold)"
                    : "var(--mint)",
              }}
            >
              {!result
                ? "Blocked · impossible distance"
                : result.alert
                  ? "Drift alert · average distance changed"
                  : "Checks passed"}
            </h2>
            {result ? (
              <>
                <p>
                  Average distance is {Math.abs(result.shift).toFixed(2)} km{" "}
                  {result.shift > 0 ? "above" : "below"} training. We flag gaps
                  over 10 km. This warning asks us to investigate.
                </p>
                <table>
                  <thead>
                    <tr>
                      <th>Average miss</th>
                      <th>Original</th>
                      <th>Now</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <th>Minutes</th>
                      <td>{baseline.mae.toFixed(2)}</td>
                      <td
                        style={{
                          color:
                            result.mae > baseline.mae
                              ? "var(--gold)"
                              : "inherit",
                        }}
                      >
                        {result.mae.toFixed(2)}
                      </td>
                    </tr>
                  </tbody>
                </table>
                <p>
                  We can measure this error only once the actual times arrive. A
                  shift alone cannot tell us how well predictions work.
                </p>
                <label>
                  Inspect delivery{" "}
                  <select value={index} onChange={(e) => pick(+e.target.value)}>
                    {data.check.map((r, i) => (
                      <option key={r.id} value={i}>
                        {r.id}
                      </option>
                    ))}
                  </select>
                </label>
                <p>
                  {row.km} km → {distances[index].toFixed(1)} km. Prediction{" "}
                  {baseline.guesses[index].toFixed(1)} →{" "}
                  {result.guesses[index].toFixed(1)} minutes. Actual time stayed{" "}
                  {row.minutes} minutes.
                </p>
                <p>
                  {baseline.guesses[index] === result.guesses[index]
                    ? "This delivery stayed in the same group."
                    : "The reported distance crossed 25 km, so the model used the longer group’s time."}
                </p>
              </>
            ) : (
              <p>
                {data.check[0].id} changed from {data.check[0].km} km to −1 km.
                The rule requires zero or more. The batch stops before
                prediction. Check the source before trying again.
              </p>
            )}
          </article>
          <div className="actions">
            <button
              className="primary"
              onClick={() =>
                replay(
                  "Original",
                  "Rollback verified against Python. Original inputs and predictions restored.",
                )
              }
            >
              Roll back
            </button>
            <button
              onClick={() =>
                replay(change, "Rebuilt from versioned rows. Matches Python.")
              }
            >
              Rebuild run
            </button>
            <button
              onClick={() => {
                const next = [change, ...runs];
                log(next);
                say(
                  save(key, next)
                    ? "Saved locally."
                    : "Session only. Export this run.",
                );
              }}
            >
              Save run
            </button>
            <button onClick={() => download(data.version, bundle(change))}>
              Export run
            </button>
          </div>
          <p role="status">{status}</p>
          <details>
            <summary>Run history ({runs.length}) and import</summary>
            <p>
              Seed {data.seed} recreates the fictional rows. Export includes the
              rows, rule version, Python reference and browser result. Rebuild
              checks the model, predictions, warning and error or the blocked
              state.
            </p>
            <label>
              Import exported JSON
              <input
                type="file"
                accept=".json"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  e.target.value = "";
                  try {
                    if (file.size > 100000) throw Error();
                    replay(
                      restore(JSON.parse(await file.text())),
                      "Imported and verified.",
                    );
                  } catch {
                    say("Invalid or changed run. Current trial kept.");
                  }
                }}
              />
            </label>
            {runs.map((c, i) => (
              <button
                key={i}
                onClick={() =>
                  replay(c, "Saved settings rebuilt and verified.")
                }
              >
                Restore {c} · {runs.length - i}
              </button>
            ))}
          </details>
          {tab === 5 && (
            <p>
              Predict which fault stops predictions. Try each change separately
              and inspect PX-1142. Explain why checking only for negative values
              misses a reporting bug. Roll back and compare the average miss
              again.
            </p>
          )}
        </>
      ) : tab === 1 ? (
        <>
          <h2>Check inputs before trusting predictions</h2>
          <p>
            Validation checks a rule for each delivery. Drift means the pattern
            across many deliveries changed. Longer routes could be real or a
            reporting error. Here we know the cause because we added 20 km to
            copies. Only a comparison with the original records confirms that
            bug.
          </p>
          <p>
            Rollback restores an earlier working version. Here we restore the
            original readings. In a real system, repair the source and check
            fresh records before resuming. Repeating yesterday’s result cannot
            prove today’s data is safe.
          </p>
        </>
      ) : tab === 2 ? (
        <>
          <h2>Two different checks</h2>
          <p>
            If training distances were 10 and 20 km, their average was (10 + 20)
            ÷ 2 = 15 km. Readings of 30 and 40 average 35 km. The gap of 20
            exceeds our example limit of 10. Real limits depend on normal
            variation.
          </p>
          <p>
            If predictions miss by 2 minutes early and 6 late, the mean absolute
            error is (2 + 6) ÷ 2 = 4 minutes. Direction disappears so mistakes
            cannot cancel.
          </p>
        </>
      ) : tab === 3 ? (
        <>
          <h2>Recorded Python reference</h2>
          {python
            .trim()
            .split("\n")
            .map((line, i) => {
              const [code, note] = line.split("  # ");
              return (
                <section key={i}>
                  <code>{code}</code>
                  <p>{note}</p>
                </section>
              );
            })}
        </>
      ) : tab === 4 ? (
        <>
          <h2>What makes a run repeatable?</h2>
          <p>
            JavaScript rebuilds the two averages from saved rows offline.
            Python’s monitor function supplies the reference. Both use simple
            lists so you can inspect each step. A seed repeats random choices.
            Keeping the rows and rule version also protects against generator
            changes.
          </p>
          <p>
            Machine learning operations (MLOps) means keeping models and their
            data working over time. MLflow can optionally log our settings,
            files and errors locally with python monitoring.py --log. This
            browser uses local history instead. Our average check can miss
            changes that balance out.
          </p>
        </>
      ) : (
        <>
          <h2>Predict the warning</h2>
          <p>
            Every distance is positive. The average rose from 20 to 34 km. The
            warning limit is 10 km. What should happen?
          </p>
          <select
            aria-label="Practice mode"
            value={mode}
            onChange={(e) => {
              choose(e.target.value);
              mark("");
              show(false);
            }}
          >
            <option>Guided</option>
            <option>Independent</option>
          </select>
          <div className="actions">
            {["Block negative values", "Flag drift", "No warning"].map((a) => (
              <button
                key={a}
                disabled={!!answer}
                onClick={() => {
                  mark(a);
                  assess({
                    station: 13,
                    mode,
                    answer: a,
                    prediction: a,
                    correct: a === "Flag drift",
                    date: new Date().toISOString(),
                  });
                }}
              >
                {a}
              </button>
            ))}
          </div>
          {!answer && mode === "Guided" && (
            <button onClick={() => show(true)}>Hint</button>
          )}
          {!answer && hint && (
            <p>Subtract the earlier average from the later one.</p>
          )}
          {answer && (
            <>
              <p role="status">
                {answer === "Flag drift"
                  ? "Correct."
                  : "Check the batch average."}{" "}
                The 14 km gap triggers drift. Every individual distance passes.
                Investigate the source before blaming the model.
              </p>
              <p>
                Now write a Python function that returns a list of failed checks
                for a new batch of parcel weights.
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
      )}
    </div>
  );
}
