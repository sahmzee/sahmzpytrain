---
id: s01-l06
title: Booleans and comparisons
minutes: 25
concepts: [bool.compare, bool.logic, bool.truthiness]
---

## True and False

A **boolean** (`bool`) is one of two values: `True` or `False`. Comparisons produce them:

| Operator | Meaning |
|---|---|
| `==` | equal (two `=` signs: one `=` means assignment!) |
| `!=` | not equal |
| `<` `<=` `>` `>=` | less than, at most, greater than, at least |

```python run
price = 101
print(price > 100, price == 100, price != 100)
print("abc" == "ABC")   # strings compare exactly: case matters
```

Python lets you **chain** comparisons just like in maths: `0 <= p <= 1` means
"`0 <= p` and `p <= 1`".

A function can return a boolean. Name such functions like a yes/no question: `is_valid`,
`has_cash`.

```python run
def is_probability(p):
    return 0 <= p <= 1

print(is_probability(0.3), is_probability(1.2))
```

::: exercise ex1 code "Is it in range?"
concepts: [bool.compare]
reviews: [func.return]

Write `in_range(x, lo, hi)` that returns `True` if `lo ≤ x ≤ hi` (both ends included) and
`False` otherwise. Use a single chained comparison.

```python starter
def in_range(x, lo, hi):
    ...
```

```python solution
def in_range(x, lo, hi):
    return lo <= x <= hi
```

```python tests
@test("in_range(5, 1, 10) is True", visible=True)
def _():
    expect_equal(in_range(5, 1, 10), True, msg="in_range(5, 1, 10)")

@test("ends are included")
def _():
    expect_equal(in_range(1, 1, 10), True, msg="in_range(1, 1, 10)")
    expect_equal(in_range(10, 1, 10), True, msg="in_range(10, 1, 10)")

@test("outside the range")
def _():
    expect_equal(in_range(0, 1, 10), False, msg="in_range(0, 1, 10)")
    expect_equal(in_range(10.5, 1, 10), False, msg="in_range(10.5, 1, 10)")

@test("returns a bool, not text")
def _():
    expect(in_range(3, 1, 5) is True, "Return the comparison itself (True/False), not a string.")
```

#### Hint
You don't need `if`: a comparison already *is* True or False, so you can return it directly.

#### Hint
`return lo <= x <= hi`
:::

## and, or, not

Combine booleans with `and` (both must be true), `or` (at least one) and `not` (flip).

```python run
cash = 500
cost = 420
open_market = True
print(open_market and cash >= cost)
print(not open_market or cash < cost)
```

Python stops evaluating as soon as it knows the answer (**short-circuiting**): in `a and b`, if
`a` is False, `b` is never looked at.

::: exercise ex2 code "Valid price on the tick grid"
concepts: [bool.logic, bool.compare]
reviews: [arith.intdiv_mod, market.bid_ask]

Exchanges only accept prices that are a whole number of ticks. To avoid float problems, we'll
work in **integer pence**.

Write `is_valid_price(price, tick)` (both whole numbers of pence) that returns `True` when the
price is **positive** *and* a **multiple of the tick**.

Examples with `tick = 5`: 105 ✓, 0 ✗, −10 ✗, 103 ✗.

```python starter
def is_valid_price(price, tick):
    ...
```

```python solution
def is_valid_price(price, tick):
    return price > 0 and price % tick == 0
```

```python tests
@test("105 with tick 5 is valid", visible=True)
def _():
    expect_equal(is_valid_price(105, 5), True, msg="is_valid_price(105, 5)")

@test("off-grid prices are invalid")
def _():
    expect_equal(is_valid_price(103, 5), False, msg="is_valid_price(103, 5)")
    expect_equal(is_valid_price(7, 2), False, msg="is_valid_price(7, 2)")

@test("zero and negative prices are invalid")
def _():
    expect_equal(is_valid_price(0, 5), False, msg="is_valid_price(0, 5)")
    expect_equal(is_valid_price(-10, 5), False, msg="is_valid_price(-10, 5)")

@test("tick of 1 accepts every positive price")
def _():
    expect_equal(is_valid_price(9999, 1), True, msg="is_valid_price(9999, 1)")
```

#### Hint
"A multiple of the tick" means dividing by the tick leaves no remainder. Which operator gives
the remainder?

#### Hint
Two conditions joined with `and`: `price > 0` and `price % tick == 0`.
:::

::: exercise ex3 code "Can I afford it?"
concepts: [bool.logic]
reviews: [func.params]

Write `can_buy(cash, price, qty, market_open)` that returns `True` only if the market is open,
`qty` is positive, and `cash` covers `price × qty`.

```python starter
def can_buy(cash, price, qty, market_open):
    ...
```

```python solution
def can_buy(cash, price, qty, market_open):
    return market_open and qty > 0 and cash >= price * qty
```

```python tests
@test("enough cash, market open", visible=True)
def _():
    expect_equal(can_buy(1000, 10, 50, True), True, msg="can_buy(1000, 10, 50, True)")

@test("exactly enough cash is fine")
def _():
    expect_equal(can_buy(500, 10, 50, True), True, msg="can_buy(500, 10, 50, True)")

@test("not enough cash")
def _():
    expect_equal(can_buy(499, 10, 50, True), False, msg="can_buy(499, 10, 50, True)")

@test("market closed")
def _():
    expect_equal(can_buy(10**6, 10, 50, False), False, msg="can_buy(10**6, 10, 50, False)")

@test("zero or negative quantity")
def _():
    expect_equal(can_buy(1000, 10, 0, True), False, msg="can_buy(1000, 10, 0, True)")
    expect_equal(can_buy(1000, 10, -5, True), False, msg="can_buy(1000, 10, -5, True)")
```

#### Hint
Three conditions must all hold. Which operator means "all of these"?

#### Hint
"Covers" means `cash >= price * qty`, so equality counts.
:::

## Truthiness

Python treats *every* value as true or false when a boolean is needed. These are **falsy**:
`False`, `0`, `0.0`, `""` (empty string), `None`, and empty collections (`[]`, `{}`). Almost
everything else is **truthy**. `bool(x)` shows which.

`and`/`or` actually return one of their operands, not necessarily `True`/`False`:
`x or y` gives `x` if `x` is truthy, otherwise `y`. That's a common way to supply a default.

::: exercise ex4 predict "Truthiness puzzles"
concepts: [bool.truthiness, bool.logic]

What does this print?

```python snippet
print(bool(0), bool(""), bool("0"), bool(-1))
print(3 > 2 > 1, 1 < 3 > 2, 1 == 1.0)
print(0 or "default", 5 or "default")
print(not 5 == 5, True + True)
```

#### Hint
`"0"` is a non-empty string, so it's truthy. `1 < 3 > 2` means `1 < 3 and 3 > 2`. `not`
applies after `==`. Booleans behave like the numbers 1 and 0 in arithmetic.
:::

::: exercise ex5 code "Leap years in one expression"
concepts: [bool.logic, bool.compare]
reviews: [arith.intdiv_mod]
optional: true

A year is a leap year if it's divisible by 4, **except** years divisible by 100, **unless**
they're also divisible by 400. (2000 was a leap year; 1900 wasn't.)

Write `is_leap_year(y)` that returns the answer using a **single** boolean expression (no `if`).

```python starter
def is_leap_year(y):
    ...
```

```python solution
def is_leap_year(y):
    return (y % 4 == 0 and y % 100 != 0) or y % 400 == 0
```

```python tests
@test("known years")
def _():
    for y, want in [(2024, True), (2023, False), (1900, False), (2000, True), (2100, False), (2400, True)]:
        expect_equal(is_leap_year(y), want, msg=f"is_leap_year({y})")

@test("single expression, no if")
def _():
    expect_not_uses("if", msg="Try writing it as one boolean expression, without `if`.")
```

#### Hint
There are two ways to be a leap year: (divisible by 4 and not by 100), or (divisible by 400).

#### Hint
Use brackets to group the first case, then `or` the second.
:::

## Recap

- Comparisons (`== != < <= > >=`) give `True`/`False`; chains like `a <= x <= b` work.
- `and`, `or`, `not` combine booleans and short-circuit.
- Return a comparison directly rather than writing `if ...: return True`.
- Falsy: `False`, `0`, `""`, `None`, empty collections. Everything else is truthy.
