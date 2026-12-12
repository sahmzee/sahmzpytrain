---
id: s03-l04
title: try and except
minutes: 25
concepts: [exc.try_except]
---

## Handling errors you expect

Some failures are **normal**: a user types text where a number should be; a data row is corrupt. Catch them
with `try`/`except`:

```python run
for text in ["3.5", "oops", "7"]:
    try:
        value = float(text)
    except ValueError:
        print("bad number:", text)
    else:
        print("ok:", value)       # runs only if there was no exception
    finally:
        print("checked", text)    # always runs
```

Rules of thumb:
- Catch **specific** exceptions (`except ValueError`), only the ones you can sensibly handle.
- Never write a bare `except:`. It also swallows typos and genuine bugs, and hides them from you.
- Keep the `try` block small.

::: exercise ex1 code "safe_float"
concepts: [exc.try_except, types.convert]
reviews: [func.defaults]

Write `safe_float(text, default=None)` returning `float(text)`, or `default` when the text can't be converted.

```python starter
def safe_float(text, default=None):
    ...
```

```python solution
def safe_float(text, default=None):
    try:
        return float(text)
    except ValueError:
        return default
```

```python tests
@test("valid and invalid", visible=True)
def _():
    expect_close(safe_float("3.5"), 3.5, msg='safe_float("3.5")')
    expect(safe_float("abc") is None, 'safe_float("abc") should be None.')
    expect_equal(safe_float("abc", 0.0), 0.0, msg='safe_float("abc", 0.0)')

@test("edge cases")
def _():
    expect_close(safe_float(" 7 "), 7.0, msg='safe_float(" 7 ")')
    expect_equal(safe_float("", -1), -1, msg='safe_float("", -1)')

@test("does not hide other errors")
def _():
    expect_raises(TypeError, safe_float, [1, 2])
```

#### Hint
Put only the conversion inside `try`, and catch the one error it raises for bad text.

#### Hint
`except ValueError:`. Not a bare `except`: the last test checks that other errors still get through.
:::

::: exercise ex2 code "Good rows and bad rows"
concepts: [exc.try_except, str.split_join]
reviews: [tuple.unpack, list.methods]

Write `parse_prices(lines)` for a list of strings and return a tuple `(good, bad)`:
`good` is the list of prices as floats, and `bad` is the list of the **original strings** that couldn't be converted,
both in input order.

```python starter
def parse_prices(lines):
    ...
```

```python solution
def parse_prices(lines):
    good, bad = [], []
    for line in lines:
        try:
            good.append(float(line))
        except ValueError:
            bad.append(line)
    return good, bad
```

```python tests
@test("example", visible=True)
def _():
    expect_equal(parse_prices(["1.5", "x", "2", "", "3e1"]), ([1.5, 2.0, 30.0], ["x", ""]), msg="parse_prices(...)")

@test("edge cases")
def _():
    expect_equal(parse_prices([]), ([], []), msg="parse_prices([])")
    expect_equal(parse_prices(["a", "b"]), ([], ["a", "b"]), msg="all bad")
```

#### Hint
Two result lists; each line goes into exactly one of them.

#### Hint
`try: good.append(float(line))` and `except ValueError: bad.append(line)`.
:::

::: exercise ex3 fix "The bare except that hid a bug"
concepts: [exc.try_except, err.common]

`safe_ratio(a, b)` should return `None` when `b` is zero. The bare `except` also hides a *different* problem:
`safe_ratio("4", 2)` should crash with a `TypeError` (you passed text by mistake) but quietly returns `None`.
Fix it so only the division-by-zero case is handled.

```python starter
def safe_ratio(a, b):
    try:
        return a / b
    except:
        return None
```

```python solution
def safe_ratio(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        return None
```

```python tests
@test("division by zero gives None; normal division works", visible=True)
def _():
    expect(safe_ratio(1, 0) is None, "safe_ratio(1, 0) should be None.")
    expect_close(safe_ratio(9, 3), 3.0, msg="safe_ratio(9, 3)")

@test("a real bug is no longer hidden")
def _():
    expect_raises(TypeError, safe_ratio, "4", 2)
```

#### Hint
Which exact exception does `a / 0` raise? Name it after `except`.

#### Hint
`except ZeroDivisionError:`
:::

## Recap
- `try` / `except SpecificError` / `else` / `finally`.
- Handle the failures you expect and can deal with; let everything else crash loudly.
- A bare `except:` turns bugs into silent wrong answers.
