---
id: s01-l09
title: while loops
minutes: 25
concepts: [loop.while]
---

## Repeating until a condition fails

A `while` loop repeats its block **as long as** its condition is true:

```python run
balance = 1000
years = 0
while balance < 2000:
    balance *= 1.07
    years += 1
print(years, round(balance, 2))
```

Each pass through the block is an **iteration**. Before every iteration Python re-checks the
condition; once it's false, the program continues after the loop.

Something inside the loop **must** eventually make the condition false. If not, you get an
**infinite loop**: the program never finishes. If that happens, press **■ Stop** (or wait for
the time limit) and look at what your loop changes.

::: exercise ex1 code "How long to double?"
concepts: [loop.while]
reviews: [vars.augmented, market.compound]

Write `years_to_double(rate)` that returns how many **whole years** it takes for money growing
at `rate` per year (compounded yearly) to **at least double**. Simulate it with a `while` loop;
don't use logarithms.

For example at 10% a year: after 7 years you have 1.95×, after 8 years 2.14×, so the answer is `8`.

> 📈 Traders estimate this with the **rule of 72**: doubling time ≈ 72 / (rate in %). At 10%
> that's 7.2 years. Compare your exact answers with it.

```python starter
def years_to_double(rate):
    value = 1.0
    years = 0
    # while value is less than 2: grow it by one year and count the year
    ...
    return years
```

```python solution
def years_to_double(rate):
    value = 1.0
    years = 0
    while value < 2:
        value *= 1 + rate
        years += 1
    return years
```

```python tests
@test("10% a year doubles in 8 years", visible=True)
def _():
    expect_equal(years_to_double(0.10), 8, msg="years_to_double(0.10)")

@test("other rates")
def _():
    for r, want in [(0.07, 11), (0.05, 15), (0.5, 2), (1.0, 1), (0.01, 70)]:
        expect_equal(years_to_double(r), want, msg=f"years_to_double({r})")

@test("uses a while loop")
def _():
    expect_uses("while")
```

#### Hint
The loop condition is "still less than double": `while value < 2:`. Inside, two things change:
the value grows, and the year count goes up by one.

#### Hint
`value *= 1 + rate` and `years += 1`.
:::

::: exercise ex2 fix "The countdown never ends"
concepts: [loop.while]
timeout: 3

`count_down(n)` should print `n`, `n−1`, …, `1`, then `Lift off!`. Press **Run** and watch
what happens (then press Stop). Find the problem and fix it.

```python starter
def count_down(n):
    while n > 0:
        print(n)
    print("Lift off!")

count_down(3)
```

```python solution
def count_down(n):
    while n > 0:
        print(n)
        n -= 1
    print("Lift off!")

count_down(3)
```

```python tests
@test("count_down(3) prints 3, 2, 1, Lift off!", visible=True)
def _():
    expect_output(output_of(count_down, 3), "3\n2\n1\nLift off!")

@test("count_down(0) just lifts off")
def _():
    expect_output(output_of(count_down, 0), "Lift off!")
```

#### Hint
For the loop to end, `n > 0` must eventually become false. Does anything inside the loop change `n`?

#### Hint
Add one line inside the loop, after the print, that makes `n` smaller.
:::

::: exercise ex3 code "Collatz steps"
concepts: [loop.while]
reviews: [arith.intdiv_mod, if.basic]

The **Collatz** rule: if `n` is even, halve it; if it's odd, replace it with `3n + 1`. Nobody
has proved that you always reach 1, but nobody has found a number that doesn't.

Write `collatz_steps(n)` that returns how many steps it takes to reach 1.
For example 6 → 3 → 10 → 5 → 16 → 8 → 4 → 2 → 1 is **8** steps.

```python starter
def collatz_steps(n):
    steps = 0
    ...
```

```python solution
def collatz_steps(n):
    steps = 0
    while n != 1:
        if n % 2 == 0:
            n = n // 2
        else:
            n = 3 * n + 1
        steps += 1
    return steps
```

```python tests
@test("collatz_steps(6) is 8", visible=True)
def _():
    expect_equal(collatz_steps(6), 8, msg="collatz_steps(6)")

@test("1 needs no steps")
def _():
    expect_equal(collatz_steps(1), 0, msg="collatz_steps(1)")

@test("27 takes a famous 111 steps")
def _():
    expect_equal(collatz_steps(27), 111, msg="collatz_steps(27)")

@test("returns an int")
def _():
    expect(isinstance(collatz_steps(7), int), "Return the number of steps as a whole number. Did `/` sneak in? Use `//`.")
```

#### Hint
Loop while `n` isn't 1. Inside, use `if`/`else` on `n % 2` to apply the rule, then count the step.

#### Hint
Halve with `n // 2`, not `n / 2`: `/` would turn `n` into a float.
:::

## Iterating towards an answer

Many numerical methods improve a guess repeatedly until it stops changing. **Newton's method**
for $\sqrt{a}$ replaces a guess $x$ with $\frac{1}{2}\left(x + \frac{a}{x}\right)$, which
roughly doubles the number of correct digits each time.

`abs(x)` gives the absolute value $|x|$, which is handy for "how much did it change?".

::: exercise ex4 code "Newton's square root"
concepts: [loop.while]
reviews: [arith.ops, vars.assign]

Write `newton_sqrt(a)` for `a > 0`. Start with the guess `x = a`, then keep applying
$x \leftarrow \frac{1}{2}\left(x + \frac{a}{x}\right)$ **until the change between two guesses
is smaller than `1e-12`**. Return the final guess. Don't use `math.sqrt` or `** 0.5`.

```python starter
def newton_sqrt(a):
    x = a
    change = 1.0
    # while the change is bigger than 1e-12:
    #     compute the next guess, measure how much it changed, then move on to it
    return x
```

```python solution
def newton_sqrt(a):
    x = a
    change = 1.0
    while change > 1e-12:
        new_x = (x + a / x) / 2
        change = abs(new_x - x)
        x = new_x
    return x
```

```python tests
import math
@test("newton_sqrt(9) ≈ 3", visible=True)
def _():
    expect_close(newton_sqrt(9), 3, rel=1e-12, msg="newton_sqrt(9)")

@test("other values")
def _():
    for a in [2, 0.25, 12345, 1e-4]:
        expect_close(newton_sqrt(a), math.sqrt(a), rel=1e-10, msg=f"newton_sqrt({a})")

@test("no shortcuts")
def _():
    expect(not calls("math.sqrt") and "** 0.5" not in source() and "**0.5" not in source(), "Use Newton's iteration, not sqrt or ** 0.5.")
```

#### Hint
You need the new guess in a separate variable for a moment, so you can compare it with the old one.

#### Hint
`new_x = (x + a / x) / 2`, then `change = abs(new_x - x)`, then `x = new_x`.
:::

::: exercise ex5 code "Bisection"
concepts: [loop.while]
reviews: [if.basic, bool.compare]
optional: true

The function $f(x) = x^3 - 2x - 5$ has a root between 2 and 3 ($f(2) < 0 < f(3)$).
**Bisection** finds it: look at the midpoint `m`; if $f$ changes sign between `lo` and `m`,
the root is in `[lo, m]`, otherwise it's in `[m, hi]`. Halve the interval until it's narrower
than `1e-10`, then return the midpoint.

Write `bisect_root(lo, hi)`. (`f` is given.)

```python starter
def f(x):
    return x**3 - 2*x - 5

def bisect_root(lo, hi):
    ...
```

```python solution
def f(x):
    return x**3 - 2*x - 5

def bisect_root(lo, hi):
    while hi - lo > 1e-10:
        m = (lo + hi) / 2
        if f(lo) * f(m) <= 0:
            hi = m
        else:
            lo = m
    return (lo + hi) / 2
```

```python tests
@test("finds the root of x³ − 2x − 5")
def _():
    r = bisect_root(2, 3)
    expect(abs(f(r)) < 1e-8, f"f({r}) = {f(r)}, which isn't close to 0.")
    expect_close(r, 2.0945514815423265, abs=1e-9, msg="bisect_root(2, 3)")

@test("works with a wider starting interval")
def _():
    expect_close(bisect_root(0, 10), 2.0945514815423265, abs=1e-9, msg="bisect_root(0, 10)")
```

#### Hint
"$f$ changes sign between `lo` and `m`" is the same as `f(lo) * f(m) <= 0`.

#### Hint
Loop `while hi - lo > 1e-10`; move either `hi` or `lo` to the midpoint each time.
:::

## Recap

- `while condition:` repeats while the condition is true, re-checking it before each iteration.
- Something in the loop must eventually make the condition false, or it never ends (use ■ Stop).
- Typical shapes: count until a target is reached; iterate until the change is tiny.
- `abs(x)` is $|x|$.
