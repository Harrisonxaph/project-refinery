import { useEffect, useRef, useState } from "react";
import { tabs } from "../lesson";
import { download, save, type Evidence } from "../store";
import profile from "./profile.json";
import python from "./roundtrip.py?raw";
import type { Live } from "./compare";
import "./storage.css";
const assets = import.meta.glob<string>("./files/*", {
  query: "?url&no-inline",
  import: "default",
  eager: true,
});
const formats = ["CSV", "Parquet"] as const;
const fmt = (n: number) => n.toLocaleString("en-US");
type Trial = { index: number; guess: boolean; live?: Live };
function history(): Trial[] {
  try {
    const list = JSON.parse(localStorage.getItem("storage1") || "[]");
    if (
      Array.isArray(list) &&
      list.every(
        (t) =>
          t &&
          Number.isInteger(t.index) &&
          profile.samples[t.index] &&
          typeof t.guess === "boolean" &&
          (!t.live ||
            ["changes", "missing", "csvMs", "parquetMs", "rows"].every((k) =>
              Number.isFinite(t.live[k]),
            )),
      )
    )
      return list;
  } catch {}
  return [];
}
function Quiz({ assess }: { assess: (e: Evidence) => void }) {
  const [answer, mark] = useState(""),
    [hint, show] = useState(false),
    [mode, set] = useState("Guided");
  const example = profile.samples[0].example[0];
  return (
    <>
      <h2>Predict what happens to an ID</h2>
      <p>
        A saved delivery has ID “{example.id}”. The reader treats it as a whole
        number. Will the original five characters survive?
      </p>
      <select
        aria-label="Storage mode"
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
                station: 12,
                mode,
                answer: a,
                prediction: a,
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
        <p>Would you write the quantity one with four zeros in front?</p>
      )}
      {answer && (
        <>
          <p role="status">
            {answer === "No" ? "Correct." : "Look at the leading zeros."}{" "}
            JavaScript reads the number as {Number(example.id)}. A later lookup
            expecting “{example.id}” could fail. Keep identifiers as text.
          </p>
          <p>
            Independently write a Python check that saves a table, reads it back
            and compares the IDs and missing weights before training.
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
function Measures({ sample }: { sample: (typeof profile.samples)[number] }) {
  return (
    <section>
      <small>Recorded Python · PyArrow {profile.arrow}</small>
      <h2>What did storage cost?</h2>
      {(["size", "ms", "memory"] as const).map((key) => {
        const max = Math.max(sample.CSV[key], sample.Parquet[key]);
        return (
          <div key={key} className="storage-metric">
            <b>
              {
                {
                  size: "File on disk · bytes",
                  ms: "Read time · milliseconds",
                  memory: "Loaded table buffers · bytes",
                }[key]
              }
            </b>
            {formats.map((format) => (
              <div className="storage-bar" key={format}>
                <span>{format}</span>
                <div aria-hidden="true">
                  <div
                    style={{ width: (100 * sample[format][key]) / max + "%" }}
                  />
                </div>
                <span>
                  {key === "ms"
                    ? sample[format][key].toFixed(3)
                    : fmt(sample[format][key])}
                </span>
              </div>
            ))}
          </div>
        );
      })}
      <p>
        Each pair uses its own scale. A byte is a unit of storage. One
        millisecond is a thousandth of a second.
      </p>
      <details>
        <summary>How we measured</summary>
        <p>
          {profile.system} {profile.device} · Python {profile.python}. Median of
          11 single-threaded reads from bytes in memory. The median is the
          middle time after sorting. File transfer is excluded. Buffer size
          counts the memory holding the decoded table, excluding the rest of the
          program.
        </p>
      </details>
    </section>
  );
}
export default function Storage({ assess }: { assess: (e: Evidence) => void }) {
  const [tab, open] = useState(0),
    [trial, set] = useState<Trial>({ index: 0, guess: false }),
    [busy, wait] = useState(false),
    [status, say] = useState(""),
    [runs, log] = useState(history);
  const worker = useRef<Worker | null>(null);
  useEffect(() => () => worker.current?.terminate(), []);
  const { index, guess, live } = trial,
    sample = profile.samples[index],
    first = sample.example[0];
  const url = (format: string) =>
    assets["./files/delivery-" + sample.rows + "." + format.toLowerCase()];
  function stop(message = "") {
    worker.current?.terminate();
    worker.current = null;
    wait(false);
    say(message);
  }
  function change(t: Trial) {
    stop();
    set(t);
  }
  function run() {
    stop();
    wait(true);
    set({ index, guess });
    try {
      const job = new Worker(new URL("./check.worker.ts", import.meta.url), {
        type: "module",
      });
      worker.current = job;
      job.onmessage = ({ data }) => {
        if (worker.current !== job) return;
        if (data.error) {
          stop("Could not read both files. Check the offline cache and retry.");
          return;
        }
        set({ index, guess, live: data });
        stop("Check complete.");
      };
      job.onerror = () => {
        if (worker.current === job)
          stop("Worker unavailable. Retry the check.");
      };
      job.postMessage({
        rows: sample.rows,
        guess,
        csv: url("CSV"),
        parquet: url("Parquet"),
      });
    } catch {
      stop("Unable to start the check. Retry in a browser with Web Workers.");
    }
  }
  function store() {
    const next = [trial, ...runs];
    log(next);
    say(
      save("storage1", next)
        ? "Storage trial saved."
        : "Session only. Export before closing.",
    );
  }
  return (
    <div className="storage">
      <div className="tabs">
        {tabs.map((name, i) => (
          <button
            key={i}
            aria-pressed={tab === i}
            onClick={() => {
              if (busy) stop("Check cancelled.");
              open(i);
            }}
          >
            {name}
          </button>
        ))}
      </div>
      {tab === 6 ? (
        <Quiz assess={assess} />
      ) : (
        <>
          <div className="storage-controls">
            <label>
              Table size
              <select
                aria-label="Table size"
                value={index}
                onChange={(e) => change({ index: +e.target.value, guess })}
              >
                {profile.samples.map((s, i) => (
                  <option key={i} value={i}>
                    {fmt(s.rows)} rows
                  </option>
                ))}
              </select>
            </label>
            <label>
              Read CSV IDs as
              <select
                aria-label="Read CSV IDs as"
                value={guess ? "number" : "text"}
                onChange={(e) =>
                  change({ index, guess: e.target.value === "number" })
                }
              >
                <option value="text">Text</option>
                <option value="number">Numbers</option>
              </select>
            </label>
            <button onClick={() => change({ index: 0, guess: false })}>
              Reset trial
            </button>
          </div>
          {tab === 0 || tab === 5 ? (
            <>
              <div className="storage-grid">
                <section>
                  <small>
                    Same examples in both files · seed {profile.seed}
                  </small>
                  <h2>Did the examples survive?</h2>
                  <p>
                    Python checked every value and type after reading each file.
                    All {fmt(sample.rows)} rows matched with the correct rules.{" "}
                    {fmt(sample.nulls)} missing weights stayed missing.
                  </p>
                  <table>
                    <thead>
                      <tr>
                        <th>First row</th>
                        <th>Original</th>
                        <th>CSV</th>
                        <th>Parquet</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.entries(first).map(([key, value]) => {
                        const display = value ?? "Missing";
                        return (
                          <tr key={key}>
                            <th>{key}</th>
                            <td>{display}</td>
                            <td
                              className={guess && key === "id" ? "changed" : ""}
                            >
                              {guess && key === "id" ? Number(value) : display}
                            </td>
                            <td>{display}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  <p>
                    JavaScript preview ·{" "}
                    {guess
                      ? "Reading the ID as a number loses leading zeros. Switch back to Text to repair it."
                      : "Text keeps the zeros. A missing weight means we don’t know the weight."}
                  </p>
                  <div className="actions">
                    {busy ? (
                      <button onClick={() => stop("Check cancelled.")}>
                        Cancel check
                      </button>
                    ) : (
                      <button className="primary" onClick={run}>
                        Check both files
                      </button>
                    )}
                    <button disabled={busy || !live} onClick={store}>
                      Save trial
                    </button>
                  </div>
                  <p role="status">
                    {busy ? "Checking in a background worker…" : status}
                  </p>
                  {live && (
                    <div className="live-check">
                      <small>Browser measurement · JavaScript</small>
                      <h2>{fmt(live.changes)} cells differ</h2>
                      {guess && (
                        <p>
                          Every ID changed from text to a number, even where the
                          digits look identical. A lookup that expects text can
                          miss those deliveries.
                        </p>
                      )}
                      <p>
                        {fmt(live.rows * 5)} cells checked · {fmt(live.missing)}{" "}
                        missing weights. CSV {live.csvMs.toFixed(2)} ms ·
                        Parquet {live.parquetMs.toFixed(2)} ms. One read per
                        format on this browser. Short reads may round to zero.
                      </p>
                    </div>
                  )}
                </section>
                <Measures sample={sample} />
              </div>
              <details>
                <summary>Download the two sample files</summary>
                <p>
                  These five columns belong to this lesson. Seed {profile.seed}{" "}
                  lets Python recreate the same fictional examples. The Dataset
                  Explorer expects different columns.
                </p>
                {formats.map((f) => (
                  <a
                    key={f}
                    href={url(f)}
                    download={"delivery-" + sample.rows + "." + f.toLowerCase()}
                  >
                    Download {f}
                  </a>
                ))}
              </details>
              <details>
                <summary>Storage history ({runs.length})</summary>
                {runs.length ? (
                  <>
                    <button
                      onClick={() =>
                        download("storage-trials", {
                          seed: profile.seed,
                          reference: profile,
                          history: runs.map((t) => ({
                            ...t,
                            rows: profile.samples[t.index].rows,
                          })),
                        })
                      }
                    >
                      Export storage results
                    </button>
                    {runs.map((t, i) => (
                      <div key={i}>
                        <button
                          onClick={() => {
                            change(t);
                            say("Restored saved measurements.");
                          }}
                        >
                          Restore {fmt(profile.samples[t.index].rows)} rows ·{" "}
                          {t.guess ? "Numbers" : "Text"}
                        </button>
                      </div>
                    ))}
                  </>
                ) : (
                  <p>Save a trial to replay its settings and measurements.</p>
                )}
              </details>
              {tab === 5 && (
                <>
                  <h2>Change one thing at a time</h2>
                  <p>
                    Keep IDs as text. Compare the smaller file at 12 rows and
                    20,000 rows. Now keep the size fixed and try Numbers. Check
                    both files, then switch back to Text and repeat. Explain why
                    the smallest file is useful only if you can still trust its
                    contents.
                  </p>
                </>
              )}
            </>
          ) : tab === 1 ? (
            <>
              <h2>Keep the example and its answer together</h2>
              <p>
                Each row connects a delivery to the time it took. If the ID
                changes when we reload a file, we might attach the wrong answer
                during a later lookup. A model could learn from incorrect
                examples even though the file opened successfully.
              </p>
              <p>
                CSV writes a row of text at a time. A reader needs rules to know
                which values are labels and which are quantities. Parquet keeps
                values from the same column together and records their types.
                Storing repeated patterns compactly is called compression.
              </p>
              <p>
                Parquet also saves instructions for reading the file. That extra
                information takes space. On a tiny table it can cost more than
                it saves. After reading, both formats must hold the decoded
                values in memory.
              </p>
            </>
          ) : tab === 2 ? (
            <>
              <h2>Compare like with like</h2>
              <p>
                Five columns × {fmt(sample.rows)} rows = {fmt(sample.rows * 5)}{" "}
                values to check. Even an empty cell has a meaning to preserve.
              </p>
              <p>
                CSV uses {fmt(sample.CSV.size)} bytes. Parquet uses{" "}
                {fmt(sample.Parquet.size)} bytes. Subtract the smaller from the
                larger to get{" "}
                {fmt(Math.abs(sample.CSV.size - sample.Parquet.size))} bytes of
                difference.
              </p>
              <p>
                For example, a file that shrinks from 100 bytes to 60 saves 40 ÷
                100 = 40%. That percentage tells us nothing about whether any
                records changed.
              </p>
            </>
          ) : tab === 3 ? (
            <>
              <h2>Python behind the files</h2>
              <p>
                The generator calls table on fictional rows, then write, read
                and measure for each format. The number-guessing exercise is a
                separate JavaScript preview.
              </p>
              {python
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
              <h2>Who reads the data?</h2>
              <p>
                Python uses PyArrow to build a typed table, write CSV and
                Parquet and check both against the original. Snappy compression
                preserves the values. Pandas could also read these files using a
                suitable engine.
              </p>
              <p>
                The live check runs Papa Parse and hyparquet in a Web Worker, a
                separate browser task. JavaScript compares decoded cell values,
                including missing positions. Python verifies the exact column
                types. Cancelling terminates the worker without saving partial
                results.
              </p>
              <p>
                Compare times within one environment. JavaScript uses different
                readers and measurements from Python. Browser timing excludes
                downloading, worker startup and the final comparison. A small
                file does not guarantee a faster read.
              </p>
            </>
          )}
        </>
      )}
    </div>
  );
}
