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
    activity: {}, cardsSeen: {}, settings: { theme: null }, playground: { files: { "scratch.py": "" }, active: "scratch.py", at: 0 },
  };
}

function migrate(s) {
  if (!s || typeof s !== "object") return blank();
  const base = blank();
  for (const k of Object.keys(base)) if (s[k] === undefined) s[k] = base[k];
  // redos used to be deleted when done; now they're kept with done:true so devices can sync
  s.redos = (s.redos || []).map((r) => ({ at: 0, done: false, ...r }));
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

// another tab saved progress → merge it in (avoids two tabs overwriting each other)
addEventListener("storage", (e) => {
  if (e.key !== KEY || !e.newValue) return;
  try { mergeIn(JSON.parse(e.newValue)); } catch { /* ignore */ }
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

// ---------------------------------------------------------------- merging (sync, other tabs)
const minDate = (a, b) => (!a ? b : !b ? a : a < b ? a : b);
const maxDate = (a, b) => (!a ? b : !b ? a : a > b ? a : b);

/**
 * Merge progress `other` INTO `target` in place (objects held by open views stay valid).
 * Rules never lose progress: passes, hints and solutions seen are OR-ed, counts take the max,
 * code and scheduling take the newest. Pure apart from mutating target.
 */
export function mergeInto(target, other) {
  other = migrate(JSON.parse(JSON.stringify(other)));
  migrate(target);
  const state = target;

  for (const [id, b] of Object.entries(other.exercises || {})) {
    const a = state.exercises[id];
    if (!a) { state.exercises[id] = b; continue; }
    const aFirst = a.firstPassedAt, bFirst = b.firstPassedAt;
    const gradeFromB = bFirst && (!aFirst || bFirst < aFirst);
    a.passed = !!(a.passed || b.passed);
    a.firstPassedAt = minDate(aFirst, bFirst) || undefined;
    if (gradeFromB || (!a.grade && b.grade)) a.grade = b.grade;
    a.failedChecks = Math.max(a.failedChecks || 0, b.failedChecks || 0);
    a.hintsSeen = Math.max(a.hintsSeen || 0, b.hintsSeen || 0);
    a.solutionSeen = !!(a.solutionSeen || b.solutionSeen);
    if ((b.codeAt || 0) > (a.codeAt || 0)) { a.code = b.code; a.codeAt = b.codeAt; }
  }
  for (const [id, b] of Object.entries(other.lessons || {})) {
    const a = state.lessons[id];
    if (!a) state.lessons[id] = b;
    else a.completedAt = minDate(a.completedAt, b.completedAt);
  }
  for (const [id, b] of Object.entries(other.concepts || {})) {
    const a = state.concepts[id];
    if (!a || (b.t || 0) > (a.t || 0)) state.concepts[id] = b;
  }
  for (const b of other.redos || []) {
    const a = state.redos.find((r) => r.exercise === b.exercise);
    if (!a) state.redos.push(b);
    else if ((b.at || 0) > (a.at || 0)) Object.assign(a, b);
  }
  for (const [day, b] of Object.entries(other.activity || {})) {
    const a = (state.activity[day] ||= { exercises: 0, reviews: 0 });
    a.exercises = Math.max(a.exercises || 0, b.exercises || 0);
    a.reviews = Math.max(a.reviews || 0, b.reviews || 0);
  }
  for (const [id, d] of Object.entries(other.cardsSeen || {})) state.cardsSeen[id] = maxDate(state.cardsSeen[id], d);
  if ((other.playground?.at || 0) > (state.playground.at || 0)) Object.assign(state.playground, other.playground);
  state.createdAt = minDate(state.createdAt, other.createdAt);

  return target;
}

/** Merge another device's or tab's progress into this one. Returns true if anything changed. */
export function mergeIn(other) {
  if (!other || typeof other !== "object") return false;
  const before = JSON.stringify(state);
  mergeInto(state, other);
  const changed = JSON.stringify(state) !== before;
  if (changed) {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ }
    listeners.forEach((fn) => fn(state, { remote: true }));
  }
  return changed;
}

/** The progress as an object for syncing (settings stay per device). */
export function syncPayload() {
  const { settings, ...rest } = state;
  return rest;
}

/** Would merging our progress into `remote` change it? (i.e. does the remote copy need a push) */
export function remoteIsBehind(remote) {
  const base = migrate(JSON.parse(JSON.stringify(remote)));
  delete base.settings;
  const before = JSON.stringify(base);
  mergeInto(base, syncPayload());
  delete base.settings;
  return JSON.stringify(base) !== before;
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
