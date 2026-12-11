// Main-thread API to the Python worker: run code, stream output, stop, time limits, input().
const STDIN_BYTES = 64 * 1024;

export class PyRunner extends EventTarget {
  constructor() {
    super();
    this.status = "idle"; // idle | loading | ready | running | error
    this.runSeq = 0;
    this.current = null;
    this.start();
  }

  get canInterrupt() { return !!this.interrupt; }

  _setStatus(s, detail = "") {
    this.status = s;
    this.dispatchEvent(new CustomEvent("status", { detail: { status: s, text: detail } }));
  }

  start() {
    this._setStatus("loading", "Starting Python…");
    const isolated = self.crossOriginIsolated && typeof SharedArrayBuffer !== "undefined";
    this.interrupt = isolated ? new Int32Array(new SharedArrayBuffer(4)) : null;
    this.stdinSab = isolated ? new SharedArrayBuffer(8 + STDIN_BYTES) : null;
    this.worker = new Worker(new URL("./py-worker.js", import.meta.url), { type: "module" });
    this.ready = new Promise((resolve, reject) => { this._readyResolve = resolve; this._readyReject = reject; });
    this.worker.onmessage = (e) => this._onMessage(e.data);
    this.worker.onerror = (e) => { this._setStatus("error", "Python failed to start: " + (e.message || "unknown error")); };
    this.worker.postMessage({
      type: "init",
      indexURL: new URL("../vendor/pyodide/", import.meta.url).href,
      pyBase: new URL("../py/", import.meta.url).href,
      interruptBuffer: this.interrupt,
      stdinBuffer: this.stdinSab,
    });
  }

  _onMessage(m) {
    if (m.type === "ready") { this._setStatus("ready"); this._readyResolve(); return; }
    if (m.type === "fatal" && !this.current) { this._setStatus("error", m.message); this._readyReject?.(new Error(m.message)); return; }
    const cur = this.current;
    if (!cur || m.runId !== cur.runId) { if (m.type === "status") this._setStatus(this.status, m.text); return; }
    const h = cur.handlers;
    switch (m.type) {
      case "stdout": h.onStdout?.(m.text); break;
      case "stderr": h.onStderr?.(m.text); break;
      case "figure": h.onFigure?.(m.png); break;
      case "status": h.onStatus?.(m.text); break;
      case "input-request": h.onInput?.(); break;
      case "result": this._finish(m.result); break;
      case "fatal": this._finish({ status: "error", stdout: "", tests: [], error: {
        type: "InternalError", message: m.message, traceback: m.message, file: null, line: null,
        explanation: "Something went wrong inside the course engine (not your code). Try again; if it persists, reload the page." } });
        break;
    }
  }

  _finish(result) {
    const cur = this.current;
    if (!cur) return;
    clearTimeout(cur.timer);
    clearTimeout(cur.hardTimer);
    this.current = null;
    if (result.status === "interrupted" && cur.stopReason) result.stopReason = cur.stopReason;
    this._setStatus("ready");
    cur.resolve(result);
  }

  /** Run a harness request. Resolves with the harness result (never rejects for user errors). */
  async run(req, handlers = {}, { timeoutMs = 10000 } = {}) {
    if (this.current) throw new Error("busy");
    await this.ready;
    const runId = ++this.runSeq;
    return new Promise((resolve) => {
      this.current = { runId, resolve, handlers, stopReason: null };
      this._setStatus("running");
      this.current.timer = setTimeout(() => this.stop("timeout"), timeoutMs);
      this.worker.postMessage({ type: "run", runId, req });
    });
  }

  /** Stop the current run: soft interrupt (KeyboardInterrupt), then restart the worker if needed. */
  stop(reason = "stopped") {
    const cur = this.current;
    if (!cur) return;
    cur.stopReason = reason;
    if (this.interrupt) {
      this.interrupt[0] = 2;
      if (this.stdinSab) { // unblock a pending input()
        const ctrl = new Int32Array(this.stdinSab, 0, 2);
        Atomics.store(ctrl, 0, -1);
        Atomics.notify(ctrl, 0);
      }
      cur.hardTimer = setTimeout(() => this._hardRestart(reason), 2000);
    } else {
      this._hardRestart(reason);
    }
  }

  _hardRestart(reason) {
    const cur = this.current;
    this.worker.terminate();
    this.current = null;
    this.start();
    if (cur) {
      clearTimeout(cur.timer);
      cur.resolve({ status: "interrupted", stopReason: reason, stdout: "", tests: [], restarted: true,
        error: { type: "KeyboardInterrupt", message: "", traceback: "", file: null, line: null, explanation: "" } });
    }
  }

  /** Answer a pending input() call. */
  provideInput(text) {
    if (!this.stdinSab) return;
    const ctrl = new Int32Array(this.stdinSab, 0, 2);
    const bytes = new Uint8Array(this.stdinSab, 8);
    const enc = new TextEncoder().encode(text).slice(0, STDIN_BYTES);
    bytes.set(enc);
    ctrl[1] = enc.length;
    Atomics.store(ctrl, 0, 1);
    Atomics.notify(ctrl, 0);
  }
}
