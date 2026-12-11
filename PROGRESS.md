# PROGRESS

_Last updated: 2026-12-11_

## Decisions made with the user
- Session length 20–30 min → lessons of 3–5 exercises.
- Fully offline: Pyodide, NumPy and matplotlib vendored, served by `python serve.py` (port 8765).
- Code lives in the GitHub repo sahmzee/sahmzpytrain (private) and is pushed to main after every step.
- Stage 7 "Python on your own computer" sits before NumPy, after testing.

## Status
- [x] Step 1: CURRICULUM.md and ARCHITECTURE.md written and approved by the user (2026-12-11).
- [ ] Step 2: core engine + Stage 1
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
  - [ ] Part 3 — Stage 1 content: L01–L08 done and validated (37 exercises). Still to do: L09–L12, P1 Dice Lab, checkpoint, `content/reviews/stage01.md`.
- [ ] Step 3: Stages 2–13, one at a time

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
Step 2 Part 3: write Stage 1 lessons L02–L12, project P1 and the checkpoint, following
CURRICULUM.md and docs/AUTHORING.md, plus review cards. Validate with `tools/build.sh`.
Recommended model: Sonnet, medium effort.

## Known issues / ideas
- Capstone workspace (zip download/upload) isn't built yet: planned before Stage 13.
