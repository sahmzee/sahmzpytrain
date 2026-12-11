// Web Worker hosting Pyodide. All logic lives in pycore.mjs (shared with the validator).
import { createCore } from "./pycore.mjs";

let core = null;
let currentRun = null;
const post = (m) => self.postMessage({ ...m, runId: currentRun });

self.onmessage = async (e) => {
  const m = e.data;
  try {
    if (m.type === "init") {
      const { loadPyodide } = await import(m.indexURL + "pyodide.mjs");
      core = await createCore({
        loadPyodide,
        indexURL: m.indexURL,
        readText: (name) => fetch(m.pyBase + name, { cache: "no-cache" }).then((r) => r.text()),
        post,
        interruptBuffer: m.interruptBuffer,
        stdinBuffer: m.stdinBuffer,
      });
      self.postMessage({ type: "ready" });
    } else if (m.type === "run") {
      currentRun = m.runId;
      const result = await core.run(m.req);
      self.postMessage({ type: "result", runId: m.runId, result });
      currentRun = null;
    }
  } catch (err) {
    self.postMessage({ type: "fatal", runId: m.runId, message: String((err && err.stack) || err) });
    currentRun = null;
  }
};
