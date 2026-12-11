# Zero to Market Maker

An interactive Python course that runs entirely in your browser, from "what is a variable" to
building your own market-making simulator with NumPy. Python runs in the page (Pyodide), so
nothing needs installing except Python itself to start the local server.

## Start studying

1. Install Python 3.9 or newer if you don't have it (https://www.python.org/downloads/).
   On Windows, tick "Add Python to PATH" in the installer.
2. Get this folder onto your computer: on GitHub click **Code → Download ZIP** and unzip it,
   or `git clone` it.
3. Open a terminal in the folder and run:

   ```bash
   python serve.py
   ```

   (On macOS/Linux it may be `python3 serve.py`.) Your browser opens
   http://localhost:8765. Keep the terminal open while you study; press Ctrl+C to stop.

Works offline: everything (Python, NumPy, matplotlib, pytest, the editor) is in `site/vendor/`.

## Your progress

Progress is saved in your browser (for the address `localhost:8765`). Use **Dashboard →
Download backup** now and then, and **Restore backup** on a new computer or browser.

## What's in here

| File | What it is |
|------|------------|
| `CURRICULUM.md` | The full course plan: stages, lessons, projects |
| `ARCHITECTURE.md` | How the site works |
| `PROGRESS.md` | Build status: what exists, what's next |
| `docs/AUTHORING.md` | How lessons are written and validated |
| `serve.py` | The local server |
| `site/` | The course website |
| `content/` | Lesson sources (Markdown) |
| `tools/` | Build and validation tools (only needed to change lessons) |

## Troubleshooting

- **"Port 8765 is busy"**: the course is already running in another terminal window.
- **Python never says "ready"**: use a recent Chrome, Edge or Firefox, and open the page through
  `serve.py`, not by double-clicking `index.html`.
- **Stop button is slow**: it's only instant when the page is opened through `serve.py`.
