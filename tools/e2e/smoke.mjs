#!/usr/bin/env node
// End-to-end smoke test of the real UI in headless Chromium.
//   node tools/e2e/smoke.mjs                 (starts serve.py on port 8799 itself)
//   node tools/e2e/smoke.mjs --url <url>     (test an already-running site, e.g. GitHub Pages)
// Needs Playwright with Chromium installed (preinstalled in the Claude Code cloud container).
import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const PORT = 8799;
const urlArg = process.argv.indexOf("--url");
const URL = urlArg > 0 ? process.argv[urlArg + 1].replace(/\/?$/, "/") : `http://localhost:${PORT}/`;

const server = urlArg > 0 ? null
  : spawn("python3", [path.join(ROOT, "serve.py"), "--no-browser", "--port", String(PORT)], { stdio: "ignore" });
if (server) await new Promise((r) => setTimeout(r, 800));

let failures = 0;
const ok = (cond, msg) => { console.log(`${cond ? "✔" : "✘"} ${msg}`); if (!cond) failures++; };

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });

  await page.goto(URL);
  await page.waitForSelector(".hero", { timeout: 15000 });
  await page.waitForFunction(() => crossOriginIsolated, null, { timeout: 10000 }).catch(() => {});
  ok(await page.evaluate(() => crossOriginIsolated), "page is cross-origin isolated (Stop + input() supported)");
  await page.waitForFunction(() => document.querySelector("#py-status").textContent.includes("ready"), null, { timeout: 60000 });
  ok(true, "Python worker starts");

  await page.goto(URL + "#/lesson/s01-l01");
  const ex1 = page.locator("#ex-ex1");
  await ex1.waitFor();
  await ex1.locator(".cm-content").click();
  await page.keyboard.type('print("Hello Python")');
  await ex1.locator("button", { hasText: "Check" }).click();
  await ex1.locator(".fb.fail").waitFor({ timeout: 20000 });
  ok((await ex1.locator(".test-msg").innerText()).includes("line 1 should be"), "wrong answer gives a specific message");
  ok(await ex1.locator(".hint-btn").first().isEnabled(), "hint 1 unlocks after one failed check");
  ok(!(await ex1.locator(".hint-btn").nth(1).isEnabled()), "hint 2 still locked");
  await ex1.locator(".cm-content").click();
  await page.keyboard.press("Control+a");
  await page.keyboard.type('print("Hello, Python!")\nprint("I am learning to code.")');
  await page.keyboard.press("Shift+Enter");
  await ex1.locator(".fb.success").waitFor({ timeout: 10000 });
  ok((await ex1.locator(".badge").innerText()).includes("done"), "correct answer passes (Shift+Enter)");

  const ex4 = page.locator("#ex-ex4");
  await ex4.locator("button", { hasText: "Run" }).click();
  await ex4.locator(".fb.error").waitFor();
  ok((await ex4.locator(".fb.error").innerText()).includes("SyntaxError on line 1"), "syntax errors are explained with the line");

  await page.reload();
  await page.locator("#ex-ex1 .badge").waitFor();
  ok((await page.locator("#ex-ex1 .badge").innerText()).includes("done"), "progress persists across reloads");

  // force the learned concepts to be due → review page shows items
  await page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem("zmm.v1"));
    for (const c of Object.values(s.concepts)) c.due = "2000-01-01";
    localStorage.setItem("zmm.v1", JSON.stringify(s));
  });
  await page.goto(URL + "#/review");
  await page.reload();
  await page.waitForSelector(".lesson-head");
  ok((await page.locator(".exercise").count()) >= 1, "due concepts produce review items");

  await page.goto(URL + "#/playground");
  await page.locator(".cm-content").click();
  await page.keyboard.press("Control+a");
  await page.keyboard.type("import matplotlib.pyplot as plt\nplt.plot([1, 3, 2])\nplt.show()\nprint('looping')\nwhile True:\npass");
  await page.locator("button", { hasText: "Run" }).click();
  await page.waitForSelector("img.figure", { timeout: 60000 });
  ok(true, "matplotlib figure renders");
  await page.waitForTimeout(300);
  const t0 = Date.now();
  await page.locator("button", { hasText: "Stop" }).click();
  await page.waitForSelector(".fb.warn", { timeout: 5000 });
  ok(Date.now() - t0 < 2500, `Stop interrupts an infinite loop (${Date.now() - t0} ms)`);

  ok(errors.length === 0, "no console errors" + (errors.length ? ": " + errors.join(" | ") : ""));
} finally {
  await browser.close();
  server?.kill();
}
console.log(failures ? `\n${failures} check(s) FAILED` : "\nAll smoke checks passed.");
process.exit(failures ? 1 : 0);
