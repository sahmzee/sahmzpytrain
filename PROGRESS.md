# PROGRESS

_Last updated: 2026-12-12 (Stage 3 done)_

## Decisions made with the user
- Session length 20–30 min → lessons of 3–5 exercises.
- Fully offline: Pyodide, NumPy and matplotlib vendored, served by `python serve.py` (port 8765).
- Code lives in the GitHub repo sahmzee/sahmzpytrain (public) and is pushed to main after every step.
- Stage 7 "Python on your own computer" sits before NumPy, after testing.

## Status
- [x] Step 1: CURRICULUM.md and ARCHITECTURE.md written and approved by the user (2026-12-11).
- [x] Step 2: core engine + Stage 1 (2026-12-11)
  - [x] Part 1 — engine (2026-12-11)
    - Pyodide 314.0.8 vendored by `tools/vendor_pyodide.sh`: numpy 2.4.6, matplotlib 3.10.8, **real pytest 9.0.2** (no shim needed). 29 MB.
    - CodeMirror 6 bundle (444 KB) and KaTeX built in `tools/editor-bundle` (`npm install && npm run build`).
    - `serve.py`, `site/py/harness.py` (run/check/pytest-mutation modes, test API, AST and plot checks), `site/py/friendly.py`.
    - `site/js/pycore.mjs` (shared core), `py-worker.js`, `runner.js` (Stop, timeouts, input()).
    - `tools/build_content.py`, `tools/validate.mjs`, `tools/build.sh`. Tested in Node: pass/fail, errors, numpy, plots, multi-file, pytest mutants.
    - S01-L01 written and validated (4/4).
  - [x] Part 2 — UI (2026-12-11): index.html, light/dark CSS, router, store (localStorage, cross-tab sync,
    flush on close), SRS (Leitner), dashboard (streak, heat map, stage bars, weak concepts, redos, backup),
    lesson view (warm-up, runnable examples, exercise cards, completion), review page, course map,
    playground (multi-file). Exercise cards support code/fix/plot/tests/predict/mcq/check with gated hints.
    `tools/e2e/smoke.mjs` passes 12/12 (incl. Stop in ~50 ms, figures, persistence).
    Docs: README.md (for the learner), docs/AUTHORING.md (content guide), CLAUDE.md.
  - [x] Part 3 — Stage 1 content (2026-12-11): lessons L01–L12, project P1 Dice Lab (5 parts),
    Checkpoint 1 (10 items) = 72 exercises, plus 59 review cards in `content/reviews/stage01.md`
    covering all 42 Stage 1 concepts (≥ 2 cards each). `tools/build.sh`: 131/131 valid in ~13 s.
    Engine tweaks made while writing it: review cards are only offered once **every** concept on the
    card has been learned (`srs.buildQueue`); `build_content.py` keeps computed predict outputs when a
    snippet is unchanged; `validate.mjs` prints per-exercise timings.
- [ ] Step 3: Stages 4–13, one at a time
  - [x] Stage 2 — Data structures (2026-12-11): L01–L12 (lists, mutation/aliasing, iterating, comprehensions,
    tuples, strings II, dicts I/II, sets, statistics from scratch, sorting with keys, choosing structures),
    P2 Random Walk Lab (6 parts incl. gambler's ruin), Checkpoint 2 (10 items), 54 review cards
    (`content/reviews/stage02.md`, ≥ 2 per concept, 27 new concepts). `tools/build.sh`: 247/247 valid.
  - [x] Stage 3 — Errors and debugging (2026-12-12): L01–L08 (tracebacks, common errors, debugging strategy,
    try/except, raising, assert, classic traps, debug detective), P3 Trade Log Analyser (6 parts: parse a line,
    parse a log without crashing, average-cost positions, realised PnL, VWAP, report), Checkpoint 3 (10 items),
    28 review cards (14 new concepts, ≥ 2 each). `tools/build.sh`: 316/316 valid.

## Hosting
- Website: GitHub Pages at https://sahmzee.github.io/sahmzpytrain/, deployed by
  `.github/workflows/pages.yml` (publishes `site/` on every push to main).
- Pages can't send COOP/COEP headers, so `site/coi-sw.js` (a service worker registered from
  index.html) adds them in the browser. Tested: smoke test passes 12/12 on a header-less server under a subpath.
- `python serve.py` still works for offline use.

## Sync (2026-12-11)
- Optional cross-device sync through a secret GitHub Gist with a gist-scoped token (`site/js/sync.js`,
  merge rules in `store.mergeInto`). Dashboard panel, top-bar status pill. `tools/e2e/sync.mjs` passes 9/9
  (mocked API, two devices, offline progress on both sides combined).

## How to rebuild content
`tools/build.sh` (needs `pip install markdown-it-py mdit-py-plugins pygments pyyaml` and Node 18+).

## Next action
Stage 4 (Functions and the standard library): write `content/stage04-*/` following CURRICULUM.md's Stage 4
section, add concepts, write `content/reviews/stage04.md`. Validate with `tools/build.sh`, run
`node tools/e2e/smoke.mjs`, update this file, commit and push.
Recommended model: Sonnet, medium effort.

## Lessons learned while authoring
- A starter whose loop body is only `...` never ends: the learner's first Check hangs until the
  time limit. Comment out the loop header in starters instead (see S01-L09 ex4).
- Avoid examples that land exactly on a rounding tie (1000 × 1.05³ = 1157.625 prints 1,157.62).
- Avoid predict snippets whose output has float noise (110.00000000000001) unless that's the point.
- Pyodide in Node is fast (~0.1–0.5 s for 20 seeds × 20k trials), but keep tests well under 1 s in the browser.

- Every non-mcq/predict exercise needs ≥ 2 hints (the build enforces it); write both while drafting.
- Tests that compare against statistical limits need `seeds: N` on the exercise so the validator tries several seeds.

- Python 3.12+ `sum()` compensates float rounding: `sum([0.1]*10) == 1.0` is True here. Use `0.1 * 3 == 0.3` or `0.1 + 0.2` for float-noise demos.
- Generate repetitive content (review cards, similar project parts) with a small script so definitions stay consistent; compute expected outputs by running the reference solution.
- The validator catches wrong test data (e.g. a ranking example whose order was miscalculated): always trust and read its failures.

## Known issues / ideas
- Capstone workspace (zip download/upload) isn't built yet: planned before Stage 13.
