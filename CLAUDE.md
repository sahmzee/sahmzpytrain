# Instructions for Claude sessions on this repo

This is an interactive in-browser Python course ("Zero to Market Maker") for one learner: a
first-year maths-with-statistics student, total beginner at programming, aiming to build a
market-making simulator in NumPy on their own.

**Start every session by reading `PROGRESS.md`** (status and next action). Then, as needed:
`CURRICULUM.md` (what to teach), `ARCHITECTURE.md` (how the site works), `docs/AUTHORING.md`
(how to write and validate lessons).

## Rules
- Never commit a lesson that hasn't passed `tools/build.sh` (it validates every exercise in Pyodide).
- After changing anything in `site/`, run `node tools/e2e/smoke.mjs`; if you touched the
  store, sync or progress logic, also run `node tools/e2e/sync.mjs`.
- Keep `PROGRESS.md` current: update it before every commit, and stop at a clean point (with
  PROGRESS.md updated and pushed) if usage limits might be close.
- Commit to `main` and push after each completed step (the user downloads from `main`).
- Tell the user when to switch model or effort: Opus/high for engine work and hard bugs;
  Sonnet/medium for writing lessons from the curriculum, small fixes and styling.

## Setup in a fresh container
```bash
pip install markdown-it-py mdit-py-plugins pygments pyyaml
```
Vendored assets are committed; you don't need to re-vendor. To rebuild them, see
`tools/vendor_pyodide.sh` and `tools/editor-bundle/`.
