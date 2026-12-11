#!/usr/bin/env node
// Validate every exercise and review card in the same Pyodide + harness the browser uses.
//   node tools/validate.mjs            validate, print a table, exit 1 on any failure
//   node tools/validate.mjs --write    also write computed `predict` outputs into the JSON
//   node tools/validate.mjs s01-l04    only lessons whose id starts with this prefix
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = path.join(ROOT, "site");

if (!isMainThread) {
  // ---------- worker: hosts Pyodide via the shared core
  const { loadPyodide } = await import(path.join(SITE, "vendor/pyodide/pyodide.mjs"));
  const { createCore } = await import(path.join(SITE, "js/pycore.mjs"));
  const core = await createCore({
    loadPyodide, indexURL: path.join(SITE, "vendor/pyodide") + "/",
    readText: (n) => readFileSync(path.join(SITE, "py", n), "utf8"),
    post: () => {}, interruptBuffer: workerData.interrupt,
  });
  parentPort.on("message", async ({ id, req }) => {
    try { parentPort.postMessage({ id, result: await core.run(req) }); }
    catch (e) { parentPort.postMessage({ id, result: { status: "error", error: { type: "Internal", message: String(e) } } }); }
  });
  parentPort.postMessage({ ready: true });
} else {
  await main();
}

function startWorker() {
  const interrupt = new Int32Array(new SharedArrayBuffer(4));
  const w = new Worker(fileURLToPath(import.meta.url), { workerData: { interrupt } });
  const pending = new Map();
  let seq = 0;
  const ready = new Promise((res) => w.once("message", (m) => m.ready && res()));
  w.on("message", (m) => { if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); } });
  return {
    ready,
    run(req, timeoutMs = 30000) {
      const id = ++seq;
      return new Promise((resolve) => {
        const t = setTimeout(() => { interrupt[0] = 2; }, timeoutMs);
        pending.set(id, (r) => { clearTimeout(t); resolve(r); });
        w.postMessage({ id, req });
      });
    },
    close: () => w.terminate(),
  };
}

function describe(r) {
  if (!r) return "no result";
  if (r.error) return `${r.status}: ${r.error.type}: ${r.error.message}\n${r.error.traceback || ""}`;
  const bad = (r.tests || []).filter((t) => !t.passed);
  return `${r.status}: ` + (bad.length ? bad.map((t) => `[${t.name}] ${t.message}`).join(" | ") : "(no failing tests)");
}

async function validateExercise(py, ex) {
  const problems = [];
  const reqBase = { exId: ex.id.replace(/\W/g, "_") };
  const T = (ex.timeout || 10) * 3000;
  if (["code", "fix", "plot"].includes(ex.type)) {
    const seeds = ex.seeds > 1 ? Array.from({ length: ex.seeds }, (_, i) => 1000 + i) : [null];
    for (const seed of seeds) {
      const r = await py.run({ ...reqBase, mode: "check", files: ex.solution, entry: ex.entry, tests: ex.tests, seed }, T);
      if (r.status !== "pass") { problems.push(`solution fails${seed != null ? ` (seed ${seed})` : ""}: ${describe(r)}`); break; }
    }
    const s = await py.run({ ...reqBase, mode: "check", files: ex.files, entry: ex.entry, tests: ex.tests }, T);
    if (s.status === "pass") problems.push("starter already passes all tests");
  } else if (ex.type === "tests") {
    const r = await py.run({ ...reqBase, mode: "pytest", files: ex.solution, pytest: ex.pytest }, T);
    if (r.status !== "pass") problems.push(`reference tests fail: ${describe(r)}\n${r.pytestOutput || ""}`);
    const s = await py.run({ ...reqBase, mode: "pytest", files: ex.files, pytest: ex.pytest }, T);
    if (s.status === "pass") problems.push("starter test file already passes");
  } else if (ex.type === "predict") {
    const r = await py.run({ ...reqBase, mode: "run", files: { "main.py": ex.snippet } }, T);
    let out = r.stdout || "";
    if (r.status === "error") out += (out && !out.endsWith("\n") ? "\n" : "") + `${r.error.type}: ${r.error.message}`;
    else if (r.status !== "ok") problems.push(`snippet didn't run: ${describe(r)}`);
    if (!out.trim()) problems.push("snippet prints nothing");
    ex.expected = out;
  } else if (ex.type === "mcq") {
    if (!ex.options.some((o) => o.correct)) problems.push("no correct option");
  } else if (ex.type === "check") {
    for (const p of ex.patterns) {
      try { new RegExp(p.regex, "m"); } catch (e) { problems.push(`bad regex ${p.regex}`); continue; }
      if (ex.sample && !new RegExp(p.regex, "m").test(ex.sample)) problems.push(`sample doesn't match /${p.regex}/`);
    }
    if (!ex.sample) problems.push("no ```text sample``` to validate the patterns against");
  }
  return problems;
}

async function main() {
  const write = process.argv.includes("--write");
  const prefix = process.argv.slice(2).find((a) => !a.startsWith("--")) || "";
  const py = startWorker();
  await py.ready;
  const lessonDir = path.join(SITE, "content/lessons");
  let total = 0, failed = 0;
  const t0 = Date.now();
  const files = readdirSync(lessonDir).filter((f) => f.endsWith(".json") && f.startsWith(prefix)).sort();
  for (const f of files) {
    const p = path.join(lessonDir, f);
    const lesson = JSON.parse(readFileSync(p, "utf8"));
    for (const ex of Object.values(lesson.exercises)) {
      total++;
      const te = Date.now();
      const problems = await validateExercise(py, ex);
      const secs = ((Date.now() - te) / 1000).toFixed(1);
      if (problems.length) { failed++; console.log(`✘ ${ex.id} (${ex.type}, ${secs} s)\n    ` + problems.join("\n    ").replace(/\n/g, "\n    ")); }
      else console.log(`✔ ${ex.id} (${ex.type}, ${secs} s)`);
    }
    if (write) writeFileSync(p, JSON.stringify(lesson, null, 1));
  }
  const rp = path.join(SITE, "content/reviews.json");
  const reviews = JSON.parse(readFileSync(rp, "utf8"));
  for (const ex of reviews.cards) {
    if (prefix && !ex.id.startsWith("r-") ) continue;
    total++;
    const problems = await validateExercise(py, ex);
    if (problems.length) { failed++; console.log(`✘ ${ex.id} (${ex.type})\n    ` + problems.join("\n    ")); }
    else console.log(`✔ ${ex.id} (${ex.type})`);
  }
  if (write) writeFileSync(rp, JSON.stringify(reviews, null, 1));
  py.close();
  console.log(`\n${total - failed}/${total} exercises valid (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  process.exit(failed ? 1 : 0);
}
