"""Plain-English explanations of Python errors, aimed at beginners.

explain(type_name, message, source_line) -> str (may be ""). Text uses `backticks` for code;
the UI renders them as inline code.
"""
import re

_RULES = [
    # ---- syntax and indentation
    ("SyntaxError", r"unterminated string literal|EOL while scanning",
     "A piece of text (a string) was opened with a quote but never closed. Every `\"` or `'` "
     "needs a matching one on the same line."),
    ("SyntaxError", r"unterminated triple-quoted string",
     "A `\"\"\"` string was opened but never closed."),
    ("SyntaxError", r"was never closed",
     "A bracket was opened but never closed. Count your `(`, `[` and `{` against `)`, `]` and "
     "`}`. The real mistake is often on this line or the one just above."),
    ("SyntaxError", r"unmatched|does not match opening",
     "There's a closing bracket with no matching opening bracket, or the wrong kind of bracket."),
    ("SyntaxError", r"expected ':'",
     "Lines that start a block (`if`, `elif`, `else`, `for`, `while`, `def`, `class`) must end "
     "with a colon `:`."),
    ("SyntaxError", r"Maybe you meant '==' or ':=' instead of '='|cannot assign to",
     "`=` stores a value in a name; `==` compares two values. Inside an `if`/`while` condition "
     "you almost always want `==`."),
    ("SyntaxError", r"invalid decimal literal",
     "Python found a number glued to letters (like `2x` or `1st`). Multiplication must be "
     "written out (`2 * x`), and names can't start with a digit."),
    ("SyntaxError", r"Perhaps you forgot a comma",
     "Two values sit next to each other without a comma between them."),
    ("SyntaxError", r"'return' outside function",
     "`return` can only be used inside a function (`def`). Check the indentation: is this line "
     "inside the function body?"),
    ("SyntaxError", r"'break' outside loop|'continue' not properly in loop",
     "`break`/`continue` only make sense inside a `for` or `while` loop."),
    ("SyntaxError", r"invalid character",
     "There's a character Python doesn't understand, often a curly quote (“ ”) or a special "
     "dash pasted from a document. Retype it with plain keyboard characters."),
    ("SyntaxError", r"",
     "Python couldn't understand the structure of this line. Look for a missing bracket, quote, "
     "colon or comma, here or on the line just above."),
    ("IndentationError", r"expected an indented block",
     "After a line ending in `:` the next lines must be indented (4 spaces) to show they belong "
     "to that block. If the block is meant to be empty, write `pass`."),
    ("IndentationError", r"unexpected indent",
     "This line is indented more than Python expects. Lines in the same block must line up "
     "exactly."),
    ("IndentationError", r"unindent does not match",
     "This line's indentation doesn't line up with any earlier block. Use 4 spaces per level and "
     "make sure lines in the same block start in the same column."),
    ("TabError", r"",
     "Tabs and spaces are mixed in the indentation. Use spaces only (the editor's Tab key "
     "inserts spaces)."),
    # ---- names
    ("NameError", r"name '(\w+)' is not defined",
     "Python doesn't know the name `{0}`. Usually it's a typo (names are case-sensitive), a "
     "variable used before it's assigned, a name that only exists inside a different function, "
     "or a missing `import`. Text needs quotes: `\"{0}\"`."),
    ("UnboundLocalError", r"",
     "Inside a function you assign to a name that also exists outside it, so Python treats it as "
     "a new local variable, and you used it before assigning it. Pass the value in as a "
     "parameter and `return` the new value instead."),
    # ---- types
    ("TypeError", r"can only concatenate str \(not \"(\w+)\"\) to str",
     "You tried to join text with a value of type `{0}` using `+`. Convert it with `str(...)`, "
     "or use an f-string: `f\"Price: {{price}}\"`."),
    ("TypeError", r"unsupported operand type\(s\) for .*: 'NoneType'|'NoneType' and",
     "One of the values is `None`. That usually comes from a function that prints instead of "
     "`return`ing, or from methods like `list.sort()` that change a list and return `None`."),
    ("TypeError", r"unsupported operand type\(s\) for (.+): '(\w+)' and '(\w+)'",
     "`{0}` doesn't work between a `{1}` and a `{2}`. Check what type each value really is "
     "(e.g. text read from input is a `str`; convert with `int()` or `float()`)."),
    ("TypeError", r"'NoneType' object is not (subscriptable|iterable|callable)",
     "You're using `None` as if it were a list or function. A function probably reached its end "
     "without a `return`, or you stored the result of something like `.sort()` or `.append()` "
     "(which return `None`)."),
    ("TypeError", r"'(int|float)' object is not iterable",
     "You tried to loop over a single number. To loop `n` times use `range(n)`; to loop over "
     "items you need a list (or other collection)."),
    ("TypeError", r"'(\w+)' object is not callable",
     "You put `(...)` after a `{0}` value as if it were a function. Did you overwrite a "
     "function's name with a value (e.g. `sum = 0`, then `sum(...)`)? Or forget an operator, "
     "as in `2(x + 1)` instead of `2 * (x + 1)`?"),
    ("TypeError", r"'(\w+)' object is not subscriptable",
     "You used `[...]` on a `{0}`, which can't be indexed. Only things like lists, strings, "
     "tuples and dicts support `[...]`."),
    ("TypeError", r"list indices must be integers or slices, not (\w+)",
     "List positions must be whole numbers, but you used a `{0}`. `/` always gives a float; use "
     "`//` or `int(...)`."),
    ("TypeError", r"missing (\d+) required positional argument",
     "The function was called with too few arguments. Compare the call with the `def` line. "
     "For a method, remember `self` is passed automatically."),
    ("TypeError", r"takes (\d+) positional arguments? but (\d+) (were|was) given",
     "The function was called with a different number of arguments than its `def` line accepts "
     "({0} expected, {1} given). If it's a method inside a class, did you forget `self` as the "
     "first parameter?"),
    ("TypeError", r"got an unexpected keyword argument '(\w+)'",
     "The function has no parameter called `{0}`. Check the spelling against its `def` line."),
    ("TypeError", r"object of type '(\w+)' has no len",
     "`len()` doesn't work on a `{0}`. It's for collections like lists, strings and dicts."),
    ("TypeError", r"'(<|>|<=|>=)' not supported between instances of '(\w+)' and '(\w+)'",
     "You compared a `{1}` with a `{2}` using `{0}`. Python can't order different kinds of "
     "values; convert one of them first."),
    ("TypeError", r"unhashable type: '(\w+)'",
     "A `{0}` can't be a dict key or set item because it can change. Use a tuple instead of a "
     "list."),
    # ---- values and lookups
    ("ValueError", r"could not convert string to float: (.*)",
     "`float()` can only convert text that looks like a number; it got {0}. Strip spaces, or "
     "handle bad input with `try`/`except`."),
    ("ValueError", r"invalid literal for int\(\) with base 10: (.*)",
     "`int()` can only convert text that looks like a whole number; it got {0}. For text like "
     "'3.5' use `float()`."),
    ("ValueError", r"too many values to unpack|not enough values to unpack",
     "The number of names on the left of `=` doesn't match the number of values on the right."),
    ("ValueError", r"math domain error",
     "A maths function got an input outside its domain, e.g. `math.sqrt` of a negative number "
     "or `math.log` of 0."),
    ("ValueError", r"The truth value of an array with more than one element is ambiguous",
     "You used a NumPy array in an `if` or with `and`/`or`. For element-wise conditions use "
     "`&`, `|` and brackets, or ask `.any()` / `.all()`."),
    ("ValueError", r"operands could not be broadcast together",
     "The two arrays' shapes aren't compatible for broadcasting. Print `.shape` of each and "
     "compare them from the right."),
    ("IndexError", r"out of range|out of bounds",
     "You asked for a position that doesn't exist. A sequence of length n has indices 0 to n−1 "
     "(and −1 for the last one). Watch for off-by-one errors and empty lists."),
    ("KeyError", r"",
     "The dictionary has no key {msg}. Check the spelling and type (`'1'` is not `1`), test with "
     "`key in d`, or use `d.get(key, default)`."),
    ("ZeroDivisionError", r"",
     "You divided by zero. Often this means a list was empty (its `len` is 0) or a count was "
     "never increased."),
    ("AttributeError", r"'NoneType' object has no attribute '(\w+)'",
     "You called `.{0}` on `None`. Something you expected to be an object is `None`: a function "
     "without `return`, or a value never set."),
    ("AttributeError", r"'(\w+)' object has no attribute '(\w+)'",
     "A `{0}` doesn't have `.{1}`. Check the spelling, check the value is the type you think, and "
     "inside a class make sure you set `self.{1}` in `__init__`."),
    ("AttributeError", r"module '(\w+)' has no attribute '(\w+)'",
     "The module `{0}` has nothing called `{1}`. Check the spelling, or whether it lives in a "
     "different module."),
    ("ModuleNotFoundError", r"No module named '([\w.]+)'",
     "There's no module called `{0}` here. Available: Python's standard library, `numpy`, "
     "`matplotlib` and `pytest`, plus your own files (import `helpers.py` as `import helpers`)."),
    ("ImportError", r"cannot import name '(\w+)'",
     "The module doesn't contain `{0}`. Check the spelling, and that it's defined at the top "
     "level of that file. Two files importing each other (a circular import) also causes this."),
    ("RecursionError", r"",
     "A function called itself too many times without stopping. Check the base case exists, is "
     "reached, and that each recursive call moves closer to it."),
    ("OverflowError", r"",
     "A number got too large to represent. With floats, work with logarithms; check the loop "
     "isn't growing values without limit."),
    ("AssertionError", r"",
     "An `assert` in your code failed: something you said must be true wasn't."),
    ("StopIteration", r"",
     "`next()` was called on an iterator/generator that had nothing left to give."),
    ("RuntimeError", r"input\(\) can't be used", ""),
    ("EOFError", r"",
     "`input()` had nothing to read. In exercises, values are passed to your functions as "
     "arguments instead."),
    ("KeyboardInterrupt", r"",
     "Your program was stopped: it hit the time limit or you pressed Stop. The usual cause is an "
     "infinite loop: a `while` condition that never becomes False (is the variable updated "
     "inside the loop?)."),
    ("MemoryError", r"",
     "The program ran out of memory. Is a list or array growing without limit, or is a "
     "simulation far bigger than needed?"),
]


def explain(etype, message, source_line=""):
    message = message or ""
    for rule_type, pattern, text in _RULES:
        if rule_type != etype:
            continue
        m = re.search(pattern, message) if pattern else re.match("", "")
        if not m:
            continue
        try:
            out = text.format(*m.groups(), msg=message)
        except (IndexError, KeyError):
            out = text
        extra = _line_hint(etype, source_line)
        return out + (" " + extra if extra else "")
    return _line_hint(etype, source_line)


def _line_hint(etype, line):
    s = (line or "").strip()
    if not s:
        return ""
    if etype in ("SyntaxError",) and re.match(r"(if|elif|while)\b.*[^=!<>]=[^=]", s):
        return "Hint: this condition uses `=`; comparisons need `==`."
    if etype == "TypeError" and "input(" in s:
        return "Hint: `input()` always gives text (`str`)."
    return ""
