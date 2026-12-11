---
id: s02-l09
title: Sets
minutes: 20
concepts: [set.basic, set.ops]
---

## Unordered, no duplicates

```python run
s = {3, 1, 3, 2, 1}
print(s, len(s))                  # duplicates vanish
s.add(9)
print(2 in s)                     # fast membership test
print(set([1, 1, 2]), set("hello"))
a, b = {1, 2, 3}, {3, 4}
print(a | b, a & b, a - b, a ^ b)  # union, intersection, difference, symmetric difference
```

`{}` is an empty **dict**; make an empty set with `set()`. Sets have no order and no indexing.

::: exercise ex1 code "Unique symbols"
concepts: [set.basic]
reviews: [tuple.unpack]

Write `unique_symbols(trades)` for `(symbol, qty)` tuples returning the **sorted list** of
distinct symbols traded.

```python starter
def unique_symbols(trades):
    ...
```

```python solution
def unique_symbols(trades):
    return sorted({symbol for symbol, qty in trades})
```

```python tests
@test("example", visible=True)
def _():
    expect_equal(unique_symbols([("B", 1), ("A", 2), ("B", 3)]), ["A", "B"], msg="unique_symbols(...)")

@test("empty")
def _():
    expect_equal(unique_symbols([]), [], msg="unique_symbols([])")
```

#### Hint
Collect the symbols into a set to remove duplicates, then make it a sorted list.

#### Hint
`sorted(some_set)` returns a list.
:::

::: exercise ex2 code "Both days, only Monday"
concepts: [set.ops]
reviews: [set.basic]

`monday` and `tuesday` are lists of symbols traded on each day. Write
`compare_days(monday, tuesday)` returning a tuple of three **sorted lists**:
(traded on both days, only Monday, only Tuesday).

```python starter
def compare_days(monday, tuesday):
    ...
```

```python solution
def compare_days(monday, tuesday):
    m, t = set(monday), set(tuesday)
    return sorted(m & t), sorted(m - t), sorted(t - m)
```

```python tests
@test("example", visible=True)
def _():
    expect_equal(compare_days(["A", "B", "C"], ["B", "C", "D", "D"]), (["B", "C"], ["A"], ["D"]), msg="compare_days(...)")

@test("disjoint and empty")
def _():
    expect_equal(compare_days(["A"], ["B"]), ([], ["A"], ["B"]), msg="compare_days(['A'], ['B'])")
    expect_equal(compare_days([], []), ([], [], []), msg="compare_days([], [])")
```

#### Hint
Turn both lists into sets; each answer is one set operator.

#### Hint
`&` both, `-` only the first, and the reverse subtraction for the third.
:::

::: exercise ex3 mcq "Why use a set?"
concepts: [set.basic]

You must check millions of times whether an order id is in a collection of 100,000 known ids.
Which is best?

- [ ] A list: `id in ids`
  > That scans the list item by item (up to 100,000 comparisons per check).
- [x] A set: `id in ids`
  > Right: set (and dict) lookups take roughly constant time however big they are.
- [ ] A sorted list with a loop
  > Still slower, and more code.
- [ ] A string of ids joined together
  > Awkward and slow, and risks false matches.

#### Hint
Which structure is built for "is it in there?" questions?
:::

## Recap
- Sets hold unique items; `x in s` is fast.
- `|` union, `&` intersection, `-` difference, `^` exactly-one.
- `set()` for empty; `sorted(s)` when you need an ordered list.
