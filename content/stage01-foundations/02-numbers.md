---
id: s01-l02
title: Numbers and arithmetic
minutes: 25
concepts: [arith.ops, arith.intdiv_mod, arith.power, arith.precedence, float.imprecision, math.module]
---

## Python as a calculator

Python has two main kinds of number:

- **`int`**: whole numbers like `7`, `-3` and `1000000`. They can be as big as you like.
- **`float`**: numbers with a decimal point, like `2.5`, `0.1` and `1e6` (which means 1 × 10⁶).

| Operator | Meaning | Example | Result |
|---|---|---|---|
| `+` `-` `*` | add, subtract, multiply | `6 * 7` | `42` |
| `/` | divide (always gives a float) | `7 / 2` | `3.5` |
| `//` | **floor division**: divide and round *down* | `7 // 2` | `3` |
| `%` | **remainder** (modulo) | `7 % 2` | `1` |
| `**` | power | `2 ** 10` | `1024` |

```python run
print(7 / 2, 7 // 2, 7 % 2)
print(2 ** 10, 2 ** 0.5)
print(6 / 3)   # even an exact division gives a float
```

`//` and `%` come as a pair: for positive numbers, `a == (a // b) * b + a % b`. That's the
division-with-remainder from school: 17 ÷ 5 = 3 remainder 2.

::: exercise ex1 code "Seconds to hours, minutes and seconds"
concepts: [arith.intdiv_mod]
reviews: [print.basic]

A simulation ran for **7384 seconds**. Print how long that is in this exact format:

```text
2 h 3 min 4 s
```

Use `//` and `%` so Python works out each part. Don't type the 2, 3 or 4 yourself.

```python starter
# 1 hour = 3600 seconds, 1 minute = 60 seconds.
# print(<hours>, "h", <minutes>, "min", <seconds>, "s")

```

```python solution
print(7384 // 3600, "h", (7384 % 3600) // 60, "min", 7384 % 60, "s")
```

```python tests
@test("prints 2 h 3 min 4 s", visible=True)
def _():
    expect_output(printed(), "2 h 3 min 4 s")

@test("uses // and % (Python does the arithmetic)")
def _():
    expect("//" in source() and "%" in source(), "Use both // and % to compute the parts.")
    expect("7384" in source(), "Start from the number 7384 in your code.")
```

#### Hint
Hours: how many whole 3600s fit into 7384? That's floor division. What's left over after taking
the hours out is a remainder.

#### Hint
Seconds left after removing hours: `7384 % 3600`. Minutes are the whole 60s in that number.
The final seconds are `7384 % 60`.
:::

## Precedence: which operation goes first

Python follows the usual maths rules: brackets first, then `**`, then `*` `/` `//` `%`, then
`+` `-`. Two details often surprise people:

- `**` binds tighter than a minus sign in front: `-2 ** 2` is `-(2 ** 2)` = `-4`.
- `**` is evaluated right to left: `2 ** 3 ** 2` is `2 ** 9` = `512`.
- `//` rounds **down** (towards −∞), so `-7 // 2` is `-4`, not `-3`.

When in doubt, add brackets: they cost nothing and make code clearer.

::: exercise ex2 predict "Predict the results"
concepts: [arith.precedence, arith.intdiv_mod, arith.power]

What does this print? (Remember `/` always gives a float, so `8 / 2` prints `4.0`.)

```python snippet
print(2 + 3 * 4 ** 2)
print(-7 // 2)
print(17 % 5)
print(8 / 2)
print(2 ** -1)
print((2 + 3) * 4)
```

#### Hint
Line 1: power first (4² = 16), then multiply, then add. Line 2: floor division rounds **down**,
towards −∞. Line 5: a negative power means "one over": 2⁻¹ = ½.
:::

## The math module

Python's built-in toolbox `math` has the functions and constants you'd expect: `math.sqrt`,
`math.exp`, `math.log` (natural log), `math.pi` and `math.e`. You switch it on with
`import math` at the top of your program, then write `math.` before each name.

```python run
import math
print(math.sqrt(2), math.pi)
print(math.log(math.e))   # ln(e) = 1
```

::: exercise ex3 code "Where e comes from"
concepts: [math.module, arith.power]
reviews: [print.basic]

You may know that $\left(1 + \frac{1}{n}\right)^n \to e$ as $n \to \infty$. Check it: print
the value of $\left(1 + \frac{1}{n}\right)^n$ for $n = 10$, $n = 1000$ and $n = 10^6$ (each on
its own line), and then `math.e` on a fourth line.

```python starter
import math

# print (1 + 1/n) ** n for n = 10, then 1000, then 10 ** 6

# then print math.e

```

```python solution
import math

print((1 + 1 / 10) ** 10)
print((1 + 1 / 1000) ** 1000)
print((1 + 1 / 10**6) ** 10**6)
print(math.e)
```

```python tests
import math
def _lines():
    out = printed().split()
    expect(len(out) == 4, f"Expected 4 printed numbers (one per line), found {len(out)}.")
    try:
        return [float(x) for x in out]
    except ValueError:
        fail("Print only the numbers, one per line.")

@test("prints four numbers", visible=True)
def _():
    _lines()

@test("the three approximations are correct")
def _():
    vals = _lines()
    for got, n in zip(vals[:3], [10, 1000, 10**6]):
        expect_close(got, (1 + 1 / n) ** n, rel=1e-9, msg=f"(1 + 1/n)**n for n = {n}")

@test("the last line is math.e")
def _():
    expect_close(_lines()[3], math.e, msg="Line 4")
```

#### Hint
Brackets matter. `(1 + 1/10) ** 10` is not the same as `1 + 1/10 ** 10`. Why not?

#### Hint
Write `10**6` for a million. You'll need four `print(...)` lines; the last is `print(math.e)`.
:::

## Floats are not exact

Computers store floats in binary, and most decimals (like 0.1) can't be written exactly in
binary, just as 1/3 can't be written exactly in decimal. So tiny errors appear:

```python run
print(0.1 + 0.2)
print(0.1 + 0.2 == 0.3)
```

That's not a Python bug; every language does this. **Never test floats with `==`.** Ask whether
they are *close* instead: `math.isclose(a, b)`.

::: exercise ex4 mcq "0.1 + 0.2"
concepts: [float.imprecision]

Which is the best way to check whether a calculated float `x` equals 0.3?

- [ ] `x == 0.3`
  > This fails for `x = 0.1 + 0.2`, because `x` is really 0.30000000000000004.
- [x] `math.isclose(x, 0.3)`
  > Right: it allows a tiny relative error (about 1e-9 by default).
- [ ] `round(x) == 0.3`
  > `round(x)` rounds to a whole number, giving 0, so this is always False here.
- [ ] `str(x) == "0.3"`
  > The text of `x` is "0.30000000000000004", so this fails too.

#### Hint
You want a test that tolerates a microscopic rounding error.
:::

::: exercise ex5 code "Monthly vs continuous compounding"
concepts: [math.module, arith.power]
optional: true

> 📈 **Market note: compounding.** If interest is added $m$ times a year at annual rate $r$,
> £1 grows to $\left(1 + \frac{r}{m}\right)^m$ in a year. As $m \to \infty$ this tends to
> $e^{r}$: *continuous compounding*.

£1000 earns 5% a year. Print two numbers on separate lines: the balance after one year with
**monthly** compounding, then with **continuous** compounding (use `math.exp`).

```python starter
import math

```

```python solution
import math

print(1000 * (1 + 0.05 / 12) ** 12)
print(1000 * math.exp(0.05))
```

```python tests
import math
@test("monthly then continuous")
def _():
    out = printed().split()
    expect(len(out) == 2, f"Expected 2 printed numbers, found {len(out)}.")
    expect_close(float(out[0]), 1000 * (1 + 0.05 / 12) ** 12, rel=1e-9, msg="Monthly")
    expect_close(float(out[1]), 1000 * math.exp(0.05), rel=1e-9, msg="Continuous")
```

#### Hint
Monthly: $m = 12$, so the rate per month is `0.05 / 12`, applied 12 times.

#### Hint
Continuous: $1000 \cdot e^{0.05}$ is `1000 * math.exp(0.05)`.
:::

## Recap

- `int` for whole numbers, `float` for decimals. `/` always gives a float.
- `//` is floor division (rounds towards −∞), `%` is the remainder, `**` is the power.
- Precedence: brackets → `**` → `* / // %` → `+ -`. Use brackets when unsure.
- `import math` gives `sqrt`, `exp`, `log`, `pi` and `e`.
- Floats aren't exact: compare them with `math.isclose`, never `==`.
