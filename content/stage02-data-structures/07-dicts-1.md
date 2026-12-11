---
id: s02-l07
title: "Dictionaries I"
minutes: 25
concepts: [dict.basic, dict.get_count]
---

## Key → value

A **dictionary** maps keys to values, with fast lookup by key:

```python run
prices = {"ABC": 99.5, "XYZ": 10.25}
print(prices["ABC"])          # lookup
prices["QRS"] = 55.0          # add
prices["ABC"] = 100.0         # update
print("XYZ" in prices)        # key membership
print(prices.get("NOPE", 0))  # a default instead of an error
print(len(prices))
```

`prices["NOPE"]` raises a **KeyError**; `.get(key, default)` doesn't.

**Counting** is the classic dictionary job:

```python run
counts = {}
for ch in "mississippi":
    counts[ch] = counts.get(ch, 0) + 1
print(counts)
```

::: exercise ex1 code "Frequency of dice sums"
concepts: [dict.get_count, random.basic]
reviews: [loop.for_range, random.seed]
seeds: 5

Write `sum_counts(n_rolls, seed)`: seed the generator, roll **two dice** `n_rolls` times, and
return a dict `{total: how many times it occurred}`. Only totals that occurred appear as keys.

```python starter
import random

def sum_counts(n_rolls, seed):
    ...
```

```python solution
import random

def sum_counts(n_rolls, seed):
    random.seed(seed)
    counts = {}
    for _ in range(n_rolls):
        total = random.randint(1, 6) + random.randint(1, 6)
        counts[total] = counts.get(total, 0) + 1
    return counts
```

```python tests
@test("counts add up", visible=True)
def _():
    c = sum_counts(1000, 1)
    expect(isinstance(c, dict), "Return a dict.")
    expect_equal(sum(c.values()), 1000, msg="Total of all counts")
    expect(all(2 <= k <= 12 for k in c), f"Keys must be sums of two dice (2 to 12); got {sorted(c)}.")

@test("reproducible")
def _():
    expect_equal(sum_counts(300, 7), sum_counts(300, 7), msg="Same seed, same counts")

@test("7 is the most common sum")
def _():
    c = sum_counts(6000, 3)
    expect(max(c, key=c.get) == 7, f"With 6000 rolls the most common total should be 7; counts: {dict(sorted(c.items()))}.")
```

#### Hint
Same shape as counting letters: `counts[key] = counts.get(key, 0) + 1`.

#### Hint
The key is the **total of the two dice** for that roll.
:::

::: exercise ex2 code "Positions per symbol"
concepts: [dict.get_count, market.position]
reviews: [tuple.unpack, str.split_join]

A list of trades is `(symbol, signed_qty)` tuples. Write `positions(trades)` returning
`{symbol: net position}`. `[("A", 10), ("B", 5), ("A", -4)]` gives `{"A": 6, "B": 5}`.

```python starter
def positions(trades):
    ...
```

```python solution
def positions(trades):
    pos = {}
    for symbol, qty in trades:
        pos[symbol] = pos.get(symbol, 0) + qty
    return pos
```

```python tests
@test("example", visible=True)
def _():
    expect_equal(positions([("A", 10), ("B", 5), ("A", -4)]), {"A": 6, "B": 5}, msg="positions(...)")

@test("edge cases")
def _():
    expect_equal(positions([]), {}, msg="positions([])")
    expect_equal(positions([("A", 5), ("A", -5)]), {"A": 0}, msg="a flat position stays in the dict")
```

#### Hint
Like counting, but you add `qty` instead of 1.

#### Hint
`pos[symbol] = pos.get(symbol, 0) + qty`
:::

::: exercise ex3 predict "KeyError or default?"
concepts: [dict.basic, dict.get_count]

```python snippet
d = {"a": 1}
print(d.get("b", 0), d.get("a", 0))
d["b"] = d.get("b", 0) + 5
print(d)
try:
    print(d["c"])
except KeyError as e:
    print("KeyError", e)
```

#### Hint
`.get` with a default never raises; plain `[]` on a missing key does.
:::

::: exercise ex4 code "Invert a dict"
concepts: [dict.basic, iter.for_each]

Write `invert(d)` returning a new dict with keys and values swapped. Assume the values are
unique and hashable. `{"a": 1, "b": 2}` gives `{1: "a", 2: "b"}`.

```python starter
def invert(d):
    ...
```

```python solution
def invert(d):
    out = {}
    for k in d:
        out[d[k]] = k
    return out
```

```python tests
@test("example", visible=True)
def _():
    expect_equal(invert({"a": 1, "b": 2}), {1: "a", 2: "b"}, msg='invert({"a": 1, "b": 2})')

@test("edge cases; input unchanged")
def _():
    expect_equal(invert({}), {}, msg="invert({})")
    src = {"x": "y"}
    expect_equal(invert(src), {"y": "x"}, msg='invert({"x": "y"})')
    expect_equal(src, {"x": "y"}, msg="The original dict")
```

#### Hint
Loop over the keys of `d`; each one gives you a key and (via `d[k]`) a value.

#### Hint
`out[d[k]] = k`
:::

## Recap
- `d[k]`, `d[k] = v`, `k in d`, `d.get(k, default)`, `len(d)`.
- Counting and summing per key: `d[k] = d.get(k, 0) + x`.
- Looping over a dict gives its keys.
