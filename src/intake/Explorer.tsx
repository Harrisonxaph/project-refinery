import { useEffect, useRef, useState } from "react";
import { tabs } from "../lesson";
import { type Evidence, download, save } from "../store";
import { type Preview, inspect, sample, examples, columns } from "./parse";
import code from "./read_delivery.py?raw";
import "./explorer.css";
const notes = [
  "Load the CSV reader. It understands commas inside quoted values.",
  "Load tools that make a string behave like a file.",
  "Load the JSON decoder.",
  "Load pattern matching for decimal text.",
  "Bring in the calendar date type.",
  "Define parse with the original bytes and a format name as arguments.",
  "Decode UTF-8 bytes into text, accepting an optional byte order mark. Keep raw unchanged.",
  "List the expected names as a set. Column order can vary.",
  "Choose the CSV branch when kind is csv.",
  "Read from memory. Preserve line endings for the reader and reject broken quoting.",
  "Take the first row as a list of column names.",
  "Count names and compare their set to catch missing, extra or repeated headings.",
  "Stop with a useful error when the headings disagree.",
  "Pair names with values. Strict zip rejects unequal lengths. Build one dictionary per record.",
  "Take the other path for a JSON file.",
  "Decode the JSON text into Python objects.",
  "Require a non-empty list so there is something to inspect.",
  "Stop if the top level has the wrong shape.",
  "Loop over new dictionaries with record numbers starting at one.",
  "Check the dictionary keys against the expected fields.",
  "Insert the record number into the error message.",
  "Visit each field that must stay text.",
  "Check for a string with visible content. strip tests a copy.",
  "Report the offending field and record.",
  "Parse a calendar date and convert back to ensure the spelling is canonical.",
  "Reject other formats.",
  "Visit the two measurements.",
  "Match digits with an optional decimal fraction. Reject words and unit suffixes.",
  "Identify which measurement failed.",
  "Convert the new dictionary value to a floating-point number. Original bytes are unchanged.",
  "Check the measurement is positive and finite.",
  "Stop on a value outside that range.",
  "Return the list of typed dictionaries for inspection.",
];
function Python() {
  return (
    <>
      <p>
        Python reference · executed in fixture tests. Local files use browser
        JavaScript.
      </p>
      {code
        .split("\n")
        .filter(Boolean)
        .map((line, i) => (
          <section key={i}>
            <code>{line}</code>
            <p>{notes[i]}</p>
          </section>
        ))}
    </>
  );
}
const partitions = ["Train", "Validation", "Test"];
function Source({ file }: { file: File }) {
  const [text, set] = useState("");
  useEffect(() => {
    let current = true;
    file
      .slice(0, 4096)
      .text()
      .then((v) => {
        if (current) set(v);
      })
      .catch(() => {
        if (current) set("Preview unavailable");
      });
    return () => {
      current = false;
    };
  }, [file]);
  return (
    <details>
      <summary>Inspect source · {file.name}</summary>
      <p>
        First 4 KiB decoded as UTF-8. The replacement symbol � can indicate
        invalid or truncated bytes.
      </p>
      <pre>{text}</pre>
    </details>
  );
}
function Schema({ data }: { data: Preview }) {
  const [index, set] = useState(0);
  const row = data.rows[index];
  return (
    <div className="schema">
      <div className="line">
        <h3>
          Record {index + 1} of {data.rows.length}
        </h3>
        <div>
          <button
            aria-label="Previous record"
            disabled={!index}
            onClick={() => set(index - 1)}
          >
            ←
          </button>{" "}
          <button
            aria-label="Next record"
            disabled={index === data.rows.length - 1}
            onClick={() => set(index + 1)}
          >
            →
          </button>
        </div>
      </div>
      <p>
        {data.kind === "csv"
          ? "CSV record " + (index + 1) + " after header"
          : "JSON item [" + index + "]"}{" "}
        · proposed {data.groups[index]}
      </p>
      <table>
        <thead>
          <tr>
            <th>Field</th>
            <th>Source</th>
            <th>Parsed</th>
          </tr>
        </thead>
        <tbody>
          {columns.map((key, i) => (
            <tr key={key}>
              <th>
                {key}
                <small>
                  {
                    ["Text", "Text", "ISO date", "Number · km", "Number · min"][
                      i
                    ]
                  }
                </small>
              </th>
              <td>{JSON.stringify(data.cells[index][key])}</td>
              <td>{row[key]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        Quotes indicate text. The source column shows decoded values. Download
        the original for exact bytes.
      </p>
    </div>
  );
}
function Audit({ data }: { data: Preview }) {
  return (
    <div>
      <small>Proposed split · file order</small>
      <div className="segments" aria-hidden="true">
        {data.counts.map((n, i) => (
          <span key={i} style={{ flex: n }} />
        ))}
      </div>
      <div className="line">
        {partitions.map((p, i) => (
          <span key={p}>
            {p} <b>{data.counts[i]}</b>
          </span>
        ))}
      </div>
      <h3>
        {data.issues.length ? "Partition blocked" : "Eligible for partitioning"}
      </h3>
      {data.issues.length ? (
        data.issues.map((issue) => <p key={issue}>{issue}</p>)
      ) : (
        <p>
          Unique IDs, chronological dates and no route or day shared across
          boundaries. No model is trained.
        </p>
      )}
    </div>
  );
}
function Challenge({ assess }: { assess: (e: Evidence) => void }) {
  const [mode, choose] = useState("Guided"),
    [answer, set] = useState(""),
    [hint, show] = useState(false);
  const right = "The zeros disappear";
  return (
    <>
      <h3>Predict before converting</h3>
      <select
        aria-label="Ingestion mode"
        value={mode}
        onChange={(e) => {
          choose(e.target.value);
          set("");
          show(false);
        }}
      >
        <option>Guided</option>
        <option>Independent</option>
      </select>
      <p>What happens if you convert parcel ID “001” to a number?</p>
      {["The zeros remain", right].map((a) => (
        <button
          key={a}
          disabled={!!answer}
          onClick={() => {
            set(a);
            assess({
              station: 4,
              mode,
              prediction: a,
              answer: a,
              correct: a === right,
              date: new Date().toISOString(),
            });
          }}
        >
          {a}
        </button>
      ))}
      {!answer && mode === "Guided" && (
        <button onClick={() => show(true)}>Hint</button>
      )}
      {hint && !answer && (
        <p>Think about whether 001 and 1 have different quantities.</p>
      )}
      {answer && (
        <>
          <p role="status">
            {answer === right ? "Correct." : "Check the conversion."}{" "}
            Number("001") gives {Number("001")}. Keep identifiers as text so
            “001” and “1” stay distinct.
          </p>
          <p>
            Try independently writing a Python parser that keeps these two IDs
            distinct. Explain why treating them as one could remove a real
            delivery.
          </p>
          <button
            onClick={() => {
              set("");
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
function experiment(i: number) {
  return inspect(sample(i))
    .then((d) => ({
      source: examples[i],
      rows: d.rows.length,
      result: d.issues.join(" ") || "Eligible",
    }))
    .catch((e: Error) => ({
      source: examples[i],
      rows: null,
      result: e.message,
    }));
}
type Trial = Awaited<ReturnType<typeof experiment>>;
function Experiment() {
  const [history, log] = useState<Trial[]>(() => {
    try {
      const list = JSON.parse(localStorage.getItem("intakeTrials") || "[]");
      if (
        Array.isArray(list) &&
        list.every(
          (v) => typeof v?.source === "string" && typeof v.result === "string",
        )
      )
        return list;
    } catch {}
    return [];
  });
  const [error, warn] = useState(false);
  async function run(i: number) {
    const next = [await experiment(i), ...history];
    log(next);
    warn(!save("intakeTrials", next));
  }
  return (
    <>
      <h3>Change one input</h3>
      <p>
        Seed 73 · 10 deliveries. Baseline CSV passes with 10 rows. Change the
        format or introduce one fault. Compare parsed counts and eligibility.
      </p>
      {examples.map((v, i) => (
        <button key={i} onClick={() => run(i)}>
          {i ? v : "Reset to CSV"}
        </button>
      ))}
      {error && (
        <p role="alert">History is in memory only. Export before closing.</p>
      )}
      <div aria-live="polite">
        {history.map((r, i) => (
          <p key={i}>
            <strong>{r.source}</strong>{" "}
            {r.rows === null ? "Parsing stopped" : r.rows + " parsed"} ·{" "}
            {r.result}
          </p>
        ))}
      </div>
      <button
        onClick={() =>
          download("intake-seed-73", {
            seed: 73,
            baseline: examples[0],
            history,
          })
        }
      >
        Export trial history
      </button>
    </>
  );
}
export function Explorer({ assess }: { assess: (e: Evidence) => void }) {
  const [tab, open] = useState(0),
    [active, commit] = useState<Preview>(),
    [draft, preview] = useState<Preview>(),
    [error, report] = useState(""),
    [busy, wait] = useState(false),
    [choice, choose] = useState(0);
  const request = useRef(0);
  const [failed, reject] = useState<File>();
  async function load(file: File) {
    const ticket = ++request.current;
    preview(undefined);
    reject(undefined);
    report("");
    wait(true);
    try {
      const next = await inspect(file);
      if (ticket === request.current) preview(next);
    } catch (e) {
      if (ticket === request.current) {
        reject(file);
        report((e as Error).message);
      }
    } finally {
      if (ticket === request.current) wait(false);
    }
  }
  useEffect(() => {
    load(sample(0));
  }, []);
  const data = draft ?? active;
  return (
    <div className="explorer">
      <div className="tabs">
        {tabs.map((name, i) => (
          <button key={name} aria-pressed={tab === i} onClick={() => open(i)}>
            {name}
          </button>
        ))}
      </div>
      {tab === 0 ? (
        <>
          <div className="intake-controls">
            <label>
              Practice source
              <select
                value={choice}
                onChange={(e) => {
                  choose(+e.target.value);
                  load(sample(+e.target.value));
                }}
              >
                {examples.map((name, i) => (
                  <option key={i} value={i}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <button onClick={() => load(sample(choice))}>Reload sample</button>
            <label>
              Local CSV or JSON
              <input
                type="file"
                accept=".csv,.json"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) load(file);
                  e.target.value = "";
                }}
              />
            </label>
          </div>
          <p>
            Browser JavaScript · UTF-8 · up to 512 KiB. Use fictional data.
            Files stay in this tab.
          </p>
          <details>
            <summary>File requirements</summary>
            <p>
              Use exactly id and route as text, date as YYYY-MM-DD, km and
              minutes as positive decimals. Use a comma-separated header or a
              JSON array of objects. Sort at least ten records by date. Download
              a sample below to try your own edits.
            </p>
          </details>
          {busy && <p role="status">Reading locally…</p>}
          {error && (
            <div role="alert">
              {error} Correct the file and select it again.{" "}
              <button
                onClick={() => {
                  choose(0);
                  load(sample(0));
                }}
              >
                Restore valid sample
              </button>
            </div>
          )}
          {failed && <Source key={request.current} file={failed} />}
          <p role="status">
            Committed this session · {active?.file.name ?? "None"} · Factory
            baseline unchanged
          </p>
          {data && (
            <>
              <div className="source-bar">
                <div>
                  <small>
                    {draft ? "Preview" : "Committed"} · {data.kind} ·{" "}
                    {data.file.size} bytes
                  </small>
                  <h2>{data.file.name}</h2>
                </div>
                <button
                  onClick={() => {
                    const a = document.createElement("a");
                    a.href = URL.createObjectURL(data.file);
                    a.download = data.file.name;
                    a.click();
                    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
                  }}
                >
                  Download original
                </button>
              </div>
              <Source
                key={request.current + String(!!draft)}
                file={data.file}
              />
              <div className="content">
                <Schema key={request.current + String(!!draft)} data={data} />
                <div>
                  <Audit data={data} />
                  {draft && (
                    <div className="actions">
                      <button
                        className="primary"
                        disabled={!!data.issues.length}
                        onClick={() => {
                          commit(draft);
                          preview(undefined);
                        }}
                      >
                        Commit to Explorer
                      </button>
                      <button onClick={() => preview(undefined)}>
                        Cancel preview
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </>
      ) : tab === 1 ? (
        <>
          <h3>From bytes to records</h3>
          <p>
            A file holds bytes. A decoder reads those bytes as text. A parser
            turns text into rows. A schema specifies the fields, types and units
            each row must have.
          </p>
          <p>
            CSV gives us strings. A comma inside quotes belongs to a value. JSON
            can already distinguish numbers and text. We convert distances and
            times to numbers while preserving IDs as text. A bad field stops the
            import so no row silently disappears.
          </p>
          <p>
            The split preview checks file order, IDs, dates and routes before
            committing a separate session copy. A route on both sides could make
            evaluation too optimistic. These checks cannot prove every possible
            source of leakage is absent.
          </p>
        </>
      ) : tab === 2 ? (
        <>
          <h3>Count records, then split</h3>
          <p>
            The sample has 11 CSV lines including one header. 11 − 1 = 10
            deliveries. Quoted fields can span lines, so count parsed records in
            general.
          </p>
          <p>
            Round 70% and 90% of the count down to get two boundaries. With 11
            deliveries they are 7 and 9. That leaves 7 training, 9 − 7 = 2
            validation and 11 − 9 = 2 test rows. A shared date or route blocks
            commitment even if the arithmetic works.
          </p>
        </>
      ) : tab === 3 ? (
        <Python />
      ) : tab === 4 ? (
        <>
          <h3>What runs where</h3>
          <p>
            Live JavaScript uses File.arrayBuffer and TextDecoder in strict
            UTF-8 mode, then Papa.parse for quoted CSV or JSON.parse for JSON.
            convert creates typed copies and audit checks proposed partitions.
            Original bytes remain in the File object.
          </p>
          <p>
            Python’s csv.reader and json.loads provide an independent reference.
            Pandas is useful at larger scales but automatic inference may
            discard leading zeros. Here we specify types explicitly. This
            exercise reads small files in memory and expects unique JSON keys.
          </p>
        </>
      ) : tab === 5 ? (
        <Experiment />
      ) : (
        <Challenge assess={assess} />
      )}
    </div>
  );
}
