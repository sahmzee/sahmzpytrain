---
id: s02
stage: 2
---

::: exercise li-1 predict "Indexing"
concepts: [list.index]

```python snippet
xs = [10, 20, 30, 40]
print(xs[0], xs[-1], xs[len(xs) - 2], len(xs))
```

#### Hint
Negative indices count from the end; the last valid index is `len(xs) - 1`.
:::

::: exercise li-2 code "Second to last"
concepts: [list.index]

Write `second_last(xs)` returning the second-to-last item of a list with at least two items.

```python starter
def second_last(xs):
    ...
```

```python solution
def second_last(xs):
    return xs[-2]
```

```python tests
@test("examples")
def _():
    expect_equal(second_last([1, 2, 3]), 2, msg="second_last([1, 2, 3])")
    expect_equal(second_last(["a", "b"]), "a", msg="second_last(['a', 'b'])")
```

#### Hint
Think negative indices.

#### Hint
`xs[-1]` is the last item, so what is `xs[-2]`?
:::

::: exercise ls-1 predict "Slices"
concepts: [list.slice]

```python snippet
xs = [0, 1, 2, 3, 4, 5, 6]
print(xs[2:5], xs[:3], xs[-2:], xs[::3])
```

#### Hint
The end index is excluded; `::3` takes every third item.
:::

::: exercise ls-2 code "Every other price"
concepts: [list.slice]

Write `every_other(xs)` returning the 1st, 3rd, 5th, … items as a new list, using a slice.

```python starter
def every_other(xs):
    ...
```

```python solution
def every_other(xs):
    return xs[::2]
```

```python tests
@test("examples")
def _():
    expect_equal(every_other([1, 2, 3, 4, 5]), [1, 3, 5], msg="every_other([1, 2, 3, 4, 5])")
    expect_equal(every_other([]), [], msg="every_other([])")
    expect_equal(every_other([9, 8]), [9], msg="every_other([9, 8])")
```

#### Hint
The third number in a slice is the step.

#### Hint
`xs[::2]`
:::

::: exercise lm-1 predict "List methods"
concepts: [list.methods]

```python snippet
q = [5, 3]
q.append(8)
q.insert(1, 4)
x = q.pop(0)
q.remove(8)
print(q, x)
```

#### Hint
Track the list after each line.
:::

::: exercise lm-2 code "Latest first"
concepts: [list.methods]

Write `newest_first(items)` returning a **new** list with the items in reverse order. The input must not change (don't use `.reverse()` on it).

```python starter
def newest_first(items):
    ...
```

```python solution
def newest_first(items):
    return items[::-1]
```

```python tests
@test("examples")
def _():
    data = [1, 2, 3]
    expect_equal(newest_first(data), [3, 2, 1], msg="newest_first([1, 2, 3])")
    expect_equal(data, [1, 2, 3], msg="The original list")
```

#### Hint
`.reverse()` changes a list in place, so avoid it here.

#### Hint
A slice with a negative step gives a reversed copy.
:::

::: exercise la-1 predict "Who changed?"
concepts: [list.alias]

```python snippet
a = [1, 2]
b = a
c = a[:]
b.append(3)
c.append(4)
print(a, c)
```

#### Hint
`b` is another name for `a`; `a[:]` makes a copy.
:::

::: exercise la-2 mcq "Copying"
concepts: [list.alias]

Which line makes an **independent** copy of the list `a`?

- [ ] `b = a`
  > That's a second name for the same list.
- [x] `b = a.copy()`
  > Yes: a new list with the same items.
- [ ] `b = list` 
  > That just names the `list` type.
- [ ] `b == a`
  > That's a comparison, not an assignment.

#### Hint
Think about whether new list *objects* are created.
:::

::: exercise ie-1 predict "Looping over items"
concepts: [iter.for_each]

```python snippet
total = 0
for x in [3, 1, 4, 1, 5]:
    if x > 2:
        total += x
print(total)
```

#### Hint
Only items above 2 are added.
:::

::: exercise ie-2 code "Largest absolute value"
concepts: [iter.for_each]

Write `largest_abs(xs)` returning the largest absolute value in a non-empty list, with a `for` loop over the items (no `max`).

```python starter
def largest_abs(xs):
    ...
```

```python solution
def largest_abs(xs):
    best = abs(xs[0])
    for x in xs:
        if abs(x) > best:
            best = abs(x)
    return best
```

```python tests
@test("examples")
def _():
    expect_equal(largest_abs([3, -7, 5]), 7, msg="largest_abs([3, -7, 5])")
    expect_equal(largest_abs([-1]), 1, msg="largest_abs([-1])")
    expect_equal(largest_abs([0, 0]), 0, msg="largest_abs([0, 0])")
```

#### Hint
Keep the best value so far, starting from the first item.

#### Hint
`abs(x) > best` decides whether to update.
:::

::: exercise iz-1 predict "enumerate and zip"
concepts: [iter.enumerate_zip]

```python snippet
for i, ch in enumerate("abc"):
    print(i, ch)
print(list(zip([1, 2, 3], "xy")))
```

#### Hint
`zip` stops at the shorter input.
:::

::: exercise iz-2 code "Dot product"
concepts: [iter.enumerate_zip]

Write `dot(xs, ys)` returning $\sum x_i y_i$ for two equal-length lists, using `zip`.

```python starter
def dot(xs, ys):
    ...
```

```python solution
def dot(xs, ys):
    total = 0
    for x, y in zip(xs, ys):
        total += x * y
    return total
```

```python tests
@test("examples")
def _():
    expect_equal(dot([1, 2, 3], [4, 5, 6]), 32, msg="dot([1, 2, 3], [4, 5, 6])")
    expect_equal(dot([], []), 0, msg="dot([], [])")
```

#### Hint
Walk both lists at the same time.

#### Hint
Add `x * y` for each pair from `zip(xs, ys)`.
:::

::: exercise cl-1 predict "Comprehension"
concepts: [comp.list]

```python snippet
print([x * x for x in range(6) if x % 2 == 0])
print([c.upper() for c in "abc"])
```

#### Hint
The `if` filters before the expression is applied.
:::

::: exercise cl-2 code "Cubes of multiples of 3"
concepts: [comp.list]

Write `cubes_of_threes(n)` returning the cubes of the multiples of 3 in `range(n)`, as one comprehension.

```python starter
def cubes_of_threes(n):
    ...
```

```python solution
def cubes_of_threes(n):
    return [k ** 3 for k in range(n) if k % 3 == 0]
```

```python tests
@test("examples")
def _():
    expect_equal(cubes_of_threes(10), [0, 27, 216, 729], msg="cubes_of_threes(10)")
    expect_equal(cubes_of_threes(1), [0], msg="cubes_of_threes(1)")
    expect_equal(cubes_of_threes(0), [], msg="cubes_of_threes(0)")
```

#### Hint
Filter with `k % 3 == 0`.

#### Hint
`[k ** 3 for k in range(n) if ...]`
:::

::: exercise tb-1 mcq "Tuples"
concepts: [tuple.basic]

What happens with `t = (1, 2); t[0] = 9`?

- [ ] `t` becomes `(9, 2)`
  > That would need tuples to be mutable.
- [x] A `TypeError`: tuples can't be changed
  > Right: tuples are immutable.
- [ ] `t` becomes `(9,)`
  > Nothing like that happens.
- [ ] It works but prints a warning
  > Python gives an error, not a warning.

#### Hint
Tuples versus lists.
:::

::: exercise tb-2 predict "Tuples as records"
concepts: [tuple.basic, tuple.unpack]

```python snippet
trade = ("ABC", 100, 99.5)
symbol, qty, price = trade
print(len(trade), symbol, qty * price)
```

#### Hint
Unpacking assigns by position.
:::

::: exercise tu-1 predict "Swap and star"
concepts: [tuple.unpack]

```python snippet
a, b = 3, 8
a, b = b, a
first, *rest = [1, 2, 3]
print(a, b, first, rest)
```

#### Hint
The right-hand side is evaluated before assignment.
:::

::: exercise tu-2 code "Min and max together"
concepts: [tuple.unpack, func.multi_return]

Write `bounds(xs)` returning the tuple `(smallest, largest)` of a non-empty list.

```python starter
def bounds(xs):
    ...
```

```python solution
def bounds(xs):
    return min(xs), max(xs)
```

```python tests
@test("examples")
def _():
    expect_equal(bounds([3, 1, 4]), (1, 4), msg="bounds([3, 1, 4])")
    expect_equal(bounds([7]), (7, 7), msg="bounds([7])")
```

#### Hint
A function can return two values.

#### Hint
`return min(xs), max(xs)`
:::

::: exercise sj-1 predict "split and join"
concepts: [str.split_join]

```python snippet
words = "a,b,,c".split(",")
print(words)
print("-".join(words))
print("  pad ".strip() + "|")
```

#### Hint
Empty pieces are kept when you split on a separator.
:::

::: exercise sj-2 code "Title-case a name"
concepts: [str.split_join]

Write `tidy_name(raw)` turning `"  ada   LOVELACE "` into `"Ada Lovelace"` (each word capitalised, single spaces). Use `split`, `capitalize` and `join`.

```python starter
def tidy_name(raw):
    ...
```

```python solution
def tidy_name(raw):
    return " ".join(w.capitalize() for w in raw.split())
```

```python tests
@test("examples")
def _():
    expect_equal(tidy_name("  ada   LOVELACE "), "Ada Lovelace", msg="tidy_name(...)")
    expect_equal(tidy_name("x"), "X", msg="tidy_name('x')")
    expect_equal(tidy_name(""), "", msg="tidy_name('')")
```

#### Hint
`split()` with no argument also removes the extra whitespace.

#### Hint
`" ".join(...)` of the capitalised words.
:::

::: exercise db-1 predict "Dict basics"
concepts: [dict.basic]

```python snippet
d = {"a": 1, "b": 2}
d["c"] = 3
d["a"] = 10
print(d, "b" in d, len(d))
```

#### Hint
Assigning to a new key adds it; to an existing key, updates it.
:::

::: exercise db-2 mcq "Missing key"
concepts: [dict.basic, dict.get_count]

`d = {"a": 1}`. What does `d["z"]` do?

- [ ] Returns `None`
  > That's what `d.get("z")` does.
- [ ] Returns 0
  > Only if you ask with `.get("z", 0)`.
- [x] Raises a `KeyError`
  > Yes: plain lookup of a missing key is an error.
- [ ] Adds the key with an empty value
  > Lookup never adds anything.

#### Hint
Compare `[]` with `.get`.
:::

::: exercise dg-1 code "Letter counts"
concepts: [dict.get_count]

Write `letter_counts(s)` returning `{letter: count}` for the characters of `s`.

```python starter
def letter_counts(s):
    ...
```

```python solution
def letter_counts(s):
    counts = {}
    for ch in s:
        counts[ch] = counts.get(ch, 0) + 1
    return counts
```

```python tests
@test("examples")
def _():
    expect_equal(letter_counts("abca"), {"a": 2, "b": 1, "c": 1}, msg="letter_counts('abca')")
    expect_equal(letter_counts(""), {}, msg="letter_counts('')")
```

#### Hint
Use `.get(key, 0)` so the first sighting starts at 0.

#### Hint
`counts[ch] = counts.get(ch, 0) + 1`
:::

::: exercise dg-2 predict "get with a default"
concepts: [dict.get_count]

```python snippet
d = {}
for x in [2, 3, 2, 2]:
    d[x] = d.get(x, 0) + 1
print(d, d.get(9, -1))
```

#### Hint
Each item adds 1 to its own counter.
:::

::: exercise di-1 predict "Iterating a dict"
concepts: [dict.items]

```python snippet
d = {"x": 1, "y": 2}
for k, v in d.items():
    print(k, v * 10)
print(sum(d.values()), list(d.keys()))
```

#### Hint
`.items()` gives `(key, value)` pairs.
:::

::: exercise di-2 code "Largest value's key"
concepts: [dict.items]

Write `argmax(d)` returning the key whose value is largest (no ties, non-empty dict), by looping over `d.items()`.

```python starter
def argmax(d):
    ...
```

```python solution
def argmax(d):
    best_k, best_v = None, None
    for k, v in d.items():
        if best_v is None or v > best_v:
            best_k, best_v = k, v
    return best_k
```

```python tests
@test("examples")
def _():
    expect_equal(argmax({"a": 1, "b": 9, "c": 4}), "b", msg="argmax(...)")
    expect_equal(argmax({"only": -5}), "only", msg="argmax({'only': -5})")
```

#### Hint
Remember the best key and value so far.

#### Hint
Update them when `v` beats the best value.
:::

::: exercise dn-1 predict "Nested lookup"
concepts: [dict.nested]

```python snippet
book = {"bids": {99: 5, 98: 8}, "asks": {101: 3}}
print(book["bids"][99], len(book["asks"]))
book["asks"][102] = 7
print(sorted(book["asks"]))
```

#### Hint
Index the outer dict first, then the inner one.
:::

::: exercise dn-2 code "Group words by first letter"
concepts: [dict.nested]

Write `by_first_letter(words)` returning `{first letter: [words starting with it]}`, words in original order.

```python starter
def by_first_letter(words):
    ...
```

```python solution
def by_first_letter(words):
    groups = {}
    for w in words:
        groups.setdefault(w[0], []).append(w)
    return groups
```

```python tests
@test("examples")
def _():
    expect_equal(by_first_letter(["apple", "bat", "ant"]), {"a": ["apple", "ant"], "b": ["bat"]}, msg="by_first_letter(...)")
    expect_equal(by_first_letter([]), {}, msg="by_first_letter([])")
```

#### Hint
Each key needs its own list to append to.

#### Hint
`groups.setdefault(key, []).append(w)` creates the list on first use.
:::

::: exercise dc-1 predict "Dict comprehension"
concepts: [dict.comp]

```python snippet
print({k: k * k for k in range(4)})
print({w: len(w) for w in ["a", "bcd"]})
```

#### Hint
`{key: value for item in iterable}`
:::

::: exercise dc-2 code "Round the prices"
concepts: [dict.comp, dict.items]

Write `rounded(prices)` returning a new dict with every value rounded to 1 decimal place.

```python starter
def rounded(prices):
    ...
```

```python solution
def rounded(prices):
    return {k: round(v, 1) for k, v in prices.items()}
```

```python tests
@test("examples")
def _():
    expect_equal(rounded({"a": 1.26, "b": 2.0}), {"a": 1.3, "b": 2.0}, msg="rounded(...)")
    expect_equal(rounded({}), {}, msg="rounded({})")
```

#### Hint
A dict comprehension over `.items()`.

#### Hint
`{k: round(v, 1) for k, v in prices.items()}`
:::

::: exercise sb-1 predict "Sets"
concepts: [set.basic]

```python snippet
s = {3, 1, 3, 2}
s.add(2)
s.add(7)
print(sorted(s), len(s), 3 in s)
```

#### Hint
Duplicates vanish; `sorted` gives a list.
:::

::: exercise sb-2 code "Any repeats?"
concepts: [set.basic]

Write `has_duplicates(xs)` returning `True` if any item appears more than once, using a set.

```python starter
def has_duplicates(xs):
    ...
```

```python solution
def has_duplicates(xs):
    return len(set(xs)) < len(xs)
```

```python tests
@test("examples")
def _():
    expect_equal(has_duplicates([1, 2, 3, 2]), True, msg="has_duplicates([1, 2, 3, 2])")
    expect_equal(has_duplicates([1, 2, 3]), False, msg="has_duplicates([1, 2, 3])")
    expect_equal(has_duplicates([]), False, msg="has_duplicates([])")
```

#### Hint
Converting to a set drops duplicates. How does its length compare?

#### Hint
`len(set(xs)) < len(xs)`
:::

::: exercise so-1 predict "Set operators"
concepts: [set.ops]

```python snippet
a = {1, 2, 3, 4}
b = {3, 4, 5}
print(sorted(a | b), sorted(a & b), sorted(a - b), sorted(a ^ b))
```

#### Hint
Union, intersection, difference, symmetric difference.
:::

::: exercise so-2 code "New symbols today"
concepts: [set.ops]

Write `new_symbols(yesterday, today)` returning the **sorted list** of symbols in `today` that are not in `yesterday`.

```python starter
def new_symbols(yesterday, today):
    ...
```

```python solution
def new_symbols(yesterday, today):
    return sorted(set(today) - set(yesterday))
```

```python tests
@test("examples")
def _():
    expect_equal(new_symbols(["A", "B"], ["B", "C", "C", "D"]), ["C", "D"], msg="new_symbols(...)")
    expect_equal(new_symbols(["A"], ["A"]), [], msg="new_symbols(['A'], ['A'])")
```

#### Hint
Which set operator means "in one but not the other"?

#### Hint
`set(today) - set(yesterday)`
:::

::: exercise sv-1 predict "Mean and variance"
concepts: [stats.mean_var]

```python snippet
xs = [2, 4, 6, 8, 10]
m = sum(xs) / len(xs)
print(m, sum((x - m) ** 2 for x in xs) / len(xs), sum((x - m) ** 2 for x in xs) / (len(xs) - 1))
```

#### Hint
Population variance divides by n, sample variance by n − 1.
:::

::: exercise sv-2 mcq "ddof"
concepts: [stats.mean_var]

You have 20 daily returns and want an unbiased estimate of the underlying variance. Divide the sum of squared deviations by:

- [ ] 20
  > That's the population formula (ddof = 0).
- [x] 19
  > Yes: the sample variance uses n − 1 (ddof = 1).
- [ ] 21
  > Never n + 1.
- [ ] √20
  > That would be for a standard deviation scale, not a variance.

#### Hint
Bessel's correction.
:::

::: exercise sm-1 predict "Median"
concepts: [stats.median]

```python snippet
xs = sorted([9, 1, 4, 7])
print(xs, (xs[1] + xs[2]) / 2)
```

#### Hint
With four values the median is the average of the middle two.
:::

::: exercise sm-2 code "Median or mean?"
concepts: [stats.median, stats.mean_var]

Write `robust_center(xs)` returning the **median** of a non-empty list (average of the two middle values for an even count), without changing `xs`.

```python starter
def robust_center(xs):
    ...
```

```python solution
def robust_center(xs):
    s = sorted(xs)
    n = len(s)
    if n % 2:
        return s[n // 2]
    return (s[n // 2 - 1] + s[n // 2]) / 2
```

```python tests
@test("examples")
def _():
    expect_equal(robust_center([1, 100, 2]), 2, msg="robust_center([1, 100, 2])")
    expect_close(robust_center([4, 1, 3, 2]), 2.5, msg="robust_center([4, 1, 3, 2])")
    d = [3, 1]
    robust_center(d)
    expect_equal(d, [3, 1], msg="input after the call")
```

#### Hint
Sort a copy first.

#### Hint
Odd count: the middle one. Even count: average the two middle ones.
:::

::: exercise sc-1 mcq "Correlation"
concepts: [stats.corr]

`correlation(xs, ys)` is −1. What does that tell you?

- [x] `ys` is exactly a decreasing linear function of `xs`
  > Yes: perfect negative linear relationship.
- [ ] `xs` and `ys` are independent
  > Independence would give a correlation near 0.
- [ ] There's a bug: correlations are ≥ 0
  > Correlations lie in [−1, 1].
- [ ] `ys` is always smaller than `xs`
  > Correlation is about co-movement, not size.

#### Hint
Think of the line y = −2x + 1.
:::

::: exercise sc-2 code "Covariance"
concepts: [stats.corr, iter.enumerate_zip]

Write `cov(xs, ys)`: the population covariance (divide by `n`) of two equal-length lists.

```python starter
def cov(xs, ys):
    ...
```

```python solution
def cov(xs, ys):
    mx = sum(xs) / len(xs)
    my = sum(ys) / len(ys)
    return sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / len(xs)
```

```python tests
@test("examples")
def _():
    expect_close(cov([1, 2, 3], [2, 4, 6]), 4 / 3, msg="cov([1, 2, 3], [2, 4, 6])")
    expect_close(cov([1, 2, 3], [5, 5, 5]), 0.0, msg="cov with a constant")
```

#### Hint
Average the products of paired deviations from the means.

#### Hint
Use `zip(xs, ys)` to pair them up.
:::

::: exercise sk-1 predict "Sorting with a key"
concepts: [sort.key]

```python snippet
words = ["pear", "fig", "banana"]
print(sorted(words, key=len))
print(sorted(words, key=len, reverse=True))
print(max(words, key=lambda w: w[-1]))
```

#### Hint
The key function turns each item into the thing that's compared.
:::

::: exercise sk-2 code "Cheapest order"
concepts: [sort.key]

Orders are `(id, price)` tuples. Write `cheapest(orders)` returning the id of the order with the lowest price (non-empty list, no ties).

```python starter
def cheapest(orders):
    ...
```

```python solution
def cheapest(orders):
    return min(orders, key=lambda o: o[1])[0]
```

```python tests
@test("examples")
def _():
    expect_equal(cheapest([(1, 9.5), (2, 7.0), (3, 8.0)]), 2, msg="cheapest(...)")
    expect_equal(cheapest([(5, 1)]), 5, msg="cheapest([(5, 1)])")
```

#### Hint
`min` accepts `key=` like `sorted`.

#### Hint
`min(orders, key=lambda o: o[1])` gives an order; you want its id.
:::

::: exercise ss-1 predict "Stable sort"
concepts: [sort.stable]

```python snippet
items = [("a", 2), ("b", 1), ("c", 2), ("d", 1)]
print([n for n, k in sorted(items, key=lambda t: t[1])])
```

#### Hint
Items with equal keys keep their original order.
:::

::: exercise ss-2 mcq "Why stability matters"
concepts: [sort.stable, market.order_priority]

Orders at the same price were appended in arrival order. After `sorted(orders, key=price)`, which order is first among equal prices?

- [x] The earliest arrival
  > Yes: a stable sort keeps arrival order among ties, which is price-time priority.
- [ ] The latest arrival
  > Only with `reverse=True` applied to the *whole* sort would that matter, and even then ties keep their order.
- [ ] A random one
  > Python's sort is deterministic.
- [ ] It depends on the Python version
  > Stability is guaranteed by the language.

#### Hint
Python guarantees the stability of `sorted`.
:::

::: exercise dsc-1 mcq "Pick a structure"
concepts: [ds.choose]

You need to look up a customer's record by their account number thousands of times. Best choice?

- [ ] A list of records, scanned each time
  > Every lookup would take a full scan.
- [x] A dict `{account_number: record}`
  > Direct lookup by key.
- [ ] A set of account numbers
  > It would tell you who exists, but not give the record.
- [ ] A tuple of records
  > Same scanning problem as a list, and it can't change.

#### Hint
What do you query by?
:::

::: exercise dsc-2 mcq "Unique and fast"
concepts: [ds.choose, set.basic]

Which is best for 'have I seen this id before?' checks while reading a huge stream?

- [ ] A list
  > `in` on a list scans it item by item.
- [x] A set
  > Fast membership and automatic uniqueness.
- [ ] A string
  > Searching text is slow and error-prone.
- [ ] A tuple
  > Immutable, so you couldn't add new ids.

#### Hint
Which structure is made for membership tests?
:::

::: exercise mp-1 predict "Position after trades"
concepts: [market.position]

```python snippet
position = 0
for qty in [100, -30, -90, 50]:
    position += qty
print(position)
```

#### Hint
Buys are positive, sells negative. A negative position means being short.
:::

::: exercise mp-2 code "Is it flat?"
concepts: [market.position, iter.for_each]

Write `ends_flat(trades)` returning `True` if the signed quantities in `trades` sum to zero (the final position is flat).

```python starter
def ends_flat(trades):
    ...
```

```python solution
def ends_flat(trades):
    return sum(trades) == 0
```

```python tests
@test("examples")
def _():
    expect_equal(ends_flat([100, -60, -40]), True, msg="ends_flat([100, -60, -40])")
    expect_equal(ends_flat([5, -3]), False, msg="ends_flat([5, -3])")
    expect_equal(ends_flat([]), True, msg="ends_flat([])")
```

#### Hint
The final position is the total of all trades.

#### Hint
`sum(trades) == 0`
:::

::: exercise md-1 predict "Drawdown by hand"
concepts: [market.drawdown]

```python snippet
peak = 0
worst = 0
for p in [10, 14, 11, 9, 12]:
    peak = max(peak, p)
    worst = max(worst, peak - p)
print(peak, worst)
```

#### Hint
Track the highest price so far and the largest gap below it.
:::

::: exercise md-2 mcq "What drawdown measures"
concepts: [market.drawdown]

The maximum drawdown of a price history is:

- [ ] The biggest one-day fall
  > Drawdown can be built up over many days.
- [x] The largest fall from a previous peak to a later low
  > Yes: how bad it got from the best point so far.
- [ ] The difference between highest and lowest price
  > The lowest might come *before* the highest, which isn't a loss.
- [ ] The average loss
  > It's a worst-case measure, not an average.

#### Hint
Peak first, then a trough after it.
:::

::: exercise mo-1 mcq "Best bid"
concepts: [market.order_priority, market.bid_ask]

Bids at 99.0, 99.5 and 98.5 are resting in an order book. Which is the best bid, and why?

- [x] 99.5: the highest price a buyer will pay
  > Yes: a seller would rather hit the highest bid.
- [ ] 98.5: the lowest price
  > That's the *worst* bid.
- [ ] 99.0: the middle one
  > Nothing special about the middle.
- [ ] The one that arrived first
  > Arrival time breaks ties at the *same* price only.

#### Hint
Sellers want the most money.
:::

::: exercise mo-2 code "Who gets filled first?"
concepts: [market.order_priority, sort.key]

Sell orders are `(price, arrival_time)` tuples. Write `fill_order(asks)` returning the list sorted by lowest price first, earlier arrival first among equal prices.

```python starter
def fill_order(asks):
    ...
```

```python solution
def fill_order(asks):
    return sorted(asks, key=lambda a: (a[0], a[1]))
```

```python tests
@test("examples")
def _():
    asks = [(101, 3), (100, 5), (101, 1), (100, 2)]
    expect_equal(fill_order(asks), [(100, 2), (100, 5), (101, 1), (101, 3)], msg="fill_order(...)")
    expect_equal(fill_order([]), [], msg="fill_order([])")
```

#### Hint
Price first, then time.

#### Hint
A tuple key: `(a[0], a[1])`.
:::

::: exercise wr-1 predict "One walk, by hand"
concepts: [walk.random]

```python snippet
steps = [1, -1, -1, 1, 1, 1]
pos = 0
path = [pos]
for s in steps:
    pos += s
    path.append(pos)
print(path, max(path))
```

#### Hint
Follow the running total.
:::

::: exercise wr-2 code "Did it ever go negative?"
concepts: [walk.random, iter.for_each]

Write `went_negative(path)` returning `True` if any position in the path is below 0.

```python starter
def went_negative(path):
    ...
```

```python solution
def went_negative(path):
    for x in path:
        if x < 0:
            return True
    return False
```

```python tests
@test("examples")
def _():
    expect_equal(went_negative([0, 1, 0, -1, 0]), True, msg="went_negative([0, 1, 0, -1, 0])")
    expect_equal(went_negative([0, 1, 2]), False, msg="went_negative([0, 1, 2])")
    expect_equal(went_negative([]), False, msg="went_negative([])")
```

#### Hint
Return early as soon as you find one.

#### Hint
Only return `False` after the whole loop finishes.
:::
