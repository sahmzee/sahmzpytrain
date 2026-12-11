---
id: s01-l03
title: Variables
minutes: 25
concepts: [vars.assign, vars.augmented, vars.swap, market.price_return]
---

## Giving values names

A **variable** is a name attached to a value. You create one with `=`:

```python run
price = 101.5
quantity = 200
value = price * quantity
print(value)
```

Read `=` as **"becomes"**, not "equals": `price = 101.5` means *the name `price` now refers to
101.5*. The right-hand side is worked out first, then the name is attached to the result.

Names may contain letters, digits and underscores, can't start with a digit, and are
case-sensitive (`Price` and `price` are different). By convention Python uses
`lower_case_with_underscores`. Choose names that say what the value *means*: `spread` beats
`x2`.

## Changing a variable

Because the right-hand side is evaluated first, a name can appear on both sides:

```python run
count = 10
count = count + 1    # take the current value, add 1, attach the name to the result
print(count)
```

This is so common that Python has shortcuts: `count += 1` means `count = count + 1`. The same
works for `-=`, `*=`, `/=`, `//=` and `**=`.

> 📈 **Market note: prices and returns.** If a price moves from $p_0$ to $p_1$, the
> **return** is $r = \dfrac{p_1 - p_0}{p_0}$: the gain as a fraction of what you started with.
> A move from 100 to 105 is a return of 0.05, i.e. 5%. Growing at rate $r$ for one period
> means multiplying by $(1 + r)$.

::: exercise ex1 code "Three years of interest"
concepts: [vars.augmented, vars.assign]
reviews: [arith.ops]

A savings account starts at `balance = 1000` and earns 5% interest per year. Using `*=`,
update `balance` **three times**, once per year, then print it.

Your program must leave the final amount in the variable `balance`.

```python starter
balance = 1000

# year 1

# year 2

# year 3

print(balance)
```

```python solution
balance = 1000

# year 1
balance *= 1.05
# year 2
balance *= 1.05
# year 3
balance *= 1.05

print(balance)
```

```python tests
@test("balance ends at 1000 × 1.05³", visible=True)
def _():
    expect("balance" in user, "Keep the final amount in a variable called `balance`.")
    expect_close(user["balance"], 1000 * 1.05**3, rel=1e-9, msg="balance")

@test("uses *= to update the balance")
def _():
    expect(source().count("*=") >= 3, "Update the balance with `balance *= ...` once per year.")

@test("prints the final balance")
def _():
    out = printed().split()
    expect(out and abs(float(out[-1]) - 1000 * 1.05**3) < 1e-6, "Print the final balance at the end.")
```

#### Hint
Growing by 5% means multiplying by 1.05, not adding 0.05.

#### Hint
Each year is one line: `balance *= 1.05`.
:::

## Assigning several names at once

Python can assign several variables in one line, with values matched up by position:

```python run
bid, ask = 99.5, 100.5
print(bid, ask)
```

The whole right-hand side is worked out **before** any name changes. That makes the classic
"swap two variables" problem a one-liner.

::: exercise ex2 code "Swap"
concepts: [vars.swap]

Somebody mixed up the quotes: `bid` holds the ask price and `ask` holds the bid price. Swap
them, **without** typing the numbers again, using a single multiple assignment.

```python starter
bid = 100.5
ask = 99.5

# swap them here (one line)

print(bid, ask)
```

```python solution
bid = 100.5
ask = 99.5

bid, ask = ask, bid

print(bid, ask)
```

```python tests
import re
@test("bid is 99.5 and ask is 100.5", visible=True)
def _():
    expect_equal(user.get("bid"), 99.5, msg="bid")
    expect_equal(user.get("ask"), 100.5, msg="ask")

@test("swapped with one multiple assignment")
def _():
    expect(re.search(r"\b(bid\s*,\s*ask\s*=\s*ask\s*,\s*bid|ask\s*,\s*bid\s*=\s*bid\s*,\s*ask)\b", source()),
           "Use the one-line form `a, b = b, a` with your variable names.")
    expect(source().count("99.5") == 1 and source().count("100.5") == 1,
           "Don't retype the numbers: swap the variables.")
```

#### Hint
Why doesn't `bid = ask` followed by `ask = bid` work? What does `bid` hold after the first line?

#### Hint
The right-hand side `ask, bid` is evaluated first, then both names are assigned together.
:::

::: exercise ex3 predict "Trace the variables"
concepts: [vars.assign, vars.augmented]
reviews: [arith.intdiv_mod]

Work through this line by line, keeping track of what `x` and `y` hold. What does it print?

```python snippet
x = 5
y = x
x = x + 3
y *= 2
x, y = y, x % 4
print(x, y)
```

#### Hint
`y = x` copies the *value* 5; changing `x` afterwards doesn't change `y`. On the last
assignment line, work out both right-hand values first, using the *old* `x` and `y`.
:::

::: exercise ex4 fix "Fix the return calculation"
concepts: [vars.assign, market.price_return]
reviews: [errors.syntax]

This program should compute the return of a stock that went from 80 to 92, and print it.
It has **two** bugs. Run it, read the error, fix it, and repeat.

Expected output:

```text
Return: 0.15
```

```python starter
old_price = 80
new_price = 92
ret = (new_price - old_price) / Old_price
print("Return:", retrun)
```

```python solution
old_price = 80
new_price = 92
ret = (new_price - old_price) / old_price
print("Return:", ret)
```

```python tests
@test("prints Return: 0.15", visible=True)
def _():
    expect_output(printed(), "Return: 0.15")

@test("ret holds the return")
def _():
    expect_close(user.get("ret"), 0.15, msg="ret")
```

#### Hint
`NameError` means Python doesn't know a name. Compare the name in the error with the names you
actually created, letter by letter, including capitals.

#### Hint
One name has a capital letter it shouldn't have; another has two letters swapped.
:::

## Recap

- `name = value` attaches a name to a value; the right side is evaluated first.
- `x += 1` is short for `x = x + 1` (also `-=`, `*=`, `/=`, …).
- `a, b = b, a` swaps two variables.
- Names are case-sensitive; a `NameError` usually means a typo.
- Return $= (p_1 - p_0) / p_0$.
