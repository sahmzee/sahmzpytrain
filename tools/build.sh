#!/usr/bin/env bash
# Author pipeline: compile content/ → site/content/, then validate every exercise in Pyodide
# and fill in computed `predict` outputs. Usage: tools/build.sh [lesson-id-prefix]
set -euo pipefail
cd "$(dirname "$0")/.."
python3 tools/build_content.py
node tools/validate.mjs --write "$@"
