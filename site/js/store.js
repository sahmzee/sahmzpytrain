// Progress persistence in localStorage (one versioned key). See ARCHITECTURE.md "Progress storage".
const KEY = "zmm.v1";
const VERSION = 1;

export function today(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return localISO(d);
}
export function localISO(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export function addDays(iso, n) {
  const d = new Date(iso + "T00:00:00");
  d.setDate(d.getDate() + n);
  return localISO(d);
}
export function daysBetween(a, b) {
  return Math.round((new Date(b + "T00:00:00") - new Date(a + "T00:00:00")) / 86400000);
}

function blank() {
  return {
    version: VERSION, createdAt: today(), exercises: {}, lessons: {}, concepts: {}, redos: [],
    activity: {}, cardsSeen: {}, settings: { theme: null }, playground: { files: { "scratch.py": "" }, active: "scratch.py" },
  };
}

function migrate(s) {
  if (!s || typeof s !== "object") return blank();
  const base = blank();
  for (const k of Object.keys(base)) if (s[k] === undefined) s[k] = base[k];
  s.version = VERSION;
  return s;
}

let state = (() => {
  try { return migrate(JSON.parse(localStorage.getItem(KEY))); } catch { return blank(); }
})();

const listeners = new Set();
let saveTimer = null;

export function get() { return state; }

function write() {
  clearTimeout(saveTimer);
  saveTimer = null;
  try { localStorage.setItem(KEY, JSON.stringify(state)); }
  catch (e) { console.error("save failed", e); }
  listeners.forEach((fn) => fn(state));
}

/** Save progress. Debounced by default (for typing); pass true for important events. */
export function save(immediate = false) {
  if (immediate) { write(); return; }
  clearTimeout(saveTimer);
  saveTimer = setTimeout(write, 300);
}

// another tab saved progress → adopt it (avoids two tabs overwriting each other)
addEventListener("storage", (e) => {
  if (e.key !== KEY || !e.newValue) return;
  try { state = migrate(JSON.parse(e.newValue)); listeners.forEach((fn) => fn(state)); } catch { /* ignore */ }
});

// never lose a pending debounced save when the tab closes or reloads
addEventListener("pagehide", () => { if (saveTimer) write(); });
addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && saveTimer) write(); });

export function onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }

export function ex(id) {
  return (state.exercises[id] ||= { passed: false, grade: null, failedChecks: 0, hintsSeen: 0, solutionSeen: false, code: null });
}

export function logActivity(kind, n = 1) {
  const d = (state.activity[today()] ||= { exercises: 0, reviews: 0 });
  d[kind] = (d[kind] || 0) + n;
}

export function streak() {
  const act = state.activity;
  const active = (iso) => act[iso] && (act[iso].exercises > 0 || act[iso].reviews > 0);
  let cur = 0;
  let d = active(today()) ? today() : today(-1);
  while (active(d)) { cur++; d = addDays(d, -1); }
  const days = Object.keys(act).filter(active).sort();
  let best = 0, run = 0, prev = null;
  for (const x of days) { run = prev && daysBetween(prev, x) === 1 ? run + 1 : 1; best = Math.max(best, run); prev = x; }
  return { current: cur, best, today: active(today()) };
}

export function exportJSON() {
  return JSON.stringify(state, null, 1);
}

export function importJSON(text) {
  const parsed = JSON.parse(text);
  if (!parsed || typeof parsed !== "object" || !parsed.exercises) throw new Error("That file doesn't look like a progress backup.");
  state = migrate(parsed);
  save(true);
}

export function resetAll() { state = blank(); save(true); }
