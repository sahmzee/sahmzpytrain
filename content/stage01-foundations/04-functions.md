---
id: s01-l04
title: Functions I
minutes: 25
concepts: [func.def, func.return, func.params, func.return_vs_print]
---

## A function is a machine

You already know functions from maths: $f(x) = x^2 + 1$ takes an input and gives back an
output. Python functions work the same way:

```python run
def f(x):
    return x ** 2 + 1

print(f(3))
print(f(0) + f(1))
```

- `def` starts a **function definition**: its name, then its **parameters** in brackets, then `:`.
- The **body** is the indented block underneath (4 spaces). Indentation is how Python knows
  which lines belong to the function.
- `return` hands a value back to whoever called the function, and the function stops there.
- Defining a function doesn't run it. It runs when you **call** it: `f(3)`. The value `3` is
  an **argument**; inside the function it's available as `x`.

From now on most exercises ask you to write functions. The tests call them with lots of
different inputs, which is a much stronger check than looking at one printed result.

::: exercise ex1 code "A polynomial"
concepts: [func.def, func.return]
reviews: [arith.power]

Write a function `f(x)` that **returns** $3x^2 - 2x + 1$.

```python starter
def f(x):
    # return the value of 3x² − 2x + 1
    ...
```

```python solution
def f(x):
    return 3 * x**2 - 2 * x + 1
```

```python tests
@test("f(0) is 1", visible=True)
def _():
    expect_equal(f(0), 1, msg="f(0)")

@test("f(2) is 9", visible=True)
def _():
    expect_equal(f(2), 9, msg="f(2)")

@test("works for negative and fractional x")
def _():
    for x in [-3, -1, 0.5, 10]:
        expect_close(f(x), 3 * x**2 - 2 * x + 1, msg=f"f({x})")
```

#### Hint
Multiplication must always be written with `*`: $3x^2$ is `3 * x**2`.

#### Hint
The body needs exactly one line: `return` followed by the expression. Replace the `...`.
:::

## Several parameters

A function can take several inputs, separated by commas. Arguments are matched to parameters
by position:

```python run
def notional(price, quantity):
    return price * quantity

print(notional(101.5, 200))
```

::: exercise ex2 code "Compound growth"
concepts: [func.params, func.return]
reviews: [vars.augmented, arith.power]

Write `compound(principal, rate, years)` that returns the value of `principal` after growing
at `rate` per year for `years` years, compounded yearly.

For example `compound(1000, 0.05, 3)` is $1000 \times 1.05^3 = 1157.625$.

```python starter
def compound(principal, rate, years):
    ...
```

```python solution
def compound(principal, rate, years):
    return principal * (1 + rate) ** years
```

```python tests
@test("compound(1000, 0.05, 3) ≈ 1157.625", visible=True)
def _():
    expect_close(compound(1000, 0.05, 3), 1157.625, msg="compound(1000, 0.05, 3)")

@test("zero years leaves the principal unchanged")
def _():
    expect_close(compound(500, 0.1, 0), 500, msg="compound(500, 0.1, 0)")

@test("other values")
def _():
    for p, r, n in [(100, 0.1, 2), (2500, -0.2, 4), (1, 1.0, 10)]:
        expect_close(compound(p, r, n), p * (1 + r) ** n, msg=f"compound({p}, {r}, {n})")
```

#### Hint
In the last lesson you multiplied by 1.05 three times. How do you write "multiply by
$(1 + r)$, $n$ times" in one expression?

#### Hint
$P(1 + r)^n$. Watch the brackets around `1 + rate`.
:::

> 📈 **Market note: log returns.** Besides the simple return $\frac{p_1 - p_0}{p_0}$,
> quants often use the **log return** $\ln\frac{p_1}{p_0}$. For small moves the two are almost
> equal, but log returns have a lovely property: they **add up** over time. You'll use that a
> lot later.

::: exercise ex3 code "Simple and log returns"
concepts: [func.def, func.params, market.price_return]
reviews: [math.module]

Write two functions:

- `simple_return(p0, p1)` returns $\dfrac{p_1 - p_0}{p_0}$.
- `log_return(p0, p1)` returns $\ln\dfrac{p_1}{p_0}$ (use `math.log`).

```python starter
import math

def simple_return(p0, p1):
    ...

def log_return(p0, p1):
    ...
```

```python solution
import math

def simple_return(p0, p1):
    return (p1 - p0) / p0

def log_return(p0, p1):
    return math.log(p1 / p0)
```

```python tests
import math
@test("simple_return(100, 105) is 0.05", visible=True)
def _():
    expect_close(simple_return(100, 105), 0.05, msg="simple_return(100, 105)")

@test("simple_return on a fall")
def _():
    expect_close(simple_return(80, 60), -0.25, msg="simple_return(80, 60)")

@test("log_return(100, 105) is ln(1.05)")
def _():
    expect_close(log_return(100, 105), math.log(1.05), msg="log_return(100, 105)")

@test("log returns add up: 100 → 110 → 121")
def _():
    total = log_return(100, 110) + log_return(110, 121)
    expect_close(total, log_return(100, 121), msg="log_return(100,110) + log_return(110,121)")
```

#### Hint
Each function's body is one `return` line. Bracket the top of the fraction.

#### Hint
`math.log(x)` is the natural logarithm. Compute the ratio `p1 / p0` first.
:::

## return vs print

This is the single most common beginner confusion, so let's settle it:

- `print` **shows** a value on the screen. The program can't use it afterwards.
- `return` **gives back** a value to the code that called the function, so it can be stored,
  added, compared or passed on.

A function without a `return` gives back the special value `None` ("nothing").

```python run
def shout(x):
    print(x * 2)

result = shout(5)     # prints 10...
print(result)         # ...but result is None
```

::: exercise ex4 fix "Prints instead of returning"
concepts: [func.return_vs_print]

`area` should return the area of a rectangle, so the program can add two areas together.
Right now it crashes. Fix `area` so the program prints `26`, and nothing else.

```python starter
def area(width, height):
    print(width * height)

total = area(2, 3) + area(4, 5)
print(total)
```

```python solution
def area(width, height):
    return width * height

total = area(2, 3) + area(4, 5)
print(total)
```

```python tests
@test("prints only 26", visible=True)
def _():
    expect_output(printed(), "26")

@test("area returns the value")
def _():
    expect_equal(area(7, 3), 21, msg="area(7, 3)")
```

#### Hint
Read the error: it says something about `NoneType`. What does a function without `return`
give back?

#### Hint
Change one word inside `area`.
:::

::: exercise ex5 code "Annualise a monthly return"
concepts: [func.def, func.return]
reviews: [arith.power]
optional: true

A fund returns $r_m$ every month. Over a year that compounds to $(1 + r_m)^{12} - 1$. Write
`annualise(monthly_return)` that returns the annual return, and also its inverse
`monthly_from_annual(annual_return)` that returns the monthly return $r_m$ which would give that
annual return.

```python starter
def annualise(monthly_return):
    ...

def monthly_from_annual(annual_return):
    ...
```

```python solution
def annualise(monthly_return):
    return (1 + monthly_return) ** 12 - 1

def monthly_from_annual(annual_return):
    return (1 + annual_return) ** (1 / 12) - 1
```

```python tests
@test("annualise(0.01) ≈ 0.1268")
def _():
    expect_close(annualise(0.01), 1.01**12 - 1, msg="annualise(0.01)")

@test("monthly_from_annual undoes annualise")
def _():
    for r in [0.0, 0.05, -0.3, 0.12]:
        expect_close(annualise(monthly_from_annual(r)), r, abs=1e-12, msg=f"annualise(monthly_from_annual({r}))")
```

#### Hint
Solve $(1 + r_m)^{12} = 1 + r_a$ for $r_m$.

#### Hint
Taking the 12th root is raising to the power `1 / 12`.
:::

## Recap

- `def name(params):` plus an indented body defines a function; calling it runs it.
- `return value` gives a value back and ends the function.
- `print` only displays; a function without `return` returns `None`.
- Arguments match parameters by position.
- Log return $\ln(p_1/p_0)$; log returns add up over time.
