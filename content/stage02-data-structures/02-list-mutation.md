---
id: s02-l02
title: "Lists II: mutation and aliasing"
minutes: 25
concepts: [list.methods, list.alias]
---

## Lists can change

```python run
q = [3, 1, 2]
q.append(9)        # add at the end
q.insert(0, 7)     # insert at an index
last = q.pop()     # remove and return the last item
first = q.pop(0)   # remove and return item at index 0
q.remove(1)        # remove the first item equal to 1
print(q, last, first)
```

`xs.sort()` sorts **in place** and returns `None`; `sorted(xs)` returns a **new** sorted list.

## Two names, one list

```python run
a = [1, 2, 3]
b = a            # NOT a copy: both names refer to the same list
b.append(4)
print(a)         # [1, 2, 3, 4]
c = a.copy()     # a real (shallow) copy; a[:] does the same
c.append(5)
print(a, c)
```

Passing a list to a function gives the function the **same** list, so changing it inside changes it outside.

::: exercise ex1 predict "The aliasing trap"
concepts: [list.alias]

```python snippet
a = [1, 2, 3]
b = a
c = a.copy()
b[0] = 99
c[1] = 77
print(a, b, c)
```

#### Hint
Which of `b` and `c` share the original list?
:::

::: exercise ex2 code "Remove outliers (safely)"
concepts: [list.alias, list.methods]
reviews: [loop.for_range, bool.logic]

Write `remove_outliers(xs, lo, hi)` returning a **new** list holding only the items with
`lo <= x <= hi`, in the original order. The input list must not change.

```python starter
def remove_outliers(xs, lo, hi):
    ...
```

```python solution
def remove_outliers(xs, lo, hi):
    kept = []
    for x in xs:
        if lo <= x <= hi:
            kept.append(x)
    return kept
```

```python tests
@test("example", visible=True)
def _():
    expect_equal(remove_outliers([1, 50, 3, -20, 7], 0, 10), [1, 3, 7], msg="remove_outliers([1, 50, 3, -20, 7], 0, 10)")

@test("the input is not changed")
def _():
    data = [5, 100, 6]
    out = remove_outliers(data, 0, 10)
    expect_equal(data, [5, 100, 6], msg="The input list after the call")
    expect(out is not data, "Return a new list, not the same one.")

@test("edges are inclusive; empty input")
def _():
    expect_equal(remove_outliers([0, 10, 11], 0, 10), [0, 10], msg="remove_outliers([0, 10, 11], 0, 10)")
    expect_equal(remove_outliers([], 0, 1), [], msg="remove_outliers([], 0, 1)")
```

#### Hint
Build up a fresh list rather than deleting from the one you were given.

#### Hint
`for x in xs:` and `append` the ones satisfying `lo <= x <= hi`.
:::

::: exercise ex3 code "A queue of orders"
concepts: [list.methods]

Orders arrive at the back and are served from the front (first in, first out). Write
`serve(queue, n)` that removes and returns the first `n` items of `queue` as a list (in serving
order), **modifying `queue`** so they're gone. Assume `n <= len(queue)`.

```python starter
def serve(queue, n):
    ...
```

```python solution
def serve(queue, n):
    served = []
    for _ in range(n):
        served.append(queue.pop(0))
    return served
```

```python tests
@test("example", visible=True)
def _():
    q = ["a", "b", "c", "d"]
    expect_equal(serve(q, 2), ["a", "b"], msg="serve(q, 2) return value")
    expect_equal(q, ["c", "d"], msg="queue afterwards")

@test("serve everything, serve nothing")
def _():
    q = [1, 2]
    expect_equal(serve(q, 0), [], msg="serve(q, 0)")
    expect_equal(q, [1, 2], msg="queue after serving 0")
    expect_equal(serve(q, 2), [1, 2], msg="serve(q, 2)")
    expect_equal(q, [], msg="queue after serving all")
```

#### Hint
`pop(0)` removes and returns the front item. Repeat it `n` times.

#### Hint
Collect each popped item in a new list and return that list at the end.
:::

::: exercise ex4 fix "It changed my data!"
concepts: [list.alias, list.methods]

`sorted_prices(prices)` should return a sorted list **without** changing the caller's list,
and `highest(prices)` should return the maximum. Right now the caller's data gets reordered.
Fix `sorted_prices` (one line).

```python starter
def sorted_prices(prices):
    prices.sort()
    return prices

def highest(prices):
    return max(prices)
```

```python solution
def sorted_prices(prices):
    return sorted(prices)

def highest(prices):
    return max(prices)
```

```python tests
@test("returns a sorted list", visible=True)
def _():
    expect_equal(sorted_prices([3, 1, 2]), [1, 2, 3], msg="sorted_prices([3, 1, 2])")

@test("does not change its argument")
def _():
    data = [3, 1, 2]
    sorted_prices(data)
    expect_equal(data, [3, 1, 2], msg="The original list after sorted_prices")
```

#### Hint
`.sort()` changes the list itself. Which tool gives you a new sorted list?

#### Hint
It's a built-in function (not a method) that takes the list as its argument.
:::

## Recap
- `append`, `insert`, `pop`, `remove`, `extend`, `sort` change the list in place.
- `sorted(xs)` makes a new list; `b = a` makes **no** copy; use `a.copy()` or `a[:]`.
- Prefer functions that build and return new lists; mutate only on purpose.
