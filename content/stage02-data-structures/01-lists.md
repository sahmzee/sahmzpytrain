---
id: s02-l01
title: Lists I
minutes: 25
concepts: [list.index, list.slice]
---

## A list holds many values

```python run
prices = [101.5, 102.0, 99.75, 100.25]
print(prices[0], prices[2])   # indexing starts at 0
print(prices[-1])             # -1 is the last item
print(len(prices))            # how many items
prices.append(103.0)          # add to the end
print(100.25 in prices)       # membership test
```

Indices run from `0` to `len(xs) - 1`. Going outside that range raises an **IndexError**.

## Slicing

`xs[a:b]` gives the items from index `a` up to **but not including** `b` (just like `range`).
Leave out an end to mean "from the start" or "to the end"; a third number is the step.

```python run
xs = [10, 20, 30, 40, 50]
print(xs[1:4], xs[:2], xs[-2:], xs[::2], xs[::-1])
```

A slice is a **new list**; the original is untouched.

::: exercise ex1 code "First, last, middle"
concepts: [list.index]
reviews: [func.multi_return]

Write `first_last_mid(xs)` returning a tuple `(first, last, middle)` of a list with an **odd**
number of items. For `[4, 8, 15, 16, 23]` that's `(4, 23, 15)`.

```python starter
def first_last_mid(xs):
    ...
```

```python solution
def first_last_mid(xs):
    return xs[0], xs[-1], xs[len(xs) // 2]
```

```python tests
@test("example", visible=True)
def _():
    expect_equal(first_last_mid([4, 8, 15, 16, 23]), (4, 23, 15), msg="first_last_mid([4, 8, 15, 16, 23])")

@test("other lengths")
def _():
    expect_equal(first_last_mid([7]), (7, 7, 7), msg="first_last_mid([7])")
    expect_equal(first_last_mid([1, 2, 3, 4, 5, 6, 7]), (1, 7, 4), msg="first_last_mid([1..7])")
```

#### Hint
The middle index of 5 items is 2; of 7 items it's 3. How do you get that from `len(xs)`?

#### Hint
`len(xs) // 2`, and `xs[-1]` is the last item.
:::

::: exercise ex2 predict "Slicing puzzles"
concepts: [list.slice]

```python snippet
p = [1, 2, 3, 4, 5, 6]
print(p[1:4])
print(p[-3:])
print(p[::-1])
print(p[1::2])
print(p[4:100])
```

#### Hint
The end index is excluded. Out-of-range slice ends are quietly clipped (unlike single indices).
:::

::: exercise ex3 code "Returns from a list"
concepts: [list.index, loop.for_range]
reviews: [market.price_return, func.return]

Write `simple_returns(prices)` returning a **list** of the one-step simple returns
$(p_{t+1} - p_t)/p_t$. For `[100, 110, 99]` that's `[0.1, -0.1]`. It has one fewer item than `prices`.

```python starter
def simple_returns(prices):
    returns = []
    ...
    return returns
```

```python solution
def simple_returns(prices):
    returns = []
    for i in range(1, len(prices)):
        returns.append((prices[i] - prices[i - 1]) / prices[i - 1])
    return returns
```

```python tests
@test("example", visible=True)
def _():
    r = simple_returns([100, 110, 99])
    expect(len(r) == 2, f"Expected 2 returns for 3 prices, got {len(r)}.")
    expect_close(r[0], 0.1, msg="first return")
    expect_close(r[1], -0.1, msg="second return")

@test("edge cases")
def _():
    expect_equal(simple_returns([5]), [], msg="simple_returns([5])")
    expect_equal(simple_returns([]), [], msg="simple_returns([])")

@test("longer list")
def _():
    r = simple_returns([50, 55, 55, 44])
    expect_close(r[2], -0.2, msg="third return")
    expect(len(r) == 3, "One fewer return than prices.")
```

#### Hint
Return number `i` compares `prices[i]` with the price just before it. Which indices can `i` take?

#### Hint
`for i in range(1, len(prices))`, and `returns.append(...)` inside.
:::

::: exercise ex4 fix "Off by one"
concepts: [list.index]

`last_two(xs)` should return the last two items as a list. It raises an error. Find and fix it.

```python starter
def last_two(xs):
    return [xs[len(xs)], xs[len(xs) - 1]]
```

```python solution
def last_two(xs):
    return [xs[-2], xs[-1]]
```

```python tests
@test("examples", visible=True)
def _():
    expect_equal(last_two([1, 2, 3, 4]), [3, 4], msg="last_two([1, 2, 3, 4])")
    expect_equal(last_two([9, 8]), [9, 8], msg="last_two([9, 8])")
```

#### Hint
A list of length 4 has indices 0 to 3. Is `xs[4]` valid? Also check the order of the two items.

#### Hint
Negative indices count from the end, so you don't need `len` at all.
:::

## Recap
- `xs[i]`, negative from the end; `len`, `append`, `in`.
- `xs[a:b:step]`: end excluded, makes a new list.
- Valid indices are `0 … len(xs) - 1`; anything else is an `IndexError`.
