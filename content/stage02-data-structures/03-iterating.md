---
id: s02-l03
title: Iterating over lists
minutes: 25
concepts: [iter.for_each, iter.enumerate_zip]
---

## Loop over the items, not the indices

```python run
for p in [101, 99, 104]:
    print(p)
```

Need the position too? `enumerate` gives `(index, item)` pairs. Walking two lists together?
`zip` pairs them up and stops at the shorter one.

```python run
names = ["bid", "ask"]
vals = [99.5, 100.5]
for i, n in enumerate(names):
    print(i, n)
for n, v in zip(names, vals):
    print(n, v)
prices = [1, 2, 4, 8]
print(list(zip(prices, prices[1:])))   # consecutive pairs
```

> 📈 **Market note: positions.** Your **position** is how much of an asset you hold. Buying 100 adds +100,
> selling 40 adds −40 (negative means you are *short*: you owe the market that asset).
> After a list of trades your position is their running total.

::: exercise ex1 code "Running position"
concepts: [iter.for_each, market.position]
reviews: [loop.accumulator]

Write `running_position(trades)`, where `trades` is a list of signed quantities, returning the
list of positions **after each trade**. `[100, -40, -80]` gives `[100, 60, -20]`.

```python starter
def running_position(trades):
    ...
```

```python solution
def running_position(trades):
    position = 0
    out = []
    for t in trades:
        position += t
        out.append(position)
    return out
```

```python tests
@test("example", visible=True)
def _():
    expect_equal(running_position([100, -40, -80]), [100, 60, -20], msg="running_position([100, -40, -80])")

@test("edge cases")
def _():
    expect_equal(running_position([]), [], msg="running_position([])")
    expect_equal(running_position([5]), [5], msg="running_position([5])")
    expect_equal(running_position([1, 1, 1, 1]), [1, 2, 3, 4], msg="running_position([1, 1, 1, 1])")
```

#### Hint
An accumulator, but you record its value after every step.

#### Hint
`position += t` then `out.append(position)` inside the loop.
:::

::: exercise ex2 code "Pairwise returns with zip"
concepts: [iter.enumerate_zip]
reviews: [market.price_return, list.slice]

Rewrite `simple_returns(prices)` (the one-step returns) **using `zip(prices, prices[1:])`**
and no indexing. `[100, 110, 99]` gives `[0.1, -0.1]`.

```python starter
def simple_returns(prices):
    ...
```

```python solution
def simple_returns(prices):
    out = []
    for old, new in zip(prices, prices[1:]):
        out.append((new - old) / old)
    return out
```

```python tests
@test("example", visible=True)
def _():
    r = simple_returns([100, 110, 99])
    expect(len(r) == 2, f"Expected 2 returns, got {len(r)}.")
    expect_close(r[0], 0.1, msg="r[0]")
    expect_close(r[1], -0.1, msg="r[1]")

@test("short inputs")
def _():
    expect_equal(simple_returns([1]), [], msg="simple_returns([1])")
    expect_equal(simple_returns([]), [], msg="simple_returns([])")

@test("uses zip")
def _():
    expect_calls("zip")
```

#### Hint
`zip(prices, prices[1:])` gives (today, tomorrow) pairs.

#### Hint
`for old, new in zip(prices, prices[1:]):`
:::

::: exercise ex3 code "Worst day"
concepts: [iter.enumerate_zip]
reviews: [loop.break_continue]

Write `worst_day(returns)` returning the **index** of the smallest (most negative) item,
using `enumerate`. If there's a tie, return the first. Assume the list isn't empty.

```python starter
def worst_day(returns):
    ...
```

```python solution
def worst_day(returns):
    best_i = 0
    for i, r in enumerate(returns):
        if r < returns[best_i]:
            best_i = i
    return best_i
```

```python tests
@test("example", visible=True)
def _():
    expect_equal(worst_day([0.01, -0.05, 0.02, -0.03]), 1, msg="worst_day([0.01, -0.05, 0.02, -0.03])")

@test("edge cases")
def _():
    expect_equal(worst_day([3]), 0, msg="worst_day([3])")
    expect_equal(worst_day([-1, 2, -1]), 0, msg="worst_day with a tie")
    expect_equal(worst_day([5, 4, 3, 2]), 3, msg="worst_day([5, 4, 3, 2])")

@test("uses enumerate")
def _():
    expect_calls("enumerate")
```

#### Hint
Keep the index of the smallest value seen so far and update it when you find something smaller.

#### Hint
Compare `r < returns[best_i]` inside `for i, r in enumerate(returns):`.
:::

::: exercise ex4 code "Maximum drawdown"
concepts: [iter.for_each, market.drawdown]
reviews: [loop.accumulator]
optional: true

A **drawdown** is how far the price has fallen from its highest earlier point. The
**maximum drawdown** is the largest such fall, a key risk number. Write `max_drawdown(prices)`
returning the maximum of `peak - price` in **one pass**, where `peak` is the highest price so far.
For `[100, 120, 90, 110, 80]` it is `40` (from 120 down to 80). A rising list gives `0`.

```python starter
def max_drawdown(prices):
    ...
```

```python solution
def max_drawdown(prices):
    peak = prices[0]
    worst = 0
    for p in prices:
        if p > peak:
            peak = p
        if peak - p > worst:
            worst = peak - p
    return worst
```

```python tests
@test("examples")
def _():
    expect_equal(max_drawdown([100, 120, 90, 110, 80]), 40, msg="max_drawdown([100, 120, 90, 110, 80])")
    expect_equal(max_drawdown([1, 2, 3]), 0, msg="max_drawdown([1, 2, 3])")
    expect_equal(max_drawdown([5, 4, 3]), 2, msg="max_drawdown([5, 4, 3])")

@test("single price, recovery")
def _():
    expect_equal(max_drawdown([7]), 0, msg="max_drawdown([7])")
    expect_equal(max_drawdown([10, 5, 20, 18]), 5, msg="max_drawdown([10, 5, 20, 18])")
```

#### Hint
Track two things as you go: the highest price so far, and the biggest fall found so far.

#### Hint
For each price: update `peak` if it's higher, then compare `peak - p` with the worst fall.
:::

## Recap
- `for x in xs`, `enumerate(xs)` for indices, `zip(a, b)` for walking lists together.
- `zip(xs, xs[1:])` gives consecutive pairs.
- Positions are running totals of signed trades; drawdown is the fall from the running peak.
