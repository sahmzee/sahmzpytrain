---
id: s03-l08
title: Debug detective
minutes: 30
concepts: [debug.strategy, dict.nested]
---

## Real programs have several bugs at once

These programs each have **four** bugs hiding in them: they run, but give wrong answers. Use everything from this
stage: test small inputs, print intermediate values, check one function at a time, and fix **one thing at a time**.

The tests are your clues: each failing test message tells you which function to look at.

::: exercise ex1 fix "The dice statistics program"
concepts: [debug.strategy, stats.mean_var, dict.get_count]
reviews: [stats.median, dict.items]

This program summarises a list of dice rolls. It has **four bugs**: `mean`, `variance`, `mode` (ties must go to
the **smallest** value) and `probabilities` (each value's count divided by the number of rolls, as a float).

```python starter
def mean(xs):
    return sum(xs) / (len(xs) - 1)

def variance(xs):
    m = mean(xs)
    total = 0
    for x in xs:
        total += x - m ** 2
    return total / len(xs)

def frequencies(xs):
    counts = {}
    for x in xs:
        counts[x] = counts.get(x, 0) + 1
    return counts

def mode(xs):
    counts = frequencies(xs)
    best = None
    for value, c in counts.items():
        if best is None or c > counts[best]:
            best = value
    return best

def probabilities(xs):
    counts = frequencies(xs)
    return {value: c // len(xs) for value, c in counts.items()}

def summary(xs):
    return {"n": len(xs), "mean": mean(xs), "var": variance(xs), "mode": mode(xs)}
```

```python solution
def mean(xs):
    return sum(xs) / len(xs)

def variance(xs):
    m = mean(xs)
    total = 0
    for x in xs:
        total += (x - m) ** 2
    return total / len(xs)

def frequencies(xs):
    counts = {}
    for x in xs:
        counts[x] = counts.get(x, 0) + 1
    return counts

def mode(xs):
    counts = frequencies(xs)
    best = None
    for value, c in counts.items():
        if best is None or c > counts[best] or (c == counts[best] and value < best):
            best = value
    return best

def probabilities(xs):
    counts = frequencies(xs)
    return {value: c / len(xs) for value, c in counts.items()}

def summary(xs):
    return {"n": len(xs), "mean": mean(xs), "var": variance(xs), "mode": mode(xs)}
```

```python tests
@test("mean", visible=True)
def _():
    expect_close(mean([1, 2, 3, 4]), 2.5, msg="mean([1, 2, 3, 4])")

@test("variance")
def _():
    expect_close(variance([2, 4, 4, 4, 5, 5, 7, 9]), 4.0, msg="variance([2, 4, 4, 4, 5, 5, 7, 9])")

@test("mode, including ties")
def _():
    expect_equal(mode([3, 1, 3, 2]), 3, msg="mode([3, 1, 3, 2])")
    expect_equal(mode([3, 1, 1, 3]), 1, msg="mode([3, 1, 1, 3]) (tie: smallest wins)")
    expect_equal(mode([5]), 5, msg="mode([5])")

@test("probabilities")
def _():
    p = probabilities([1, 1, 2, 3])
    expect_close(p[1], 0.5, msg="probabilities([1, 1, 2, 3])[1]")
    expect_close(sum(p.values()), 1.0, msg="the probabilities should add up to 1")

@test("summary")
def _():
    s = summary([2, 4, 4, 6])
    expect_equal(s["n"], 4, msg="summary n")
    expect_close(s["mean"], 4.0, msg="summary mean")
    expect_close(s["var"], 2.0, msg="summary var")
    expect_equal(s["mode"], 4, msg="summary mode")
```

#### Hint
Fix the functions in the order the tests report them, and don't move on to the next until the current one passes.
Two of the bugs are about **operator precedence and the wrong divisor**; one is **integer** division; one is a missing **tie-break**.

#### Hint
`(x - m) ** 2` needs brackets; the mean divides by `len(xs)`; `/` not `//`; in `mode`, when counts tie prefer the smaller value.
:::

::: exercise ex2 fix "The portfolio valuation program"
concepts: [debug.strategy, dict.nested, market.position]
reviews: [dict.items, sort.key]

A portfolio is `{symbol: {"qty": q, "avg": average_cost}}` (negative `qty` means a short position), and `prices` is
`{symbol: current_price}`. Four functions have one bug each:

- `market_value`: the sum of `qty × current price`
- `unrealised_pnl`: `{symbol: (current price − avg cost) × qty}`
- `gross_exposure`: the sum of the **absolute** values of each holding's `qty × price`
- `largest_position`: the symbol whose holding has the largest **absolute** market value

```python starter
def market_value(portfolio, prices):
    total = 0
    for sym, h in portfolio.items():
        total += h["qty"] * h["avg"]
    return total

def unrealised_pnl(portfolio, prices):
    pnl = {}
    for sym, h in portfolio.items():
        pnl[sym] = (h["avg"] - prices[sym]) * h["qty"]
    return pnl

def gross_exposure(portfolio, prices):
    return abs(sum(h["qty"] * prices[sym] for sym, h in portfolio.items()))

def largest_position(portfolio, prices):
    return max(portfolio, key=lambda s: portfolio[s]["qty"])
```

```python solution
def market_value(portfolio, prices):
    total = 0
    for sym, h in portfolio.items():
        total += h["qty"] * prices[sym]
    return total

def unrealised_pnl(portfolio, prices):
    pnl = {}
    for sym, h in portfolio.items():
        pnl[sym] = (prices[sym] - h["avg"]) * h["qty"]
    return pnl

def gross_exposure(portfolio, prices):
    return sum(abs(h["qty"] * prices[sym]) for sym, h in portfolio.items())

def largest_position(portfolio, prices):
    return max(portfolio, key=lambda s: abs(portfolio[s]["qty"] * prices[s]))
```

```python tests
PF = {"A": {"qty": 100, "avg": 10.0}, "B": {"qty": -50, "avg": 30.0}, "C": {"qty": 10, "avg": 100.0}}
PX = {"A": 12.0, "B": 28.0, "C": 90.0}

@test("market_value", visible=True)
def _():
    expect_close(market_value(PF, PX), 1200 - 1400 + 900, msg="market_value(PF, PX)")

@test("unrealised_pnl: a rising long and a falling short both make money")
def _():
    p = unrealised_pnl(PF, PX)
    expect_close(p["A"], 200.0, msg="unrealised_pnl A")
    expect_close(p["B"], 100.0, msg="unrealised_pnl B (short, price fell)")
    expect_close(p["C"], -100.0, msg="unrealised_pnl C")

@test("gross_exposure")
def _():
    expect_close(gross_exposure(PF, PX), 1200 + 1400 + 900, msg="gross_exposure(PF, PX)")

@test("largest_position")
def _():
    expect_equal(largest_position(PF, PX), "B", msg="largest_position(PF, PX)")
```

#### Hint
Each test points at one function. For `unrealised_pnl`, work one holding out by hand: a short position **profits** when the price falls.

#### Hint
The four bugs: the wrong price column, a flipped sign, an `abs` applied after summing instead of to each term, and comparing quantity instead of market value (absolute).
:::

## Recap
- When there are several bugs, test each function separately and fix one at a time.
- Work one example by hand and compare with what the code does.
- Read the failing test's message: it names the function and the input.
