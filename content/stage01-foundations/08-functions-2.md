---
id: s01-l08
title: Functions II
minutes: 25
concepts: [func.defaults, func.multi_return, func.scope, func.compose]
---

## Default arguments

A parameter can have a **default value**, used when the caller doesn't pass that argument:

```python run
def greet(name, greeting="Hello"):
    return f"{greeting}, {name}!"

print(greet("Ada"))
print(greet("Ada", "Good morning"))
print(greet("Ada", greeting="Hi"))   # you can also name the argument
```

Parameters with defaults must come after those without.

::: exercise ex1 code "Compounding, more often"
concepts: [func.defaults]
reviews: [arith.power, func.params]

Extend your compound-interest function. `compound(principal, rate, years, periods_per_year=1)`
should compound `periods_per_year` times a year at rate `rate / periods_per_year` each time:

$$P\left(1 + \frac{r}{m}\right)^{m \cdot n}$$

If `periods_per_year` isn't given, compound once a year.

```python starter
def compound(principal, rate, years, periods_per_year=1):
    ...
```

```python solution
def compound(principal, rate, years, periods_per_year=1):
    m = periods_per_year
    return principal * (1 + rate / m) ** (m * years)
```

```python tests
@test("yearly by default: compound(1000, 0.05, 3) ≈ 1157.625", visible=True)
def _():
    expect_close(compound(1000, 0.05, 3), 1157.625, msg="compound(1000, 0.05, 3)")

@test("monthly compounding")
def _():
    expect_close(compound(1000, 0.05, 1, 12), 1000 * (1 + 0.05 / 12) ** 12, msg="compound(1000, 0.05, 1, 12)")

@test("named argument")
def _():
    expect_close(compound(200, 0.1, 2, periods_per_year=4), 200 * (1 + 0.025) ** 8, msg="compound(200, 0.1, 2, periods_per_year=4)")
```

#### Hint
The rate per period is `rate / periods_per_year`, and there are `periods_per_year * years` periods.

#### Hint
Brackets: `(1 + rate / m) ** (m * years)`.
:::

## Returning several values

A function can return several values separated by commas. The caller can unpack them into
several names:

```python run
def mid_and_spread(bid, ask):
    mid = (bid + ask) / 2
    spread = ask - bid
    return mid, spread

m, s = mid_and_spread(99.5, 100.5)
print(m, s)
print(mid_and_spread(1, 2))   # without unpacking you get both in brackets: a tuple
```

(The bracketed pair is a **tuple**; you'll meet tuples properly in Stage 2.)

::: exercise ex2 code "Smallest and largest"
concepts: [func.multi_return]
reviews: [if.elif, bool.compare]

Write `min_max(a, b, c)` that returns two values: the smallest and the largest of the three.
**Don't** use the built-in `min`, `max` or `sorted`: work it out with comparisons.

```python starter
def min_max(a, b, c):
    ...
    return smallest, largest
```

```python solution
def min_max(a, b, c):
    smallest = a
    if b < smallest:
        smallest = b
    if c < smallest:
        smallest = c
    largest = a
    if b > largest:
        largest = b
    if c > largest:
        largest = c
    return smallest, largest
```

```python tests
@test("min_max(3, 1, 2) returns (1, 3)", visible=True)
def _():
    expect_equal(min_max(3, 1, 2), (1, 3), msg="min_max(3, 1, 2)")

@test("every ordering")
def _():
    for args in [(1, 2, 3), (1, 3, 2), (2, 1, 3), (2, 3, 1), (3, 1, 2), (3, 2, 1)]:
        expect_equal(min_max(*args), (1, 3), msg=f"min_max{args}")

@test("ties and negatives")
def _():
    expect_equal(min_max(5, 5, 5), (5, 5), msg="min_max(5, 5, 5)")
    expect_equal(min_max(-1, 4, -7.5), (-7.5, 4), msg="min_max(-1, 4, -7.5)")

@test("no built-in min/max/sorted")
def _():
    expect(not (calls("min") or calls("max") or calls("sorted")), "Work it out with comparisons, not min/max/sorted.")
```

#### Hint
Start by assuming `a` is the smallest. Then compare with `b`: if it's smaller, it becomes the
new smallest. Then do the same with `c`.

#### Hint
Do the same for the largest with `>`, then `return smallest, largest`.
:::

## Scope: where names live

Variables created inside a function are **local**: they exist only while the function runs,
and they're separate from variables with the same name outside it. Parameters are local too.

```python run
total = 100

def add_fee(amount):
    total = amount + 5     # a NEW local 'total'; the outer one is untouched
    return total

print(add_fee(10), total)
```

A function *can read* outer (global) variables, but relying on them makes code hard to follow.
Pass values in as arguments and `return` results instead.

::: exercise ex3 predict "Scope puzzle"
concepts: [func.scope]

What does this print?

```python snippet
x = 10

def f():
    x = 5
    return x * 2

def g(x):
    x = x + 1
    return x

print(f(), x)
print(g(x), x)
print(g(f()))
```

#### Hint
Inside `f`, `x = 5` creates a local `x`. In `g`, the parameter `x` is a local copy of whatever
was passed in. Neither changes the global `x`.
:::

## Functions calling functions

Good programs are built from small functions that each do one thing, combined into bigger ones.
A **docstring**, a string on the first line of a function, describes what it does, and
`help(function)` shows it.

```python run
def mid(bid, ask):
    """Mid price: halfway between bid and ask."""
    return (bid + ask) / 2

help(mid)
```

::: exercise ex4 code "Spread in basis points"
concepts: [func.compose]
reviews: [market.bid_ask, func.def]

> 📈 **Market note: basis points.** A **basis point** (bp) is 0.01% = 0.0001. Spreads are often
> quoted relative to the mid price, in bp: $\text{spread}_{bp} = \dfrac{\text{ask} - \text{bid}}{\text{mid}} \times 10\,000$.

Write three functions:

- `mid(bid, ask)`: the mid price.
- `spread(bid, ask)`: ask − bid.
- `spread_bps(bid, ask)`: the spread in basis points. It must **call** `mid` and `spread`
  rather than repeating their formulas, and must have a **docstring**.

```python starter
def mid(bid, ask):
    ...

def spread(bid, ask):
    ...

def spread_bps(bid, ask):
    """..."""
    ...
```

```python solution
def mid(bid, ask):
    return (bid + ask) / 2

def spread(bid, ask):
    return ask - bid

def spread_bps(bid, ask):
    """Spread as a fraction of the mid price, in basis points."""
    return spread(bid, ask) / mid(bid, ask) * 10_000
```

```python tests
@test("mid and spread", visible=True)
def _():
    expect_close(mid(99, 101), 100, msg="mid(99, 101)")
    expect_close(spread(99, 101), 2, msg="spread(99, 101)")

@test("spread_bps(99, 101) is 200 bp")
def _():
    expect_close(spread_bps(99, 101), 200, msg="spread_bps(99, 101)")

@test("spread_bps on a tight quote")
def _():
    expect_close(spread_bps(99.99, 100.01), 0.02 / 100 * 10000, msg="spread_bps(99.99, 100.01)")

@test("spread_bps reuses mid and spread")
def _():
    expect(calls("mid") and calls("spread"), "spread_bps should call mid(...) and spread(...).")

@test("spread_bps has a docstring")
def _():
    doc = (spread_bps.__doc__ or "").strip()
    expect(doc and doc != "...", "Write a short docstring describing what spread_bps returns.")
```

#### Hint
Inside `spread_bps`, the values you need are `spread(bid, ask)` and `mid(bid, ask)`.

#### Hint
`return spread(bid, ask) / mid(bid, ask) * 10_000` (underscores in numbers are allowed, for readability).
:::

## Recap

- Defaults: `def f(x, rate=0.05)`; callers can name arguments: `f(1, rate=0.1)`.
- `return a, b` returns two values; unpack with `x, y = f()`.
- Variables inside a function are local; pass values in and return results out.
- Build big functions from small ones; describe them with a docstring.
