import { useState, useEffect, useRef } from "react";
import { tasks, cases, expected, literal, faults, diagnosis } from "./tasks";
import practice from "./practice.py?raw";
import type { Evidence } from "../store";
import "./academy.css";

type Props = { assess: (e: Evidence) => void };
export default function Academy({ assess }: Props) {
  const [task, select] = useState(0);
  return (
    <div className="academy">
      <div className="actions">
        {tasks.map((t, i) => (
          <button
            key={t.name}
            aria-pressed={task === i}
            onClick={() => select(i)}
          >
            {t.name}
          </button>
        ))}
      </div>
      <Attempt key={task} task={task} assess={assess} />
    </div>
  );
}
const drafts = tasks.map(() => "def prepare(rows):\n    ");
function Attempt({ task, assess }: Props & { task: number }) {
  const t = tasks[task],
    guided = task === 0;
  const [code, edit] = useState(drafts[task]),
    [prediction, predict] = useState(""),
    [fault, diagnose] = useState(""),
    [hint, help] = useState(0),
    [busy, wait] = useState(false),
    [message, say] = useState(""),
    [done, finish] = useState(false);
  const editor = useRef<HTMLTextAreaElement>(null);
  const job = useRef<Worker | null>(null),
    timer = useRef<number>(0);
  function stop() {
    window.clearTimeout(timer.current);
    job.current?.terminate();
    job.current = null;
  }
  useEffect(() => stop, []);
  function end(text: string) {
    stop();
    wait(false);
    say(text);
  }
  function submit() {
    wait(true);
    say("Running Python…");
    try {
      const w = new Worker(new URL("./python.worker.ts", import.meta.url), {
        type: "module",
      });
      job.current = w;
      w.onmessage = ({ data }) => {
        if (job.current !== w) return;
        end(data.message);
        if (data.unavailable) return;
        finish(true);
        assess({
          station: 14 + task,
          mode: guided ? "Guided" : "Independent",
          answer: code,
          prediction,
          correct: data.pass,
          fault,
          date: new Date().toISOString(),
        });
      };
      w.onerror = () => end("Python did not start. Reload and retry.");
      timer.current = window.setTimeout(
        () => end("Time limit reached. Check for a loop that never ends."),
        6000,
      );
      w.postMessage({ task, code });
    } catch {
      end("Python worker unavailable. Try again in a supported browser.");
    }
  }
  return (
    <>
      <small>
        {guided
          ? "Guided practice"
          : task === 1
            ? "Independent implementation"
            : "Independent transfer"}{" "}
        · Live MicroPython
      </small>
      <h2>{t.name} · Which examples should the model learn from?</h2>
      <p>
        {
          [
            "A made-up weight can teach the model a pattern that never happened.",
            "A model predicting loan length needs to see books returned the same day.",
            "A model predicting power needs to learn from genuine zero readings. Repeated sensor reports can give one device too much influence.",
          ][task]
        }
      </p>
      <p>
        <b>{t.rule}</b>
      </p>
      <details open>
        <summary>Sample input · rows</summary>
        <pre>
          {cases(task)[0]
            .map((r) => literal(r))
            .join("\n")}
        </pre>
        <p>
          Each line shows one dictionary. None means unknown. The function
          receives all these dictionaries in one list.
        </p>
      </details>
      <h2>1 · Predict and diagnose</h2>
      <label>
        How many values should remain?
        <select
          disabled={busy || done}
          value={prediction}
          onChange={(e) => predict(e.target.value)}
        >
          <option value="">Choose a count</option>
          {Array.from({ length: t.values.length + 1 }, (_, i) => (
            <option key={i}>{i}</option>
          ))}
        </select>
      </label>
      <p>{faults[task][0]}</p>
      <label>
        What goes wrong?
        <select
          disabled={busy || done}
          value={fault}
          onChange={(e) => diagnose(e.target.value)}
        >
          <option value="">Choose a cause</option>
          {faults[task].slice(1).map((s, i) => (
            <option key={i} value={i + 1}>
              {s}
            </option>
          ))}
        </select>
      </label>
      <h2>2 · Write your function</h2>
      <p>
        Return a new list of valid <b>{t.field}</b> numbers in input order.
        Leave rows unchanged. An empty batch should return []. Use only your own
        code. No imports needed.
      </p>
      {guided && (
        <>
          <button disabled={hint === 2} onClick={() => help(hint + 1)}>
            {hint ? "Show worked Python" : "Get a hint"}
          </button>
          {hint > 0 && (
            <p>
              Loop through rows. Check for None before comparing each value to
              zero.
            </p>
          )}
          {hint === 2 &&
            practice
              .trim()
              .split("\n")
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
      )}
      <label>
        Python editor
        <textarea
          ref={editor}
          disabled={busy || done}
          spellCheck={false}
          autoCorrect="off"
          autoCapitalize="none"
          maxLength={4000}
          rows={9}
          value={code}
          onChange={(e) => {
            drafts[task] = e.target.value;
            edit(e.target.value);
          }}
        />
      </label>
      <button
        disabled={busy || done || code.length > 3996}
        onClick={() => {
          const field = editor.current!;
          const pos = field.selectionStart;
          const next = code.slice(0, pos) + "    " + code.slice(pos);
          drafts[task] = next;
          edit(next);
          field.focus();
          requestAnimationFrame(() =>
            field.setSelectionRange(pos + 4, pos + 4),
          );
        }}
      >
        Insert four spaces
      </button>
      <p>
        Use four spaces for each level inside a function or loop. Learning
        exports include submitted code. Use fictional data only.
      </p>
      {busy ? (
        <button onClick={() => end("Cancelled. No attempt recorded.")}>
          Cancel run
        </button>
      ) : done ? (
        <button
          onClick={() => {
            finish(false);
            say("");
            predict("");
            diagnose("");
          }}
        >
          Retry with this code
        </button>
      ) : (
        <button
          className="primary"
          disabled={!prediction || !fault || !code.trim()}
          onClick={submit}
        >
          Submit Python
        </button>
      )}
      <div role="status">
        {message && <p>{message}</p>}
        {done && (
          <>
            <p>
              Expected sample output{" "}
              <code>{literal(expected(task, cases(task)[0]))}</code>
            </p>
            <p>
              Prediction {prediction === t.answer ? "correct" : "needs review"}.{" "}
              {t.reason}
            </p>
            <p>
              Diagnosis{" "}
              {+fault === diagnosis[task] ? "correct" : "needs review"}.{" "}
              {faults[task][diagnosis[task]]}.
            </p>
          </>
        )}
      </div>
      <details>
        <summary>How is this assessed?</summary>
        <p>
          JavaScript checks your predictions and supplies expected answers. A
          fresh MicroPython interpreter runs your function locally on this
          sample and five unseen batches. We check returned numbers, order and
          input preservation. Guided work stays separate. Independent tasks
          offer no hints. Passing these checks gives evidence for this task
          only. Review attempts in Learning Progress.
        </p>
      </details>
    </>
  );
}
