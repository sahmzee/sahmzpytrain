# PROGRESS

_Last updated: 2026-12-11_

## Decisions made with the user
- Session length 20–30 min → lessons of 3–5 exercises.
- Fully offline: Pyodide, NumPy and matplotlib vendored, served by `python serve.py` (port 8765).
- Code lives in the GitHub repo sahmzee/sahmzpytrain (private) and is pushed to main after every step.
- Stage 7 "Python on your own computer" sits before NumPy, after testing.

## Status
- [x] Step 1: CURRICULUM.md and ARCHITECTURE.md written and approved by the user (2026-12-11).
- [ ] Step 2: core engine + Stage 1 (vendoring, worker runner, harness, editor, hints, progress, dashboard, SRS, validation, e2e)
- [ ] Step 3: Stages 2–13, one at a time

## Next action
Step 2, part 1: vendor Pyodide 314.0.8 (+ numpy, matplotlib), build the CodeMirror bundle,
write serve.py, py-worker.js and harness.py. Recommended model: Opus, high effort.
