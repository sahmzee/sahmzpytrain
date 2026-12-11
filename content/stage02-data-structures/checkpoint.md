---
id: s02-check
title: "Checkpoint 2: data structures"
minutes: 30
kind: checkpoint
concepts: [list.slice, dict.basic, comp.list, stats.mean_var, sort.key]
---

## Before you move on

Ten mixed questions covering Stages 1 and 2. No new teaching: if one stumps you, the hint names the lesson.

::: exercise q1 predict "Slices and aliases"
concepts: [list.slice, list.alias]

```python snippet
a = [5, 6, 7, 8]
b = a
b.append(9)
c = a[1:3]
c[0] = 0
print(a, c, a[::-2])
```

#### Hint
Stage 2, lessons 1–2. Does `c` share anything with `a`? Does `b`?
:::

::: exercise q2 code "Percent changes"
concepts: [comp.list, iter.enumerate_zip]
reviews: [market.price_return]

Write `pct_changes(prices)` returning a list of one-step percentage changes (e.g. `10.0` for +10%) as a
single comprehension over `zip(prices, prices[1:])`. `[100, 110, 99]` gives `[10.0, -10.0]`.

```python starter
def pct_changes(prices):
    ...
```

```python solution
def pct_changes(prices):
    return [100 * (b - a) / a for a, b in zip(prices, prices[1:])]
```

```python tests
@test("example", visible=True)
def _():
    r = pct_changes([100, 110, 99])
    expect_equal(len(r), 2, msg="len")
    expect_close(r[0], 10.0, msg="r[0]")
    expect_close(r[1], -10.0, msg="r[1]")

@test("short input; uses a comprehension")
def _():
    expect_equal(pct_changes([4]), [], msg="pct_changes([4])")
    expect_uses("listcomp")
```

#### Hint
Lessons 3–4: `zip(prices, prices[1:])` pairs each price with the next.

#### Hint
The percentage change from `a` to `b` is `100 * (b - a) / a`.
:::

::: exercise q3 code "Word counts"
concepts: [dict.get_count, str.split_join]

Write `word_counts(text)` returning `{word: count}` for the lower-cased words of `text`.
`"to be or not to BE"` gives `{"to": 2, "be": 2, "or": 1, "not": 1}`.

```python starter
def word_counts(text):
    ...
```

```python solution
def word_counts(text):
    counts = {}
    for w in text.lower().split():
        counts[w] = counts.get(w, 0) + 1
    return counts
```

```python tests
@test("example", visible=True)
def _():
    expect_equal(word_counts("to be or not to BE"), {"to": 2, "be": 2, "or": 1, "not": 1}, msg='word_counts("to be or not to BE")')

@test("empty and spaces")
def _():
    expect_equal(word_counts(""), {}, msg='word_counts("")')
    expect_equal(word_counts("  a   a "), {"a": 2}, msg="extra whitespace")
```

#### Hint
Lessons 6–7: `split()` handles whitespace; counting uses `get(word, 0) + 1`.

#### Hint
Remember `.lower()` before splitting, so `BE` and `be` count together.
:::

::: exercise q4 mcq "Which structure?"
concepts: [ds.choose, set.basic]

You want the distinct symbols seen in a stream of 5 million trade records, in no particular order.

- [ ] A list, appending each symbol
  > You'd get every repeat, and checking for duplicates would be slow.
- [x] A set, adding each symbol
  > Right: duplicates disappear automatically.
- [ ] A tuple that grows
  > Tuples can't be changed.
- [ ] A dict from symbol to its index
  > Possible, but needlessly heavy when you only need uniqueness.

#### Hint
Lesson 9 (Sets).
:::

::: exercise q5 code "Sample standard deviation"
concepts: [stats.mean_var, func.defaults]
reviews: [math.module]

Write `sample_std(xs)` returning $\sqrt{\frac{1}{n-1}\sum (x_i-\bar x)^2}$. `sample_std([2, 4, 4, 4, 5, 5, 7, 9])` is $\sqrt{32/7}$.

```python starter
import math

def sample_std(xs):
    ...
```

```python solution
import math

def sample_std(xs):
    m = sum(xs) / len(xs)
    return math.sqrt(sum((x - m) ** 2 for x in xs) / (len(xs) - 1))
```

```python tests
@test("example", visible=True)
def _():
    expect_close(sample_std([2, 4, 4, 4, 5, 5, 7, 9]), (32 / 7) ** 0.5, msg="sample_std(...)")

@test("two points")
def _():
    expect_close(sample_std([1, 3]), 2 ** 0.5, msg="sample_std([1, 3])")
```

#### Hint
Lesson 10: divide by `n - 1`, not `n`.

#### Hint
Compute the mean first, then the sum of squared deviations.
:::

::: exercise q6 fix "The shared row bug"
concepts: [list.alias, loop.nested]

`make_grid(rows, cols)` should return a list of `rows` separate lists of `cols` zeros, but changing one cell
changes a whole column. Fix it.

```python starter
def make_grid(rows, cols):
    row = [0] * cols
    return [row] * rows
```

```python solution
def make_grid(rows, cols):
    return [[0] * cols for _ in range(rows)]
```

```python tests
@test("shape", visible=True)
def _():
    expect_equal(make_grid(2, 3), [[0, 0, 0], [0, 0, 0]], msg="make_grid(2, 3)")

@test("rows are independent")
def _():
    g = make_grid(3, 2)
    g[0][0] = 9
    expect_equal(g, [[9, 0], [0, 0], [0, 0]], msg="grid after setting g[0][0] = 9")
```

#### Hint
Lesson 2: `[row] * rows` repeats a **reference** to one list. You need a new list per row.

#### Hint
A list comprehension runs its expression afresh each time, creating a new inner list per row.
:::

::: exercise q7 code "Best price per symbol"
concepts: [dict.nested, dict.items, sort.key]
reviews: [tuple.unpack]

`quotes` is a list of `(symbol, price)` tuples. Write `lowest_prices(quotes)` returning
`{symbol: lowest price seen}`.

```python starter
def lowest_prices(quotes):
    ...
```

```python solution
def lowest_prices(quotes):
    best = {}
    for symbol, price in quotes:
        if symbol not in best or price < best[symbol]:
            best[symbol] = price
    return best
```

```python tests
@test("example", visible=True)
def _():
    q = [("A", 5), ("B", 9), ("A", 3), ("B", 10), ("A", 4)]
    expect_equal(lowest_prices(q), {"A": 3, "B": 9}, msg="lowest_prices(q)")

@test("empty")
def _():
    expect_equal(lowest_prices([]), {}, msg="lowest_prices([])")
```

#### Hint
Lessons 7–8: the first time you see a symbol, store its price; afterwards only replace it if the new price is lower.

#### Hint
Test `symbol not in best or price < best[symbol]`.
:::

::: exercise q8 code "Rank by value"
concepts: [sort.key, tuple.unpack]

Write `ranked(scores)` taking a dict `{name: score}` and returning a list of names ordered from the highest
score to the lowest, with ties broken **alphabetically**.

```python starter
def ranked(scores):
    ...
```

```python solution
def ranked(scores):
    return [name for name, s in sorted(scores.items(), key=lambda kv: (-kv[1], kv[0]))]
```

```python tests
@test("example", visible=True)
def _():
    expect_equal(ranked({"b": 5, "a": 5, "c": 9, "d": 1}), ["c", "a", "b", "d"], msg="ranked(...)")

@test("empty and single")
def _():
    expect_equal(ranked({}), [], msg="ranked({})")
    expect_equal(ranked({"z": 0}), ["z"], msg='ranked({"z": 0})')
```

#### Hint
Lesson 11: a tuple key; negating a number reverses its order.

#### Hint
`key=lambda kv: (-kv[1], kv[0])` sorts by descending score, then by name.
:::

::: exercise q9 code "Is it sorted?"
concepts: [iter.enumerate_zip, bool.logic]
reviews: [loop.break_continue]

Write `is_sorted(xs)` returning `True` if the list is in non-decreasing order, comparing neighbours (no `sorted`).

```python starter
def is_sorted(xs):
    ...
```

```python solution
def is_sorted(xs):
    for a, b in zip(xs, xs[1:]):
        if a > b:
            return False
    return True
```

```python tests
@test("examples", visible=True)
def _():
    expect_equal(is_sorted([1, 2, 2, 5]), True, msg="is_sorted([1, 2, 2, 5])")
    expect_equal(is_sorted([3, 1, 2]), False, msg="is_sorted([3, 1, 2])")

@test("edges")
def _():
    expect_equal(is_sorted([]), True, msg="is_sorted([])")
    expect_equal(is_sorted([4]), True, msg="is_sorted([4])")

@test("no sorted()")
def _():
    expect(not calls("sorted") and not calls(".sort"), "Compare neighbours instead of sorting.")
```

#### Hint
Lesson 3: look at consecutive pairs with `zip(xs, xs[1:])`.

#### Hint
If any neighbouring pair has `a > b`, you can return `False` straight away.
:::

::: exercise q10 code "Monte Carlo with a dict"
concepts: [dict.get_count, prob.estimate, dict.comp]
reviews: [random.seed]
seeds: 5

Write `coin_runs(n_flips, seed)`: seed, flip a fair coin `n_flips` times, and return the dict
`{"H": proportion of heads, "T": proportion of tails}` built from counts.

```python starter
import random

def coin_runs(n_flips, seed):
    ...
```

```python solution
import random

def coin_runs(n_flips, seed):
    random.seed(seed)
    counts = {}
    for _ in range(n_flips):
        side = random.choice("HT")
        counts[side] = counts.get(side, 0) + 1
    return {"H": counts.get("H", 0) / n_flips, "T": counts.get("T", 0) / n_flips}
```

```python tests
@test("keys and sum", visible=True)
def _():
    d = coin_runs(1000, 1)
    expect_equal(sorted(d), ["H", "T"], msg="keys")
    expect_close(d["H"] + d["T"], 1.0, msg="H + T")

@test("close to a half; reproducible")
def _():
    n = 10000
    d = coin_runs(n, 4)
    expect(abs(d["H"] - 0.5) < 4.5 * (0.25 / n) ** 0.5, f"Proportion of heads {d['H']:.3f} is too far from 0.5.")
    expect_equal(coin_runs(100, 3), coin_runs(100, 3), msg="Same seed")
```

#### Hint
Stages 1 and 2 together: count with a dict, then divide each count by `n_flips`. Use `.get(side, 0)` in case a side never appears.

#### Hint
`random.choice("HT")` gives one flip; `counts.get("H", 0)` is safe if no heads came up.
:::

## Done?

Most of these without hints means you're ready for Stage 3 (errors and debugging). Otherwise revisit the
lessons the hints name; the Review page will keep bringing these ideas back.
