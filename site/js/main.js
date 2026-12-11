// App shell: theme, header, router, Python status.
import { h, clear, toast } from "./ui.js";
import * as store from "./store.js";
import { PyRunner } from "./runner.js";
import { setAllThemes } from "./editor.js";
import { renderDashboard } from "./views/dashboard.js";
import { renderLesson } from "./views/lesson.js";
import { renderReview } from "./views/review.js";
import { renderCourse } from "./views/course.js";
import { renderPlayground } from "./views/playground.js";
import { dueCount } from "./views/common.js";
import * as sync from "./sync.js";

// ---------- theme
const mql = matchMedia("(prefers-color-scheme: dark)");
function applyTheme() {
  const t = store.get().settings.theme || (mql.matches ? "dark" : "light");
  document.documentElement.dataset.theme = t;
  setAllThemes();
  const btn = document.getElementById("theme-btn");
  if (btn) btn.textContent = t === "dark" ? "☀" : "☾";
}
mql.addEventListener("change", applyTheme);
applyTheme();

// ---------- python
const runner = new PyRunner();
window.__runner = runner; // handy for debugging in the console
const pill = document.getElementById("py-status");
runner.addEventListener("status", (e) => {
  const { status, text } = e.detail;
  pill.className = `py-pill ${status}`;
  pill.textContent = { loading: "Python starting…", ready: "Python ready", running: "Running…", error: "Python error" }[status] || status;
  pill.title = text || (runner.canInterrupt ? "Python runs in your browser" : "Stop will restart Python (open via serve.py for instant stop)");
});

document.getElementById("theme-btn").addEventListener("click", () => {
  const cur = document.documentElement.dataset.theme;
  store.get().settings.theme = cur === "dark" ? "light" : "dark";
  store.save(true);
  applyTheme();
});

// ---------- nav badge
async function updateBadge() {
  const n = await dueCount();
  const b = document.getElementById("review-badge");
  b.textContent = n ? String(n) : "";
  b.hidden = !n;
}
store.onChange(() => updateBadge());

// ---------- router
const root = document.getElementById("app");
async function route() {
  const hash = location.hash || "#/";
  const [, path = "", arg = ""] = hash.match(/^#\/([^/#]*)\/?([^#]*)/) || [];
  document.querySelectorAll("nav.main a").forEach((a) => a.classList.toggle("active", a.dataset.route === (path || "home")));
  if (runner.status === "running") runner.stop("stopped");
  try {
    if (path === "lesson" && arg) await renderLesson(root, arg, runner);
    else if (path === "review") await renderReview(root, runner);
    else if (path === "course") await renderCourse(root);
    else if (path === "playground") renderPlayground(root, runner);
    else await renderDashboard(root);
  } catch (err) {
    console.error(err);
    clear(root).append(h("div.panel", h("h2", "Something went wrong"), h("pre", String(err.stack || err))));
  }
  updateBadge();
}
let lastPath = null;
window.addEventListener("hashchange", () => {
  const base = location.hash.split("#").slice(0, 2).join("#");
  if (base === lastPath && location.hash.includes("#ex-")) return; // in-page jump
  lastPath = base;
  route();
});
lastPath = location.hash.split("#").slice(0, 2).join("#");

// ---------- sync between devices (optional)
const syncPill = document.getElementById("sync-status");
function showSync(st) {
  syncPill.hidden = st.state === "off";
  syncPill.className = `sync-pill ${st.state}`;
  syncPill.textContent = { syncing: "☁ Syncing…", idle: "☁ Synced", error: "☁ Sync problem" }[st.state] || "";
  syncPill.title = st.error || (st.lastSync ? `Last synced ${new Date(st.lastSync).toLocaleString()}` : "");
}
sync.onStatus(showSync);
showSync(sync.status);
const firstSync = sync.init({
  onRemoteChange: () => {
    // another device made progress: refresh views that only display progress
    if (!/^#\/(lesson|playground)/.test(location.hash)) route();
    else toast("Progress from your other device was merged in.", "info");
  },
});
// show the page quickly even if GitHub is slow: wait at most 2.5 s for the first sync
Promise.race([firstSync, new Promise((r) => setTimeout(r, 2500))]).then(() => route());

if (location.protocol === "file:") {
  root.prepend(h("div.fb.error", h("b", "Open the course with serve.py. "),
    "Browsers block Python when the page is opened as a file. In a terminal, run ", h("code", "python serve.py"), " in the course folder."));
}
