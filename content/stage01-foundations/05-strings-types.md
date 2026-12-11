---
id: s01-l05
title: Strings and types
minutes: 25
concepts: [str.basics, str.fstring, str.format_spec, types.convert, market.bid_ask]
---

## Text in Python

A **string** (`str`) is a piece of text in quotes. A few things you can do with strings:

```python run
symbol = "ABC"
print(symbol + "/USD")      # + joins strings (concatenation)
print("-" * 10)             # * repeats a string
print(len(symbol))          # length: 3
print(symbol[0], symbol[-1])  # first and last characters
```

Positions (**indices**) start at **0**: in `"ABC"`, `"A"` is at index 0, `"B"` at 1 and `"C"`
at 2. Negative indices count from the end, so `-1` is the last character.

## Types and conversion

Every value has a **type**. `type(x)` tells you what it is:

```python run
print(type(3), type(3.0), type("3"), type(True))
```

`3` and `"3"` are completely different things: one is a number, the other is text that happens
to look like a number. Convert between types with `int()`, `float()` and `str()`:

```python run
print(int("7") + 1)     # 8: text → number, then add
print("7" + "1")        # "71": joining two strings
print(str(42) + "!")    # number → text, then join
print(int(3.9))         # 3: int() chops off the decimals (it doesn't round)
```

## f-strings: the best way to build text

Put an `f` before the opening quote, and anything inside `{ }` is worked out and inserted:

```python run
price = 99.5
qty = 200
print(f"Bought {qty} at {price}, total {price * qty}")
```

After a `:` inside the braces you can add a **format spec** to control how a number looks:

| Spec | Meaning | `f"{x:…}"` with x = 1234.5678 |
|---|---|---|
| `.2f` | 2 decimal places | `1234.57` |
| `,.2f` | thousands separators | `1,234.57` |
| `>10.2f` | right-align in 10 characters | `   1234.57` |
| `.1%` | as a percentage (×100) | `123456.8%` |
| `+.2f` | always show the sign | `+1234.57` |

> 📈 **Market note: bid and ask.** In a market, the **bid** is the highest price someone is
> currently willing to *buy* at, and the **ask** (or offer) is the lowest price someone is
> willing to *sell* at. The ask is above the bid; the gap is the **spread**. Prices move in
> steps called the **tick size**, e.g. 0.01, so prices are shown with a fixed number of
> decimals: 99.50, not 99.5.

::: exercise ex1 code "Format a quote"
concepts: [str.fstring, str.format_spec, market.bid_ask]
reviews: [func.return]

Write `format_quote(symbol, bid, ask)` that **returns** a string like

```text
ABC 99.50 / 99.55
```

The symbol, one space, the bid with exactly 2 decimals, `" / "`, then the ask with 2 decimals.

```python starter
def format_quote(symbol, bid, ask):
    # build the text with an f-string and return it
    ...
```

```python solution
def format_quote(symbol, bid, ask):
    return f"{symbol} {bid:.2f} / {ask:.2f}"
```

```python tests
@test('format_quote("ABC", 99.5, 99.55) gives "ABC 99.50 / 99.55"', visible=True)
def _():
    expect_equal(format_quote("ABC", 99.5, 99.55), "ABC 99.50 / 99.55", msg='format_quote("ABC", 99.5, 99.55)')

@test("other quotes")
def _():
    expect_equal(format_quote("XYZ", 7, 7.123), "XYZ 7.00 / 7.12", msg='format_quote("XYZ", 7, 7.123)')
    expect_equal(format_quote("Q", 1234.5, 1234.75), "Q 1234.50 / 1234.75", msg='format_quote("Q", 1234.5, 1234.75)')

@test("returns (not prints) the text")
def _():
    expect(isinstance(format_quote("A", 1, 2), str), "format_quote should return a string.")
```

#### Hint
Inside an f-string, `{bid:.2f}` inserts `bid` with two decimal places.

#### Hint
The whole answer is `return f"..."` with three `{ }` slots. Check the spaces carefully.
:::

::: exercise ex2 code "Percent changes"
concepts: [str.format_spec, str.fstring]
reviews: [func.def]

Write `format_pct(x)` where `x` is a return as a decimal, e.g. `0.0325`. Return it as a
percentage with **2 decimals and always a sign**:

| `x` | result |
|---|---|
| `0.0325` | `"+3.25%"` |
| `-0.015` | `"-1.50%"` |
| `0` | `"+0.00%"` |

```python starter
def format_pct(x):
    ...
```

```python solution
def format_pct(x):
    return f"{x:+.2%}"
```

```python tests
@test("0.0325 → +3.25%", visible=True)
def _():
    expect_equal(format_pct(0.0325), "+3.25%", msg="format_pct(0.0325)")

@test("negative and zero")
def _():
    expect_equal(format_pct(-0.015), "-1.50%", msg="format_pct(-0.015)")
    expect_equal(format_pct(0), "+0.00%", msg="format_pct(0)")

@test("large values")
def _():
    expect_equal(format_pct(1.5), "+150.00%", msg="format_pct(1.5)")
```

#### Hint
Look at the table of format specs above: one spec handles "percentage", another handles "show
the sign". They can be combined.

#### Hint
The spec is `+.2%`: sign, then 2 decimals, then percentage.
:::

::: exercise ex3 predict "Strings and types"
concepts: [str.basics, types.convert]

What does this print?

```python snippet
print("ab" * 3)
print(len("hello world"))
print("7" + "1", int("7") + 1)
print("Python"[0], "Python"[-1])
print(int(9.99))
print(type(10 / 2))
```

#### Hint
`len` counts every character, spaces included. `int()` chops off the decimals rather than
rounding. `/` always gives a float, and `type` prints as `<class '...'>`.
:::

::: exercise ex4 fix "Text plus a number"
concepts: [types.convert, str.fstring]

`price_label(p)` should return text like `"Price: 5"`, but it crashes with a `TypeError`. Fix
it. (Try an f-string; then think about how you'd fix it with `str()` instead.)

```python starter
def price_label(p):
    return "Price: " + p

print(price_label(5))
print(price_label(99.5))
```

```python solution
def price_label(p):
    return f"Price: {p}"

print(price_label(5))
print(price_label(99.5))
```

```python tests
@test("price_label(5) is 'Price: 5'", visible=True)
def _():
    expect_equal(price_label(5), "Price: 5", msg="price_label(5)")

@test("works for floats too")
def _():
    expect_equal(price_label(99.5), "Price: 99.5", msg="price_label(99.5)")
```

#### Hint
`+` can join two strings, or add two numbers, but not a string and a number.

#### Hint
Either `"Price: " + str(p)` or `f"Price: {p}"`.
:::

::: exercise ex5 code "Describe a ticker"
concepts: [str.basics, str.fstring]
optional: true

Write `describe(symbol)` that returns, for example for `"MSFT"`:

```text
MSFT has 4 letters, starts with M and ends with T
```

```python starter
def describe(symbol):
    ...
```

```python solution
def describe(symbol):
    return f"{symbol} has {len(symbol)} letters, starts with {symbol[0]} and ends with {symbol[-1]}"
```

```python tests
@test("MSFT")
def _():
    expect_equal(describe("MSFT"), "MSFT has 4 letters, starts with M and ends with T", msg='describe("MSFT")')

@test("other symbols")
def _():
    expect_equal(describe("GOOGL"), "GOOGL has 5 letters, starts with G and ends with L", msg='describe("GOOGL")')
```

#### Hint
You need `len(symbol)`, `symbol[0]` and `symbol[-1]` inside an f-string.

#### Hint
Copy the example sentence exactly and replace the varying parts with `{...}`.
:::

## Recap

- Strings: `+` joins, `*` repeats, `len()` counts, `s[0]` is the first character, `s[-1]` the last.
- `type(x)` shows a value's type; `int()`, `float()`, `str()` convert.
- f-strings: `f"{x:.2f}"`, `f"{x:,.2f}"`, `f"{x:+.2%}"`, `f"{x:>8}"`.
- A `TypeError` from `"text" + number` means you need to convert one side.
- Bid = best buy price, ask = best sell price, spread = ask − bid.
