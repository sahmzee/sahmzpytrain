---
id: s03-l07
title: Classic Python traps
minutes: 25
concepts: [trap.mutable_default, trap.shadowing, trap.modify_iter, trap.float_eq]
---

## Four traps almost everyone falls into

1. **Mutable default arguments.** A default like `items=[]` is created **once**, when the function is defined,
   and shared by all calls. Use `None` and create the list inside.
2. **Shadowing built-ins.** `sum = 0` or `list = [1, 2]` hides the built-in, so a later `sum(xs)` fails with
   `'int' object is not callable`. Pick other names (`total`, `items`).
3. **Changing a list while looping over it.** Removing items shifts the rest along and the loop skips some.
   Build a new list instead.
4. **Comparing floats with `==` or `!=`.** `0.1 + 0.2 != 0.3`. In loops, use `<` / `>` or a tolerance
   (`math.isclose`).

::: exercise ex1 predict "The mutable default"
concepts: [trap.mutable_default]

```python snippet
def add(x, items=[]):
    items.append(x)
    return items

print(add(1))
print(add(2))
print(add(3, []))
print(add(4))
```

#### Hint
Calls that don't pass `items` all share the same default list.
:::

::: exercise ex2 fix "Fix the shared default"
concepts: [trap.mutable_default]
reviews: [func.defaults, list.methods]

`record(trade, log=[])` should append `trade` to `log` and return it; when no log is given, each call should start
with a **fresh** empty list. Right now separate calls share one list. Fix it using `None` as the default.

```python starter
def record(trade, log=[]):
    log.append(trade)
    return log
```

```python solution
def record(trade, log=None):
    if log is None:
        log = []
    log.append(trade)
    return log
```

```python tests
@test("separate calls are independent", visible=True)
def _():
    a = record("x")
    b = record("y")
    expect_equal(a, ["x"], msg='record("x")')
    expect_equal(b, ["y"], msg='record("y") after an earlier call')

@test("an explicit log is extended")
def _():
    mine = ["a"]
    out = record("b", mine)
    expect_equal(out, ["a", "b"], msg='record("b", ["a"])')
    expect(out is mine, "When a log is passed in, append to that same list.")
```

#### Hint
The default value should be something immutable, and you create the real list inside the function.

#### Hint
`log=None`, then `if log is None: log = []`.
:::

::: exercise ex3 fix "sum is not callable"
concepts: [trap.shadowing]

`total(xs)` returns the sum of a list, but it crashes with `'int' object is not callable`. Find the line that
hides the built-in and fix it by renaming (not by deleting the feature).

```python starter
sum = 0     # running total of everything seen so far

def total(xs):
    return sum(xs)

def see(xs):
    global sum
    sum += total(xs)
    return sum
```

```python solution
seen_total = 0     # running total of everything seen so far

def total(xs):
    return sum(xs)

def see(xs):
    global seen_total
    seen_total += total(xs)
    return seen_total
```

```python tests
@test("total works", visible=True)
def _():
    expect_equal(total([1, 2, 3]), 6, msg="total([1, 2, 3])")

@test("see keeps a running total")
def _():
    see([1, 2])
    expect_equal(see([3]), 6, msg="see([3]) after see([1, 2])")

@test("the built-in sum is not shadowed")
def _():
    expect("sum" not in user, "A variable called `sum` still hides the built-in. Use a different name.")
```

#### Hint
Which line gives the name `sum` to a number?

#### Hint
Rename the variable (and its uses in `see`) to something like `seen_total`.
:::

::: exercise ex4 fix "Removing while looping"
concepts: [trap.modify_iter, list.alias]

`drop_negatives(xs)` should return a list without the negative numbers. It removes items from the list
**while looping over it**, so it skips some. Fix it to return a **new** list and leave `xs` unchanged.

```python starter
def drop_negatives(xs):
    for x in xs:
        if x < 0:
            xs.remove(x)
    return xs
```

```python solution
def drop_negatives(xs):
    return [x for x in xs if x >= 0]
```

```python tests
@test("simple case", visible=True)
def _():
    expect_equal(drop_negatives([3, -1, 4]), [3, 4], msg="drop_negatives([3, -1, 4])")

@test("neighbouring negatives")
def _():
    expect_equal(drop_negatives([-1, -2, -3, 5]), [5], msg="drop_negatives([-1, -2, -3, 5])")

@test("input unchanged")
def _():
    d = [1, -1]
    drop_negatives(d)
    expect_equal(d, [1, -1], msg="the original list")
```

#### Hint
Try `[-1, -2, 5]` by hand: after removing -1, the list shifts and the loop jumps over -2.

#### Hint
Build a new list of the items you want to *keep*.
:::

::: exercise ex5 fix "A loop that never ends"
concepts: [trap.float_eq, loop.while]
reviews: [float.imprecision]
timeout: 2

`count_steps(step)` counts how many additions of `step` it takes to reach 1.0 starting from 0
(`count_steps(0.25)` is 4). With `step = 0.1` it never finishes: press **Stop**, then work out why and fix
it so that `count_steps(0.1)` is 10.

```python starter
def count_steps(step):
    x = 0.0
    n = 0
    while x != 1.0:
        x += step
        n += 1
    return n
```

```python solution
def count_steps(step):
    x = 0.0
    n = 0
    while x < 1.0 - 1e-9:
        x += step
        n += 1
    return n
```

```python tests
@test("exact steps", visible=True)
def _():
    expect_equal(count_steps(0.25), 4, msg="count_steps(0.25)")
    expect_equal(count_steps(0.5), 2, msg="count_steps(0.5)")

@test("0.1 takes ten steps")
def _():
    expect_equal(count_steps(0.1), 10, msg="count_steps(0.1)")
    expect_equal(count_steps(0.2), 5, msg="count_steps(0.2)")
```

#### Hint
Print `x` inside the loop for `step = 0.1`. Is it ever exactly `1.0`?

#### Hint
Don't test floats for exact equality. Stop when `x` is **close to or above** 1.0, e.g. `x < 1.0 - 1e-9` as the condition to continue.
:::

## Recap
- Never use a mutable default: `None` plus `if x is None: x = []`.
- Don't reuse built-in names (`sum`, `list`, `max`, `min`, `str`…) for your variables.
- Don't modify a list while iterating over it: build a new one.
- Don't test floats for equality; use inequalities or `math.isclose`.
