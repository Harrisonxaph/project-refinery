import runtime from "@micropython/micropython-webassembly-pyscript/micropython.mjs?url&no-inline";
import url from "@micropython/micropython-webassembly-pyscript/micropython.wasm?url&no-inline";
import { cases, expected, literal } from "./tasks";
self.onmessage = async ({ data: { task, code } }) => {
  let ready = false;
  try {
    const { loadMicroPython } = await import(/* @vite-ignore */ runtime);
    const mp = await loadMicroPython({
      url,
      stdout: () => {},
      stderr: () => {},
    });
    function evaluate(expression: string) {
      mp.runPython("_result = " + expression);
      return mp.globals.get("_result");
    }
    ready = true;
    mp.runPython(code);
    for (const [i, input] of cases(task).entries()) {
      const source = literal(input);
      mp.runPython("_rows = " + source + "\n_output = prepare(_rows)");
      const unchanged = evaluate("_rows == " + source);
      const matches = evaluate(
        "type(_output) is list and all(type(x) in (int,float) for x in _output) and _output == " +
          literal(expected(task, input)),
      );
      if (!unchanged || !matches) {
        self.postMessage({
          pass: false,
          message: !unchanged
            ? "The input changed. Keep the original records intact."
            : i === 0
              ? "Sample returned " +
                String(evaluate("repr(_output)")).slice(0, 120) +
                ". Expected " +
                literal(expected(task, input)) +
                "."
              : "Sample passed. A new batch failed. Review the contract and retry.",
        });
        return;
      }
    }
    self.postMessage({
      pass: true,
      message:
        "Passed the sample and all five new batches. Inputs stayed unchanged.",
    });
  } catch (error) {
    self.postMessage({
      pass: false,
      message: ready
        ? String(error).slice(-350)
        : "Python unavailable. Reconnect to cache the runtime and retry.",
      unavailable: !ready,
    });
  }
};
