// Sync progress between devices through a private (secret) GitHub Gist.
//
// Each device stores a GitHub token (gist permission only) in its own localStorage key, which is
// never exported or uploaded. Every sync is pull → merge (store.mergeIn, which never loses
// progress) → push if the gist is behind. Syncs run at start-up, a few seconds after progress
// changes, when the tab is hidden, and when it becomes visible again.
import * as store from "./store.js";

const CFG_KEY = "zmm.sync";
const FILE = "zmm-progress.json";
const DESCRIPTION = "Zero to Market Maker: course progress (synced by the course website; please don't edit)";
const API = "https://api.github.com";
export const TOKEN_URL = "https://github.com/settings/tokens/new?scopes=gist&description=Zero%20to%20Market%20Maker%20sync";

let cfg = loadCfg();
let busy = null;          // the running sync promise
let pushTimer = null;
let applyingRemote = false;
const listeners = new Set();
export let status = { state: cfg.token ? "idle" : "off", lastSync: cfg.lastSync || null, error: null };

function loadCfg() {
  try { return JSON.parse(localStorage.getItem(CFG_KEY)) || {}; } catch { return {}; }
}
function saveCfg() { localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); }
function setStatus(patch) {
  status = { ...status, ...patch };
  listeners.forEach((fn) => fn(status));
}
export function onStatus(fn) { listeners.add(fn); return () => listeners.delete(fn); }
export const enabled = () => !!(cfg.token && cfg.gistId);

class SyncError extends Error {
  constructor(msg, code) { super(msg); this.code = code; }
}

async function api(path, { method = "GET", body, token = cfg.token, keepalive = false } = {}) {
  let res;
  try {
    res = await fetch(API + path, {
      method, keepalive, cache: "no-store",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new SyncError("Can't reach GitHub (are you offline?). Your progress is still saved on this device.", "offline");
  }
  if (res.status === 401) throw new SyncError("GitHub rejected the token: it may have expired or been deleted. Set up sync again with a new token.", "auth");
  if (res.status === 403 || res.status === 404) {
    const txt = await res.text();
    if (/rate limit/i.test(txt)) throw new SyncError("GitHub's rate limit was hit; sync will retry later.", "rate");
    throw new SyncError(path.startsWith("/gists/")
      ? "The sync gist wasn't found (was it deleted?) or the token lacks gist permission. Set up sync again."
      : "The token doesn't have the gist permission. Create one with the 'gist' box ticked.", "auth");
  }
  if (!res.ok) throw new SyncError(`GitHub returned an error (${res.status}). Sync will retry later.`, "http");
  return res.status === 204 ? null : res.json();
}

async function findOrCreateGist(token) {
  for (let page = 1; page <= 5; page++) {
    const gists = await api(`/gists?per_page=100&page=${page}`, { token });
    const hit = gists.find((g) => g.files && g.files[FILE]);
    if (hit) return { id: hit.id, created: false };
    if (gists.length < 100) break;
  }
  const g = await api("/gists", {
    method: "POST", token,
    body: { description: DESCRIPTION, public: false, files: { [FILE]: { content: JSON.stringify(store.syncPayload()) } } },
  });
  return { id: g.id, created: true };
}

async function pull() {
  const g = await api(`/gists/${cfg.gistId}`);
  const f = g.files && g.files[FILE];
  if (!f) return null;
  let text = f.content;
  if (f.truncated) text = await (await fetch(f.raw_url, { cache: "no-store" })).text();
  try { return JSON.parse(text); } catch { return null; }
}

async function push(keepalive = false) {
  await api(`/gists/${cfg.gistId}`, {
    method: "PATCH", keepalive,
    body: { files: { [FILE]: { content: JSON.stringify(store.syncPayload()) } } },
  });
}

/** Pull, merge, push if needed. Returns {changed} (true if another device added progress). */
export function syncNow() {
  if (!enabled()) return Promise.resolve({ changed: false });
  if (busy) return busy;
  clearTimeout(pushTimer);
  setStatus({ state: "syncing", error: null });
  busy = (async () => {
    try {
      const remote = await pull();
      applyingRemote = true;
      const changed = remote ? store.mergeIn(remote) : false;
      applyingRemote = false;
      if (!remote || store.remoteIsBehind(remote)) await push();
      cfg.lastSync = new Date().toISOString();
      saveCfg();
      setStatus({ state: "idle", lastSync: cfg.lastSync, error: null });
      return { changed };
    } catch (e) {
      applyingRemote = false;
      setStatus({ state: "error", error: e.message, code: e.code });
      return { changed: false, error: e };
    } finally {
      busy = null;
    }
  })();
  return busy;
}

/** Connect this device: verify the token, find (or create) the gist, then sync. */
export async function setup(token) {
  token = token.trim();
  if (!/^(ghp_|github_pat_|gho_)[A-Za-z0-9_]{20,}$/.test(token)) {
    throw new SyncError("That doesn't look like a GitHub token (they start with ghp_ or github_pat_).", "format");
  }
  setStatus({ state: "syncing", error: null });
  try {
    const { id, created } = await findOrCreateGist(token);
    cfg = { token, gistId: id, lastSync: null };
    saveCfg();
    const r = await syncNow();
    if (r.error) throw r.error;
    return { created, changed: r.changed };
  } catch (e) {
    setStatus({ state: cfg.token ? "error" : "off", error: e.message });
    throw e;
  }
}

export function disconnect() {
  clearTimeout(pushTimer);
  cfg = {};
  localStorage.removeItem(CFG_KEY);
  setStatus({ state: "off", lastSync: null, error: null });
}

/** Call once at start-up. Returns the first sync's promise (resolves even on failure). */
export function init({ onRemoteChange } = {}) {
  store.onChange((_, info) => {
    if (!enabled() || applyingRemote || info?.remote) return;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(() => syncNow(), 4000);
  });
  document.addEventListener("visibilitychange", async () => {
    if (!enabled()) return;
    if (document.visibilityState === "hidden") {
      if (pushTimer) { clearTimeout(pushTimer); pushTimer = null; push(true).catch(() => {}); }
    } else {
      const r = await syncNow();
      if (r.changed) onRemoteChange?.();
    }
  });
  return syncNow();
}
