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
  - [ ] Part 2 — UI: index.html, CSS, router, store, SRS, dashboard, lesson view, exercise cards, review, playground
  - [ ] Part 3 — rest of Stage 1 content + review cards + checkpoint; Playwright e2e test
- [ ] Step 3: Stages 2–13, one at a time

## How to rebuild content
`tools/build.sh` (needs `pip install markdown-it-py mdit-py-plugins pygments pyyaml` and Node 18+).

## Next action
Step 2 Part 2: the site UI.
