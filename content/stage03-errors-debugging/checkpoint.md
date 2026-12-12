---
id: s03-check
title: "Checkpoint 3: errors and debugging"
minutes: 30
kind: checkpoint
concepts: [exc.try_except, exc.raise, trap.mutable_default, debug.offbyone, err.common]
---

## Before you move on

Ten mixed questions covering Stages 1–3. No new teaching: the hints name the lesson to revisit.

::: exercise q1 predict "Which error, and what is left?"
concepts: [err.common, exc.try_except]

```python snippet
def attempt(f):
    try:
        return f()
    except ZeroDivisionError:
        return "zero"
    except (KeyError, IndexError) as e:
        return type(e).__name__
    finally:
        print("done")

print(attempt(lambda: 1 / 0))
print(attempt(lambda: {"a": 1}["b"]))
print(attempt(lambda: [1, 2][1]))
```

#### Hint
Stage 3, lessons 2 and 4: `finally` always runs, even after a `return`. Work out each call's result first.
:::

::: exercise q2 fix "Shared default"
concepts: [trap.mutable_default]

`new_book(symbol, book={})` is meant to return a fresh order book `{"symbol": symbol, "bids": [], "asks": []}`
unless you pass an existing dict to fill in. Currently every call returns the **same** dict. Fix it.

```python starter
def new_book(symbol, book={}):
    book["symbol"] = symbol
    book.setdefault("bids", [])
    book.setdefault("asks", [])
    return book
```

```python solution
def new_book(symbol, book=None):
    if book is None:
        book = {}
    book["symbol"] = symbol
    book.setdefault("bids", [])
    book.setdefault("asks", [])
    return book
```

```python tests
@test("fresh books", visible=True)
def _():
    a = new_book("A")
    b = new_book("B")
    expect_equal(a, {"symbol": "A", "bids": [], "asks": []}, msg='new_book("A")')
    expect_equal(b, {"symbol": "B", "bids": [], "asks": []}, msg='new_book("B") after new_book("A")')

@test("an existing dict is filled in")
def _():
    mine = {"bids": [99]}
    out = new_book("C", mine)
    expect(out is mine, "Fill in and return the dict that was passed.")
    expect_equal(out["bids"], [99], msg="existing bids are kept")
```

#### Hint
Lesson 7 (Classic Python traps): a default value is created once, when the function is defined.

#### Hint
Use `None` as the default and create the dict inside.
:::

::: exercise q3 code "Average of the valid entries"
concepts: [exc.try_except, stats.mean_var]
reviews: [str.split_join]

`strings` is a list of text values from a messy file. Write `mean_of_valid(strings)` returning the mean of the entries that convert to a float, or `None` if none do. Catch only the error that bad text causes.

```python starter
def mean_of_valid(strings):
    ...
```

```python solution
def mean_of_valid(strings):
    values = []
    for s in strings:
        try:
            values.append(float(s))
        except ValueError:
            pass
    if not values:
        return None
    return sum(values) / len(values)
```

```python tests
@test("some bad entries", visible=True)
def _():
    expect_close(mean_of_valid(["1", "x", "3", ""]), 2.0, msg='mean_of_valid(["1", "x", "3", ""])')

@test("none valid; empty")
def _():
    expect(mean_of_valid(["a", "b"]) is None, "No valid entries should give None.")
    expect(mean_of_valid([]) is None, "An empty list should give None.")

@test("other problems are not hidden")
def _():
    expect_raises(TypeError, mean_of_valid, [None])
```

#### Hint
Lessons 4 and 2: collect the good values in a list, catching just `ValueError`; then handle the empty case.

#### Hint
Wrap only the `float(s)` call in `try`; an empty `values` list means there is nothing to average.
:::

::: exercise q4 code "Normalise weights"
concepts: [exc.raise, list.methods]
reviews: [comp.list]

Write `normalise(weights)` returning the weights divided by their total (so they sum to 1). Raise `ValueError` (message naming the problem) if any weight is negative or the total is zero.

```python starter
def normalise(weights):
    ...
```

```python solution
def normalise(weights):
    for w in weights:
        if w < 0:
            raise ValueError(f"weights must be non-negative, got {w}")
    total = sum(weights)
    if total == 0:
        raise ValueError("weights sum to zero")
    return [w / total for w in weights]
```

```python tests
@test("valid", visible=True)
def _():
    r = normalise([1, 1, 2])
    expect_close(r[0], 0.25, msg="r[0]")
    expect_close(r[2], 0.5, msg="r[2]")
    expect_close(sum(r), 1.0, msg="sum")

@test("negative weight")
def _():
    expect_raises(ValueError, normalise, [1, -1, 3])

@test("zero total and empty")
def _():
    expect_raises(ValueError, normalise, [0, 0])
    expect_raises(ValueError, normalise, [])
```

#### Hint
Lesson 5: check the rules first, `raise ValueError(...)` for each failure, and only then divide.

#### Hint
An empty list has total 0, so the zero-total check already covers it.
:::

::: exercise q5 predict "Mutation and slices"
concepts: [list.alias, list.slice, dict.basic]

```python snippet
prices = {"A": [1, 2, 3]}
copy = prices.copy()
copy["A"].append(4)
copy["B"] = [9]
first_two = prices["A"][:2]
first_two.append(0)
print(prices)
print(copy["A"], first_two)
```

#### Hint
Stage 2: `dict.copy()` copies the *outer* dict only. The inner list is still shared.
:::

::: exercise q6 code "Top symbols by notional"
concepts: [sort.key, dict.nested]
reviews: [dict.get_count, tuple.unpack]

`trades` is a list of `(symbol, qty, price)` tuples. Write `top_by_notional(trades, n)` returning the `n` symbols with the largest total `qty * price`, largest first (assume no ties).

```python starter
def top_by_notional(trades, n):
    ...
```

```python solution
def top_by_notional(trades, n):
    totals = {}
    for symbol, qty, price in trades:
        totals[symbol] = totals.get(symbol, 0) + qty * price
    ranked = sorted(totals, key=lambda s: totals[s], reverse=True)
    return ranked[:n]
```

```python tests
@test("example", visible=True)
def _():
    t = [("A", 10, 5.0), ("B", 1, 150.0), ("A", 10, 6.0), ("C", 2, 10.0)]
    expect_equal(top_by_notional(t, 2), ["B", "A"], msg="top_by_notional(t, 2)")

@test("edge cases")
def _():
    expect_equal(top_by_notional([], 3), [], msg="top_by_notional([], 3)")
    expect_equal(top_by_notional([("A", 1, 1.0)], 5), ["A"], msg="n larger than the number of symbols")
```

#### Hint
Stage 2: first total per symbol in a dict, then sort the keys by their totals.

#### Hint
`sorted(totals, key=lambda s: totals[s], reverse=True)[:n]` ranks the symbols.
:::

::: exercise q7 code "Longest streak"
concepts: [loop.counter, iter.enumerate_zip]
reviews: [loop.accumulator]

Write `longest_streak(xs)` returning the length of the longest run of **equal consecutive** items (0 for an empty list). `[1, 1, 2, 2, 2, 1]` gives `3`.

```python starter
def longest_streak(xs):
    ...
```

```python solution
def longest_streak(xs):
    best = 0
    run = 0
    previous = None
    for x in xs:
        if run > 0 and x == previous:
            run += 1
        else:
            run = 1
        previous = x
        if run > best:
            best = run
    return best
```

```python tests
@test("example", visible=True)
def _():
    expect_equal(longest_streak([1, 1, 2, 2, 2, 1]), 3, msg="longest_streak([1, 1, 2, 2, 2, 1])")

@test("edge cases")
def _():
    expect_equal(longest_streak([]), 0, msg="longest_streak([])")
    expect_equal(longest_streak([7]), 1, msg="longest_streak([7])")
    expect_equal(longest_streak([1, 2, 3]), 1, msg="longest_streak([1, 2, 3])")
    expect_equal(longest_streak(["a", "a", "a"]), 3, msg="longest_streak(['a', 'a', 'a'])")
```

#### Hint
Stage 1 loop patterns: keep the length of the current run and the best run so far.

#### Hint
When an item equals the previous one, extend the run; otherwise start again at 1.
:::

::: exercise q8 fix "The n = 0 surprise"
concepts: [debug.offbyone, list.slice]

`last_n(xs, n)` should return the last `n` items of `xs`. It works... except for `n = 0`, where it returns the **whole list**. Find out why and fix it.

```python starter
def last_n(xs, n):
    return xs[-n:]
```

```python solution
def last_n(xs, n):
    if n == 0:
        return []
    return xs[-n:]
```

```python tests
@test("usual cases", visible=True)
def _():
    expect_equal(last_n([1, 2, 3, 4], 2), [3, 4], msg="last_n([1, 2, 3, 4], 2)")
    expect_equal(last_n([1, 2, 3], 3), [1, 2, 3], msg="last_n([1, 2, 3], 3)")

@test("zero and too many")
def _():
    expect_equal(last_n([1, 2, 3], 0), [], msg="last_n([1, 2, 3], 0)")
    expect_equal(last_n([1, 2], 5), [1, 2], msg="last_n([1, 2], 5)")
    expect_equal(last_n([], 0), [], msg="last_n([], 0)")
```

#### Hint
Lesson 3: shrink the failing input. What is `-0` as a slice start?

#### Hint
`xs[-0:]` is `xs[0:]`, the entire list. Handle `n == 0` separately (or slice from `len(xs) - n`, clamped at 0).
:::

::: exercise q9 mcq "Reading a traceback"
concepts: [err.traceback]

```text
Traceback (most recent call last):
  File "main.py", line 20, in <module>
    run()
  File "main.py", line 15, in run
    print(best_price(book))
  File "main.py", line 8, in best_price
    return max(book["bids"])
ValueError: max() arg is an empty sequence
```

What happened?

- [ ] `run` has a typo on line 15.
  > Line 15 only *calls* `best_price`. The error is raised deeper.
- [x] `best_price` called `max` on an empty list of bids (line 8), because the book had no bids.
  > Right: the bottom line names the error and the line above it shows where; the empty list is the cause.
- [ ] `book` is missing the key `"bids"`.
  > That would be a `KeyError`, not a `ValueError`.
- [ ] `print` can't print the result of `max`.
  > `print` never got a value: the crash happened first.

#### Hint
Read bottom-up: error type and message, then the deepest line.
:::

::: exercise q10 code "All different"
concepts: [prob.estimate, set.basic]
reviews: [random.seed, dict.get_count]
seeds: 5

Write `prob_all_different(n_dice, trials, seed)`: seed once, then estimate the probability that `n_dice` rolled dice all show **different** values (use a set). For 3 dice the exact value is $6\cdot5\cdot4/216 \approx 0.5556$.

```python starter
import random

def prob_all_different(n_dice, trials, seed):
    ...
```

```python solution
import random

def prob_all_different(n_dice, trials, seed):
    random.seed(seed)
    hits = 0
    for _ in range(trials):
        rolls = [random.randint(1, 6) for _ in range(n_dice)]
        if len(set(rolls)) == n_dice:
            hits += 1
    return hits / trials
```

```python tests
@test("returns a fraction", visible=True)
def _():
    p = prob_all_different(3, 500, 1)
    expect(isinstance(p, float) and 0 <= p <= 1, f"Got {p!r}.")

@test("close to the exact value for 3 dice")
def _():
    n = 8000
    p = 120 / 216
    est = prob_all_different(3, n, 2)
    expect(abs(est - p) < 4.5 * (p * (1 - p) / n) ** 0.5, f"Estimated {est:.4f}; the exact value is {p:.4f}.")

@test("7 dice can never all differ; 1 die always does; reproducible")
def _():
    expect_equal(prob_all_different(7, 300, 1), 0.0, msg="prob_all_different(7, 300, 1)")
    expect_equal(prob_all_different(1, 300, 1), 1.0, msg="prob_all_different(1, 300, 1)")
    expect_equal(prob_all_different(3, 400, 5), prob_all_different(3, 400, 5), msg="same seed")
```

#### Hint
Stages 1–2: for each trial, roll `n_dice` times, put them in a set, and compare the set's size with `n_dice`.

#### Hint
Seed once at the start of the function, not inside the trial loop.
:::

## Done?

If you got most of these without hints, you're ready for Stage 4 (functions and the standard library).
