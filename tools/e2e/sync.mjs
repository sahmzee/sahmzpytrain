#!/usr/bin/env node
// End-to-end test of cross-device sync, with the GitHub Gist API mocked in the browser.
// Two browser contexts play two devices sharing one gist.   node tools/e2e/sync.mjs
import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const { chromium } = createRequire(import.meta.url)("playwright");
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const PORT = 8798;
const URL = `http://localhost:${PORT}/`;
const TOKEN = "ghp_" + "x".repeat(36);
const server = spawn("python3", [path.join(ROOT, "serve.py"), "--no-browser", "--port", String(PORT)], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 800));

let failures = 0;
const ok = (cond, msg) => { console.log(`${cond ? "✔" : "✘"} ${msg}`); if (!cond) failures++; };

// ---- in-memory gist service
const gists = {};
let seq = 0, patches = 0;
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*", "Access-Control-Allow-Methods": "GET,POST,PATCH" };
async function githubMock(route) {
  const req = route.request();
  const url = new globalThis.URL(req.url());
  const json = (status, body) => route.fulfill({ status, headers: { ...cors, "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
  if (req.headers()["authorization"] !== `Bearer ${TOKEN}`) return json(401, { message: "Bad credentials" });
  if (url.pathname === "/gists" && req.method() === "GET") return json(200, Object.values(gists));
  if (url.pathname === "/gists" && req.method() === "POST") {
    const body = req.postDataJSON();
    const id = "g" + ++seq;
    gists[id] = { id, description: body.description, public: body.public, files: Object.fromEntries(Object.entries(body.files).map(([k, v]) => [k, { filename: k, content: v.content, truncated: false }])) };
    return json(201, gists[id]);
  }
  const m = url.pathname.match(/^\/gists\/(\w+)$/);
  if (m && gists[m[1]]) {
    if (req.method() === "PATCH") {
      patches++;
      for (const [k, v] of Object.entries(req.postDataJSON().files)) gists[m[1]].files[k] = { filename: k, content: v.content, truncated: false };
    }
    return json(200, gists[m[1]]);
  }
  return json(404, { message: "Not Found" });
}

const browser = await chromium.launch();
async function device(name) {
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 } });
  await ctx.route("https://api.github.com/**", githubMock);
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.log(`[${name} pageerror] ${e.message}`));
  return page;
}
async function setupSync(page, token = TOKEN) {
  await page.goto(URL + "#/");
  await page.locator("#sync button", { hasText: "Set up sync" }).click();
  await page.fill(".token-input", token);
  await page.locator("dialog button", { hasText: "Connect" }).click();
}
async function passEx1(page) {
  await page.goto(URL + "#/lesson/s01-l01");
  const ex = page.locator("#ex-ex1");
  await ex.locator(".cm-content").click();
  await page.keyboard.press("Control+a");
  await page.keyboard.type('print("Hello, Python!")\nprint("I am learning to code.")');
  await ex.locator("button", { hasText: "Check" }).click();
  await ex.locator(".fb.success").waitFor({ timeout: 60000 });
}
const solved = async (page) => {
  await page.goto(URL + "#/course"); await page.goto(URL + "#/");
  await page.waitForSelector(".stats");
  return page.locator(".stat").nth(2).locator(".big-num").innerText();
};

try {
  // bad token → clear error
  const A = await device("A");
  await setupSync(A, "ghp_" + "y".repeat(36));
  await A.locator("dialog .fb.error").waitFor();
  ok((await A.locator("dialog .fb.error").innerText()).includes("rejected the token"), "a wrong token gives a clear error");
  await A.locator("dialog button", { hasText: "Cancel" }).click();

  // device A: connect (creates the gist), solve ex1, wait for the debounced push
  await setupSync(A);
  await A.waitForSelector(".toast.success");
  ok(Object.keys(gists).length === 1 && gists.g1.public === false, "first device creates one secret gist");
  await passEx1(A);
  await A.waitForFunction(() => document.querySelector("#sync-status")?.textContent.includes("Synced"));
  const before = patches;
  for (let i = 0; i < 30 && patches === before; i++) await A.waitForTimeout(500);
  ok(patches > before, "progress is pushed a few seconds after passing an exercise");
  const content = gists.g1.files["zmm-progress.json"].content;
  ok(JSON.parse(content).exercises["s01-l01/ex1"]?.passed === true, "the gist contains the pass");
  ok(!content.includes(TOKEN.slice(4, 20)), "the token is never uploaded");

  // device B: connect → finds the same gist and gets A's progress
  const B = await device("B");
  await setupSync(B);
  await B.waitForLoadState("load");
  await B.waitForTimeout(1500);
  ok(Object.keys(gists).length === 1, "second device reuses the existing gist");
  ok((await solved(B)) === "1", "second device shows the first device's progress");

  // B solves the predict exercise; A picks it up with "Sync now"
  await B.goto(URL + "#/lesson/s01-l01");
  const ex3 = B.locator("#ex-ex3");
  await ex3.locator("textarea").fill("1-2-3\nab c\nxy!");
  await ex3.locator("button", { hasText: "Check" }).click();
  await ex3.locator(".fb.success").waitFor();
  const p2 = patches;
  for (let i = 0; i < 30 && patches === p2; i++) await B.waitForTimeout(500);
  await A.goto(URL + "#/");
  await A.locator("#sync button", { hasText: "Sync now" }).click();
  await A.waitForTimeout(1000);
  ok((await solved(A)) === "2", "first device merges the second device's new progress");

  // both devices solved different things offline → merge keeps both
  await A.evaluate(() => { const s = JSON.parse(localStorage.getItem("zmm.v1")); s.exercises["s01-l01/ex2"] = { passed: true, grade: "clean", failedChecks: 0, hintsSeen: 0, solutionSeen: false, firstPassedAt: "2026-12-11" }; localStorage.setItem("zmm.v1", JSON.stringify(s)); });
  await B.evaluate(() => { const s = JSON.parse(localStorage.getItem("zmm.v1")); s.exercises["s01-l01/ex4"] = { passed: true, grade: "helped", failedChecks: 1, hintsSeen: 1, solutionSeen: false, firstPassedAt: "2026-12-11" }; localStorage.setItem("zmm.v1", JSON.stringify(s)); });
  await A.reload(); await A.waitForTimeout(2500);
  await B.reload(); await B.waitForTimeout(2500);
  await A.reload(); await A.waitForTimeout(2500);
  ok((await solved(A)) === "4" && (await solved(B)) === "4", "progress made separately on both devices is combined, nothing lost");
} finally {
  await browser.close();
  server.kill();
}
console.log(failures ? `\n${failures} sync check(s) FAILED` : "\nAll sync checks passed.");
process.exit(failures ? 1 : 0);
