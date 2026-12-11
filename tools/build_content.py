#!/usr/bin/env python3
"""Compile content/**/*.md into site/content/*.json.

Author tool (needs: pip install markdown-it-py mdit-py-plugins pygments pyyaml).
Run tools/build.sh instead of this directly: it also validates every exercise in Pyodide.

Lesson file format: see ARCHITECTURE.md ("Content format"). Summary:

  ---                                  front matter (YAML): id, title, minutes, concepts, kind
  ---
  Markdown explanation…
  ::: exercise ex1 code "Title"        type: code | fix | plot | predict | mcq | tests | check
  concepts: [a.b]                      optional YAML header lines, then a blank line
  reviews: [c.d]
  optional: true
  timeout: 10
  seeds: 20
  entry: main.py

  Prompt markdown…
  ```python starter [file=x.py]```     starter code (default file main.py)
  ```python solution [file=x.py]```    reference solution (validated)
  ```python file=x.py readonly```      a read-only file shown in both starter and solution
  ```python tests```                   hidden harness tests
  ```python snippet```                 predict: the code whose output is predicted
  ```python impl file=x.py```          tests-type: correct implementation (target module)
  ```python mutant clue="…"```         tests-type: a buggy implementation the tests must catch
  ```text sample```                    check-type: sample terminal output (validated)
  ```text patterns```                  check-type: one regex per line, "regex  ## description"
  - [x] correct option                 mcq options; "  > why" lines explain the option
  - [ ] wrong option
  #### Hint                            each starts a new hint (≥2 for code-like types)
  :::
"""
import json
import re
import shlex
import sys
from pathlib import Path

import yaml
from markdown_it import MarkdownIt
from mdit_py_plugins.dollarmath import dollarmath_plugin
from pygments import highlight
from pygments.formatters import HtmlFormatter
from pygments.lexers import get_lexer_by_name, TextLexer

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "content"
OUT = ROOT / "site" / "content"

CODE_TYPES = {"code", "fix", "plot"}
ALL_TYPES = CODE_TYPES | {"predict", "mcq", "tests", "check"}
ROLES = {"starter", "solution", "tests", "snippet", "impl", "mutant", "sample", "patterns"}


class BuildError(Exception):
    pass


# ---------------------------------------------------------------- markdown rendering

def _highlight(code, lang, attrs):
    try:
        lexer = get_lexer_by_name(lang or "text")
    except Exception:
        lexer = TextLexer()
    return highlight(code, lexer, HtmlFormatter(nowrap=True))


def _make_md():
    md = MarkdownIt("commonmark", {"html": True, "typographer": False}).enable("table")
    md.use(dollarmath_plugin, double_inline=True)

    def fence(self, tokens, idx, options, env):
        tok = tokens[idx]
        info = tok.info.strip().split()
        lang = info[0] if info else ""
        runnable = "run" in info[1:]
        body = _highlight(tok.content, lang, info)
        cls = "code-block" + (" runnable" if runnable else "")
        data = f' data-code="{_attr(tok.content)}"' if runnable else ""
        return f'<pre class="{cls}"{data}><code class="hl">{body}</code></pre>\n'

    md.add_render_rule("fence", fence)
    return md


def _attr(s):
    return (s.replace("&", "&amp;").replace('"', "&quot;").replace("<", "&lt;")
            .replace(">", "&gt;").replace("\n", "&#10;"))


MD = _make_md()


def render(text):
    text = text.strip()
    return MD.render(text) if text else ""


# ---------------------------------------------------------------- parsing

FENCE_RE = re.compile(r"^(`{3,})(.*)$")
EX_START = re.compile(r'^:::\s*exercise\s+(\S+)\s+(\S+)(?:\s+"(.*)")?\s*$')
HINT_RE = re.compile(r"^#{2,4}\s*Hint\b.*$", re.I)
OPT_RE = re.compile(r"^- \[( |x|X)\]\s+(.*)$")
WHY_RE = re.compile(r"^\s{2,}>\s?(.*)$")


def parse_front_matter(text, path):
    if not text.startswith("---"):
        raise BuildError(f"{path}: missing front matter")
    _, fm, body = text.split("---", 2)
    return yaml.safe_load(fm) or {}, body


def parse_fence_info(info):
    parts = shlex.split(info)
    lang = parts[0] if parts else ""
    role = None
    attrs = {}
    for p in parts[1:]:
        if "=" in p:
            k, v = p.split("=", 1)
            attrs[k] = v
        elif p in ROLES:
            role = p
        else:
            attrs[p] = True
    return lang, role, attrs


def split_blocks(body):
    """Yield ('md', text) and ('ex', header, lines) blocks."""
    lines = body.split("\n")
    i = 0
    buf = []
    while i < len(lines):
        m = EX_START.match(lines[i])
        if m:
            if buf:
                yield ("md", "\n".join(buf))
                buf = []
            j = i + 1
            in_fence = None
            ex_lines = []
            while j < len(lines):
                ln = lines[j]
                fm = FENCE_RE.match(ln)
                if fm:
                    if in_fence is None:
                        in_fence = fm.group(1)
                    elif ln.strip() == in_fence:
                        in_fence = None
                if in_fence is None and ln.strip() == ":::":
                    break
                ex_lines.append(ln)
                j += 1
            else:
                raise BuildError(f"exercise {m.group(1)} is not closed with ':::'")
            yield ("ex", m.groups(), ex_lines)
            i = j + 1
            continue
        buf.append(lines[i])
        i += 1
    if buf:
        yield ("md", "\n".join(buf))


def parse_exercise(header, lines, lesson_id, ctx):
    local_id, etype, title = header
    if etype not in ALL_TYPES:
        raise BuildError(f"{lesson_id}/{local_id}: unknown type {etype}")
    # YAML header lines until the first blank line
    meta_lines = []
    k = 0
    while k < len(lines) and lines[k].strip() and re.match(r"^[a-zA-Z_]+\s*:", lines[k]):
        meta_lines.append(lines[k])
        k += 1
    meta = yaml.safe_load("\n".join(meta_lines)) or {}
    rest = lines[k:]

    sections = [[]]  # 0 = prompt, 1.. = hints
    fences = []      # (lang, role, attrs, content)
    options = []
    i = 0
    while i < len(rest):
        ln = rest[i]
        fm = FENCE_RE.match(ln)
        if fm:
            ticks, info = fm.group(1), fm.group(2)
            lang, role, attrs = parse_fence_info(info)
            j = i + 1
            content = []
            while j < len(rest) and rest[j].strip() != ticks:
                content.append(rest[j])
                j += 1
            if j >= len(rest):
                raise BuildError(f"{lesson_id}/{local_id}: unclosed code fence")
            code = "\n".join(content) + "\n"
            if role or (attrs.get("file") and attrs.get("readonly")):
                fences.append((lang, role, attrs, code))
            else:
                sections[-1].extend(rest[i:j + 1])
            i = j + 1
            continue
        if HINT_RE.match(ln):
            sections.append([])
            i += 1
            continue
        om = OPT_RE.match(ln)
        if om and etype == "mcq" and len(sections) == 1:
            opt = {"md": om.group(2), "correct": om.group(1).lower() == "x", "why": []}
            j = i + 1
            while j < len(rest) and WHY_RE.match(rest[j]):
                opt["why"].append(WHY_RE.match(rest[j]).group(1))
                j += 1
            options.append(opt)
            i = j
            continue
        sections[-1].append(ln)
        i += 1

    ex_id = f"{lesson_id}/{local_id}"
    ex = {
        "id": ex_id,
        "localId": local_id,
        "type": etype,
        "title": title or local_id,
        "concepts": list(meta.get("concepts", [])),
        "reviews": list(meta.get("reviews", [])),
        "optional": bool(meta.get("optional", False)),
        "timeout": int(meta.get("timeout", 10)),
        "seeds": int(meta.get("seeds", 1)),
        "solutionAfter": int(meta.get("solutionAfter", 3)),
        "noSolution": bool(meta.get("noSolution", False)),
        "prompt": render("\n".join(sections[0])),
        "hints": [render("\n".join(s)) for s in sections[1:] if "\n".join(s).strip()],
    }
    if not ex["concepts"]:
        ex["concepts"] = list(ctx.get("concepts", []))[:1]

    files, solution, readonly = {}, {}, []
    tests = None
    mutants = []
    for lang, role, attrs, code in fences:
        fname = attrs.get("file", "main.py")
        if role is None and attrs.get("readonly"):
            files[fname] = code
            solution[fname] = code
            readonly.append(fname)
        elif role == "starter":
            files[fname] = code
        elif role == "solution":
            solution[fname] = code
        elif role == "tests":
            tests = code
        elif role == "snippet":
            ex["snippet"] = code
        elif role == "impl":
            ex.setdefault("pytest", {})["target"] = fname
            ex["pytest"]["impl"] = code
        elif role == "mutant":
            mutants.append({"source": code, "clue": attrs.get("clue", "")})
        elif role == "sample":
            ex["sample"] = code
        elif role == "patterns":
            pats = []
            for pl in code.splitlines():
                if not pl.strip():
                    continue
                rx, _, desc = pl.partition("##")
                pats.append({"regex": rx.strip(), "desc": desc.strip()})
            ex["patterns"] = pats

    if etype in CODE_TYPES or etype == "tests":
        if not files:
            files = {"main.py": "\n"} if etype != "tests" else {}
        for f in solution:
            files.setdefault(f, "\n")
        for f in files:
            solution.setdefault(f, files[f])
        ex["files"] = files
        ex["solution"] = solution
        ex["readonly"] = readonly
        ex["entry"] = meta.get("entry", "main.py" if "main.py" in files else next(iter(files), "main.py"))
    if etype in CODE_TYPES:
        if not tests:
            raise BuildError(f"{ex_id}: no ```python tests``` block")
        ex["tests"] = tests
    if etype == "tests":
        cfg = ex.setdefault("pytest", {})
        test_files = [f for f in files if f.startswith("test_")]
        if len(test_files) != 1 or "impl" not in cfg or not mutants:
            raise BuildError(f"{ex_id}: tests-type needs one test_*.py starter/solution, an impl, and mutants")
        cfg["testFile"] = test_files[0]
        cfg["mutants"] = mutants
        cfg["minKilled"] = int(meta.get("minKilled", len(mutants)))
    if etype == "predict":
        if "snippet" not in ex:
            raise BuildError(f"{ex_id}: predict needs a ```python snippet``` block")
        ex["expected"] = None  # filled in by validate.mjs (computed in Pyodide)
    if etype == "mcq":
        if not options or not any(o["correct"] for o in options):
            raise BuildError(f"{ex_id}: mcq needs options with at least one [x]")
        ex["options"] = [{"html": render(o["md"]), "correct": o["correct"],
                          "why": render(" ".join(o["why"]))} for o in options]
        ex["multi"] = sum(o["correct"] for o in options) > 1
    if etype == "check" and not ex.get("patterns"):
        raise BuildError(f"{ex_id}: check needs a ```text patterns``` block")

    min_hints = 1 if etype in ("mcq", "predict") else 2
    if len(ex["hints"]) < min_hints:
        raise BuildError(f"{ex_id}: needs at least {min_hints} hint(s), has {len(ex['hints'])}")
    return ex


def lesson_sort_key(path):
    stem = path.stem
    m = re.match(r"^(\d+)-", stem)
    if m:
        return (0, int(m.group(1)), stem)
    m = re.match(r"^P(\d*)-?", stem)
    if m:
        return (1, 0, stem)
    if stem.startswith("checkpoint"):
        return (2, 0, stem)
    return (3, 0, stem)


def build():
    concepts = yaml.safe_load((SRC / "concepts.yaml").read_text())["concepts"]
    errors = []
    manifest = {"stages": [], "concepts": concepts}
    lessons_out = {}
    seen_ids = set()
    used_concepts = set()

    for stage_dir in sorted(p for p in SRC.iterdir() if p.is_dir() and p.name.startswith("stage")):
        smeta = yaml.safe_load((stage_dir / "stage.yaml").read_text())
        stage = {"n": smeta["n"], "title": smeta["title"], "goal": smeta.get("goal", ""), "lessons": []}
        for path in sorted(stage_dir.glob("*.md"), key=lesson_sort_key):
            try:
                fm, body = parse_front_matter(path.read_text(encoding="utf-8"), path)
                lid = fm["id"]
                if lid in seen_ids:
                    raise BuildError(f"duplicate lesson id {lid}")
                seen_ids.add(lid)
                blocks = []
                exercises = []
                for blk in split_blocks(body):
                    if blk[0] == "md":
                        html = render(blk[1])
                        if html:
                            blocks.append({"kind": "html", "html": html})
                    else:
                        ex = parse_exercise(blk[1], blk[2], lid, fm)
                        for c in ex["concepts"] + ex["reviews"]:
                            if c not in concepts:
                                raise BuildError(f"{ex['id']}: unknown concept '{c}' (add it to concepts.yaml)")
                            used_concepts.add(c)
                        exercises.append(ex)
                        blocks.append({"kind": "exercise", "id": ex["id"]})
                lesson = {
                    "id": lid, "title": fm["title"], "stage": smeta["n"],
                    "kind": fm.get("kind", "lesson"), "minutes": fm.get("minutes", 25),
                    "concepts": fm.get("concepts", []), "blocks": blocks,
                    "exercises": {e["id"]: e for e in exercises},
                }
                lessons_out[lid] = lesson
                stage["lessons"].append({
                    "id": lid, "title": fm["title"], "kind": lesson["kind"], "minutes": lesson["minutes"],
                    "concepts": lesson["concepts"],
                    "exercises": [{"id": e["id"], "optional": e["optional"], "type": e["type"],
                                   "concepts": e["concepts"] + e["reviews"]} for e in exercises],
                })
            except (BuildError, KeyError, yaml.YAMLError) as e:
                errors.append(f"{path.relative_to(ROOT)}: {e}")
        manifest["stages"].append(stage)

    # review cards
    reviews = []
    rdir = SRC / "reviews"
    if rdir.is_dir():
        for path in sorted(rdir.glob("*.md")):
            try:
                fm, body = parse_front_matter(path.read_text(encoding="utf-8"), path)
                for blk in split_blocks(body):
                    if blk[0] == "ex":
                        ex = parse_exercise(blk[1], blk[2], f"r-{fm['id']}", fm)
                        for c in ex["concepts"]:
                            if c not in concepts:
                                raise BuildError(f"{ex['id']}: unknown concept '{c}'")
                        ex["stage"] = fm.get("stage")
                        reviews.append(ex)
            except (BuildError, KeyError) as e:
                errors.append(f"{path.relative_to(ROOT)}: {e}")

    if errors:
        print("BUILD FAILED:\n  " + "\n  ".join(errors))
        sys.exit(1)

    (OUT / "lessons").mkdir(parents=True, exist_ok=True)
    # Keep predict outputs already computed by validate.mjs when the snippet is unchanged, so a
    # rebuild doesn't blank them until the next (slow) validation.
    previous = {}
    for old in (OUT / "lessons").glob("*.json"):
        try:
            previous.update(json.loads(old.read_text())["exercises"])
        except (ValueError, KeyError):
            pass
    rp = OUT / "reviews.json"
    if rp.exists():
        try:
            previous.update({c["id"]: c for c in json.loads(rp.read_text())["cards"]})
        except (ValueError, KeyError):
            pass
    all_new = [ex for l in lessons_out.values() for ex in l["exercises"].values()] + reviews
    for ex in all_new:
        prev = previous.get(ex["id"])
        if ex["type"] == "predict" and prev and prev.get("snippet") == ex.get("snippet") and prev.get("expected") is not None:
            ex["expected"] = prev["expected"]
    for old in (OUT / "lessons").glob("*.json"):
        if old.stem not in lessons_out:
            old.unlink()
    for lid, lesson in lessons_out.items():
        (OUT / "lessons" / f"{lid}.json").write_text(json.dumps(lesson, ensure_ascii=False, indent=1))
    (OUT / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=1))
    (OUT / "reviews.json").write_text(json.dumps({"cards": reviews}, ensure_ascii=False, indent=1))
    n_ex = sum(len(l["exercises"]) for l in lessons_out.values())
    print(f"built {len(lessons_out)} lessons, {n_ex} exercises, {len(reviews)} review cards "
          f"({len(used_concepts)}/{len(concepts)} concepts used)")


def pygments_css():
    light = HtmlFormatter(style="default").get_style_defs(":root .hl")
    dark = HtmlFormatter(style="monokai").get_style_defs(':root[data-theme="dark"] .hl')
    return light + "\n" + dark


if __name__ == "__main__":
    if "--pygments-css" in sys.argv:
        print(pygments_css())
    else:
        build()
