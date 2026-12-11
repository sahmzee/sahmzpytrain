# Zero to Market Maker — Architecture

## Goals and constraints

- **Fully offline** after one download: Python runs in the browser through Pyodide, with
  NumPy and matplotlib vendored into the repo. No CDN at run time.
- **Opened with one command:** `python serve.py` starts a small local server and opens the
  browser. (A server is needed because browsers block WebAssembly and `fetch` on `file://`
  pages.)
- **No build step for you.** The repo ships the built site. Build tools exist only for the
  author (Claude) to compile and validate lesson content.
- **No framework:** plain HTML, CSS and JavaScript ES modules, so there's nothing to install or
  break.
- Every exercise's reference solution is **verified automatically** against its tests in the
  same Pyodide runtime the browser uses.

## Repository layout

```
sahmzpytrain/
├── README.md               how to run it (python serve.py)
├── CURRICULUM.md
├── ARCHITECTURE.md
├── PROGRESS.md             what's done / what's next (kept current every session)
├── serve.py                local server: fixed port, COOP/COEP headers, opens the browser
│
├── content/                LESSON SOURCE (authored here, one Markdown file per lesson)
│   ├── concepts.yaml       concept ids → name, stage, short description
│   ├── stage01-foundations/
│   │   ├── 01-hello-python.md
│   │   ├── …
│   │   ├── P1-dice-lab.md
│   │   └── checkpoint.md
│   ├── stage02-data-structures/ …
│   └── reviews/            review-card bank, one file per stage (short items tagged by concept)
│
├── site/                   THE APP (what the browser loads)
│   ├── index.html
│   ├── css/app.css         design tokens, light/dark themes
│   ├── js/
│   │   ├── main.js         boot, router (#/dashboard, #/lesson/<id>, #/review, #/playground)
│   │   ├── store.js        progress persistence (localStorage), export/import, migrations
│   │   ├── srs.js          spaced-repetition scheduler
│   │   ├── views/          dashboard.js, lesson.js, review.js, playground.js, stage.js
│   │   ├── exercise.js     one exercise card: editor, Run, Check, hints, results
│   │   ├── editor.js       CodeMirror wrapper (theme switching, shortcuts, file tabs)
│   │   ├── runner.js       main-thread API to the Python worker
│   │   └── py-worker.js    Web Worker hosting Pyodide
│   ├── py/
│   │   ├── harness.py      test framework, run protocol, figure capture, AST checks
│   │   ├── friendly.py     plain-English explanations of tracebacks
│   │   └── pytest_shim.py  only if the real pytest wheel isn't usable (see below)
│   ├── content/            BUILT CONTENT (generated from /content, committed)
│   │   ├── manifest.json   stages → lessons, titles, concepts, minutes
│   │   ├── lessons/<id>.json
│   │   └── reviews.json
│   └── vendor/
│       ├── pyodide/        core runtime + only the wheels we need (numpy, matplotlib + deps)
│       ├── codemirror/     a single prebuilt ES-module bundle (CodeMirror 6 + Python mode)
│       └── katex/          for maths in explanations
│
├── tools/                  AUTHOR TOOLS (not needed to use the site)
│   ├── build_content.py    content/*.md → site/content/*.json (+ Markdown → HTML)
│   ├── validate.mjs        runs every solution/starter against its tests in Node + Pyodide
│   ├── vendor_pyodide.sh   reproducible download/prune of the Pyodide release
│   ├── editor-bundle/      package.json + entry.js → builds vendor/codemirror bundle
│   └── e2e/                Playwright smoke tests of the real UI
└── .gitignore
```

## Runtime design

### serve.py
- Python standard library only (`http.server`), bound to `127.0.0.1`, **fixed port 8765**.
  The port is fixed because localStorage is per origin: a different port would look like an
  empty profile.
- Sends `Cross-Origin-Opener-Policy: same-origin` and
  `Cross-Origin-Embedder-Policy: require-corp`. That enables `SharedArrayBuffer`, which gives a
  real **Stop** button (interrupt Python mid-loop) and `input()` support.
- Correct MIME types for `.wasm`, `.mjs` and `.json`; `no-cache` for `/content` so edits show
  up straight away.
- Opens `http://localhost:8765/` in the default browser.

### Python in a Web Worker
- Pyodide runs in `py-worker.js` so a long-running or infinite loop never freezes the page.
- The worker starts as soon as the app loads (2–4 s from the local disk). NumPy and matplotlib
  load **lazily** the first time code imports them (`loadPackagesFromImports`, from
  `vendor/pyodide`).
- **Message protocol** (main → worker):
  `{type:'run', runId, mode:'run'|'check', files:{'main.py':…, …}, tests?, timeoutMs}`.
  Worker → main: `stdout`/`stderr` chunks (streamed), `figure` (PNG bytes), `input-request`,
  and finally `result` (see the harness section).
- **Isolation per run:** fresh globals dict; user modules are removed from `sys.modules`;
  exercise files are written to `/home/pyodide/ex/<exerciseId>/` with that directory as the CWD
  and first on `sys.path`; `random` and NumPy global state is reset.
- **Stop and timeouts:** interrupting through `pyodide.setInterruptBuffer` raises
  `KeyboardInterrupt` in Python, with a friendly "your code was stopped (infinite loop?)"
  message. The default timeout is 10 s (overridable per exercise). If an interrupt doesn't land
  within 2 s, the worker is terminated and restarted (a hard fallback that also works without
  COOP/COEP).
- **matplotlib:** the Agg backend; `plt.show()` is patched to send each open figure as a PNG
  to the UI and then close it. Figures are also kept as objects for `plot` tests.

### Code editor
- CodeMirror 6, prebuilt into a single local ES module: Python syntax highlighting, bracket
  matching, auto-indent (4 spaces), line numbers, search.
- Light and dark themes follow the app theme.
- Shortcuts: **Ctrl/Cmd+Enter** = Run, **Shift+Enter** = Check, **Esc** = Stop.
- Multi-file exercises (Stage 6 onwards, and the capstone) show file tabs; test files can be
  read-only tabs.
- Your code autosaves per exercise (debounced) and is restored when you come back. "Reset to
  starter" asks for confirmation first.

### UI and pages
- **Dashboard** (`#/`): the "Continue" button (next lesson), today's review count, streak
  (current/longest) and a 16-week activity heat map, a progress bar per stage, weak concepts,
  queued redos, and backup export/import.
- **Lesson** (`#/lesson/s01-l03`): a single scrolling page of warm-up → explanation → exercise
  cards → recap. On wide screens the exercise prompt sits beside the editor; below are the
  Output and Test results panels.
- **Review** (`#/review`): today's queue of 5–8 items.
- **Stage map** (`#/stage/3`): lessons with status icons.
- **Playground** (`#/playground`): a free editor with NumPy/matplotlib and several saved
  scratch files.
- Theme: CSS custom properties, a light/dark toggle (defaulting to the OS setting), a readable
  measure (~70 characters) for prose, and a system font stack plus a monospace font for code.
- Maths in explanations is written as `$…$` / `$$…$$` and rendered by KaTeX.

## Content format: one Markdown file per lesson

Authored by hand in `content/`, compiled to JSON. Example:

````markdown
---
id: s01-l04
title: Functions I
stage: 1
minutes: 25
concepts: [func.def, func.return, func.params]
---

## A function is a machine
Explanation… maths like $f(x) = 3x^2 - 2x + 1$ …

::: exercise ex1 code "A polynomial"
concepts: [func.def, func.return]
reviews: [arith.ops]
timeout: 5

Write `f(x)` that returns $3x^2 - 2x + 1$.

```python starter
def f(x):
    # return the value of 3x² − 2x + 1
    ...
```

```python solution
def f(x):
    return 3 * x**2 - 2 * x + 1
```

```python tests
@test("f(0) is 1", visible=True)
def _():
    expect_equal(f(0), 1)

@test("f works for negative and non-integer x")
def _():
    for x in [-2, 0.5, 10]:
        expect_close(f(x), 3*x**2 - 2*x + 1, msg=f"f({x})")

@test("f returns a value instead of printing it")
def _():
    expect(f(1) is not None, "f(1) returned None: did you use print instead of return?")
```

#### Hint
What does `return` do differently from `print`?

#### Hint
In Python, $x^2$ is written `x**2`, and multiplication must be written out: `3 * x`.
:::

## Recap
- …
````

- **Exercise block fields:** `id`, `type` (`code | predict | fix | mcq | tests | plot | check`),
  title, `concepts`, `reviews` (earlier concepts it reuses), optional `timeout`, `files`
  (multi-file), `optional: true` (★ stretch), `seeds: N` (see validation).
- `predict` exercises contain the snippet only; the expected output is computed at build time
  by running it, so it can never be wrong.
- `mcq` exercises contain the options, the correct option(s) and an explanation for each
  option.
- `tests` exercises contain the correct implementation (hidden) plus `mutants`: buggy versions
  your tests must reject.
- `check` exercises contain regex patterns for the pasted terminal output.
- **Review cards** (`content/reviews/*.md`) use the same exercise-block syntax, but small (one
  minute each) and tagged with concepts.
- `build_content.py` parses the front matter and blocks, renders Markdown to HTML at build time
  (markdown-it-py; Pygments for static code examples), checks that concept ids exist in
  `concepts.yaml`, that every exercise has ≥ 2 hints, and that ids are unique, then writes
  `manifest.json`, `lessons/<id>.json` and `reviews.json`.

## How checking works: the test harness

`harness.py` is loaded into Pyodide once. On **Check**:

1. Your files run in a fresh namespace. If they raise, the result is "your code crashed", with
   a friendly traceback (trimmed to your files, line numbers matching the editor) and no tests
   run.
2. The hidden tests are executed **in the same namespace**, so they can call your functions
   directly.
3. Each `@test` runs in isolation with its own try/except, stdout capture and time limit.
4. The result is a JSON object:
   `{status:'pass'|'fail'|'error'|'timeout', tests:[{name, passed, message, visible}], stdout, figures}`.
5. The UI shows a ✔/✘ list. Only the **first failing test's message** is expanded, so you
   aren't overwhelmed. Names of hidden tests are shown and their code isn't.

**Assertion helpers** (each produces a clear message with expected vs actual):
`expect(cond, msg)`, `expect_equal(a, b)`, `expect_close(a, b, rel, abs)`,
`expect_array_close(a, b)` (shape check first, then the worst mismatch reported),
`expect_raises(ExcType, fn, *args)`, `output_of(fn, *args)` / `run_output()` for printed
output, `expect_type`, `expect_shape`.

**Statistical helpers:** `expect_mean_near(samples, mu, sigma, k=4)`, using k standard errors
so tests are robust and not flaky.

**Code-shape checks (AST):** `uses("for")`, `forbids("for", "while")` (e.g. "solve this
without a loop" in NumPy lessons), `calls("np.cumsum")`, `defines("class", "OrderBook")`,
`no_global_mutation()`.

**Plot checks:** `figures()` gives the matplotlib figures; helpers check the number of axes,
lines, labels and titles, the line data (`expect_array_close(line.get_ydata(), …)`), histogram
bar heights, and log scales.

**tests exercises (you write the tests):** your test file runs under pytest-style collection
against (a) the correct implementation, where all your tests must pass, and (b) each mutant,
where at least one test must fail. The feedback says "your tests caught 5/6 bugs", plus a hint
about the kind of bug that slipped through.

**pytest:** Stage 6 teaches the real pytest API. If the vendored Pyodide release includes a
usable `pytest` wheel, we load it. Otherwise `pytest_shim.py` (about 150 lines) is registered
as the `pytest` module and provides `raises`, `approx`, `mark.parametrize` and simple
`fixture`s. Either way your test code is valid real pytest and runs unchanged locally in
Stage 7.

**friendly.py** maps common errors to explanations, e.g. `TypeError: can only concatenate str
(not "int") to str` → "You tried to join text and a number with `+`. Convert the number with
`str()` or use an f-string." It also adds "did you mean?" suggestions and points out the usual
beginner causes (printing instead of returning, indentation, `=` vs `==`).

**Honesty note:** hidden tests and solutions are inside the JSON files the site loads. They're
"hidden" by the UI, not by cryptography. Peeking only cheats yourself.

## Hints and solution gating

Per exercise the store keeps `failedChecks`, `hintsSeen`, `solutionSeen` and `passed`.

- Hint *n* unlocks when `failedChecks ≥ n` and hint *n − 1* has been seen.
- The solution unlocks when `failedChecks ≥ 3` and all hints have been seen, then a
  confirmation dialog. Each exercise can override the threshold (projects use higher ones).
  **Capstone exercises have no solution.**
- Outcome grade (feeds the scheduler): **clean** (passed, no hints, ≤ 2 failed checks) ·
  **helped** (passed after hints) · **solution** (solution seen) · **failed** (review item
  answered wrongly).
- After **solution**, a **redo** of that exercise (blank starter, the same tests) is queued for
  +2 days and appears on the dashboard.

## Progress storage

Everything lives in `localStorage` under one versioned key, `zmm.v1`:

```json
{
  "version": 1,
  "exercises": { "s01-l04/ex1": { "passed": true, "grade": "clean", "failedChecks": 1,
                 "hintsSeen": 0, "solutionSeen": false, "code": {"main.py": "…"},
                 "firstPassedAt": "2027-01-10" } },
  "lessons":   { "s01-l04": { "completedAt": "2027-01-10" } },
  "concepts":  { "func.return": { "box": 2, "due": "2027-01-17", "lapses": 0, "seen": 4 } },
  "redos":     [ { "exercise": "s01-l07/ex3", "due": "2027-01-12" } ],
  "activity":  { "2027-01-10": { "exercises": 4, "reviews": 6, "minutes": 27 } },
  "settings":  { "theme": "dark" },
  "playground":{ "files": { "scratch.py": "…" } }
}
```

- A lesson is **complete** when all its non-★ exercises have passed.
- **Streak:** consecutive days with at least one passed exercise or completed review.
- **Export/Import** buttons back up and restore the whole object as a `.json` file.
  **Sync** (below) keeps devices in step automatically.
- `store.js` handles schema migrations when the version number changes, and only ever writes
  validated objects.

### Sync across devices (sync.js)

Optional. Progress is synced through a **secret (unlisted) GitHub Gist** containing one file,
`zmm-progress.json` (the store minus per-device `settings`).

- **Auth:** the learner pastes a classic personal access token with only the `gist` scope (a
  prefilled github.com/settings/tokens/new link is in the setup dialog). Static sites can't use
  GitHub's OAuth web or device flows (no CORS on those endpoints), so a token is the only
  option. It's stored under its own localStorage key `zmm.sync`, so it's never in backups or
  the gist.
- **Setup:** list the user's gists, reuse the one containing `zmm-progress.json`, or create it.
- **Each sync:** GET the gist → `store.mergeIn(remote)` → PATCH only if `store.remoteIsBehind(remote)`.
  Runs at start-up (page render waits ≤ 2.5 s for it), 4 s after any progress change, on tab
  hide (keepalive PATCH) and on tab show.
- **Merge rules** (`store.mergeInto`), designed so nothing is ever lost: passed/solutionSeen are
  OR-ed; failedChecks/hintsSeen take the max; the grade comes from the earliest first pass;
  code takes the newest `codeAt`; concepts take the newest `t`; redos are kept with `done`
  flags and the newest `at` wins; activity counts take the per-day max; the playground takes the
  newest `at`. The same merge handles two open tabs (the `storage` event).
- `coi-sw.js` ignores cross-origin requests, so API calls are plain CORS fetches (allowed
  under COEP).
- Tested by `tools/e2e/sync.mjs` with a mocked Gist API and two browser contexts.

## Spaced-repetition scheduler (srs.js)

- **Leitner boxes** per concept: intervals **[1, 3, 7, 14, 30, 60] days**.
- A concept enters the system the first time you pass an exercise tagged with it (box 0 → due
  in 1 day).
- **Grade → box:** clean → +1 box; helped → same box, due in 1 day; solution or failed → box 0,
  `lapses + 1`.
- **Daily review queue:** concepts with `due ≤ today`, sorted by how overdue they are, then by
  lapses; at most 8 items. For each concept we pick a review card tagged with it, preferring
  ones not seen recently, and falling back to a short earlier exercise as a "mini redo".
- **Lesson warm-up:** the first 1–2 items of the same queue.
- **Weak concepts** on the dashboard: those with `lapses ≥ 2` or stuck in box 0–1.
- Checkpoint quizzes are fixed, curated lists (not scheduler-driven), and they also update
  concept boxes.

## Vendoring (how the offline bundle is made)

`tools/vendor_pyodide.sh` (run by the author, results committed):

1. Download the official Pyodide release tarball from GitHub (pinned version **314.0.8**, the
   latest stable at the time of writing).
2. Keep the core (`pyodide.mjs`, `pyodide.asm.js`, `pyodide.asm.wasm`,
   `python_stdlib.zip`, `pyodide-lock.json`) plus the dependency closure of `numpy`,
   `matplotlib` (and pytest if present), resolved from `pyodide-lock.json`.
3. Expected size: about 35–50 MB, committed to git (every file is under GitHub's 100 MB
   per-file limit). The exact size goes in PROGRESS.md once measured.

The CodeMirror bundle is built once with esbuild from npm packages; KaTeX is copied from npm.

## Validation (no broken exercises)

`node tools/validate.mjs` loads the **same vendored Pyodide** in Node and the **same
harness.py**, then for every exercise and review card:

- the **solution passes** all tests, run with `seeds: N` different seeds (default 1; 20 for
  exercises that use randomness) to catch flaky statistical tests;
- the **starter fails** at least one test (an exercise isn't trivially passable);
- for `tests` exercises: the reference test file passes on the correct code and kills every
  mutant;
- for `fix` exercises: the buggy starter fails and the fixed solution passes;
- `predict` outputs are generated, `plot` solutions produce figures, and `mcq` blocks have
  exactly one key (unless marked multi-select);
- concepts exist and each exercise has at least 2 hints.

It prints a summary table and exits non-zero on any failure. Running it is part of finishing
every stage, and the results go in PROGRESS.md.

`tools/e2e/` holds a Playwright smoke test against `serve.py`: load the dashboard → open a
lesson → type a wrong answer → check → hint 1 unlocks → type the correct answer → pass →
reload → progress persisted; the Stop button interrupts `while True: pass`; a matplotlib
figure renders.

## Capstone support

- A **project workspace** mode: a persistent multi-file editor (files saved in the store),
  "Run tests for milestone Cn", and **Download as .zip** (a small zip writer, store-only, no
  library) so you can continue in VS Code. Also **Upload .zip/.py** to bring local work back
  for the acceptance tests.
- Acceptance tests only touch the required public interface, so your internal design is free.

## Known limitations

- First start needs `python serve.py`; double-clicking `index.html` won't work (browser
  security rules).
- Chrome, Edge and Firefox are fully supported. Safari works, but the Stop button may fall
  back to restarting the worker.
- Pyodide's NumPy is about as fast as native for vectorised code, but pure-Python loops are
  roughly 2–5× slower than desktop Python, so simulation sizes in exercises are chosen to run
  in a few seconds.
