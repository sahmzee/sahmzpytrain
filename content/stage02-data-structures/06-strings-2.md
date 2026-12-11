---
id: s02-l06
title: "Strings II: splitting and cleaning"
minutes: 25
concepts: [str.split_join]
---

## Text processing tools

```python run
line = "  BUY 100 abc @ 99.50\n"
clean = line.strip()                  # remove surrounding whitespace
parts = clean.split()                 # split on whitespace -> list of strings
print(parts)
print(",".join(["a", "b", "c"]))      # join a list into one string
print("abc".upper(), "a-b".replace("-", "+"), "ABC".startswith("AB"))
print(clean.split("@"))               # split on a separator
```

`int("100")` and `float("99.50")` turn text into numbers. Remember strings are immutable:
methods return **new** strings.

::: exercise ex1 code "Parse an order"
concepts: [str.split_join, tuple.basic]
reviews: [types.convert]

Write `parse_order(text)` turning `"BUY 100 ABC @ 99.50"` into the tuple
`("BUY", 100, "ABC", 99.5)`, with the quantity as an `int` and the price as a `float`.

```python starter
def parse_order(text):
    ...
```

```python solution
def parse_order(text):
    side, qty, symbol, _, price = text.split()
    return side, int(qty), symbol, float(price)
```

```python tests
@test("example", visible=True)
def _():
    expect_equal(parse_order("BUY 100 ABC @ 99.50"), ("BUY", 100, "ABC", 99.5), msg='parse_order("BUY 100 ABC @ 99.50")')

@test("other orders; extra spaces")
def _():
    expect_equal(parse_order("SELL 5 XYZ @ 10"), ("SELL", 5, "XYZ", 10.0), msg='parse_order("SELL 5 XYZ @ 10")')
    expect_equal(parse_order("  BUY  7 Q @ 1.5 \n"), ("BUY", 7, "Q", 1.5), msg="extra whitespace")

@test("types")
def _():
    t = parse_order("BUY 100 ABC @ 99.50")
    expect(type(t[1]) is int and type(t[3]) is float, "Quantity must be an int and price a float.")
```

#### Hint
`split()` with no argument splits on any whitespace and ignores extra spaces. How many pieces do you get?

#### Hint
Unpack the five pieces into names (you can call the `@` one `_`), then convert two of them.
:::

::: exercise ex2 code "One-line report"
concepts: [str.split_join, iter.enumerate_zip]
reviews: [str.fstring, comp.list]

Given parallel lists of symbols and prices, write `report(symbols, prices)` returning one string like
`"ABC=99.50, XYZ=10.25"`: pairs joined by `", "`, prices with 2 decimals.

```python starter
def report(symbols, prices):
    ...
```

```python solution
def report(symbols, prices):
    return ", ".join(f"{s}={p:.2f}" for s, p in zip(symbols, prices))
```

```python tests
@test("example", visible=True)
def _():
    expect_equal(report(["ABC", "XYZ"], [99.5, 10.25]), "ABC=99.50, XYZ=10.25", msg="report(...)")

@test("edge cases")
def _():
    expect_equal(report([], []), "", msg="report([], [])")
    expect_equal(report(["Q"], [1]), "Q=1.00", msg='report(["Q"], [1])')
```

#### Hint
Build a list of the little `"ABC=99.50"` strings, then join it.

#### Hint
`", ".join(...)` accepts a list (or a generator expression) of strings.
:::

::: exercise ex3 code "Clean the symbol"
concepts: [str.split_join]

Raw data is messy. Write `clean_symbol(raw)` that strips whitespace, upper-cases, and returns
`None` if the result is empty or contains anything other than letters.
`" abc\n"` gives `"ABC"`; `"AB1"` and `"  "` give `None`.

```python starter
def clean_symbol(raw):
    ...
```

```python solution
def clean_symbol(raw):
    s = raw.strip().upper()
    if s.isalpha():
        return s
    return None
```

```python tests
@test("examples", visible=True)
def _():
    expect_equal(clean_symbol(" abc\n"), "ABC", msg='clean_symbol(" abc\\n")')
    expect_equal(clean_symbol("xyz"), "XYZ", msg='clean_symbol("xyz")')

@test("invalid input")
def _():
    expect(clean_symbol("AB1") is None, 'clean_symbol("AB1") should be None.')
    expect(clean_symbol("  ") is None, 'clean_symbol("  ") should be None.')
    expect(clean_symbol("") is None, 'clean_symbol("") should be None.')
    expect(clean_symbol("A B") is None, 'clean_symbol("A B") should be None (inner space).')
```

#### Hint
Clean first (`strip`, `upper`), then check. `"ABC".isalpha()` is `True` only for non-empty, all-letter strings.

#### Hint
`if s.isalpha(): return s`, otherwise `return None`.
:::

::: exercise ex4 code "A tiny CSV"
concepts: [str.split_join, comp.list]
optional: true

Write `parse_csv(text)` turning lines of comma-separated values into a **list of rows**
(each a list of stripped strings), ignoring blank lines.
`"a, b\n1,2\n\n"` gives `[["a", "b"], ["1", "2"]]`.

```python starter
def parse_csv(text):
    ...
```

```python solution
def parse_csv(text):
    rows = []
    for line in text.split("\n"):
        if line.strip() == "":
            continue
        rows.append([cell.strip() for cell in line.split(",")])
    return rows
```

```python tests
@test("example", visible=True)
def _():
    expect_equal(parse_csv("a, b\n1,2\n\n"), [["a", "b"], ["1", "2"]], msg="parse_csv('a, b\\n1,2\\n\\n')")

@test("other inputs")
def _():
    expect_equal(parse_csv(""), [], msg="parse_csv('')")
    expect_equal(parse_csv("x\n y \n"), [["x"], ["y"]], msg="single column")
```

#### Hint
Split the text into lines first, skip the empty ones, then split each line on commas.

#### Hint
`text.split("\n")` gives lines; a cleaned row is `[cell.strip() for cell in line.split(",")]`.
:::

## Recap
- `strip`, `split`, `join`, `replace`, `upper`, `startswith`, `isalpha` return new values.
- `sep.join(list_of_strings)` is the inverse of `split`.
- Parsing means split, convert types, validate, and handle the junk.
