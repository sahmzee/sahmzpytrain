---
id: s03-l06
title: assert and invariants
minutes: 20
concepts: [exc.assert]
---

## Checking your own assumptions

An **invariant** is something that must *always* be true if your code is correct: "the position never exceeds
the limit", "probabilities sum to 1". `assert` checks one and crashes with an `AssertionError` if it fails:

```python run
def mean(xs):
    assert len(xs) > 0, "mean of an empty list"
    return sum(xs) / len(xs)

print(mean([1, 2, 3]))
```

**`assert` vs `raise`:**
- `raise` is for **bad input from outside** (users, files, other people's code): expected failures you report cleanly.
- `assert` is for **"this can't happen"** inside your own logic: a failed assert means *you* have a bug.

Careful: `assert (condition, "message")`, with brackets around both, is a **non-empty tuple**, which is always
true, so it never fails.

> 📈 **Market note: risk limits.** A trading system has hard **limits**, such as the largest position it may hold.
> Checking invariants after every trade catches bugs before they cost money.

::: exercise ex1 code "A position tracker with an invariant"
concepts: [exc.assert, market.position]
reviews: [iter.for_each]

Write `apply_trades(trades, limit)` that starts at position 0, adds each signed quantity in turn, and returns the final
position. After **every** trade, `assert abs(position) <= limit` with a helpful message.

```python starter
def apply_trades(trades, limit):
    position = 0
    ...
    return position
```

```python solution
def apply_trades(trades, limit):
    position = 0
    for t in trades:
        position += t
        assert abs(position) <= limit, f"position {position} breaches limit {limit}"
    return position
```

```python tests
@test("within the limit", visible=True)
def _():
    expect_equal(apply_trades([50, -20, 30], 100), 60, msg="apply_trades([50, -20, 30], 100)")
    expect_equal(apply_trades([], 10), 0, msg="apply_trades([], 10)")

@test("breaches raise AssertionError")
def _():
    expect_raises(AssertionError, apply_trades, [60, 60], 100)
    expect_raises(AssertionError, apply_trades, [-150], 100)

@test("short positions count too, and exactly the limit is fine")
def _():
    expect_equal(apply_trades([-100], 100), -100, msg="apply_trades([-100], 100)")
    expect_raises(AssertionError, apply_trades, [-60, -50], 100)

@test("the message mentions the position")
def _():
    try:
        apply_trades([500], 100)
    except AssertionError as e:
        expect("500" in str(e), f"The assertion message {str(e)!r} should mention the offending position (500).")
    else:
        fail("Expected an AssertionError.")
```

#### Hint
Update the position inside a loop, and run the check straight after each update.

#### Hint
`assert abs(position) <= limit, f"..."`. `abs` handles short positions too.
:::

::: exercise ex2 mcq "assert or raise?"
concepts: [exc.assert, exc.raise]

Which situation should use `raise ValueError(...)` rather than `assert`?

- [x] A user types `-5` as an order quantity.
  > Yes: bad outside input is expected, and must be reported cleanly (asserts can be switched off).
- [ ] After your own `normalise` function, the weights should always add up to 1.
  > That's an internal invariant: an `assert` fits.
- [ ] A helper that you wrote promises never to return a negative index.
  > Also internal: an `assert` documents and checks the promise.
- [ ] Inside a loop you "know" the list isn't empty because you filled it yourself.
  > An internal assumption: `assert` is fine.

#### Hint
Who could cause the problem: the outside world, or only a bug in your own code?
:::

::: exercise ex3 fix "An assertion that never fires"
concepts: [exc.assert, err.common]

`safe_sqrt(x)` should crash with an `AssertionError` for negative `x`, but the assertion never fires. Find out
why, and fix it.

```python starter
def safe_sqrt(x):
    assert (x >= 0, "x must be non-negative")
    return x ** 0.5
```

```python solution
def safe_sqrt(x):
    assert x >= 0, "x must be non-negative"
    return x ** 0.5
```

```python tests
@test("valid input", visible=True)
def _():
    expect_close(safe_sqrt(9), 3.0, msg="safe_sqrt(9)")
    expect_close(safe_sqrt(0), 0.0, msg="safe_sqrt(0)")

@test("negative input raises AssertionError")
def _():
    expect_raises(AssertionError, safe_sqrt, -4)
```

#### Hint
A non-empty tuple is always "true". What did the brackets turn the condition and message into?

#### Hint
Remove the brackets: `assert condition, message`.
:::

## Recap
- `assert cond, message` checks an invariant; failure means a bug in *your* code.
- Use `raise` for bad outside input.
- `assert (cond, msg)` with brackets is always true: don't.
