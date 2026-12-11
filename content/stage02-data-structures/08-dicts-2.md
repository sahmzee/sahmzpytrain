---
id: s02-l08
title: "Dictionaries II: structure and comprehension"
minutes: 25
concepts: [dict.items, dict.nested, dict.comp]
---

## Iterating and nesting

```python run
book = {"ABC": 99.5, "XYZ": 10.25}
for symbol, price in book.items():     # key/value pairs
    print(symbol, price)
print(list(book.keys()), list(book.values()))

portfolio = {"ABC": {"qty": 100, "avg": 98.0}, "XYZ": {"qty": -20, "avg": 11.0}}
print(portfolio["ABC"]["qty"])         # nested lookup

by_side = {}
by_side.setdefault("buy", []).append(5)   # dict of lists: create on first use
print(by_side)

print({s: p * 2 for s, p in book.items()})   # dict comprehension
```

::: exercise ex1 code "Market value of a portfolio"
concepts: [dict.nested, dict.items]
reviews: [market.position, arith.ops]

`portfolio` is `{symbol: {"qty": q, "avg": avg_price}}` and `prices` is `{symbol: current_price}`.
Write `market_value(portfolio, prices)` returning the sum of `qty * current price` over all holdings.

```python starter
def market_value(portfolio, prices):
    ...
```

```python solution
def market_value(portfolio, prices):
    total = 0
    for symbol, holding in portfolio.items():
        total += holding["qty"] * prices[symbol]
    return total
```

```python tests
@test("example", visible=True)
def _():
    pf = {"ABC": {"qty": 100, "avg": 98.0}, "XYZ": {"qty": -20, "avg": 11.0}}
    expect_close(market_value(pf, {"ABC": 100.0, "XYZ": 10.0}), 9800.0, msg="market_value(...)")

@test("empty portfolio")
def _():
    expect_equal(market_value({}, {"A": 1}), 0, msg="market_value({}, ...)")
```

#### Hint
Loop over `portfolio.items()` to get each symbol together with its holding dict.

#### Hint
`holding["qty"] * prices[symbol]`, added to an accumulator.
:::

::: exercise ex2 code "Group trades by symbol"
concepts: [dict.nested, dict.basic]
reviews: [tuple.unpack, list.methods]

Write `group_by_symbol(trades)` for `(symbol, qty)` tuples, returning `{symbol: [qty, qty, ...]}`
with quantities in their original order. `[("A", 1), ("B", 2), ("A", 3)]` gives `{"A": [1, 3], "B": [2]}`.

```python starter
def group_by_symbol(trades):
    ...
```

```python solution
def group_by_symbol(trades):
    groups = {}
    for symbol, qty in trades:
        if symbol not in groups:
            groups[symbol] = []
        groups[symbol].append(qty)
    return groups
```

```python tests
@test("example", visible=True)
def _():
    expect_equal(group_by_symbol([("A", 1), ("B", 2), ("A", 3)]), {"A": [1, 3], "B": [2]}, msg="group_by_symbol(...)")

@test("empty")
def _():
    expect_equal(group_by_symbol([]), {}, msg="group_by_symbol([])")
```

#### Hint
The first time you see a symbol, it needs an empty list to append to.

#### Hint
`if symbol not in groups: groups[symbol] = []`, then `groups[symbol].append(qty)`.
:::

::: exercise ex3 code "Empirical probabilities"
concepts: [dict.comp, dict.items]
reviews: [dict.get_count, prob.estimate]

Given counts like `{2: 1, 7: 6, 12: 1}`, write `to_probabilities(counts)` returning a dict with
the same keys and each count divided by the **total** of all counts, as a dict comprehension.

```python starter
def to_probabilities(counts):
    ...
```

```python solution
def to_probabilities(counts):
    total = sum(counts.values())
    return {k: v / total for k, v in counts.items()}
```

```python tests
@test("example", visible=True)
def _():
    p = to_probabilities({2: 1, 7: 6, 12: 1})
    expect_equal(sorted(p), [2, 7, 12], msg="keys")
    expect_close(p[7], 0.75, msg="p[7]")
    expect_close(p[2], 0.125, msg="p[2]")

@test("probabilities sum to 1")
def _():
    p = to_probabilities({"H": 48, "T": 52})
    expect_close(sum(p.values()), 1.0, msg="sum of probabilities")

@test("uses a comprehension")
def _():
    expect(uses("comprehension"), "Write it as a dict comprehension: `{k: ... for k, v in ...}`.")
```

#### Hint
First get the total number of observations: `sum(counts.values())`.

#### Hint
`{k: v / total for k, v in counts.items()}`
:::

::: exercise ex4 code "Merge two tallies"
concepts: [dict.get_count, dict.items]
optional: true

Write `merge_counts(a, b)` returning a **new** dict where each key's count is the sum of its
counts in `a` and `b` (missing means 0). Don't change `a` or `b`.

```python starter
def merge_counts(a, b):
    ...
```

```python solution
def merge_counts(a, b):
    out = dict(a)
    for k, v in b.items():
        out[k] = out.get(k, 0) + v
    return out
```

```python tests
@test("example", visible=True)
def _():
    expect_equal(merge_counts({"x": 1, "y": 2}, {"y": 5, "z": 1}), {"x": 1, "y": 7, "z": 1}, msg="merge_counts(...)")

@test("inputs untouched")
def _():
    a, b = {"x": 1}, {"x": 2}
    expect_equal(merge_counts(a, b), {"x": 3}, msg="merge_counts")
    expect(a == {"x": 1} and b == {"x": 2}, "merge_counts changed one of its arguments.")
```

#### Hint
Start from a copy of `a` (`dict(a)` or `a.copy()`), then fold in `b`.

#### Hint
`out[k] = out.get(k, 0) + v` for each `k, v` in `b.items()`.
:::

## Recap
- `.items()` gives `(key, value)` pairs; `.keys()` and `.values()` the parts.
- Nested dicts for structured records; dict of lists for grouping.
- `{k: f(v) for k, v in d.items()}` builds a dict in one line.
