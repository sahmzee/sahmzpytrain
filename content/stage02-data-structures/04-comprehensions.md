---
id: s02-l04
title: List comprehensions
minutes: 25
concepts: [comp.list]
---

## Building a list in one line

A loop that appends can be written as a **comprehension**:

```python run
squares = [x * x for x in range(6)]
odds = [x for x in range(10) if x % 2 == 1]
print(squares, odds)
```

Shape: `[expression for item in iterable if condition]`; the `if` part is optional.
They're great for short transformations and filters. If you need several statements or the line
gets long, use a normal loop.

::: exercise ex1 code "Squares of odd numbers"
concepts: [comp.list]
reviews: [arith.intdiv_mod]

Write `odd_squares(n)` returning the squares of the odd numbers below `n`, in a **single
comprehension**. `odd_squares(10)` is `[1, 9, 25, 49, 81]`.

```python starter
def odd_squares(n):
    ...
```

```python solution
def odd_squares(n):
    return [k * k for k in range(n) if k % 2 == 1]
```

```python tests
@test("example", visible=True)
def _():
    expect_equal(odd_squares(10), [1, 9, 25, 49, 81], msg="odd_squares(10)")

@test("edge cases")
def _():
    expect_equal(odd_squares(0), [], msg="odd_squares(0)")
    expect_equal(odd_squares(2), [1], msg="odd_squares(2)")

@test("uses a comprehension")
def _():
    expect_uses("listcomp")
```

#### Hint
Loop over `range(n)`, keep only the odd ones with an `if`, and square them.

#### Hint
`[k * k for k in range(n) if ...]`: what goes in the `...`? Think `%`.
:::

::: exercise ex2 code "Loops to comprehensions"
concepts: [comp.list, loop.for_range]

Rewrite each of these three loops as a one-line comprehension inside the function.

```python starter
def doubled(xs):
    out = []
    for x in xs:
        out.append(2 * x)
    return out

def positives(xs):
    out = []
    for x in xs:
        if x > 0:
            out.append(x)
    return out

def lengths(words):
    out = []
    for w in words:
        out.append(len(w))
    return out
```

```python solution
def doubled(xs):
    return [2 * x for x in xs]

def positives(xs):
    return [x for x in xs if x > 0]

def lengths(words):
    return [len(w) for w in words]
```

```python tests
@test("same behaviour")
def _():
    expect_equal(doubled([1, -2, 3]), [2, -4, 6], msg="doubled([1, -2, 3])")
    expect_equal(positives([1, -2, 0, 3]), [1, 3], msg="positives([1, -2, 0, 3])")
    expect_equal(lengths(["a", "bcd", ""]), [1, 3, 0], msg='lengths(["a", "bcd", ""])')

@test("no for statements left, only comprehensions")
def _():
    import ast
    tree = ast.parse(source())
    loops = [n for n in ast.walk(tree) if isinstance(n, ast.For)]
    expect(not loops, "There are still `for` loops written the long way; use comprehensions.")
```

#### Hint
The expression you `append` goes at the front; the `if` goes at the end.

#### Hint
`positives` is the only one with an `if`; the other two just transform each item.
:::

::: exercise ex3 code "Log returns in one line"
concepts: [comp.list, iter.enumerate_zip]
reviews: [math.module, market.price_return]

The **log return** between two prices is $\ln(p_{t+1}/p_t)$ (`math.log`). Write
`log_returns(prices)` as one comprehension over `zip(prices, prices[1:])`.

```python starter
import math

def log_returns(prices):
    ...
```

```python solution
import math

def log_returns(prices):
    return [math.log(b / a) for a, b in zip(prices, prices[1:])]
```

```python tests
import math
@test("example", visible=True)
def _():
    r = log_returns([100, 110, 99])
    expect_close(r[0], math.log(1.1), msg="r[0]")
    expect_close(r[1], math.log(0.9), msg="r[1]")

@test("short input; additive property")
def _():
    expect_equal(log_returns([5]), [], msg="log_returns([5])")
    p = [100, 103, 97, 120]
    expect_close(sum(log_returns(p)), math.log(120 / 100), msg="sum of log returns = log(last/first)")

@test("uses a comprehension")
def _():
    expect_uses("listcomp")
```

#### Hint
Same pairing trick as before; each item is `math.log(new / old)`.

#### Hint
`[math.log(b / a) for a, b in zip(...)]`: fill in the `zip`.
:::

::: exercise ex4 predict "A nested comprehension"
concepts: [comp.list]

```python snippet
pairs = [(i, j) for i in range(3) for j in range(i)]
print(pairs)
print([x for x in "market" if x in "aeiou"])
```

#### Hint
The `for` clauses nest in the same order as nested loops: the first is the outer loop.
:::

## Recap
- `[expr for x in xs if cond]` builds a list; `if` filters, `expr` transforms.
- Several `for`s nest like nested loops.
- Use a loop when the body needs more than one simple expression.
