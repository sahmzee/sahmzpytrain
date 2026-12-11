---
id: s01
stage: 1
---

::: exercise pr-sep predict "print with sep and end"
concepts: [print.basic, print.sep_end]

```python snippet
print("a", "b", "c", sep="")
print(1, 2, end="!")
print(3)
```

#### Hint
`sep` goes **between** the items; `end` replaces the newline at the end.
:::

::: exercise pr-sep2 predict "Joining with sep"
concepts: [print.basic, print.sep_end, str.basics]

```python snippet
print("2026", "12", "11", sep="-")
print("bid", "ask", sep=" / ", end=" |\n")
print("x" * 3, "y")
```

#### Hint
`print` separates items with `sep` (default a space) and ends with `end` (default `"\n"`).
:::

::: exercise cm-1 mcq "Comments"
concepts: [comments, errors.syntax]

Which line is a **comment**, ignored by Python?

- [ ] `print("# not ignored")`
  > The `#` is inside a string here, so it's just a character, and the line runs.
- [x] `# print("hello")`
  > Yes: everything after a `#` that isn't inside a string is ignored.
- [ ] `// print("hello")`
  > `//` starts a comment in some other languages; in Python it's floor division, and this is a syntax error.
- [ ] `"print('hello')"`
  > This is a string on its own: Python evaluates it and throws it away, but it isn't a comment.

#### Hint
In Python, comments start with one particular character.
:::

::: exercise cm-2 predict "Hash inside a string"
concepts: [comments, str.basics]

```python snippet
tag = "#ABC"   # the ticker tag
print(tag, len(tag))  # print("hidden")
```

#### Hint
A `#` inside quotes is part of the string; outside quotes it starts a comment.
:::

::: exercise syn-1 fix "Two syntax errors"
concepts: [errors.syntax, if.basic]

This has **two** syntax errors. Read the error message (it names the line), fix one, run
again, fix the next.

```python starter
def check(price):
    if price > 100
        return "high"
    return "ok"

print(check(120)
```

```python solution
def check(price):
    if price > 100:
        return "high"
    return "ok"

print(check(120))
```

```python tests
@test("check works")
def _():
    expect_equal(check(120), "high", msg="check(120)")
    expect_equal(check(80), "ok", msg="check(80)")
```

#### Hint
Every `if` line ends with a certain character.

#### Hint
Count the brackets on the last line.
:::

::: exercise ar-1 predict "Five operators"
concepts: [arith.ops, arith.intdiv_mod, arith.power]

```python snippet
print(7 / 2, 7 // 2, 7 % 2)
print(2 ** 10, 9 ** 0.5)
```

#### Hint
`/` always gives a float; `//` and `%` give the quotient and remainder; `**` is a power.
:::

::: exercise ar-2 code "Minutes to hours and minutes"
concepts: [arith.intdiv_mod, func.multi_return]

Write `split_minutes(m)` that returns two values: the whole hours and the leftover minutes.
`split_minutes(135)` returns `(2, 15)`.

```python starter
def split_minutes(m):
    ...
```

```python solution
def split_minutes(m):
    return m // 60, m % 60
```

```python tests
@test("examples")
def _():
    expect_equal(split_minutes(135), (2, 15), msg="split_minutes(135)")
    expect_equal(split_minutes(59), (0, 59), msg="split_minutes(59)")
    expect_equal(split_minutes(600), (10, 0), msg="split_minutes(600)")
```

#### Hint
Quotient and remainder after dividing by 60.

#### Hint
`return a, b` returns two values.
:::

::: exercise pw-1 code "Cube root"
concepts: [arith.power, func.return]

Write `cube_root(x)` for `x > 0` using `**` (no `math` module).

```python starter
def cube_root(x):
    ...
```

```python solution
def cube_root(x):
    return x ** (1 / 3)
```

```python tests
@test("examples")
def _():
    expect_close(cube_root(27), 3, rel=1e-12, msg="cube_root(27)")
    expect_close(cube_root(2), 1.2599210498948732, rel=1e-12, msg="cube_root(2)")
```

#### Hint
A cube root is a power with a fractional exponent.

#### Hint
Mind the brackets: `x ** 1 / 3` is `(x ** 1) / 3`.
:::

::: exercise prec-1 predict "Who goes first?"
concepts: [arith.precedence, arith.power]

```python snippet
print(-2 ** 2, (-2) ** 2)
print(2 * 3 + 4, 2 * (3 + 4))
print(2 ** 3 ** 2)
```

#### Hint
`**` binds tighter than the unary minus, and it groups from the **right**.
:::

::: exercise prec-2 mcq "Average of two prices"
concepts: [arith.precedence, arith.ops]

`a = 100` and `b = 102`. Which expression gives their average, 101?

- [ ] `a + b / 2`
  > Division happens first: this is 100 + 51 = 151.
- [x] `(a + b) / 2`
  > Yes: the brackets force the addition first.
- [ ] `a + b // 2`
  > `//` is still division, so it still happens before `+`: 151.
- [ ] `(a + b) % 2`
  > That's the remainder after dividing the sum by 2: 0.

#### Hint
Multiplication and division happen before addition.
:::

::: exercise fl-1 mcq "Comparing floats"
concepts: [float.imprecision, bool.compare]

`0.1 + 0.2 == 0.3` is `False`. What's the right way to check that two floats are equal?

- [ ] Convert both to strings and compare those.
  > `str(0.1 + 0.2)` is `'0.30000000000000004'`, so this fails too.
- [x] `math.isclose(0.1 + 0.2, 0.3)`, or `abs(x - y) < 1e-9`.
  > Yes: compare up to a small tolerance.
- [ ] Use `===` instead of `==`.
  > Python has no `===` operator.
- [ ] Use `int()` on both sides.
  > That throws away the decimals: `int(0.3) == int(0.7)` is True!

#### Hint
Floats are stored in binary and are usually very slightly off.
:::

::: exercise fl-2 predict "Rounding error"
concepts: [float.imprecision, math.module]

```python snippet
import math
print(0.1 * 3 == 0.3)
print(round(0.1 * 3, 10) == 0.3)
print(math.isclose(0.1 * 3, 0.3))
```

#### Hint
`0.1` can't be stored exactly in binary, so small errors appear in sums and products.
:::

::: exercise mm-1 code "Distance between points"
concepts: [math.module, func.params]

Write `distance(x1, y1, x2, y2)` that returns the straight-line distance between two points,
using `math.sqrt`.

```python starter
import math

def distance(x1, y1, x2, y2):
    ...
```

```python solution
import math

def distance(x1, y1, x2, y2):
    return math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2)
```

```python tests
@test("3-4-5 triangle")
def _():
    expect_close(distance(0, 0, 3, 4), 5.0, msg="distance(0, 0, 3, 4)")
    expect_close(distance(1, 1, 1, 1), 0.0, msg="distance(1, 1, 1, 1)")
    expect_close(distance(-1, 2, 2, -2), 5.0, msg="distance(-1, 2, 2, -2)")
```

#### Hint
Pythagoras: $\sqrt{(\Delta x)^2 + (\Delta y)^2}$.

#### Hint
`math.sqrt(...)` of the sum of the two squared differences.
:::

::: exercise va-1 predict "Trace the variables"
concepts: [vars.assign, vars.augmented]

```python snippet
cash = 100
price = 20
cash -= price
price *= 2
cash -= price
print(cash, price)
```

#### Hint
Go line by line and write down the current value of each variable.
:::

::: exercise va-2 predict "Augmented with an expression"
concepts: [vars.augmented, arith.precedence]

```python snippet
x = 3
x *= x + 1
y = 10
y -= 2 * 3
print(x, y)
```

#### Hint
`x *= expr` means `x = x * (expr)`: the whole right-hand side is worked out first.
:::

::: exercise sw-1 predict "Swap"
concepts: [vars.swap, vars.assign]

```python snippet
bid, ask = 101, 99
if bid > ask:
    bid, ask = ask, bid
print(bid, ask)
```

#### Hint
`a, b = b, a` swaps two variables in one step.
:::

::: exercise sw-2 fix "Put them in order"
concepts: [vars.swap, func.multi_return]

`ordered(a, b)` should return the two numbers smallest first. It has **one** bug.

```python starter
def ordered(a, b):
    if a > b:
        a = b
        b = a
    return a, b
```

```python solution
def ordered(a, b):
    if a > b:
        a, b = b, a
    return a, b
```

```python tests
@test("examples")
def _():
    expect_equal(ordered(5, 2), (2, 5), msg="ordered(5, 2)")
    expect_equal(ordered(1, 9), (1, 9), msg="ordered(1, 9)")
    expect_equal(ordered(4, 4), (4, 4), msg="ordered(4, 4)")
```

#### Hint
After `a = b`, what is the old value of `a`? Where did it go?

#### Hint
Python can swap in one line, without losing a value.
:::

::: exercise fd-1 code "Area of a circle"
concepts: [func.def, func.return, math.module]

Write `circle_area(r)` that returns $\pi r^2$, using `math.pi`.

```python starter
import math
```

```python solution
import math

def circle_area(r):
    return math.pi * r ** 2
```

```python tests
import math
@test("examples")
def _():
    expect_close(circle_area(1), math.pi, msg="circle_area(1)")
    expect_close(circle_area(2.5), math.pi * 6.25, msg="circle_area(2.5)")
    expect_close(circle_area(0), 0, msg="circle_area(0)")
```

#### Hint
`def name(parameter):` then an indented `return`.

#### Hint
`math.pi * r ** 2`
:::

::: exercise fd-2 fix "Nothing comes back"
concepts: [func.return, func.return_vs_print]

`total = cost(3, 2.5)` gives `None`. Make `cost` return the value instead.

```python starter
def cost(quantity, price):
    print(quantity * price)

total = cost(3, 2.5)
print("Total:", total)
```

```python solution
def cost(quantity, price):
    return quantity * price

total = cost(3, 2.5)
print("Total:", total)
```

```python tests
@test("cost returns the value")
def _():
    expect_close(cost(3, 2.5), 7.5, msg="cost(3, 2.5)")
    expect_close(cost(10, 0.1), 1.0, msg="cost(10, 0.1)")

@test("prints only the total line")
def _():
    expect_output(printed(), "Total: 7.5")
```

#### Hint
`print` shows a value on the screen; something else hands it back to the caller.

#### Hint
Replace `print(...)` with `return ...`.
:::

::: exercise rvp-1 predict "Print, then return"
concepts: [func.return_vs_print, func.def]

```python snippet
def f(x):
    print("f got", x)
    return x + 1

y = f(1)
print(y)
print(f(y))
```

#### Hint
Each **call** of `f` prints a line; the returned value is only printed if you print it.
:::

::: exercise par-1 code "Microprice"
concepts: [func.params, market.bid_ask]

The **microprice** weights each side's price by the size on the *other* side:
$$\frac{\text{bid} \times \text{ask\_size} + \text{ask} \times \text{bid\_size}}{\text{bid\_size} + \text{ask\_size}}$$
(If lots of buyers are waiting at the bid, the "fair" price leans towards the ask.)

Write `microprice(bid, ask, bid_size, ask_size)`.

```python starter
def microprice(bid, ask, bid_size, ask_size):
    ...
```

```python solution
def microprice(bid, ask, bid_size, ask_size):
    return (bid * ask_size + ask * bid_size) / (bid_size + ask_size)
```

```python tests
@test("equal sizes give the mid")
def _():
    expect_close(microprice(100, 102, 5, 5), 101.0, msg="microprice(100, 102, 5, 5)")

@test("leans towards the ask when the bid is bigger")
def _():
    expect_close(microprice(100, 102, 30, 10), 101.5, msg="microprice(100, 102, 30, 10)")
    expect_close(microprice(100, 102, 10, 30), 100.5, msg="microprice(100, 102, 10, 30)")
```

#### Hint
Four parameters, in the order given; translate the formula directly.

#### Hint
Bracket the whole numerator and the whole denominator.
:::

::: exercise str-1 predict "String basics"
concepts: [str.basics]

```python snippet
s = "market"
print(s[0], s[-1], len(s))
print(s.upper(), "ab" * 3)
```

#### Hint
Indexing starts at 0; `-1` is the last character.
:::

::: exercise str-2 code "Initials"
concepts: [str.basics, str.fstring]

Write `initials(first, last)` that returns e.g. `"A.L."` for `("Ada", "Lovelace")`.

```python starter
def initials(first, last):
    ...
```

```python solution
def initials(first, last):
    return f"{first[0]}.{last[0]}."
```

```python tests
@test("examples")
def _():
    expect_equal(initials("Ada", "Lovelace"), "A.L.", msg='initials("Ada", "Lovelace")')
    expect_equal(initials("carl", "gauss"), "c.g.", msg='initials("carl", "gauss")')
```

#### Hint
The first character of a string `s` is `s[0]`.

#### Hint
An f-string can put both letters and the dots together.
:::

::: exercise fs-1 code "PnL line"
concepts: [str.fstring, str.format_spec]

Write `pnl_line(pnl)` that returns e.g. `"PnL: +12.50"` or `"PnL: -3.10"`: always a sign,
always 2 decimals.

```python starter
def pnl_line(pnl):
    ...
```

```python solution
def pnl_line(pnl):
    return f"PnL: {pnl:+.2f}"
```

```python tests
@test("examples")
def _():
    expect_equal(pnl_line(12.5), "PnL: +12.50", msg="pnl_line(12.5)")
    expect_equal(pnl_line(-3.1), "PnL: -3.10", msg="pnl_line(-3.1)")
    expect_equal(pnl_line(0), "PnL: +0.00", msg="pnl_line(0)")
```

#### Hint
A format spec goes after a colon inside the braces: `{value:spec}`.

#### Hint
`+` forces a sign; `.2f` gives 2 decimals.
:::

::: exercise fmt-2 predict "Format specs"
concepts: [str.format_spec]

```python snippet
print(f"{1234.5:,.1f}|{0.0731:.1%}|{7:03d}")
print(f"[{'ab':>5}]")
```

#### Hint
`,` adds thousands separators, `%` multiplies by 100 and adds a percent sign, `03d` pads with
zeros, `>5` right-aligns in width 5.
:::

::: exercise tc-1 predict "Conversions"
concepts: [types.convert]

```python snippet
print(int("42") + 1, float("2.5") * 2)
print(str(3) + "3", int(7.9))
```

#### Hint
`int()` of a float cuts off the decimals (it doesn't round). `+` on strings joins them.
:::

::: exercise tc-2 fix "Joining a number and a string"
concepts: [types.convert, str.basics]

`label(5)` should return `"Total: 5"`. It crashes; fix it.

```python starter
def label(n):
    return "Total: " + n
```

```python solution
def label(n):
    return "Total: " + str(n)
```

```python tests
@test("examples")
def _():
    expect_equal(label(5), "Total: 5", msg="label(5)")
    expect_equal(label(2.5), "Total: 2.5", msg="label(2.5)")
```

#### Hint
Read the error: you can't use `+` between a string and a number.

#### Hint
Convert the number to a string first (or use an f-string).
:::

::: exercise bc-1 predict "Comparisons"
concepts: [bool.compare]

```python snippet
print(1 < 3 < 2, 3 == 3.0)
print("apple" < "banana", 3 != "3")
```

#### Hint
`1 < 3 < 2` means `1 < 3 and 3 < 2`. Strings compare alphabetically. A number never equals a string.
:::

::: exercise bl-1 code "A valid quote"
concepts: [bool.logic, market.bid_ask]

A quote is valid if the bid is positive **and** the ask is strictly above the bid. Write
`is_valid_quote(bid, ask)` that returns `True` or `False` (without `if`).

```python starter
def is_valid_quote(bid, ask):
    ...
```

```python solution
def is_valid_quote(bid, ask):
    return bid > 0 and ask > bid
```

```python tests
@test("examples")
def _():
    expect_equal(is_valid_quote(99, 101), True, msg="is_valid_quote(99, 101)")
    expect_equal(is_valid_quote(101, 99), False, msg="is_valid_quote(101, 99)")
    expect_equal(is_valid_quote(100, 100), False, msg="is_valid_quote(100, 100)")
    expect_equal(is_valid_quote(0, 1), False, msg="is_valid_quote(0, 1)")

@test("no if needed")
def _():
    expect_not_uses("if")
```

#### Hint
A comparison is already `True` or `False`, so you can return it directly.

#### Hint
Combine the two conditions with `and`.
:::

::: exercise bl-2 predict "and, or, not"
concepts: [bool.logic, bool.truthiness]

```python snippet
print(True and not False, False or 0)
print(0 or "default", 3 and 4)
```

#### Hint
`or` returns the first truthy operand (or the last one); `and` returns the first falsy one (or the last).
:::

::: exercise tr-1 mcq "Which is falsy?"
concepts: [bool.truthiness]

Which value counts as **false** in an `if`?

- [ ] `"0"`
  > It's a non-empty string (it contains the character 0), so it's truthy.
- [ ] `-1`
  > Every non-zero number is truthy.
- [x] `0.0`
  > Yes: zero (int or float), empty strings and `None` are falsy.
- [ ] `" "`
  > A space is still a character, so the string isn't empty: truthy.

#### Hint
Falsy means "zero or empty" (or `None`/`False`).
:::

::: exercise if-1 code "Sign"
concepts: [if.basic, if.elif]

Write `sign(x)` that returns `1` for positive numbers, `-1` for negative ones and `0` for zero.

```python starter
def sign(x):
    ...
```

```python solution
def sign(x):
    if x > 0:
        return 1
    elif x < 0:
        return -1
    else:
        return 0
```

```python tests
@test("examples")
def _():
    for x, want in [(5, 1), (-0.1, -1), (0, 0), (1e-9, 1)]:
        expect_equal(sign(x), want, msg=f"sign({x})")
```

#### Hint
Three cases, so `if`, `elif`, `else`.

#### Hint
Return a different number in each branch.
:::

::: exercise if-2 fix "Order of the elifs"
concepts: [if.elif, bool.compare]

`size_label(qty)` should give `"large"` for 1000 or more, `"medium"` for 100 or more and
`"small"` otherwise. Every order comes out `"medium"` or `"small"`; fix it.

```python starter
def size_label(qty):
    if qty >= 100:
        return "medium"
    elif qty >= 1000:
        return "large"
    else:
        return "small"
```

```python solution
def size_label(qty):
    if qty >= 1000:
        return "large"
    elif qty >= 100:
        return "medium"
    else:
        return "small"
```

```python tests
@test("examples")
def _():
    for q, want in [(5000, "large"), (1000, "large"), (999, "medium"), (100, "medium"), (99, "small")]:
        expect_equal(size_label(q), want, msg=f"size_label({q})")
```

#### Hint
Python checks the branches from top to bottom and takes the **first** that's true. Which
branch does 5000 hit?

#### Hint
Test the most restrictive condition first.
:::

::: exercise def-1 code "Fee with a default rate"
concepts: [func.defaults, func.params]

Write `fee(amount, rate=0.001)` that returns `amount * rate`. Callers can leave out the
rate to get the default of 0.1%.

```python starter
def fee(amount, rate):
    ...
```

```python solution
def fee(amount, rate=0.001):
    return amount * rate
```

```python tests
@test("default rate")
def _():
    expect_close(fee(10000), 10.0, msg="fee(10000)")

@test("custom rate")
def _():
    expect_close(fee(10000, 0.005), 50.0, msg="fee(10000, 0.005)")
    expect_close(fee(200, rate=0.01), 2.0, msg="fee(200, rate=0.01)")
```

#### Hint
A default value goes in the `def` line.

#### Hint
`def fee(amount, rate=0.001):`
:::

::: exercise def-2 predict "Defaults and keywords"
concepts: [func.defaults]

```python snippet
def quote(price, spread=2, side="bid"):
    return f"{side} {price - spread / 2 if side == 'bid' else price + spread / 2}"

print(quote(100))
print(quote(100, side="ask"))
print(quote(100, 4, "ask"))
```

#### Hint
Arguments you leave out take their default values; keyword arguments can be given in any order.
:::

::: exercise mr-1 predict "Returning two values"
concepts: [func.multi_return]

```python snippet
def stats(a, b):
    return a + b, a * b

s, p = stats(3, 4)
print(s, p)
print(stats(1, 2))
```

#### Hint
`return x, y` returns a **tuple**, which you can unpack into two variables.
:::

::: exercise sc-1 predict "Local or global?"
concepts: [func.scope]

```python snippet
rate = 0.05
def grow(x):
    rate = 0.5
    return x * (1 + rate)

print(grow(100), rate)
```

#### Hint
Assigning to `rate` inside the function creates a new **local** variable; the outer one is untouched.
:::

::: exercise sc-2 mcq "Scope"
concepts: [func.scope, vars.assign]

Inside a function you write `total = 5`. A variable `total` also exists outside. What happens
to the outside one?

- [x] Nothing: the function made its own local `total`.
  > Right: assignment inside a function creates a local variable.
- [ ] It becomes 5.
  > Only if you declare `global total`, which is rarely a good idea.
- [ ] Python raises an error because the name is already taken.
  > Different scopes can reuse the same name.
- [ ] Both variables are deleted.
  > Nothing is deleted.

#### Hint
Think about the "Local or global?" examples from Functions II.
:::

::: exercise comp-1 code "Describe a move"
concepts: [func.compose, str.format_spec, market.price_return]

`simple_return` is given. Write `describe_move(old, new)` that **uses it** and returns e.g.
`"100.00 -> 103.00 (+3.00%)"`.

```python starter
def simple_return(old, new):
    return (new - old) / old

def describe_move(old, new):
    ...
```

```python solution
def simple_return(old, new):
    return (new - old) / old

def describe_move(old, new):
    r = simple_return(old, new)
    return f"{old:.2f} -> {new:.2f} ({r:+.2%})"
```

```python tests
@test("examples")
def _():
    expect_equal(describe_move(100, 103), "100.00 -> 103.00 (+3.00%)", msg="describe_move(100, 103)")
    expect_equal(describe_move(50, 49), "50.00 -> 49.00 (-2.00%)", msg="describe_move(50, 49)")

@test("reuses simple_return")
def _():
    expect_calls("simple_return")
```

#### Hint
Call `simple_return(old, new)` and keep its result in a variable.

#### Hint
`:+.2%` formats a fraction as a signed percentage with 2 decimals.
:::

::: exercise comp-2 predict "Functions of functions"
concepts: [func.compose]

```python snippet
def double(x):
    return 2 * x

def inc(x):
    return x + 1

print(double(inc(3)), inc(double(3)))
print(double(double(double(1))))
```

#### Hint
Work from the inside out: the innermost call happens first.
:::

::: exercise wh-1 code "How many halvings?"
concepts: [loop.while, loop.counter]

Write `halvings(x)` that returns how many times you must halve `x` until it is **less
than 1**. `halvings(10)` is 4 (10 → 5 → 2.5 → 1.25 → 0.625).

```python starter
def halvings(x):
    ...
```

```python solution
def halvings(x):
    count = 0
    while x >= 1:
        x /= 2
        count += 1
    return count
```

```python tests
@test("examples")
def _():
    for x, want in [(10, 4), (1, 1), (0.5, 0), (1024, 11)]:
        expect_equal(halvings(x), want, msg=f"halvings({x})")
```

#### Hint
You don't know the number of steps in advance, so use `while`.

#### Hint
Loop while `x >= 1`, halving and counting.
:::

::: exercise wh-2 predict "Trace a while loop"
concepts: [loop.while, vars.augmented]

```python snippet
n = 1
steps = 0
while n < 50:
    n *= 3
    steps += 1
print(n, steps)
```

#### Hint
Write down `n` after each pass: 1, 3, … and stop when it's no longer below 50.
:::

::: exercise fr-1 predict "Counting down"
concepts: [loop.for_range]

```python snippet
for i in range(10, 0, -3):
    print(i, end=" ")
print()
print(len(range(5, 20, 5)))
```

#### Hint
The stop value is never included, even when counting down.
:::

::: exercise ac-1 code "Sum of squares"
concepts: [loop.accumulator, loop.for_range]

Write `sum_of_squares(n)` returning $1^2 + 2^2 + \cdots + n^2$ with a loop.

```python starter
def sum_of_squares(n):
    ...
```

```python solution
def sum_of_squares(n):
    total = 0
    for k in range(1, n + 1):
        total += k ** 2
    return total
```

```python tests
@test("examples")
def _():
    for n in [0, 1, 3, 10, 100]:
        expect_equal(sum_of_squares(n), n * (n + 1) * (2 * n + 1) // 6, msg=f"sum_of_squares({n})")

@test("uses a loop")
def _():
    expect_uses("for")
```

#### Hint
Accumulator pattern: start at 0 and add each square.

#### Hint
`range(1, n + 1)` gives 1 to n.
:::

::: exercise ac-2 code "Geometric sum"
concepts: [loop.accumulator, arith.power]

Write `geometric_sum(r, n)` returning $\sum_{k=0}^{n-1} r^k = 1 + r + \cdots + r^{n-1}$ with a loop.

```python starter
def geometric_sum(r, n):
    ...
```

```python solution
def geometric_sum(r, n):
    total = 0
    for k in range(n):
        total += r ** k
    return total
```

```python tests
@test("examples")
def _():
    expect_close(geometric_sum(2, 4), 15, msg="geometric_sum(2, 4)")
    expect_close(geometric_sum(0.5, 50), 2.0, abs=1e-9, msg="geometric_sum(0.5, 50)")
    expect_close(geometric_sum(3, 0), 0, msg="geometric_sum(3, 0)")
```

#### Hint
Add `r ** k` for each k from 0 to n − 1.

#### Hint
`range(n)` gives exactly 0 to n − 1.
:::

::: exercise ct-1 code "Count multiples"
concepts: [loop.counter, arith.intdiv_mod]

Write `count_multiples(n, k)` that counts the numbers from 1 to `n` divisible by `k`, using a
loop and a counter.

```python starter
def count_multiples(n, k):
    ...
```

```python solution
def count_multiples(n, k):
    count = 0
    for i in range(1, n + 1):
        if i % k == 0:
            count += 1
    return count
```

```python tests
@test("examples")
def _():
    for n, k in [(10, 3), (100, 7), (5, 6), (12, 1)]:
        expect_equal(count_multiples(n, k), n // k, msg=f"count_multiples({n}, {k})")

@test("uses a loop")
def _():
    expect_uses("for")
```

#### Hint
`i % k == 0` means `k` divides `i`.

#### Hint
Start a counter at 0 and add 1 for every match.
:::

::: exercise bk-1 predict "break vs continue"
concepts: [loop.break_continue]

```python snippet
for n in range(10):
    if n == 2:
        continue
    if n == 5:
        break
    print(n, end=" ")
print()
```

#### Hint
`continue` skips just this iteration; `break` ends the whole loop.
:::

::: exercise bk-2 code "Smallest divisor"
concepts: [loop.break_continue, loop.counter]

Write `smallest_divisor(n)` for `n ≥ 2` that returns the smallest divisor greater than 1.
Stop as soon as you find it. (For a prime it's `n` itself.)

```python starter
def smallest_divisor(n):
    ...
```

```python solution
def smallest_divisor(n):
    d = 2
    while n % d != 0:
        d += 1
    return d
```

```python tests
@test("examples")
def _():
    for n, want in [(15, 3), (49, 7), (2, 2), (97, 97), (1000, 2)]:
        expect_equal(smallest_divisor(n), want, msg=f"smallest_divisor({n})")
```

#### Hint
Try `d = 2, 3, 4, …` and stop at the first one that divides `n`.

#### Hint
A `return` inside a `for` loop, or a `while` loop that runs while `d` *doesn't* divide `n`.
:::

::: exercise ns-1 predict "Nested loops"
concepts: [loop.nested]

```python snippet
for i in range(1, 4):
    line = ""
    for j in range(i):
        line += "*"
    print(line)
```

#### Hint
The inner loop runs `i` times, for each `i` from 1 to 3.
:::

::: exercise ns-2 code "Even products"
concepts: [loop.nested, loop.counter]

Two fair dice are rolled. Write `even_product_count()` that counts how many of the 36
outcomes have an **even** product. (Bonus thought: what's that as a probability?)

```python starter
def even_product_count():
    ...
```

```python solution
def even_product_count():
    count = 0
    for a in range(1, 7):
        for b in range(1, 7):
            if a * b % 2 == 0:
                count += 1
    return count
```

```python tests
@test("count")
def _():
    expect_equal(even_product_count(), 27, msg="even_product_count()")
```

#### Hint
Loop over every pair of faces, one loop inside another.

#### Hint
The product is even when `a * b % 2 == 0`.
:::

::: exercise rb-1 mcq "randint"
concepts: [random.basic]

What can `random.randint(1, 6)` return?

- [ ] 1, 2, 3, 4 or 5
  > Unlike `range`, `randint` **includes** its upper end.
- [x] 1, 2, 3, 4, 5 or 6
  > Right: both ends are included.
- [ ] Any number between 1 and 6, like 3.7
  > That's `random.uniform(1, 6)`; `randint` gives whole numbers.
- [ ] 0, 1, 2, 3, 4, 5
  > It starts at the first argument, 1.

#### Hint
Think of a die.
:::

::: exercise rb-2 code "A random price"
concepts: [random.basic, arith.ops]
seeds: 20

Write `random_price(lo, hi)` that returns a uniformly random float in `[lo, hi)`, using only
`random.random()`.

```python starter
import random

def random_price(lo, hi):
    ...
```

```python solution
import random

def random_price(lo, hi):
    return lo + (hi - lo) * random.random()
```

```python tests
@test("stays in range")
def _():
    vals = [random_price(99, 101) for _ in range(2000)]
    expect(min(vals) >= 99 and max(vals) < 101, f"Values ranged from {min(vals):.3f} to {max(vals):.3f}; expected [99, 101).")
    expect(max(vals) - min(vals) > 1.9, "The values should spread over the whole interval.")

@test("uniform: average in the middle")
def _():
    expect_mean_near([random_price(10, 20) for _ in range(4000)], 15, sigma=10 / 12 ** 0.5, msg="Mean of random_price(10, 20)")
```

#### Hint
`random.random()` is in `[0, 1)`. Stretch it to the width you need, then shift it.

#### Hint
`lo + (hi - lo) * random.random()`
:::

::: exercise sd-1 predict "Same seed, same numbers"
concepts: [random.seed]

```python snippet
import random
random.seed(1)
a = random.random()
b = random.random()
random.seed(1)
c = random.random()
print(a == c, a == b)
```

#### Hint
Re-seeding with the same value restarts the same sequence.
:::

::: exercise sd-2 code "Reproducible dice"
concepts: [random.seed, random.basic]

Write `dice_total(n, seed)` that seeds the generator with `seed`, rolls `n` dice and returns
the total. The same seed must always give the same total.

```python starter
import random

def dice_total(n, seed):
    ...
```

```python solution
import random

def dice_total(n, seed):
    random.seed(seed)
    total = 0
    for _ in range(n):
        total += random.randint(1, 6)
    return total
```

```python tests
@test("same seed, same total")
def _():
    for s in [0, 5, 123]:
        expect(dice_total(20, s) == dice_total(20, s), f"dice_total(20, {s}) changed between calls.")

@test("different seeds differ, totals are sensible")
def _():
    vals = [dice_total(20, s) for s in range(10)]
    expect(len(set(vals)) > 1, "Every seed gave the same total.")
    expect(all(20 <= v <= 120 for v in vals), f"Totals of 20 dice must be between 20 and 120; got {vals}.")
```

#### Hint
Seed first, then roll.

#### Hint
`random.seed(seed)` at the top of the function, then an accumulator loop.
:::

::: exercise pe-1 code "P(sum of two dice > 8)"
concepts: [prob.estimate]
seeds: 20

Write `estimate_sum_above(threshold, trials)` that estimates the probability that two dice
sum to **more than** `threshold`.

```python starter
import random

def estimate_sum_above(threshold, trials):
    ...
```

```python solution
import random

def estimate_sum_above(threshold, trials):
    hits = 0
    for _ in range(trials):
        if random.randint(1, 6) + random.randint(1, 6) > threshold:
            hits += 1
    return hits / trials
```

```python tests
@test("close to 10/36 for threshold 8")
def _():
    n, p = 10000, 10 / 36
    est = estimate_sum_above(8, n)
    expect(abs(est - p) < 4.5 * (p * (1 - p) / n) ** 0.5, f"estimate_sum_above(8, {n}) = {est:.4f}; expected about {p:.4f}.")

@test("extremes")
def _():
    expect_equal(estimate_sum_above(12, 500), 0.0, msg="estimate_sum_above(12, 500)")
    expect_equal(estimate_sum_above(1, 500), 1.0, msg="estimate_sum_above(1, 500)")
```

#### Hint
Count the trials where the event happens, divide by the number of trials.

#### Hint
Roll both dice inside the loop and compare their sum with `threshold`.
:::

::: exercise pe-2 mcq "How many trials?"
concepts: [prob.estimate]

A simulation with 1,000 trials estimates a probability with a typical error of about 0.015.
Roughly how many trials do you need for an error of about 0.0015?

- [ ] 10,000
  > 10× more trials only shrinks the error by $\sqrt{10} \approx 3.2$.
- [x] 100,000
  > Yes: error ∝ $1/\sqrt{n}$, so 10× smaller error needs 100× more trials.
- [ ] 1,000,000
  > That's 1000× more trials, giving about 32× smaller error: more than needed.
- [ ] 2,000
  > Doubling the trials only shrinks the error by about 1.4×.

#### Hint
The standard error is $\sqrt{p(1-p)/n}$.
:::

::: exercise mk-ret code "Two days of returns"
concepts: [market.price_return, market.compound]

A stock returns `r1` on day 1 and `r2` on day 2 (as fractions, e.g. 0.1 for +10%). Write
`two_day_return(r1, r2)` that returns the **total** return over the two days.
(Careful: +10% then −10% is not 0%.)

```python starter
def two_day_return(r1, r2):
    ...
```

```python solution
def two_day_return(r1, r2):
    return (1 + r1) * (1 + r2) - 1
```

```python tests
@test("examples")
def _():
    expect_close(two_day_return(0.1, -0.1), -0.01, msg="two_day_return(0.1, -0.1)")
    expect_close(two_day_return(0.05, 0.05), 0.1025, msg="two_day_return(0.05, 0.05)")
    expect_close(two_day_return(0, 0), 0, msg="two_day_return(0, 0)")
```

#### Hint
Follow £1: after day 1 it's `1 + r1`, and after day 2 that grows by `1 + r2`.

#### Hint
Multiply the growth factors, then subtract 1.
:::

::: exercise mk-comp code "Future value"
concepts: [market.compound, arith.power]

Write `future_value(p, r, years)`: `p` invested at annual rate `r`, compounded yearly, for
`years` years. No loop: use `**`.

```python starter
def future_value(p, r, years):
    ...
```

```python solution
def future_value(p, r, years):
    return p * (1 + r) ** years
```

```python tests
@test("examples")
def _():
    expect_close(future_value(1000, 0.05, 3), 1157.625, msg="future_value(1000, 0.05, 3)")
    expect_close(future_value(500, 0.1, 0), 500, msg="future_value(500, 0.1, 0)")

@test("no loop")
def _():
    expect_not_uses("for", "while")
```

#### Hint
Each year multiplies the amount by the same factor.

#### Hint
$p(1 + r)^{n}$
:::

::: exercise mk-ba mcq "Bid or ask?"
concepts: [market.bid_ask]

A stock is quoted **99.98 / 100.02** (bid / ask). You want to **buy** one share right now.
What do you pay?

- [ ] 99.98
  > That's the bid: what a buyer is *offering*. If you sell now, you receive it.
- [x] 100.02
  > Yes: buying immediately means paying the ask, the lowest price a seller will accept.
- [ ] 100.00
  > That's the mid-price, a useful reference, but nobody is selling there.
- [ ] 0.04
  > That's the spread, the cost of buying and immediately selling again.

#### Hint
The ask is the price sellers are asking for.
:::
