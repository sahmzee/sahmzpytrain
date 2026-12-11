// One exercise card: editor/answer box, Run/Check/Stop, feedback, gated hints & solution,
// grading → progress store + spaced repetition.
import { h, clear, inlineCode, renderMath, confirmDialog, toast, esc } from "./ui.js";
import { createEditor } from "./editor.js";
import * as store from "./store.js";
import * as srs from "./srs.js";

const TYPE_LABEL = {
  code: "Write code", fix: "Fix the bug", plot: "Make a plot", predict: "Predict the output",
  mcq: "Quick question", tests: "Write the tests", check: "On your computer",
};

/**
 * ctx: {runner, mode: "lesson"|"review"|"redo", number?, onSolved?(grade), cardId?}
 * In "lesson" mode progress is stored per exercise; in review/redo modes attempts are
 * counted locally and only the scheduler is updated.
 */
export function renderExercise(ex, ctx) {
  const mode = ctx.mode || "lesson";
  const rec = mode === "lesson" ? store.ex(ex.id) : { passed: false, failedChecks: 0, hintsSeen: 0, solutionSeen: false, code: null };
  const hints = ex.hints || [];
  const card = h(`section.exercise.type-${ex.type}`, { id: `ex-${ex.localId}`, "data-ex": ex.id });

  // ---------- header
  const badge = h("span.badge");
  const header = h("header.ex-head",
    h("div.ex-kicker", (ctx.number ? `Exercise ${ctx.number} · ` : "") + (TYPE_LABEL[ex.type] || ex.type),
      ex.optional ? h("span.star", { title: "Optional stretch exercise" }, " ★ stretch") : null),
    h("h3.ex-title", ex.title), badge);
  card.append(header);
  card.append(h("div.prose.ex-prompt", { html: ex.prompt }));

  // ---------- body per type
  const body = h("div.ex-body");
  card.append(body);
  const feedback = h("div.feedback", { "aria-live": "polite" });
  const hintBox = h("div.hints");
  const solutionBox = h("div.solution");
  const toolbar = h("div.toolbar");
  const hintBar = h("div.hintbar");

  let impl; // type-specific implementation: {check(), run?(), stop?(), showSolution(), focus?()}
  if (["code", "fix", "plot", "tests"].includes(ex.type)) impl = codeImpl();
  else if (ex.type === "predict") impl = predictImpl();
  else if (ex.type === "mcq") impl = mcqImpl();
  else if (ex.type === "check") impl = pasteImpl();

  if (!toolbar.parentNode) card.append(toolbar);
  card.append(feedback, hintBar, hintBox, solutionBox);
  renderHints();
  updateBadge();
  renderMath(card);
  return card;

  // =====================================================================================
  function updateBadge() {
    badge.className = "badge";
    if (rec.passed) {
      const helped = rec.grade === "solution" ? "with solution" : rec.grade === "helped" ? "with hints" : "";
      badge.classList.add("ok");
      badge.textContent = helped ? `✓ done ${helped}` : "✓ done";
    } else if (rec.failedChecks) {
      badge.classList.add("trying");
      badge.textContent = `${rec.failedChecks} ${rec.failedChecks === 1 ? "try" : "tries"}`;
    } else badge.textContent = "";
    card.classList.toggle("passed", !!rec.passed);
  }

  function persist() { if (mode === "lesson") store.save(true); }

  function onCheckResult(passed) {
    if (!passed) {
      rec.failedChecks++;
      persist();
      updateBadge();
      renderHints();
      return;
    }
    const first = !rec.passed;
    rec.passed = true;
    let grade;
    if (mode === "lesson") {
      if (first) {
        grade = rec.solutionSeen ? "solution" : rec.hintsSeen > 0 || rec.failedChecks > 2 ? "helped" : "clean";
        rec.grade = grade;
        rec.firstPassedAt = store.today();
        store.logActivity("exercises");
        srs.record([...ex.concepts, ...(ex.reviews || [])], grade);
      }
    } else if (first) {
      grade = rec.solutionSeen ? "failed" : rec.failedChecks === 0 && rec.hintsSeen === 0 ? "clean" : "helped";
      rec.grade = grade;
      store.logActivity("reviews");
      srs.record(ex.concepts, grade);
      if (ctx.cardId) store.get().cardsSeen[ctx.cardId] = store.today();
      if (mode === "redo") { if (grade === "failed") srs.queueRedo(ex.id); else srs.clearRedo(ex.id); }
    }
    store.save(true);
    updateBadge();
    renderHints();
    if (first) ctx.onSolved?.(rec.grade);
  }

  // ---------- hints & solution gating
  function renderHints() {
    clear(hintBar);
    hints.forEach((_, i) => {
      const n = i + 1;
      const seen = rec.hintsSeen >= n;
      const unlocked = seen || rec.passed || (rec.failedChecks >= n && rec.hintsSeen >= n - 1);
      const why = rec.hintsSeen < n - 1 ? `Read hint ${n - 1} first` : `Unlocks after ${n} failed ${n === 1 ? "check" : "checks"}`;
      hintBar.append(h("button.btn.small.hint-btn", {
        disabled: !unlocked || seen, title: unlocked ? "" : why,
        onclick: () => { rec.hintsSeen = Math.max(rec.hintsSeen, n); persist(); renderHints(); },
      }, seen ? `💡 Hint ${n} ✓` : unlocked ? `💡 Hint ${n}` : `🔒 Hint ${n}`));
    });
    const solAfter = ex.solutionAfter ?? 3;
    if (!ex.noSolution) {
      const can = rec.solutionSeen || rec.passed || (rec.failedChecks >= solAfter && rec.hintsSeen >= hints.length);
      const why = rec.hintsSeen < hints.length ? "Read all the hints first" : `Unlocks after ${solAfter} failed checks`;
      hintBar.append(h("button.btn.small.ghost", {
        disabled: !can || rec.solutionSeen, title: can ? "" : why, onclick: revealSolution,
      }, rec.solutionSeen ? "Solution shown" : can ? "Show solution" : "🔒 Solution"));
    }
    if (!rec.passed && !rec.failedChecks && hints.length && ex.type !== "check") {
      hintBar.append(h("span.muted.small", " Hints unlock as you try: check your answer first."));
    }
    clear(hintBox);
    for (let i = 0; i < Math.min(rec.hintsSeen, hints.length); i++) {
      hintBox.append(h("div.hint", h("div.hint-label", `Hint ${i + 1}`), h("div.prose", { html: hints[i] })));
    }
    renderMath(hintBox);
    if (rec.solutionSeen) impl.showSolution(solutionBox);
  }

  async function revealSolution() {
    if (!rec.passed) {
      const ok = await confirmDialog({
        title: "Show the solution?",
        body: "<p>Struggling is where the learning happens. Before you look: re-read the hints, " +
          "run your code and print intermediate values to see what it's really doing.</p>" +
          "<p>If you do look, this exercise will come back as a <b>redo</b> in two days, from a blank editor.</p>",
        ok: "Show solution", cancel: "Keep trying",
      });
      if (!ok) return;
    }
    rec.solutionSeen = true;
    if (mode === "lesson" && !rec.passed) srs.queueRedo(ex.id);
    persist();
    renderHints();
  }

  // =====================================================================================
  // code / fix / plot / tests
  function codeImpl() {
    const fileNames = Object.keys(ex.files);
    const saved = mode === "lesson" && rec.code ? rec.code : null;
    const current = {};
    for (const f of fileNames) current[f] = saved && saved[f] !== undefined && !(ex.readonly || []).includes(f) ? saved[f] : ex.files[f];
    const editors = {};
    let activeFile = ex.type === "tests" ? fileNames.find((f) => f.startsWith("test_")) : (ex.entry || fileNames[0]);
    const tabs = h("div.tabs", { role: "tablist" });
    const edWrap = h("div.editor-wrap");
    if (fileNames.length > 1) body.append(tabs);
    body.append(edWrap);
    for (const f of fileNames) {
      const holder = h("div.editor-holder", { "data-file": f });
      edWrap.append(holder);
      const ro = (ex.readonly || []).includes(f);
      editors[f] = createEditor(holder, {
        doc: current[f], readOnly: ro, label: `Editor for ${f}`,
        onChange: (text) => {
          current[f] = text;
          if (mode === "lesson") { rec.code = { ...current }; rec.codeAt = Date.now(); store.save(); }
        },
        onRun: run, onCheck: check, onStop: stop,
      });
      tabs.append(h("button.tab", { role: "tab", "data-file": f, onclick: () => selectFile(f) }, f, ro ? " 🔒" : ""));
    }
    selectFile(activeFile);

    const runBtn = h("button.btn", { onclick: run, title: "Run (Ctrl/Cmd+Enter)" }, "▶ Run");
    const checkBtn = h("button.btn.primary", { onclick: check, title: "Check (Shift+Enter)" }, "✓ Check");
    const stopBtn = h("button.btn.danger", { onclick: stop, hidden: true, title: "Stop (Esc)" }, "■ Stop");
    const resetBtn = h("button.btn.ghost.small", { onclick: reset, title: "Start again from the starter code" }, "↺ Reset");
    toolbar.append(runBtn, checkBtn, stopBtn, h("span.spacer"), resetBtn);
    if (ex.type === "tests") runBtn.hidden = true;

    const output = h("div.output", { hidden: true });
    body.append(toolbar, output);

    function selectFile(f) {
      activeFile = f;
      for (const el of edWrap.children) el.hidden = el.dataset.file !== f;
      for (const t of tabs.children) t.classList.toggle("active", t.dataset.file === f);
    }

    function busy(on) {
      runBtn.disabled = checkBtn.disabled = on;
      stopBtn.hidden = !on;
      card.classList.toggle("running", on);
    }

    function stop() { ctx.runner.stop("stopped"); }

    async function reset() {
      const ok = await confirmDialog({ title: "Reset this exercise?", body: "<p>Your code will be replaced by the starter code.</p>", ok: "Reset", danger: true });
      if (!ok) return;
      for (const f of fileNames) { current[f] = ex.files[f]; editors[f].setValue(ex.files[f]); }
      if (mode === "lesson") { rec.code = null; rec.codeAt = Date.now(); persist(); }
      clear(output); output.hidden = true; clear(feedback);
    }

    function startOutput() {
      clear(output);
      output.hidden = false;
      const pre = h("pre.stdout");
      output.append(h("div.output-label", "Output"), pre);
      Object.values(editors).forEach((e) => e.markErrorLine(null));
      return {
        pre,
        handlers: {
          onStdout: (t) => { pre.append(t); },
          onStderr: (t) => { pre.append(h("span.stderr", t)); },
          onFigure: (png) => { output.append(h("img.figure", { src: `data:image/png;base64,${png}`, alt: "Figure produced by your code" })); },
          onStatus: (t) => { if (t) pre.append(h("span.status-line", t + "\n")); },
          onInput: () => askInput(pre),
        },
      };
    }

    function askInput(pre) {
      const field = h("input.stdin", { type: "text", placeholder: "Type input and press Enter", "aria-label": "Program input" });
      const row = h("div.stdin-row", field);
      pre.after(row);
      field.focus();
      field.addEventListener("keydown", (e) => {
        if (e.key === "Enter") { pre.append(field.value + "\n"); row.remove(); ctx.runner.provideInput(field.value); }
      });
    }

    async function exec(modeName) {
      if (ctx.runner.status === "running") return null;
      busy(true);
      clear(feedback);
      const out = startOutput();
      const req = { mode: modeName, exId: ex.id, files: { ...current }, entry: ex.entry };
      if (ex.type === "tests") { req.mode = "pytest"; req.pytest = ex.pytest; }
      if (modeName === "check" && ex.type !== "tests") req.tests = ex.tests;
      if (ctx.runner.status === "loading") out.pre.append(h("span.status-line", "Starting Python (first time takes a few seconds)…\n"));
      let result;
      try { result = await ctx.runner.run(req, out.handlers, { timeoutMs: (ex.timeout || 10) * 1000 }); }
      catch (e) { busy(false); toast(String(e.message || e), "error"); return null; }
      busy(false);
      out.pre.querySelectorAll(".status-line").forEach((n) => n.remove());
      if (result.pytestOutput) out.pre.append(result.pytestOutput);
      if (!out.pre.textContent && !output.querySelector("img")) {
        if (["ok", "pass", "fail"].includes(result.status)) out.pre.append(h("span.muted", "(nothing printed)"));
        else output.hidden = true;
      }
      return result;
    }

    async function run() {
      if (ex.type === "tests") return check();
      const r = await exec("run");
      if (!r) return;
      showErrorOrStop(r);
      if (r.status === "ok") feedback.append(h("div.fb.neutral", "Ran without errors. Press ✓ Check when you think it's right."));
    }

    async function check() {
      const r = await exec("check");
      if (!r) return;
      if (showErrorOrStop(r)) { onCheckResult(false); return; }
      showTests(r);
      onCheckResult(r.status === "pass");
    }

    function showErrorOrStop(r) {
      if (r.status === "interrupted") {
        const msg = r.stopReason === "timeout"
          ? `Time limit reached (${ex.timeout || 10} s). Your code was still running: is there an infinite loop, or a loop much bigger than needed?`
          : "Stopped.";
        feedback.append(h("div.fb.warn", h("b", "⏱ "), msg));
        if (r.tests?.length) showTests(r);
        return true;
      }
      if (r.status === "error" && r.error) {
        const e = r.error;
        if (e.file && editors[e.file]) { selectFile(e.file); editors[e.file].markErrorLine(e.line); }
        feedback.append(h("div.fb.error",
          h("div.fb-title", `${e.type}${e.line ? ` on line ${e.line}` : ""}${e.file && fileNames.length > 1 ? ` of ${e.file}` : ""}`),
          e.explanation ? h("p", { html: inlineCode(e.explanation) }) : null,
          h("details", { open: true }, h("summary", "Python's error message"), h("pre.traceback", e.traceback || `${e.type}: ${e.message}`))));
        return true;
      }
      return false;
    }

    function showTests(r) {
      const tests = r.tests || [];
      const passed = tests.filter((t) => t.passed).length;
      const all = r.status === "pass";
      const box = h(`div.fb.${all ? "success" : "fail"}`,
        h("div.fb-title", all ? pickPraise() : `${passed} of ${tests.length} checks passed`),
        r.summary ? h("p", r.summary) : null);
      const list = h("ul.tests");
      let shown = false;
      for (const t of tests) {
        const li = h(`li.${t.passed ? "pass" : "fail"}`, h("span.mark", t.passed ? "✔" : "✘"), " ", t.name);
        if (!t.passed && !shown && t.message) { li.append(h("div.test-msg", { html: inlineCode(t.message) })); shown = true; }
        list.append(li);
      }
      box.append(list);
      feedback.append(box);
    }

    return {
      check, run, stop,
      showSolution(target) {
        clear(target);
        const holder = h("div");
        target.append(h("div.solution-head", h("b", "Solution"),
          h("button.btn.small", { onclick: () => { for (const f of fileNames) { current[f] = ex.solution[f]; editors[f].setValue(ex.solution[f]); } toast("Solution copied into the editor"); } }, "Copy into editor")), holder);
        for (const f of fileNames) {
          if ((ex.readonly || []).includes(f) || ex.solution[f] === ex.files[f] && fileNames.length > 1) continue;
          if (fileNames.length > 1) holder.append(h("div.file-label", f));
          const d = h("div"); holder.append(d);
          createEditor(d, { doc: ex.solution[f], readOnly: true });
        }
      },
    };
  }

  // =====================================================================================
  function predictImpl() {
    const snippetHolder = h("div.snippet");
    body.append(snippetHolder);
    createEditor(snippetHolder, { doc: ex.snippet.replace(/\n$/, ""), readOnly: true, label: "Code to predict" });
    const area = h("textarea.answer", { rows: Math.max(3, (ex.expected || "").split("\n").length), spellcheck: "false",
      placeholder: "Type exactly what you think it prints…", "aria-label": "Your predicted output" });
    if (mode === "lesson" && rec.code?.answer) area.value = rec.code.answer;
    area.addEventListener("input", () => { if (mode === "lesson") { rec.code = { answer: area.value }; rec.codeAt = Date.now(); store.save(); } });
    body.append(h("label.answer-label", "Your prediction"), area);
    const checkBtn = h("button.btn.primary", { onclick: check }, "✓ Check");
    const runBtn = h("button.btn", { onclick: runIt, hidden: !rec.passed && !rec.solutionSeen }, "▶ Run it to see");
    toolbar.append(checkBtn, runBtn);
    const output = h("div.output", { hidden: true });
    body.append(toolbar, output);
    area.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.shiftKey) { e.preventDefault(); check(); } });

    function norm(s) { return (s || "").replace(/\r/g, "").split("\n").map((l) => l.replace(/\s+$/, "")).join("\n").replace(/^\n+|\n+$/g, ""); }
    function check() {
      clear(feedback);
      const want = norm(ex.expected).split("\n");
      const got = norm(area.value).split("\n");
      const ok = want.join("\n") === got.join("\n");
      if (ok) {
        feedback.append(h("div.fb.success", h("div.fb-title", pickPraise()), h("p", "Exactly right.")));
      } else {
        let i = 0;
        while (i < Math.min(want.length, got.length) && want[i] === got[i]) i++;
        const msg = got.length !== want.length && i === Math.min(want.length, got.length)
          ? `The first ${i} line(s) are right, but the output has ${want.length} line(s) and you wrote ${got.length}.`
          : `Line ${i + 1} isn't right. ${i ? `(Lines 1–${i} are correct.)` : ""} Watch spaces and punctuation exactly.`;
        feedback.append(h("div.fb.fail", h("div.fb-title", "Not quite"), h("p", msg)));
      }
      onCheckResult(ok);
      runBtn.hidden = !rec.passed && !rec.solutionSeen;
    }
    async function runIt() {
      clear(output); output.hidden = false;
      const pre = h("pre.stdout");
      output.append(h("div.output-label", "Actual output"), pre);
      const r = await ctx.runner.run({ mode: "run", exId: ex.id, files: { "main.py": ex.snippet } }, { onStdout: (t) => pre.append(t) });
      if (r.error) pre.append(h("span.stderr", `${r.error.type}: ${r.error.message}`));
    }
    return {
      check,
      showSolution(target) {
        clear(target);
        target.append(h("div.solution-head", h("b", "Expected output")), h("pre.stdout", ex.expected));
        runBtn.hidden = false;
      },
    };
  }

  // =====================================================================================
  function mcqImpl() {
    const name = "mcq-" + ex.id + "-" + Math.random().toString(36).slice(2, 7);
    const inputs = [];
    const list = h("div.options", { role: ex.multi ? "group" : "radiogroup" });
    ex.options.forEach((o, i) => {
      const input = h("input", { type: ex.multi ? "checkbox" : "radio", name, value: i });
      inputs.push(input);
      list.append(h("label.option", input, h("span.prose", { html: o.html }), h("div.why", { hidden: true, html: o.why })));
    });
    body.append(list);
    if (ex.multi) body.append(h("p.muted.small", "Select all that apply."));
    toolbar.append(h("button.btn.primary", { onclick: check }, "✓ Check"));
    function check() {
      clear(feedback);
      const chosen = inputs.map((x) => x.checked);
      if (!chosen.some(Boolean)) { feedback.append(h("div.fb.neutral", "Pick an answer first.")); return; }
      const ok = ex.options.every((o, i) => o.correct === chosen[i]);
      list.querySelectorAll(".option").forEach((el, i) => {
        el.classList.remove("right", "wrong");
        const why = el.querySelector(".why");
        why.hidden = true;
        if (chosen[i]) {
          el.classList.add(ex.options[i].correct ? "right" : "wrong");
          if (ex.options[i].why && (ok || !ex.options[i].correct)) why.hidden = false;
        }
      });
      if (ok) list.querySelectorAll(".option").forEach((el, i) => { if (ex.options[i].why) el.querySelector(".why").hidden = false; });
      feedback.append(ok ? h("div.fb.success", h("div.fb-title", pickPraise()))
        : h("div.fb.fail", h("div.fb-title", "Not quite"), h("p", ex.multi ? "Your selection isn't fully right yet." : "Read the note under your choice, then try again.")));
      onCheckResult(ok);
      renderMath(list);
    }
    return {
      check,
      showSolution(target) {
        clear(target);
        target.append(h("div.solution-head", h("b", "Answer")));
        ex.options.forEach((o) => { if (o.correct) target.append(h("div.prose", { html: o.html + (o.why ? `<p class="muted">${o.why}</p>` : "") })); });
        renderMath(target);
      },
    };
  }

  // =====================================================================================
  function pasteImpl() {
    const area = h("textarea.answer", { rows: 6, spellcheck: "false", placeholder: "Paste the output from your terminal here…", "aria-label": "Terminal output" });
    if (mode === "lesson" && rec.code?.answer) area.value = rec.code.answer;
    area.addEventListener("input", () => { if (mode === "lesson") { rec.code = { answer: area.value }; rec.codeAt = Date.now(); store.save(); } });
    body.append(h("label.answer-label", "Terminal output"), area);
    toolbar.append(h("button.btn.primary", { onclick: check }, "✓ Check"));
    function check() {
      clear(feedback);
      const missing = ex.patterns.filter((p) => !new RegExp(p.regex, "m").test(area.value));
      if (!missing.length) feedback.append(h("div.fb.success", h("div.fb-title", "Verified ✓"), h("p", "Your setup works.")));
      else feedback.append(h("div.fb.fail", h("div.fb-title", "Not yet"), h("p", `Couldn't find: ${missing[0].desc || missing[0].regex}`)));
      onCheckResult(!missing.length);
    }
    return { check, showSolution(target) { clear(target); target.append(h("p.muted", "See the hints for the exact commands.")); } };
  }
}

const PRAISE = ["All checks passed!", "Nailed it.", "Correct!", "That's it!", "Spot on.", "Well done."];
function pickPraise() { return PRAISE[Math.floor(Math.random() * PRAISE.length)]; }

/** Add a "▶ Run" button to explanation code blocks marked runnable. */
export function wireRunnableBlocks(root, runner) {
  root.querySelectorAll("pre.runnable").forEach((pre) => {
    if (pre.dataset.wired) return;
    pre.dataset.wired = "1";
    const out = h("pre.stdout.demo-out", { hidden: true });
    const btn = h("button.btn.small.run-demo", {
      onclick: async () => {
        if (runner.status === "running") return;
        out.hidden = false; clear(out);
        btn.disabled = true;
        if (runner.status === "loading") out.append(h("span.status-line", "Starting Python…\n"));
        const r = await runner.run({ mode: "run", exId: "demo", files: { "main.py": pre.dataset.code } }, {
          onStdout: (t) => { out.querySelector(".status-line")?.remove(); out.append(t); },
          onFigure: (png) => out.after(h("img.figure", { src: `data:image/png;base64,${png}`, alt: "Figure" })),
        });
        out.querySelector(".status-line")?.remove();
        if (r.error) out.append(h("span.stderr", `${r.error.type}: ${r.error.message}`));
        if (!out.textContent) out.append(h("span.muted", "(nothing printed)"));
        btn.disabled = false;
      },
    }, "▶ Run");
    pre.after(h("div.demo-bar", btn), out);
  });
}

export { esc };
