#!/usr/bin/env bash
# Reproducibly vendor a pruned Pyodide distribution into site/vendor/pyodide.
# Usage: tools/vendor_pyodide.sh [path/to/already-downloaded/pyodide-VERSION.tar.bz2]
# Keeps only the core runtime plus the dependency closure of PACKAGES.
set -euo pipefail
VERSION="314.0.8"
PACKAGES="numpy matplotlib pytest"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DEST="$ROOT/site/vendor/pyodide"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

TARBALL="${1:-}"
if [ -z "$TARBALL" ]; then
  TARBALL="$WORK/pyodide.tar.bz2"
  curl -fL -o "$TARBALL" "https://github.com/pyodide/pyodide/releases/download/$VERSION/pyodide-$VERSION.tar.bz2"
fi
tar -xjf "$TARBALL" -C "$WORK"
SRC="$WORK/pyodide"

rm -rf "$DEST" && mkdir -p "$DEST"
for f in pyodide.mjs pyodide.js pyodide.asm.mjs pyodide.asm.wasm python_stdlib.zip pyodide-lock.json package.json; do
  cp "$SRC/$f" "$DEST/"
done

python3 - "$SRC" "$DEST" $PACKAGES <<'PY'
import json, shutil, sys, os
src, dest, *want = sys.argv[1:]
lock = json.load(open(os.path.join(src, "pyodide-lock.json")))
pk = lock["packages"]
seen, stack = set(), list(want)
while stack:
    n = stack.pop()
    if n in seen: continue
    seen.add(n); stack += pk[n]["depends"]
total = 0
for n in sorted(seen):
    f = pk[n]["file_name"]
    shutil.copy(os.path.join(src, f), dest)
    total += os.path.getsize(os.path.join(dest, f))
print(f"vendored {len(seen)} packages ({total/1e6:.1f} MB of wheels): {', '.join(sorted(seen))}")
PY
du -sh "$DEST"
