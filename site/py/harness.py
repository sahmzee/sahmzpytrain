"""Zero to Market Maker: the run/check harness that executes inside Pyodide.

One entry point, `handle(request_json) -> result_json`, is used by the browser worker and by
tools/validate.mjs, so what the validator checks is exactly what the learner gets.

Request:
  {"mode": "run" | "check" | "pytest", "exId": str, "files": {name: source},
   "entry": "main.py", "tests": str | None, "seed": int | None,
   "pytest": {"testFile": str, "target": str, "impl": str,
              "mutants": [{"source": str, "clue": str}], "minKilled": int | None}}
Result:
  {"status": "ok" | "pass" | "fail" | "error" | "interrupted", "stdout": str,
   "error": {...} | None, "tests": [{"name", "passed", "message", "visible"}],
   "pytestOutput": str | None, "elapsedMs": float}
"""
import ast
import builtins
import contextlib
import io
import json
import math
import os
import random
import shutil
import sys
import time
import traceback
import warnings

import friendly

EX_ROOT = "/home/pyodide/ex"
STDOUT_CAP = 100_000
sys.dont_write_bytecode = True
warnings.filterwarnings("ignore", category=DeprecationWarning)
warnings.filterwarnings("ignore", message=".*parameter as float was deprecated.*")


# ---------------------------------------------------------------- output capture

class Tee(io.TextIOBase):
    """Records everything printed, and forwards it (up to a cap) to the real stdout stream."""

    def __init__(self, target, forward=True):
        self.target = target
        self.forward = forward
        self.parts = []
        self.size = 0
        self.truncated = False

    def writable(self):
        return True

    def write(self, s):
        s = str(s)
        if self.size < STDOUT_CAP:
            room = STDOUT_CAP - self.size
            chunk = s[:room]
            self.parts.append(chunk)
            self.size += len(chunk)
            if self.forward and self.target is not None:
                self.target.write(chunk)
                self.target.flush()
            if len(s) > room:
                self._truncate()
        elif not self.truncated:
            self._truncate()
        return len(s)

    def _truncate(self):
        self.truncated = True
        note = "\n… output truncated (more than 100,000 characters printed) …\n"
        self.parts.append(note)
        if self.forward and self.target is not None:
            self.target.write(note)
            self.target.flush()

    def flush(self):
        if self.forward and self.target is not None:
            self.target.flush()

    def getvalue(self):
        return "".join(self.parts)


# ---------------------------------------------------------------- matplotlib support

_figure_sink = None  # callable(base64_png) set by the worker
_shown_figures = []


def set_figure_sink(fn):
    global _figure_sink
    _figure_sink = fn


def _emit_figure(fig):
    if _figure_sink is None:
        return
    import base64
    buf = io.BytesIO()
    fig.savefig(buf, format="png", dpi=100, bbox_inches="tight")
    _figure_sink(base64.b64encode(buf.getvalue()).decode("ascii"))


def _setup_matplotlib():
    """Called when the code imports matplotlib: Agg backend, plt.show() sends PNGs to the UI."""
    os.environ["MPLBACKEND"] = "Agg"
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    plt.close("all")
    _shown_figures.clear()
    if not getattr(plt, "_zmm_patched", False):
        def show(*args, **kwargs):
            for num in plt.get_fignums():
                fig = plt.figure(num)
                if fig not in _shown_figures:
                    _emit_figure(fig)
                    _shown_figures.append(fig)
        plt.show = show
        plt._zmm_patched = True
    return plt


def _flush_unshown_figures():
    if "matplotlib.pyplot" not in sys.modules:
        return
    plt = sys.modules["matplotlib.pyplot"]
    for num in plt.get_fignums():
        fig = plt.figure(num)
        if fig not in _shown_figures:
            _emit_figure(fig)
            _shown_figures.append(fig)


def _all_figures():
    if "matplotlib.pyplot" not in sys.modules:
        return []
    plt = sys.modules["matplotlib.pyplot"]
    figs = [plt.figure(n) for n in plt.get_fignums()]
    for f in _shown_figures:
        if f not in figs:
            figs.append(f)
    return figs


# ---------------------------------------------------------------- workspace

def _prepare_dir(ex_id, files):
    safe = "".join(c if c.isalnum() or c in "-_" else "_" for c in (ex_id or "scratch"))
    ex_dir = os.path.join(EX_ROOT, safe)
    if os.path.isdir(ex_dir):
        shutil.rmtree(ex_dir)
    os.makedirs(ex_dir)
    for name, src in files.items():
        path = os.path.join(ex_dir, name)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w", encoding="utf-8") as fh:
            fh.write(src)
    return ex_dir


def _purge_user_modules():
    """Forget modules imported from exercise folders so every run starts fresh."""
    for name, mod in list(sys.modules.items()):
        f = getattr(mod, "__file__", None) or ""
        if f.startswith(EX_ROOT):
            del sys.modules[name]
    import importlib
    importlib.invalidate_caches()


@contextlib.contextmanager
def _in_dir(ex_dir):
    old_cwd = os.getcwd()
    old_path = list(sys.path)
    os.chdir(ex_dir)
    sys.path.insert(0, ex_dir)
    try:
        yield
    finally:
        os.chdir(old_cwd)
        sys.path[:] = old_path


def _seed(seed):
    if seed is None:
        return
    random.seed(seed)
    if "numpy" in sys.modules:
        sys.modules["numpy"].random.seed(seed)


def _no_input(prompt=""):
    raise RuntimeError(
        "input() can't be used when checking an exercise: the tests call your functions "
        "with values instead. Use Run if you want to try input() yourself.")


# ---------------------------------------------------------------- error formatting

def _rel(filename, ex_dir):
    if filename.startswith(ex_dir + "/"):
        return filename[len(ex_dir) + 1:]
    return None


def format_error(exc, ex_dir, sources):
    """A learner-friendly description of an exception raised by their code."""
    etype = type(exc).__name__
    frames = []
    if isinstance(exc, SyntaxError) and _rel(exc.filename or "", ex_dir):
        fname = _rel(exc.filename, ex_dir)
        line = exc.lineno or 0
        text = (exc.text or "").rstrip("\n")
        tb_text = f'  File "{fname}", line {line}\n    {text.strip()}\n'
        if exc.offset and text.strip():
            indent = len(text) - len(text.lstrip())
            tb_text += "    " + " " * max(0, exc.offset - 1 - indent) + "^\n"
        tb_text += f"{etype}: {exc.msg}"
        message = exc.msg
        src_line = text
    else:
        tb = traceback.extract_tb(exc.__traceback__)
        user_frames = [fr for fr in tb if _rel(fr.filename, ex_dir)]
        lib_tail = tb and not _rel(tb[-1].filename, ex_dir)
        lines = ["Traceback (most recent call last):"]
        for fr in user_frames:
            fname = _rel(fr.filename, ex_dir)
            lines.append(f'  File "{fname}", line {fr.lineno}, in {fr.name}')
            src = (sources.get(fname, "").splitlines() or [""])
            if 1 <= fr.lineno <= len(src):
                lines.append("    " + src[fr.lineno - 1].strip())
            frames.append({"file": fname, "line": fr.lineno, "name": fr.name})
        if lib_tail and user_frames:
            mod = tb[-1].filename.split("/site-packages/")[-1].split("/")[0]
            lines.append(f"  … (inside {mod or 'a library'})")
        message = str(exc)
        lines.append(f"{etype}: {message}" if message else etype)
        tb_text = "\n".join(lines)
        last = frames[-1] if frames else None
        fname = last["file"] if last else None
        line = last["line"] if last else None
        src_line = ""
        if last:
            src = sources.get(fname, "").splitlines()
            if 1 <= line <= len(src):
                src_line = src[line - 1]
    return {
        "type": etype,
        "message": message,
        "traceback": tb_text,
        "file": fname,
        "line": line,
        "explanation": friendly.explain(etype, message, src_line),
    }


# ---------------------------------------------------------------- test API (used by hidden tests)

class TestFailure(Exception):
    pass


_registered = []


def test(name, visible=False):
    def deco(fn):
        _registered.append({"name": name, "fn": fn, "visible": visible})
        return fn
    return deco


def _short(x, limit=300):
    try:
        import numpy as np
        if isinstance(x, np.ndarray):
            with np.printoptions(threshold=12, edgeitems=3, precision=6):
                r = f"array({np.array2string(x, separator=', ')}, shape={x.shape})"
            return r if len(r) <= limit else r[:limit] + "…"
    except ImportError:
        pass
    r = repr(x)
    return r if len(r) <= limit else r[:limit] + "…"


def fail(msg):
    raise TestFailure(msg)


def expect(cond, msg="Something isn't right yet."):
    if not cond:
        raise TestFailure(msg)


def _type_note(actual, expected):
    if actual is None and expected is not None:
        return " (You returned None. Did you forget `return`, or print the answer instead?)"
    if type(actual) is not type(expected) and not (
            isinstance(actual, (int, float)) and isinstance(expected, (int, float))
            and not isinstance(actual, bool) and not isinstance(expected, bool)):
        return f" (expected a {type(expected).__name__}, got a {type(actual).__name__})"
    return ""


def expect_equal(actual, expected, msg=None):
    try:
        same = actual == expected
        if hasattr(same, "all"):
            same = bool(same.all()) and getattr(actual, "shape", None) == getattr(expected, "shape", None)
        same = bool(same)
    except Exception:
        same = False
    if not same:
        what = msg or "Result"
        raise TestFailure(f"{what}: expected {_short(expected)}, got {_short(actual)}"
                          f"{_type_note(actual, expected)}")


def expect_close(actual, expected, rel=1e-9, abs=1e-9, msg=None):
    what = msg or "Result"
    if not isinstance(actual, (int, float)) or isinstance(actual, bool):
        try:
            actual = float(actual)
        except Exception:
            raise TestFailure(f"{what}: expected a number close to {_short(expected)}, "
                              f"got {_short(actual)}{_type_note(actual, 0.0)}")
    if math.isnan(actual) or not math.isclose(actual, expected, rel_tol=rel, abs_tol=abs):
        raise TestFailure(f"{what}: expected about {expected!r}, got {actual!r}")


def expect_array_close(actual, expected, rtol=1e-7, atol=1e-9, msg=None):
    import numpy as np
    what = msg or "Result"
    if actual is None:
        raise TestFailure(f"{what}: you returned None. Did you forget `return`?")
    a = np.asarray(actual, dtype=float)
    e = np.asarray(expected, dtype=float)
    if a.shape != e.shape:
        raise TestFailure(f"{what}: expected shape {e.shape}, got shape {a.shape}")
    bad = ~np.isclose(a, e, rtol=rtol, atol=atol, equal_nan=True)
    if bad.any():
        idx = np.unravel_index(np.argmax(np.where(bad, np.abs(a - e), -1)), a.shape)
        where = idx[0] if len(idx) == 1 else idx
        raise TestFailure(f"{what}: {int(bad.sum())} value(s) differ; e.g. at index {where} "
                          f"expected {e[idx]!r}, got {a[idx]!r}")


def expect_raises(exc_type, fn, *args, msg=None, **kwargs):
    try:
        fn(*args, **kwargs)
    except exc_type as e:
        return e
    except TestFailure:
        raise
    except Exception as e:
        raise TestFailure(msg or f"Expected {exc_type.__name__}, but your code raised "
                          f"{type(e).__name__}: {e}")
    call = f"{getattr(fn, '__name__', 'the function')}({', '.join(map(_short, args))})"
    raise TestFailure(msg or f"Expected {call} to raise {exc_type.__name__}, but it didn't")


def output_of(fn, *args, **kwargs):
    """Call fn and return what it printed (its return value is discarded)."""
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        fn(*args, **kwargs)
    return buf.getvalue()


def call_capturing(fn, *args, **kwargs):
    """Call fn and return (return_value, printed_text)."""
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        value = fn(*args, **kwargs)
    return value, buf.getvalue()


def _norm_output(s):
    return "\n".join(line.rstrip() for line in str(s).replace("\r\n", "\n").strip("\n").split("\n"))


def expect_output(actual, expected, msg=None):
    a, e = _norm_output(actual), _norm_output(expected)
    if a == e:
        return
    al, el = a.split("\n"), e.split("\n")
    for i, (x, y) in enumerate(zip(al, el)):
        if x != y:
            raise TestFailure(f"{msg or 'Printed output'}: line {i + 1} should be {y!r} but was {x!r}")
    if len(al) < len(el):
        raise TestFailure(f"{msg or 'Printed output'}: missing line {len(al) + 1}: {el[len(al)]!r}")
    raise TestFailure(f"{msg or 'Printed output'}: unexpected extra line {len(el) + 1}: {al[len(el)]!r}")


def expect_mean_near(samples, mu, sigma=None, k=4.5, msg=None):
    """Statistical check: the sample mean is within k standard errors of mu."""
    xs = [float(x) for x in samples]
    n = len(xs)
    if n < 2:
        raise TestFailure(f"{msg or 'Samples'}: need at least 2 samples, got {n}")
    m = sum(xs) / n
    if sigma is None:
        sigma = math.sqrt(sum((x - m) ** 2 for x in xs) / (n - 1))
    se = sigma / math.sqrt(n)
    if abs(m - mu) > k * se + 1e-12:
        raise TestFailure(f"{msg or 'Sample mean'}: expected about {mu:.4g}, got {m:.4g} "
                          f"(that's {abs(m - mu) / se:.1f} standard errors away)")


# ---- code-shape checks (AST over the learner's own files)

_CONSTRUCTS = {
    "for": (ast.For,), "while": (ast.While,), "if": (ast.If, ast.IfExp), "def": (ast.FunctionDef,),
    "class": (ast.ClassDef,), "lambda": (ast.Lambda,), "return": (ast.Return,),
    "try": (ast.Try,), "with": (ast.With,), "import": (ast.Import, ast.ImportFrom),
    "comprehension": (ast.ListComp, ast.SetComp, ast.DictComp, ast.GeneratorExp),
    "listcomp": (ast.ListComp,), "fstring": (ast.JoinedStr,), "yield": (ast.Yield, ast.YieldFrom),
    "raise": (ast.Raise,), "assert": (ast.Assert,), "break": (ast.Break,), "continue": (ast.Continue,),
    "global": (ast.Global,),
}
_ctx = {"sources": {}, "user": {}, "stdout": "", "ex_dir": ""}


def source(fname=None):
    srcs = _ctx["sources"]
    if fname is None:
        return "\n".join(srcs.values())
    return srcs.get(fname, "")


def _trees():
    out = []
    for name, src in _ctx["sources"].items():
        if name.endswith(".py"):
            try:
                out.append(ast.parse(src))
            except SyntaxError:
                pass
    return out


def _nodes(kind):
    types_ = _CONSTRUCTS[kind]
    return [n for t in _trees() for n in ast.walk(t) if isinstance(n, types_)]


def uses(kind):
    return bool(_nodes(kind))


def expect_uses(kind, msg=None):
    if not uses(kind):
        raise TestFailure(msg or f"This exercise wants you to use `{kind}`.")


def expect_not_uses(*kinds, msg=None):
    for kind in kinds:
        if uses(kind):
            raise TestFailure(msg or f"Try to solve this without `{kind}`.")


def _dotted(node):
    if isinstance(node, ast.Name):
        return node.id
    if isinstance(node, ast.Attribute):
        base = _dotted(node.value)
        return f"{base}.{node.attr}" if base else node.attr
    return None


def calls(name):
    """True if the learner's code calls `name` (e.g. 'sorted', 'np.cumsum', '.append')."""
    for t in _trees():
        for n in ast.walk(t):
            if isinstance(n, ast.Call):
                d = _dotted(n.func) or ""
                if d == name or (name.startswith(".") and d.endswith(name)):
                    return True
    return False


def expect_calls(name, msg=None):
    if not calls(name):
        raise TestFailure(msg or f"This exercise wants you to use `{name}`.")


def defines(name, kind="function"):
    want = {"function": (ast.FunctionDef,), "class": (ast.ClassDef,)}[kind]
    return any(isinstance(n, want) and n.name == name for t in _trees() for n in ast.walk(t))


def user_function(name):
    obj = _ctx["user"].get(name)
    if obj is None:
        raise TestFailure(f"Your code should define a function called `{name}`.")
    if not callable(obj):
        raise TestFailure(f"`{name}` should be a function, but it's a {type(obj).__name__}.")
    return obj


def printed():
    """Everything the learner's code printed when it ran at the top level."""
    return _ctx["stdout"]


def rerun():
    """Run the learner's entry file again in a fresh namespace; returns (namespace, printed)."""
    ns = {"__name__": "__main__", "__builtins__": builtins}
    entry = _ctx["entry"]
    path = os.path.join(_ctx["ex_dir"], entry)
    code = compile(_ctx["sources"][entry], path, "exec")
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        exec(code, ns)
    return ns, buf.getvalue()


# ---- plot checks

def figures():
    return _all_figures()


def the_figure():
    figs = figures()
    if not figs:
        raise TestFailure("No figure found. Did you create one with plt.subplots() / plt.figure()?")
    return figs[-1]


def the_axes(fig=None, n=None):
    fig = fig or the_figure()
    axes = [a for a in fig.get_axes() if a.get_visible()]
    if not axes:
        raise TestFailure("Your figure has no axes (nothing was plotted).")
    if n is not None and len(axes) != n:
        raise TestFailure(f"Expected {n} set(s) of axes in the figure, found {len(axes)}.")
    return axes


def expect_labels(ax, xlabel=True, ylabel=True, title=False):
    if xlabel and not ax.get_xlabel().strip():
        raise TestFailure("Give the x-axis a label (ax.set_xlabel).")
    if ylabel and not ax.get_ylabel().strip():
        raise TestFailure("Give the y-axis a label (ax.set_ylabel).")
    if title and not ax.get_title().strip():
        raise TestFailure("Give the chart a title (ax.set_title).")


# ---------------------------------------------------------------- execution

_TEST_API = {
    "test": test, "fail": fail, "expect": expect, "expect_equal": expect_equal,
    "expect_close": expect_close, "expect_array_close": expect_array_close,
    "expect_raises": expect_raises, "output_of": output_of, "call_capturing": call_capturing,
    "expect_output": expect_output, "expect_mean_near": expect_mean_near, "source": source,
    "uses": uses, "expect_uses": expect_uses, "expect_not_uses": expect_not_uses,
    "calls": calls, "expect_calls": expect_calls, "defines": defines,
    "user_function": user_function, "printed": printed, "rerun": rerun, "figures": figures,
    "the_figure": the_figure, "the_axes": the_axes, "expect_labels": expect_labels,
    "TestFailure": TestFailure, "math": math, "random": random,
}


def _exec_user(entry, ex_dir, sources):
    ns = {"__name__": "__main__", "__file__": os.path.join(ex_dir, entry), "__builtins__": builtins}
    code = compile(sources[entry], os.path.join(ex_dir, entry), "exec")
    try:
        exec(code, ns)
    except SystemExit:
        pass
    return ns


def _uses_matplotlib(sources):
    return any("matplotlib" in s for s in sources)


def _describe_test_exception(e, ex_dir, sources):
    if isinstance(e, NameError) and getattr(e, "name", None) and e.name not in _ctx["user"]:
        return (f"Your code doesn't define `{e.name}` (check the spelling, and that it isn't "
                f"inside another function).")
    info = format_error(e, ex_dir, sources)
    where = f" (line {info['line']} of {info['file']})" if info["line"] else ""
    msg = f"Your code raised {info['type']}: {info['message']}{where}."
    if info["explanation"]:
        msg += "\n" + info["explanation"]
    return msg


def _run_tests(tests_src, ex_dir, sources, user_ns):
    _registered.clear()
    test_ns = dict(user_ns)
    test_ns.update(_TEST_API)
    test_ns["user"] = user_ns
    test_ns["__name__"] = "__tests__"
    exec(compile(tests_src, "<tests>", "exec"), test_ns)
    results = []
    interrupted = False
    for t in list(_registered):
        if interrupted:
            results.append({"name": t["name"], "passed": False, "visible": t["visible"],
                            "message": "Not run (stopped)."})
            continue
        try:
            with contextlib.redirect_stdout(io.StringIO()):
                t["fn"]()
            results.append({"name": t["name"], "passed": True, "visible": t["visible"], "message": ""})
        except TestFailure as e:
            results.append({"name": t["name"], "passed": False, "visible": t["visible"], "message": str(e)})
        except KeyboardInterrupt:
            interrupted = True
            results.append({"name": t["name"], "passed": False, "visible": t["visible"],
                            "message": "This test took too long. Is there an infinite loop, or a "
                                       "very slow loop, in your code?"})
        except RecursionError:
            results.append({"name": t["name"], "passed": False, "visible": t["visible"],
                            "message": "Your code recursed too deeply (RecursionError). Is there a "
                                       "missing or unreachable base case?"})
        except Exception as e:
            results.append({"name": t["name"], "passed": False, "visible": t["visible"],
                            "message": _describe_test_exception(e, ex_dir, sources)})
    return results, interrupted


def _run_pytest(ex_dir, test_file):
    """Run pytest on one file; returns (outcomes, collect_errors, text_output)."""
    import pytest

    class Collector:
        def __init__(self):
            self.outcomes = []
            self.errors = []

        def pytest_runtest_logreport(self, report):
            if report.when == "call" or (report.when == "setup" and not report.passed):
                msg = ""
                if report.failed:
                    msg = getattr(report.longrepr, "reprcrash", None)
                    msg = msg.message if msg else str(report.longrepr)[-400:]
                self.outcomes.append({"id": report.nodeid.split("::", 1)[-1],
                                      "passed": report.passed, "message": msg})

        def pytest_collectreport(self, report):
            if report.failed:
                self.errors.append(str(report.longrepr)[-1200:])

    _purge_user_modules()
    col = Collector()
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf), contextlib.redirect_stderr(buf):
        pytest.main([test_file, "-q", "-p", "no:cacheprovider", "--no-header",
                     "-p", "no:faulthandler", "--tb=short", "-rN"], plugins=[col])
    return col.outcomes, col.errors, buf.getvalue()


def _handle_pytest(req, ex_dir, sources, result):
    cfg = req["pytest"]
    test_file = cfg["testFile"]
    target = cfg["target"]
    tests = []

    def write_target(src):
        with open(os.path.join(ex_dir, target), "w", encoding="utf-8") as fh:
            fh.write(src)

    write_target(cfg["impl"])
    outcomes, errors, text = _run_pytest(ex_dir, test_file)
    result["pytestOutput"] = text
    if errors:
        result["status"] = "error"
        result["error"] = {"type": "CollectionError", "message": "pytest couldn't load your test file.",
                           "traceback": errors[0], "file": test_file, "line": None,
                           "explanation": "There's probably a syntax error or a bad import in your "
                                          "test file. Look at the last lines above."}
        return
    if not outcomes:
        tests.append({"name": "Your file contains tests", "passed": False, "visible": True,
                      "message": "pytest found no tests. Test functions must be named "
                                 "`test_something` and live at the top level of the file."})
        result["tests"] = tests
        result["status"] = "fail"
        return
    bad = [o for o in outcomes if not o["passed"]]
    tests.append({"name": f"Your {len(outcomes)} test(s) pass on the correct code", "passed": not bad,
                  "visible": True,
                  "message": "" if not bad else
                  f"`{bad[0]['id']}` fails on a CORRECT implementation, so the test itself is "
                  f"wrong: {bad[0]['message']}"})
    killed = 0
    mutants = cfg.get("mutants", [])
    for i, m in enumerate(mutants, 1):
        write_target(m["source"])
        m_out, m_err, _ = _run_pytest(ex_dir, test_file)
        caught = bool(m_err) or any(not o["passed"] for o in m_out)
        killed += caught
        tests.append({"name": f"Catches planted bug #{i}", "passed": caught, "visible": True,
                      "message": "" if caught else
                      "None of your tests failed on this buggy version. " + m.get("clue", "")})
    write_target(cfg["impl"])
    need = cfg.get("minKilled") or len(mutants)
    if killed >= need and not bad:
        for t in tests:  # extra uncaught bugs beyond the requirement don't fail the exercise
            t["passed"] = t["passed"] or t["name"].startswith("Catches")
    result["tests"] = tests
    result["summary"] = f"Your tests caught {killed} of {len(mutants)} planted bugs."
    result["status"] = "pass" if (not bad and killed >= need) else "fail"


def handle(request_json):
    req = json.loads(request_json)
    t0 = time.perf_counter()
    mode = req.get("mode", "run")
    files = req.get("files") or {}
    entry = req.get("entry") or ("main.py" if "main.py" in files else next(iter(files), "main.py"))
    result = {"status": "ok", "stdout": "", "error": None, "tests": [], "pytestOutput": None}
    _purge_user_modules()
    ex_dir = _prepare_dir(req.get("exId"), files)
    sources = dict(files)
    _ctx.update(sources=sources, user={}, stdout="", ex_dir=ex_dir, entry=entry)
    all_src = list(files.values()) + [req.get("tests") or ""]
    if _uses_matplotlib(all_src):
        _setup_matplotlib()
    else:
        _shown_figures.clear()

    real_stdout = sys.stdout
    tee = Tee(real_stdout, forward=True)
    old_input = builtins.input
    if mode != "run":
        builtins.input = _no_input
    try:
        with _in_dir(ex_dir):
            _seed(req.get("seed"))
            if mode == "pytest":
                _handle_pytest(req, ex_dir, sources, result)
            else:
                sys.stdout = tee
                try:
                    user_ns = _exec_user(entry, ex_dir, sources)
                finally:
                    sys.stdout = real_stdout
                _ctx["user"] = user_ns
                _ctx["stdout"] = tee.getvalue()
                if mode == "check":
                    tests, interrupted = _run_tests(req.get("tests") or "", ex_dir, sources, user_ns)
                    result["tests"] = tests
                    if interrupted:
                        result["status"] = "interrupted"
                    else:
                        result["status"] = "pass" if tests and all(t["passed"] for t in tests) else "fail"
                if mode != "pytest":
                    _flush_unshown_figures()
    except KeyboardInterrupt:
        result["status"] = "interrupted"
        result["error"] = {"type": "KeyboardInterrupt", "message": "", "file": None, "line": None,
                           "traceback": "", "explanation": friendly.explain("KeyboardInterrupt", "", "")}
    except BaseException as e:  # the learner's code crashed (or has a syntax error)
        result["status"] = "error"
        result["error"] = format_error(e, ex_dir, sources)
    finally:
        sys.stdout = real_stdout
        builtins.input = old_input
        sys.stdout.flush()
    result["stdout"] = tee.getvalue()
    result["elapsedMs"] = round((time.perf_counter() - t0) * 1000, 1)
    return json.dumps(result)
