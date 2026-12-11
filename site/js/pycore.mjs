// Shared Pyodide core: used by the browser worker (py-worker.js) and by tools/validate.mjs,
// so the validator exercises exactly the code path the learner uses.
//
// createCore(opts) -> { run(req) -> Promise<result> }
//   opts.loadPyodide     the loadPyodide function from vendor/pyodide/pyodide.mjs
//   opts.indexURL        where pyodide's files live
//   opts.readText(name)  returns the text of site/py/<name>
//   opts.post(msg)       sends {type:'stdout'|'figure'|'status'|'input-request', ...} out
//   opts.interruptBuffer Int32Array on a SharedArrayBuffer (optional): [0]=2 interrupts Python
//   opts.stdinBuffer     SharedArrayBuffer for input() (optional); see runner.js for layout

export async function createCore(opts) {
  const { loadPyodide, indexURL, readText, post } = opts;
  const py = await loadPyodide({ indexURL, fullStdLib: false });

  const decoder = new TextDecoder();
  py.setStdout({ write: (buf) => { post({ type: "stdout", text: decoder.decode(buf, { stream: true }) }); return buf.length; } });
  py.setStderr({ write: (buf) => { post({ type: "stderr", text: decoder.decode(buf, { stream: true }) }); return buf.length; } });

  if (opts.interruptBuffer) py.setInterruptBuffer(opts.interruptBuffer);

  if (opts.stdinBuffer) {
    // layout: Int32 [0]=state (0 idle, 1 ready, -1 cancelled), [1]=byte length; bytes from offset 8
    const ctrl = new Int32Array(opts.stdinBuffer, 0, 2);
    const bytes = new Uint8Array(opts.stdinBuffer, 8);
    py.setStdin({
      stdin: () => {
        Atomics.store(ctrl, 0, 0);
        post({ type: "input-request" });
        Atomics.wait(ctrl, 0, 0);
        const state = Atomics.load(ctrl, 0);
        Atomics.store(ctrl, 0, 0);
        if (state !== 1) return null; // cancelled → EOF
        const text = new TextDecoder().decode(bytes.slice(0, ctrl[1]));
        return text + "\n";
      },
      isatty: false,
    });
  } else {
    py.setStdin({ error: true });
  }

  // install our Python modules
  py.FS.mkdirTree("/home/pyodide/zmm");
  for (const name of ["friendly.py", "harness.py"]) {
    py.FS.writeFile(`/home/pyodide/zmm/${name}`, await readText(name));
  }
  py.runPython("import sys; sys.path.insert(0, '/home/pyodide/zmm'); import harness");
  const harness = py.pyimport("harness");
  harness.set_figure_sink((b64) => post({ type: "figure", png: b64 }));

  const loaded = new Set();
  async function ensurePackages(sources) {
    const want = new Set();
    const findImports = py.pyimport("pyodide.code").find_imports;
    for (const src of sources) {
      if (!src) continue;
      let names;
      try { names = findImports(src).toJs(); } catch { continue; } // syntax errors: harness reports them
      for (const n of names) {
        if (n === "numpy" || n === "matplotlib" || n === "pytest") want.add(n);
        if (n === "mpl_toolkits") want.add("matplotlib");
      }
    }
    const missing = [...want].filter((n) => !loaded.has(n));
    if (missing.length) {
      post({ type: "status", text: `Loading ${missing.join(", ")}…` });
      await py.loadPackage(missing, { messageCallback: () => {}, errorCallback: () => {} });
      missing.forEach((n) => loaded.add(n));
      post({ type: "status", text: "" });
    }
  }

  async function run(req) {
    if (opts.interruptBuffer) opts.interruptBuffer[0] = 0;
    const sources = [...Object.values(req.files || {}), req.tests || ""];
    if (req.mode === "pytest") {
      sources.push("import pytest", req.pytest.impl || "");
      for (const m of req.pytest.mutants || []) sources.push(m.source);
    }
    await ensurePackages(sources);
    const out = harness.handle(JSON.stringify(req));
    return JSON.parse(out);
  }

  return { run, pyodide: py };
}
