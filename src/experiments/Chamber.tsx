import { useState } from "react";
import { tabs, Python } from "../lesson";
import { download, save, type Evidence } from "../store";
import { changes, manifest, restore, type Run } from "./manifest";
import code from "./paired.py?raw";
import "./chamber.css";
const fmt = (n: number) => n.toFixed(4);
function previous() {
  try {
    const list = JSON.parse(localStorage.getItem("paired1") || "[]");
    if (Array.isArray(list)) return list.map(restore) as Run[];
  } catch {}
  return [];
}
function Quiz({ assess }: { assess: (e: Evidence) => void }) {
  const [answer, mark] = useState(""),
    [hint, show] = useState(false),
    [mode, set] = useState("Guided");
  const single = manifest(0, 1).pairs[0],
    all = manifest(0, 10).pairs;
  const better = all.filter((p) => p.after < p.before).length;
  return (
    <>
      <h2>Can we trust one win?</h2>
      <p>
        In our first batch, adding copies reduced the average miss from{" "}
        {fmt(single.before)} to {fmt(single.after)} minutes. Does this prove
        that copies help on every batch?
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
        {["Yes", "No"].map((a) => (
          <button
            key={a}
            disabled={!!answer}
            onClick={() => {
              mark(a);
              assess({
                station: 11,
                mode,
                prediction: a,
                answer: a,
                correct: a === "No",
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
        <p>Have we seen how the same change behaves with different examples?</p>
      )}
      {answer && (
        <>
          <p role="status">
            {answer === "No"
              ? "Correct."
              : "One batch cannot establish a rule."}{" "}
            Copies reduced the miss in {better} of 10 batches. One win tells us
            what happened once.
          </p>
          <p>
            Try the mixed-up answers experiment. In your own words, explain why
            each comparison needs the same unseen examples on both sides.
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
function Results({ run }: { run: Run }) {
  const { pairs, summary } = run;
  const smaller = pairs.filter((p) => p.after < p.before).length;
  const bigger = pairs.filter((p) => p.after > p.before).length;
  return (
    <>
      <h2>How far off were the guesses?</h2>
      <p>
        Each row uses the same 40 new deliveries on both sides. The numbers show
        the average miss in minutes. Smaller is better.
      </p>
      <table>
        <thead>
          <tr>
            <th>Seed</th>
            <th>Original</th>
            <th>Changed</th>
            <th>Difference</th>
          </tr>
        </thead>
        <tbody>
          {pairs.map((p) => (
            <tr key={p.seed}>
              <th>{p.seed}</th>
              <td>{fmt(p.before)}</td>
              <td>{fmt(p.after)}</td>
              <td className={p.after < p.before ? "less" : "more"}>
                {p.after > p.before ? "+" : ""}
                {fmt(p.after - p.before)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p role="status">
        {pairs.length === 1
          ? "That is one result. Repeat with more batches to see whether it holds up."
          : `The change helped in ${smaller} of ${pairs.length} batches and hurt in ${bigger}. The average miss ${summary.average > 0 ? "grew" : "shrank"} by ${fmt(Math.abs(summary.average))} minutes.`}
      </p>
      {summary.spread !== null && (
        <details>
          <summary>How much did the results vary?</summary>
          <p>
            The smallest change was {fmt(summary.low)} minutes and the largest
            was {fmt(summary.high)}. Negative means a smaller mistake. This
            range describes these batches only.
          </p>
          <p>
            The sample standard deviation was {fmt(summary.spread)} minutes. It
            describes how spread out the changes were around their average.
            Different batches could give different results. That uncertainty is
            why we repeat.
          </p>
        </details>
      )}
    </>
  );
}
export default function Chamber({ assess }: { assess: (e: Evidence) => void }) {
  const [tab, open] = useState(0),
    [run, set] = useState(() => manifest(0, 1)),
    [saved, log] = useState(previous),
    [message, say] = useState(""),
    [error, warn] = useState("");
  const index = run.change === "repeat" ? 0 : 1;
  function change(r: Run) {
    set(r);
    say("");
    warn("");
  }
  function store() {
    const next = [run, ...saved];
    log(next);
    say(
      save("paired1", next)
        ? "Comparison saved."
        : "Session only. Export before closing.",
    );
  }
  return (
    <div className="chamber">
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
          <div className="pair-controls">
            <label>
              Change one thing
              <select
                aria-label="Change one thing"
                value={index}
                onChange={(e) =>
                  change(manifest(+e.target.value, run.pairs.length))
                }
              >
                {changes.map((name, i) => (
                  <option key={i} value={i}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <div>
              <small>Number of batches</small>
              <div className="actions">
                {[1, 5, 10].map((n) => (
                  <button
                    key={n}
                    aria-pressed={run.pairs.length === n}
                    onClick={() => change(manifest(index, n))}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
            <button onClick={() => change(manifest(0, 1))}>
              Reset comparison
            </button>
          </div>
          {tab === 0 || tab === 5 ? (
            <>
              <div className="pair-grid">
                <div>
                  <small>Recorded Python · linear regression</small>
                  <h2>What did we change?</h2>
                  <p>
                    <b>Original</b> · Learn from 140 examples. Each delivery is
                    paired with its actual duration.
                  </p>
                  <p>
                    <b>Changed</b> ·{" "}
                    {index === 0
                      ? "Add a second copy of every tenth example. The model now sees 154 rows but still only 140 different deliveries."
                      : "Keep the same 140 deliveries but shuffle their recorded times. The model now learns from answers that may belong to other deliveries."}
                  </p>
                  <p>
                    <b>Kept the same</b> · Both versions use the same learning
                    method and four clues. A new seed creates a new batch for
                    the next pair.
                  </p>
                  <p>
                    {index === 0
                      ? "Ask whether counting some examples twice gives better guesses."
                      : "Ask what happens when the link between a clue and its answer is broken."}
                  </p>
                </div>
                <div>
                  <Results run={run} />
                </div>
              </div>
              {tab === 5 && (
                <p>
                  Save the first comparison. Increase to ten batches and count
                  the changes below zero. Repeat with mixed-up answers. Restore
                  the first comparison and explain which claim it supports.
                </p>
              )}
              <div className="actions">
                <button className="primary" onClick={store}>
                  Save comparison
                </button>
                <button onClick={() => download("refinery-comparison", run)}>
                  Export comparison
                </button>
              </div>
              <p role="status">{message}</p>
              <details>
                <summary>Restore a comparison ({saved.length})</summary>
                <p>
                  A run manifest is a recipe with the versions, seeds and
                  results. Only matching recipes can be replayed. Files stay on
                  this device.
                </p>
                <label>
                  Import comparison
                  <input
                    type="file"
                    accept=".json"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      e.target.value = "";
                      if (!f) return;
                      try {
                        if (f.size > 65536)
                          throw Error("Choose a comparison under 64 KiB.");
                        change(restore(JSON.parse(await f.text())));
                        say("Verified and restored.");
                      } catch (err) {
                        warn(
                          err instanceof SyntaxError
                            ? "Invalid JSON file."
                            : (err as Error).message,
                        );
                      }
                    }}
                  />
                </label>
                {error && (
                  <p role="alert">{error} Current comparison unchanged.</p>
                )}
                {saved.map((r, i) => (
                  <div key={i}>
                    <button onClick={() => change(r)}>
                      Replay {changes[r.change === "repeat" ? 0 : 1]} ·{" "}
                      {r.pairs.length} batches
                    </button>
                  </div>
                ))}
              </details>
              <details>
                <summary>Check the experiment recipe</summary>
                <code>
                  {run.data} · {run.split} · {run.model}
                </code>
                <p>
                  Export the comparison to repeat it from the original Python.
                  In the repository with dependencies installed, run
                </p>
                <code>
                  python experiments.py --verify refinery-comparison.json
                </code>
              </details>
            </>
          ) : tab === 1 ? (
            <>
              <h2>What makes a comparison fair?</h2>
              <p>
                Imagine testing two revision methods with different exam papers.
                A better score could just mean an easier paper. Here both models
                get exactly the same examples to predict. Only their training
                data treatment changes.
              </p>
              <p>
                Inside a pair, keep everything else fixed. Across pairs, use
                fresh examples. If the direction keeps changing, a single result
                is weak evidence. Even ten runs cannot guarantee what happens
                outside this fictional dataset.
              </p>
            </>
          ) : tab === 2 ? (
            <>
              <h2>Read one difference</h2>
              <p>
                Subtract the original miss from the changed miss. For this first
                pair, {fmt(run.pairs[0].after)} − {fmt(run.pairs[0].before)} ≈{" "}
                {fmt(run.pairs[0].after - run.pairs[0].before)} minutes. We
                calculate before rounding.
              </p>
              <p>
                For example, differences of −1 and +3 minutes average to +1
                minute. The second change was large enough to outweigh the
                first. Looking at both the direction and the size prevents a
                misleading conclusion.
              </p>
            </>
          ) : tab === 3 ? (
            <>
              <h2>Python behind each comparison</h2>
              {code
                .split("\n")
                .filter(Boolean)
                .map((l, i) => {
                  const [text, note] = l.split("  # ");
                  return (
                    <section key={i}>
                      <code>{text}</code>
                      <p>{note}</p>
                    </section>
                  );
                })}
              <details>
                <summary>How the regression model is fitted</summary>
                <Python intake={false} />
              </details>
            </>
          ) : (
            <>
              <h2>What runs on this device?</h2>
              <p>
                Python builds each batch with random.Random and fits
                Scikit-learn LinearRegression ahead of time. JavaScript selects
                the recorded pairs, computes differences and checks imported
                versions. Python statistics independently verifies the summary.
              </p>
              <p>
                Saving the recipe and the results lets another person check your
                work. A different dataset, split or model version could answer a
                different question, so incompatible imports are rejected.
              </p>
            </>
          )}
        </>
      )}
    </div>
  );
}
