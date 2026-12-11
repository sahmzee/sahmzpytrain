---
id: s01-l10
title: for loops and range
minutes: 25
concepts: [loop.for_range, loop.accumulator]
---

## Doing something a known number of times

When you know in advance how many times to repeat, use a `for` loop with `range`:

```python run
for i in range(5):
    print("iteration", i)
```

`range(5)` produces 0, 1, 2, 3, 4: **five** numbers, starting at 0 and stopping *before* 5.
The loop variable (`i` here) takes each value in turn.

| Call | Numbers |
|---|---|
| `range(5)` | 0, 1, 2, 3, 4 |
| `range(2, 6)` | 2, 3, 4, 5 |
| `range(1, 10, 3)` | 1, 4, 7 |
| `range(5, 0, -1)` | 5, 4, 3, 2, 1 |

The stop value is never included. That's why `range(1, n + 1)` is the usual way to get
1, 2, …, n.

::: exercise ex1 predict "What does range produce?"
concepts: [loop.for_range]
reviews: [print.sep_end]

What does this print?

```python snippet
for i in range(3):
    print(i, end=" ")
print()
for i in range(2, 11, 3):
    print(i, end=" ")
print()
for i in range(4, 0, -2):
    print(i * i)
```

#### Hint
`end=" "` keeps printing on the same line; the empty `print()` then ends the line. The stop
value is never included.
:::

## The accumulator pattern

To sum or multiply many things, start a variable at the neutral value (0 for sums, 1 for
products) and update it on every iteration:

```python run
total = 0
for k in range(1, 101):
    total += k
print(total)     # Gauss's 5050
```

::: exercise ex2 code "Factorial"
concepts: [loop.accumulator, loop.for_range]
reviews: [func.return]

Write `factorial(n)` that returns $n! = 1 \times 2 \times \cdots \times n$ using a `for` loop.
By convention $0! = 1$.

```python starter
def factorial(n):
    result = 1
    ...
    return result
```

```python solution
def factorial(n):
    result = 1
    for k in range(1, n + 1):
        result *= k
    return result
```

```python tests
@test("factorial(5) is 120", visible=True)
def _():
    expect_equal(factorial(5), 120, msg="factorial(5)")

@test("0! and 1! are 1")
def _():
    expect_equal(factorial(0), 1, msg="factorial(0)")
    expect_equal(factorial(1), 1, msg="factorial(1)")

@test("large values are exact")
def _():
    import math
    expect_equal(factorial(25), math.factorial(25), msg="factorial(25)")

@test("uses a for loop (not math.factorial)")
def _():
    expect_uses("for")
    expect(not calls("math.factorial"), "Write the loop yourself.")
```

#### Hint
Multiply `result` by each of 1, 2, …, n in turn. Which `range` gives exactly those numbers?

#### Hint
`for k in range(1, n + 1): result *= k`. For n = 0 the loop runs zero times and 1 is returned.
:::

::: exercise ex3 code "The Basel problem"
concepts: [loop.accumulator, loop.for_range]
reviews: [math.module]

Euler proved that $\sum_{k=1}^{\infty} \frac{1}{k^2} = \frac{\pi^2}{6}$. Write
`partial_sum(n)` that returns $\sum_{k=1}^{n} \frac{1}{k^2}$.

Then, out of curiosity, compare `partial_sum(1000)` with `math.pi**2 / 6` using Run. The
error is about $1/n$.

```python starter
def partial_sum(n):
    ...
```

```python solution
def partial_sum(n):
    total = 0
    for k in range(1, n + 1):
        total += 1 / k**2
    return total
```

```python tests
import math
@test("partial_sum(1) is 1", visible=True)
def _():
    expect_close(partial_sum(1), 1.0, msg="partial_sum(1)")

@test("partial_sum(3) is 1 + 1/4 + 1/9")
def _():
    expect_close(partial_sum(3), 1 + 1/4 + 1/9, msg="partial_sum(3)")

@test("approaches π²/6")
def _():
    s = partial_sum(10000)
    expect(abs(s - math.pi**2 / 6) < 2e-4, f"partial_sum(10000) = {s} should be within 0.0002 of π²/6.")

@test("partial_sum(0) is 0")
def _():
    expect_close(partial_sum(0), 0, msg="partial_sum(0)")
```

#### Hint
An accumulator starting at 0; add `1 / k**2` for each k from 1 to n.

#### Hint
`range(1, n + 1)`, because k starts at 1 (dividing by 0 would crash).
:::

::: exercise ex4 code "Interest table"
concepts: [loop.for_range]
reviews: [str.format_spec, market.compound]

Write `interest_table(principal, rate, years)` that **prints** one line per year showing the
balance at the end of that year, formatted with thousands separators and 2 decimals:

```text
Year 1: 1,040.00
Year 2: 1,081.60
Year 3: 1,124.86
```

(That's `interest_table(1000, 0.04, 3)`.) It doesn't need to return anything.

```python starter
def interest_table(principal, rate, years):
    ...
```

```python solution
def interest_table(principal, rate, years):
    balance = principal
    for year in range(1, years + 1):
        balance *= 1 + rate
        print(f"Year {year}: {balance:,.2f}")
```

```python tests
@test("interest_table(1000, 0.04, 3)", visible=True)
def _():
    expect_output(output_of(interest_table, 1000, 0.04, 3), "Year 1: 1,040.00\nYear 2: 1,081.60\nYear 3: 1,124.86")

@test("a bigger table")
def _():
    lines = output_of(interest_table, 25000, 0.1, 10).strip().split("\n")
    expect(len(lines) == 10, f"Expected 10 lines, got {len(lines)}.")
    expect_equal(lines[-1], f"Year 10: {25000 * 1.1**10:,.2f}", msg="Last line")

@test("zero years prints nothing")
def _():
    expect_output(output_of(interest_table, 1000, 0.05, 0), "")
```

#### Hint
Keep a `balance` that grows each year inside the loop; print it in the loop too.

#### Hint
The format spec for "thousands separators, 2 decimals" is `:,.2f`.
:::

::: exercise ex5 code "π from an alternating series"
concepts: [loop.accumulator]
reviews: [arith.power]
optional: true

Leibniz: $\pi = 4\left(1 - \frac{1}{3} + \frac{1}{5} - \frac{1}{7} + \cdots\right)
= 4\sum_{k=0}^{\infty} \frac{(-1)^k}{2k+1}$.

Write `leibniz_pi(n)` that returns 4 times the sum of the first `n` terms ($k = 0, …, n-1$).
How many terms do you need for 3 correct decimals? (Try it with Run.)

```python starter
def leibniz_pi(n):
    ...
```

```python solution
def leibniz_pi(n):
    total = 0
    for k in range(n):
        total += (-1) ** k / (2 * k + 1)
    return 4 * total
```

```python tests
import math
@test("first terms")
def _():
    expect_close(leibniz_pi(1), 4.0, msg="leibniz_pi(1)")
    expect_close(leibniz_pi(2), 4 * (1 - 1/3), msg="leibniz_pi(2)")

@test("converges to π")
def _():
    expect(abs(leibniz_pi(10000) - math.pi) < 2e-4, "leibniz_pi(10000) should be within 0.0002 of π.")
```

#### Hint
`(-1) ** k` alternates between 1 and −1. Mind the brackets: `-1 ** k` is `-(1 ** k)`!

#### Hint
`range(n)` gives k = 0, …, n − 1.
:::

## Recap

- `for i in range(...)` repeats a known number of times; the stop value is excluded.
- `range(1, n + 1)` gives 1…n; a third argument is the step (can be negative).
- Accumulator: start at 0 (sums) or 1 (products), update in the loop, use after the loop.
- Use `while` when you don't know how many iterations you'll need; `for` when you do.
