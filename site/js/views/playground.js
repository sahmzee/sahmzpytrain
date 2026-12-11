import { h, clear, toast, confirmDialog } from "../ui.js";
import { createEditor } from "../editor.js";
import * as store from "../store.js";

export function renderPlayground(root, runner) {
  const pg = store.get().playground;
  clear(root);
  const page = h("article.lesson");
  root.append(page);
  page.append(h("header.lesson-head", h("h1", "Playground"),
    h("p.muted", "Free space to experiment. NumPy and matplotlib work here. Files are saved in your browser; other files can be imported from main code with `import name`.")));
  const tabs = h("div.tabs");
  const holder = h("div.editor-wrap");
  const output = h("div.output", { hidden: true });
  const toolbar = h("div.toolbar");
  page.append(h("section.exercise", tabs, holder, toolbar, output));
  let ed = null;

  function renderTabs() {
    clear(tabs);
    for (const f of Object.keys(pg.files)) {
      tabs.append(h("button.tab", { class: f === pg.active ? "active" : "", onclick: () => open(f) }, f));
    }
    tabs.append(h("button.tab.add", { onclick: addFile, title: "New file" }, "+"));
  }
  function open(f) {
    pg.active = f;
    clear(holder);
    ed = createEditor(holder, {
      doc: pg.files[f], onChange: (t) => { pg.files[f] = t; pg.at = Date.now(); store.save(); }, onRun: run, onStop: () => runner.stop(),
      placeholderText: "# Write any Python here and press Ctrl/Cmd+Enter",
    });
    renderTabs();
    store.save();
  }
  async function addFile() {
    let name = prompt("File name (e.g. helpers.py):", "helpers.py");
    if (!name) return;
    name = name.trim();
    if (!/^[A-Za-z_][\w]*\.py$/.test(name)) { toast("Use a name like helpers.py (letters, digits, underscores)", "error"); return; }
    if (!pg.files[name]) { pg.files[name] = ""; pg.at = Date.now(); }
    open(name);
  }
  async function delFile() {
    const f = pg.active;
    if (Object.keys(pg.files).length === 1) { toast("Can't delete the only file"); return; }
    if (!(await confirmDialog({ title: `Delete ${f}?`, body: "<p>This can't be undone.</p>", ok: "Delete", danger: true }))) return;
    delete pg.files[f];
    pg.at = Date.now();
    open(Object.keys(pg.files)[0]);
  }
  async function run() {
    if (runner.status === "running") return;
    clear(output); output.hidden = false;
    const pre = h("pre.stdout");
    output.append(h("div.output-label", `Output of ${pg.active}`), pre);
    runBtn.disabled = true; stopBtn.hidden = false;
    const r = await runner.run({ mode: "run", exId: "playground", files: { ...pg.files }, entry: pg.active }, {
      onStdout: (t) => pre.append(t), onStderr: (t) => pre.append(h("span.stderr", t)),
      onFigure: (png) => output.append(h("img.figure", { src: `data:image/png;base64,${png}` })),
      onInput: () => {
        const field = h("input.stdin", { type: "text", placeholder: "Type input and press Enter" });
        pre.after(field); field.focus();
        field.addEventListener("keydown", (e) => { if (e.key === "Enter") { pre.append(field.value + "\n"); field.remove(); runner.provideInput(field.value); } });
      },
    }, { timeoutMs: 60000 });
    runBtn.disabled = false; stopBtn.hidden = true;
    if (r.status === "interrupted") output.append(h("div.fb.warn", r.stopReason === "timeout" ? "Time limit (60 s) reached: stopped." : "Stopped."));
    else if (r.error) {
      if (r.error.line && r.error.file === pg.active) ed.markErrorLine(r.error.line);
      output.append(h("div.fb.error", h("div.fb-title", `${r.error.type}${r.error.line ? ` on line ${r.error.line}` : ""}`),
        h("p", r.error.explanation || ""), h("pre.traceback", r.error.traceback || r.error.message)));
    } else if (!pre.textContent && !output.querySelector("img")) pre.append(h("span.muted", "(nothing printed)"));
  }
  const runBtn = h("button.btn.primary", { onclick: run }, "▶ Run");
  const stopBtn = h("button.btn.danger", { onclick: () => runner.stop(), hidden: true }, "■ Stop");
  toolbar.append(runBtn, stopBtn, h("span.spacer"), h("button.btn.ghost.small", { onclick: delFile }, "Delete file"));
  open(pg.files[pg.active] !== undefined ? pg.active : Object.keys(pg.files)[0]);
}
