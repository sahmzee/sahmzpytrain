---
id: s01-check
title: "Checkpoint 1: foundations"
minutes: 30
kind: checkpoint
concepts: [func.def, loop.for_range, loop.while, if.elif, prob.estimate]
---

## Before you move on

Ten mixed questions on everything in Stage 1. Nothing here is new: if one stumps you, the hint
says which lesson to look back at. Try each one **without** hints first. That's the point
of a checkpoint.

::: exercise q1 predict "Integer arithmetic"
concepts: [arith.intdiv_mod, arith.precedence]

What does this print?

```python snippet
print(17 // 5, 17 % 5, -7 // 2)
print(2 + 3 * 4 ** 2 / 8)
```

#### Hint
Lesson 2 (Numbers): `//` rounds **down** (towards −∞), and `**` binds tightest.
:::

::: exercise q2 code "Mid-price in ticks"
concepts: [func.def, func.return, arith.ops]

A price is quoted in pence. Write `mid_in_ticks(bid, ask, tick)` that returns the mid-price
`(bid + ask) / 2` expressed as a number of ticks, i.e. the mid divided by `tick`.
For example `mid_in_ticks(100, 102, 0.5)` is `202.0`.

```python starter
def mid_in_ticks(bid, ask, tick):
    ...
```

```python solution
def mid_in_ticks(bid, ask, tick):
    return (bid + ask) / 2 / tick
```

```python tests
@test("mid_in_ticks(100, 102, 0.5) is 202", visible=True)
def _():
    expect_close(mid_in_ticks(100, 102, 0.5), 202.0, msg="mid_in_ticks(100, 102, 0.5)")

@test("other quotes")
def _():
    expect_close(mid_in_ticks(99.5, 99.75, 0.25), 398.5, msg="mid_in_ticks(99.5, 99.75, 0.25)")
    expect_close(mid_in_ticks(10, 10, 1), 10.0, msg="mid_in_ticks(10, 10, 1)")
```

#### Hint
Lessons 4 (Functions I) and 2 (precedence). Brackets matter: what does `bid + ask / 2` compute?

#### Hint
Compute the mid first, then divide by the tick.
:::

::: exercise q3 mcq "print or return?"
concepts: [func.return_vs_print]

`def f(x): print(x * 2)` is defined. What is the value of `y` after `y = f(5)`?

- [ ] `10`
  > `f` *prints* 10, but printing doesn't hand a value back to the caller.
- [x] `None`
  > Right: a function with no `return` returns `None`. The 10 only appeared on the screen.
- [ ] `"10"`
  > `print` doesn't return text either; it writes to the screen and returns `None`.
- [ ] It's an error.
  > No error: Python happily stores `None` in `y`.

#### Hint
Lesson 4 (Functions I): the difference between `print` and `return`.
:::

::: exercise q4 code "Classify a return"
concepts: [if.elif, bool.compare]
reviews: [market.price_return]

Write `label_move(old, new)` that computes the simple return `(new - old) / old` and returns:

- `"big up"` if the return is above +5%,
- `"big down"` if it is below −5%,
- `"flat"` if it is exactly 0,
- `"small"` otherwise.

```python starter
def label_move(old, new):
    ...
```

```python solution
def label_move(old, new):
    r = (new - old) / old
    if r > 0.05:
        return "big up"
    elif r < -0.05:
        return "big down"
    elif r == 0:
        return "flat"
    else:
        return "small"
```

```python tests
@test("examples", visible=True)
def _():
    expect_equal(label_move(100, 110), "big up", msg="label_move(100, 110)")
    expect_equal(label_move(100, 90), "big down", msg="label_move(100, 90)")

@test("flat and small moves")
def _():
    expect_equal(label_move(50, 50), "flat", msg="label_move(50, 50)")
    expect_equal(label_move(100, 103), "small", msg="label_move(100, 103)")
    expect_equal(label_move(100, 97), "small", msg="label_move(100, 97)")

@test("exactly ±5% is not big")
def _():
    expect_equal(label_move(100, 105), "small", msg="label_move(100, 105)")
    expect_equal(label_move(200, 190), "small", msg="label_move(200, 190)")
```

#### Hint
Lesson 7 (if/elif/else). Compute the return once, store it, then test it.

#### Hint
"Above" means `>`, not `>=`: a 5% move exactly is "small".
:::

::: exercise q5 predict "Truthiness and scope"
concepts: [bool.truthiness, func.scope]

What does this print?

```python snippet
x = 5
def g():
    x = 0
    return x or "empty"
print(g(), x)
print(bool(""), bool("0"), 0 == 0.0)
```

#### Hint
Lessons 6 (Booleans) and 8 (Functions II): `or` returns one of its operands, and assigning
inside a function creates a *local* variable.
:::

::: exercise q6 fix "Average of the first n odd numbers"
concepts: [loop.accumulator, loop.for_range]

`mean_of_odds(n)` should return the average of the first `n` odd numbers 1, 3, 5, …
(which is exactly `n`, try proving it!). There are **two bugs**.

```python starter
def mean_of_odds(n):
    total = 0
    for k in range(1, n):
        total = 2 * k - 1
    return total / n
```

```python solution
def mean_of_odds(n):
    total = 0
    for k in range(1, n + 1):
        total += 2 * k - 1
    return total / n
```

```python tests
@test("mean_of_odds(3) is 3", visible=True)
def _():
    expect_close(mean_of_odds(3), 3.0, msg="mean_of_odds(3)")

@test("works for other n")
def _():
    for n in [1, 2, 10, 57]:
        expect_close(mean_of_odds(n), float(n), msg=f"mean_of_odds({n})")
```

#### Hint
Lesson 10 (for/range): which numbers does `range(1, n)` produce? And is `total` really *accumulating*?

#### Hint
One bug is in the `range`, the other is `=` where you meant `+=`.
:::

::: exercise q7 code "Half-life"
concepts: [loop.while]
reviews: [vars.augmented]

A position loses `rate` of its value every day (e.g. `rate = 0.1` means 10% a day). Write
`days_to_halve(rate)` that returns the number of whole days until the value is **at most half**
of where it started.

```python starter
def days_to_halve(rate):
    ...
```

```python solution
def days_to_halve(rate):
    value = 1.0
    days = 0
    while value > 0.5:
        value *= 1 - rate
        days += 1
    return days
```

```python tests
@test("10% a day halves in 7 days", visible=True)
def _():
    expect_equal(days_to_halve(0.1), 7, msg="days_to_halve(0.1)")

@test("other rates")
def _():
    for r, want in [(0.5, 1), (0.01, 69), (0.2, 4), (0.6, 1)]:
        expect_equal(days_to_halve(r), want, msg=f"days_to_halve({r})")
```

#### Hint
Lesson 9 (while): the "How long to double?" exercise, in reverse.

#### Hint
Loop while the value is still **above** 0.5, shrinking it by `1 - rate` each day.
:::

::: exercise q8 code "Sum of digits"
concepts: [arith.intdiv_mod, loop.while]

Write `digit_sum(n)` for a whole number `n ≥ 0` that returns the sum of its digits, using
`%` and `//` (no strings). `digit_sum(4096)` is 4 + 0 + 9 + 6 = 19.

```python starter
def digit_sum(n):
    ...
```

```python solution
def digit_sum(n):
    total = 0
    while n > 0:
        total += n % 10
        n //= 10
    return total
```

```python tests
@test("digit_sum(4096) is 19", visible=True)
def _():
    expect_equal(digit_sum(4096), 19, msg="digit_sum(4096)")

@test("edge cases")
def _():
    expect_equal(digit_sum(0), 0, msg="digit_sum(0)")
    expect_equal(digit_sum(7), 7, msg="digit_sum(7)")
    expect_equal(digit_sum(10**12), 1, msg="digit_sum(10**12)")

@test("no strings")
def _():
    expect(not calls("str"), "Do it with % and // rather than converting to a string.")
```

#### Hint
`n % 10` is the last digit; `n // 10` removes it. Lessons 2 and 9.

#### Hint
Repeat "add the last digit, then remove it" while `n` is still positive.
:::

::: exercise q9 code "Count the pairs"
concepts: [loop.nested, loop.counter]

Write `count_pairs(n, target)` that returns how many pairs `(i, j)` with
`1 ≤ i < j ≤ n` satisfy `i + j == target`.
For example `count_pairs(5, 6)` is 2: (1, 5) and (2, 4).

```python starter
def count_pairs(n, target):
    ...
```

```python solution
def count_pairs(n, target):
    count = 0
    for i in range(1, n + 1):
        for j in range(i + 1, n + 1):
            if i + j == target:
                count += 1
    return count
```

```python tests
@test("count_pairs(5, 6) is 2", visible=True)
def _():
    expect_equal(count_pairs(5, 6), 2, msg="count_pairs(5, 6)")

@test("no double counting, no (i, i)")
def _():
    expect_equal(count_pairs(4, 4), 1, msg="count_pairs(4, 4)")
    expect_equal(count_pairs(10, 11), 5, msg="count_pairs(10, 11)")

@test("impossible targets")
def _():
    expect_equal(count_pairs(3, 100), 0, msg="count_pairs(3, 100)")
    expect_equal(count_pairs(1, 2), 0, msg="count_pairs(1, 2)")
```

#### Hint
Lesson 11 (Loop patterns). The inner loop can start just after `i`, which avoids both
`(i, i)` and counting `(j, i)` again.

#### Hint
`for j in range(i + 1, n + 1):`
:::

::: exercise q10 code "Monte Carlo: two heads in a row"
concepts: [prob.estimate, random.basic]
reviews: [loop.counter]
seeds: 20

Write `prob_two_heads(trials)` that estimates the probability that **two** fair coin flips are
both heads by simulating `trials` pairs of flips. (The exact answer is ¼.)

```python starter
import random

def prob_two_heads(trials):
    ...
```

```python solution
import random

def prob_two_heads(trials):
    hits = 0
    for _ in range(trials):
        if random.random() < 0.5 and random.random() < 0.5:
            hits += 1
    return hits / trials
```

```python tests
@test("returns a fraction", visible=True)
def _():
    p = prob_two_heads(100)
    expect(isinstance(p, float) and 0 <= p <= 1, f"prob_two_heads(100) returned {p!r}.")

@test("close to 1/4")
def _():
    n = 20000
    p = prob_two_heads(n)
    expect(abs(p - 0.25) < 4.5 * (0.25 * 0.75 / n) ** 0.5, f"prob_two_heads({n}) = {p:.4f}; expected about 0.25.")
```

#### Hint
Lesson 12 (Randomness): count the trials where **both** flips are heads, then divide.

#### Hint
A flip is heads when `random.random() < 0.5`; you need two of them joined with `and`.
:::

## Done?

If you passed most of these without hints, you're ready for Stage 2. If not, revisit the
lessons named in the hints. The Review page will also bring these ideas back over the next
few weeks.
