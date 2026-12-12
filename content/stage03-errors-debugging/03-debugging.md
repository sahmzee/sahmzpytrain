---
id: s03-l03
title: Debugging strategy
minutes: 30
concepts: [debug.strategy, debug.offbyone]
---

## The hardest bugs don't crash

A crash is a gift: Python tells you where. The nasty bug gives a **wrong answer** with no error. A method:

1. **Reproduce** it reliably, with the same input every time (a fixed seed!).
2. **Shrink** it: find the *smallest* input that still goes wrong.
3. **Hypothesise**: what must be happening for that output?
4. **Test the hypothesis**: `print` the intermediate values, or check one step by hand.
5. **Fix one thing**, then re-run everything.

Print-tracing is the most useful tool in your kit:

```python run
total = 0
for k in range(1, 4):
    total += k
    print("k =", k, "total =", total)   # watch the values change
```

**Off-by-one errors** are the most common wrong-answer bug: loops that run once too few or too many, slices
and ranges that exclude the end. When something is "nearly right", check the boundaries first.

::: exercise ex1 fix "Wrong answer, no error"
concepts: [debug.strategy, market.drawdown]
reviews: [iter.for_each]

`max_drawdown(prices)` should return the largest fall from a previous peak
(`[100, 120, 90, 110, 80]` → `40`). It runs without error but returns the wrong number. Trace it with `print`
to find out why, then fix it.

```python starter
def max_drawdown(prices):
    peak = prices[0]
    worst = 0
    for p in prices:
        drawdown = peak - p
        if drawdown > worst:
            worst = drawdown
        peak = p
    return worst
```

```python solution
def max_drawdown(prices):
    peak = prices[0]
    worst = 0
    for p in prices:
        if p > peak:
            peak = p
        drawdown = peak - p
        if drawdown > worst:
            worst = drawdown
    return worst
```

```python tests
@test("the example", visible=True)
def _():
    expect_equal(max_drawdown([100, 120, 90, 110, 80]), 40, msg="max_drawdown([100, 120, 90, 110, 80])")

@test("a slow decline")
def _():
    expect_equal(max_drawdown([10, 9, 8, 7]), 3, msg="max_drawdown([10, 9, 8, 7])")

@test("rising and flat series have no drawdown")
def _():
    expect_equal(max_drawdown([1, 2, 3]), 0, msg="max_drawdown([1, 2, 3])")
    expect_equal(max_drawdown([5]), 0, msg="max_drawdown([5])")
```

#### Hint
Add `print(p, peak, drawdown)` inside the loop and run it on `[10, 9, 8, 7]`. What *should* `peak` be on each line?

#### Hint
`peak` should be the **highest** price seen so far. What does `peak = p` do instead?
:::

::: exercise ex2 code "Shrink the failing input"
concepts: [debug.strategy]
reviews: [list.slice]

`is_sorted_buggy(xs)` is meant to say whether a list is in non-decreasing order, but it's wrong for some lists
(try it in the Playground or with `print`). Write `minimal_failing_input()` returning the **shortest** list
for which it gives the wrong answer, so the bug can be reported.

```python starter
def is_sorted_buggy(xs):
    for a, b in zip(xs, xs[1:]):
        if a >= b:
            return False
    return True

def minimal_failing_input():
    ...
```

```python solution
def is_sorted_buggy(xs):
    for a, b in zip(xs, xs[1:]):
        if a >= b:
            return False
    return True

def minimal_failing_input():
    return [1, 1]
```

```python tests
def _buggy(xs):
    for a, b in zip(xs, xs[1:]):
        if a >= b:
            return False
    return True

def _correct(xs):
    return all(a <= b for a, b in zip(xs, xs[1:]))

@test("it is a list that really fails", visible=True)
def _():
    r = minimal_failing_input()
    expect(isinstance(r, list), "Return a list.")
    expect(_buggy(r) != _correct(r), f"is_sorted_buggy({r}) gives the right answer here, so it isn't a failing input.")

@test("and it is as short as possible")
def _():
    r = minimal_failing_input()
    expect(_buggy(r) != _correct(r), "That list doesn't make the function fail.")
    expect(len(r) == 2, f"Your failing input has {len(r)} items. Is there a shorter one that still fails?")
```

#### Hint
Try a few lists of length 2 and 3. What kind of pair does the function get wrong?

#### Hint
Look at the comparison: what happens when two neighbours are **equal**?
:::

::: exercise ex3 fix "Off by one in a moving window"
concepts: [debug.offbyone, list.slice]
reviews: [iter.enumerate_zip]

`window_sums(xs, k)` should return the sum of every run of `k` consecutive items:
`window_sums([1, 2, 3, 4], 2)` → `[3, 5, 7]`. It misses the last window. Fix it.

```python starter
def window_sums(xs, k):
    sums = []
    for i in range(len(xs) - k):
        sums.append(sum(xs[i:i + k]))
    return sums
```

```python solution
def window_sums(xs, k):
    sums = []
    for i in range(len(xs) - k + 1):
        sums.append(sum(xs[i:i + k]))
    return sums
```

```python tests
@test("the example", visible=True)
def _():
    expect_equal(window_sums([1, 2, 3, 4], 2), [3, 5, 7], msg="window_sums([1, 2, 3, 4], 2)")

@test("other window sizes")
def _():
    expect_equal(window_sums([1, 2, 3, 4], 4), [10], msg="window_sums([1, 2, 3, 4], 4)")
    expect_equal(window_sums([5, 5, 5], 1), [5, 5, 5], msg="window_sums([5, 5, 5], 1)")
    expect_equal(window_sums([1, 2], 3), [], msg="window_sums([1, 2], 3)")
```

#### Hint
For 4 items and `k = 2` there are 3 windows. How many values does `range(len(xs) - k)` give?

#### Hint
Count the windows: `len(xs) - k + 1`.
:::

## Recap
- Reproduce → shrink → hypothesise → test → fix one thing.
- `print` intermediate values to *see* what the code is doing.
- For "almost right" results, check the boundaries: first, last, empty, equal.
