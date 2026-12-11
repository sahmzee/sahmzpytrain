---
id: s01-l07
title: if, elif and else
minutes: 25
concepts: [if.basic, if.elif]
---

## Making decisions

`if` runs a block of code only when a condition is true:

```python run
price = 103
if price > 100:
    print("Above 100")
    print("(this line is in the block too)")
print("This always runs")
```

Add `else` for what to do otherwise, and `elif` ("else if") for more cases. Python checks the
conditions **top to bottom** and runs **only the first** block whose condition is true:

```python run
def describe_move(r):
    if r > 0.02:
        return "big rise"
    elif r > 0:
        return "small rise"
    elif r == 0:
        return "flat"
    else:
        return "fall"

print(describe_move(0.05), describe_move(0.01), describe_move(0), describe_move(-0.03))
```

Notice that `0.05` also satisfies `r > 0`, but it never gets there: the first matching branch
wins. So **order your conditions from most specific to least specific.**

::: exercise ex1 code "Degree classification"
concepts: [if.elif]
reviews: [bool.compare]

UK degree classes from a final mark out of 100:

| Mark | Class |
|---|---|
| 70 or more | `"First"` |
| 60–69 | `"2:1"` |
| 50–59 | `"2:2"` |
| 40–49 | `"Third"` |
| below 40 | `"Fail"` |

Write `classify(mark)` that returns the class as a string. Marks can be decimals (e.g. 69.5
is a 2:1).

```python starter
def classify(mark):
    if mark >= 70:
        return "First"
    # continue with elif ... and finish with else
```

```python solution
def classify(mark):
    if mark >= 70:
        return "First"
    elif mark >= 60:
        return "2:1"
    elif mark >= 50:
        return "2:2"
    elif mark >= 40:
        return "Third"
    else:
        return "Fail"
```

```python tests
@test("75 is a First", visible=True)
def _():
    expect_equal(classify(75), "First", msg="classify(75)")

@test("each class in the middle of its band")
def _():
    for m, want in [(65, "2:1"), (55, "2:2"), (45, "Third"), (20, "Fail")]:
        expect_equal(classify(m), want, msg=f"classify({m})")

@test("boundaries: 70, 60, 50, 40 are in the higher class")
def _():
    for m, want in [(70, "First"), (60, "2:1"), (50, "2:2"), (40, "Third"), (39.9, "Fail")]:
        expect_equal(classify(m), want, msg=f"classify({m})")

@test("decimals: 69.5 is a 2:1")
def _():
    expect_equal(classify(69.5), "2:1", msg="classify(69.5)")
```

#### Hint
Because the first true branch wins, after `mark >= 70` has been ruled out, `elif mark >= 60`
already means "60 to just under 70".

#### Hint
Three more `elif`s (60, 50, 40), then `else: return "Fail"`.
:::

::: exercise ex2 code "Trading signal"
concepts: [if.elif, if.basic]
reviews: [bool.compare]

A strategy computes a `signal` (positive = expect the price to rise). Write
`order_side(signal, threshold)` that returns:

- `"BUY"` if the signal is **above** `threshold`,
- `"SELL"` if it's **below** `-threshold`,
- `"HOLD"` otherwise (including exactly at ± threshold).

```python starter
def order_side(signal, threshold):
    ...
```

```python solution
def order_side(signal, threshold):
    if signal > threshold:
        return "BUY"
    elif signal < -threshold:
        return "SELL"
    else:
        return "HOLD"
```

```python tests
@test("strong positive signal → BUY", visible=True)
def _():
    expect_equal(order_side(0.8, 0.5), "BUY", msg="order_side(0.8, 0.5)")

@test("strong negative signal → SELL")
def _():
    expect_equal(order_side(-0.8, 0.5), "SELL", msg="order_side(-0.8, 0.5)")

@test("weak signals → HOLD")
def _():
    for s in [0, 0.2, -0.49]:
        expect_equal(order_side(s, 0.5), "HOLD", msg=f"order_side({s}, 0.5)")

@test("exactly at the threshold → HOLD")
def _():
    expect_equal(order_side(0.5, 0.5), "HOLD", msg="order_side(0.5, 0.5)")
    expect_equal(order_side(-0.5, 0.5), "HOLD", msg="order_side(-0.5, 0.5)")
```

#### Hint
Three outcomes means `if` / `elif` / `else`. Strict inequalities (`>`, `<`) make the
threshold itself fall into HOLD.

#### Hint
The SELL condition is `signal < -threshold`.
:::

::: exercise ex3 code "How many real roots?"
concepts: [if.elif]
reviews: [arith.power, func.params]

For $ax^2 + bx + c = 0$ (with $a \ne 0$) the discriminant $\Delta = b^2 - 4ac$ decides the
number of real roots: two if $\Delta > 0$, one if $\Delta = 0$, none if $\Delta < 0$.

Write `count_real_roots(a, b, c)` that returns `2`, `1` or `0`.

```python starter
def count_real_roots(a, b, c):
    # compute the discriminant first and store it in a variable
    ...
```

```python solution
def count_real_roots(a, b, c):
    disc = b**2 - 4 * a * c
    if disc > 0:
        return 2
    elif disc == 0:
        return 1
    else:
        return 0
```

```python tests
@test("x² − 3x + 2 has two roots", visible=True)
def _():
    expect_equal(count_real_roots(1, -3, 2), 2, msg="count_real_roots(1, -3, 2)")

@test("x² − 2x + 1 has one root")
def _():
    expect_equal(count_real_roots(1, -2, 1), 1, msg="count_real_roots(1, -2, 1)")

@test("x² + 1 has none")
def _():
    expect_equal(count_real_roots(1, 0, 1), 0, msg="count_real_roots(1, 0, 1)")

@test("negative leading coefficient")
def _():
    expect_equal(count_real_roots(-2, 4, 6), 2, msg="count_real_roots(-2, 4, 6)")
```

#### Hint
Store `b**2 - 4*a*c` in a variable (e.g. `disc`), then test it with if/elif/else.

#### Hint
Here comparing with `== 0` is safe because the inputs are whole numbers, so the discriminant
is computed exactly.
:::

::: exercise ex4 fix "The fee tiers never apply"
concepts: [if.elif]

A broker charges a commission rate depending on the order size: **0.2%** for 1000 shares or
more, **0.5%** for 100 or more, otherwise **1%**. The function below always charges 0.5% for big
orders. Find out why and fix it.

```python starter
def commission_rate(qty):
    if qty >= 100:
        return 0.005
    elif qty >= 1000:
        return 0.002
    else:
        return 0.01
```

```python solution
def commission_rate(qty):
    if qty >= 1000:
        return 0.002
    elif qty >= 100:
        return 0.005
    else:
        return 0.01
```

```python tests
@test("5000 shares → 0.2%", visible=True)
def _():
    expect_equal(commission_rate(5000), 0.002, msg="commission_rate(5000)")

@test("all tiers")
def _():
    for q, want in [(1000, 0.002), (999, 0.005), (100, 0.005), (99, 0.01), (1, 0.01)]:
        expect_equal(commission_rate(q), want, msg=f"commission_rate({q})")
```

#### Hint
Trace `commission_rate(5000)` by hand. Which condition is checked first, and is it true?

#### Hint
The most specific (largest threshold) case must come first.
:::

::: exercise ex5 code "Clamp"
concepts: [if.elif]
optional: true

Write `clamp(x, lo, hi)` that returns `lo` if `x < lo`, `hi` if `x > hi`, and `x` otherwise.
Don't use the built-in `min` or `max`. (Clamping is how a risk system caps a position at its limit.)

```python starter
def clamp(x, lo, hi):
    ...
```

```python solution
def clamp(x, lo, hi):
    if x < lo:
        return lo
    elif x > hi:
        return hi
    return x
```

```python tests
@test("all three cases")
def _():
    for x, want in [(5, 5), (-3, 0), (12, 10), (0, 0), (10, 10)]:
        expect_equal(clamp(x, 0, 10), want, msg=f"clamp({x}, 0, 10)")

@test("without min/max")
def _():
    expect(not calls("min") and not calls("max"), "Solve it with if/elif rather than min/max.")
```

#### Hint
Three cases: below the range, above it, inside it.

#### Hint
After an `if` branch that returns, code below it only runs when the condition was false, so a
final `return x` works as the "otherwise".
:::

## Recap

- `if` / `elif` / `else`: Python runs the **first** branch whose condition is true.
- Order conditions from most specific to least specific.
- Indentation (4 spaces) shows which lines belong to which branch.
- A `return` inside a branch ends the function immediately.
