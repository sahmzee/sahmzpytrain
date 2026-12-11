---
id: s02-l12
title: Choosing data structures
minutes: 25
concepts: [ds.choose, dict.nested]
---

## Which container?

| You need… | Use |
|---|---|
| An ordered collection you change | `list` |
| A fixed bundle of values (a record, a dict key) | `tuple` |
| Fast lookup by a name or id | `dict` |
| Unique items / fast "is it in there?" | `set` |

Real data often combines them: a **list of dicts** is a table, with one dict per row:

```python run
trades = [
    {"id": 1, "symbol": "ABC", "qty": 10},
    {"id": 2, "symbol": "XYZ", "qty": -5},
]
print(trades[1]["symbol"])
by_id = {t["id"]: t for t in trades}   # an index for fast lookup
print(by_id[2]["qty"])
```

Looking something up in a **list** means scanning it; in a **dict** it's one step. With 100,000 rows that is
the difference between instant and painfully slow.

::: exercise ex1 code "Index by id"
concepts: [ds.choose, dict.comp]
reviews: [dict.nested]

Write `index_by_id(records)` returning a dict from each record's `"id"` to the whole record.

```python starter
def index_by_id(records):
    ...
```

```python solution
def index_by_id(records):
    return {r["id"]: r for r in records}
```

```python tests
@test("example", visible=True)
def _():
    recs = [{"id": 7, "x": 1}, {"id": 3, "x": 2}]
    idx = index_by_id(recs)
    expect_equal(idx, {7: {"id": 7, "x": 1}, 3: {"id": 3, "x": 2}}, msg="index_by_id(recs)")

@test("empty; shares the records")
def _():
    expect_equal(index_by_id([]), {}, msg="index_by_id([])")
    r = {"id": 1}
    expect(index_by_id([r])[1] is r, "The values should be the same record objects.")
```

#### Hint
A dict comprehension: the key is `r["id"]`, the value is `r`.

#### Hint
`{r["id"]: r for r in records}`
:::

::: exercise ex2 mcq "Pick the structure"
concepts: [ds.choose]

You're tracking the **best price at each price level** of an order book: price → total size, and you
update and look up by price constantly. Which is the most natural?

- [ ] A list of sizes where the index is the price
  > Prices like 99.75 aren't valid list indices.
- [x] A dict `{price: total_size}`
  > Yes: lookup and update by price are single steps.
- [ ] A set of prices
  > A set remembers which prices exist, but not the size at each.
- [ ] A tuple `(price, size)`
  > A tuple holds one level only, and can't be updated.

#### Hint
You always ask "what is the size at **this** price?"
:::

::: exercise ex3 fix "Slow lookups"
concepts: [ds.choose, set.basic]
reviews: [loop.nested, dict.basic]

`count_known(order_ids, known_ids)` counts how many of `order_ids` appear in `known_ids`. It works, but
it scans the whole list for every id. Make it fast by changing the data structure (not the answer).

```python starter
def count_known(order_ids, known_ids):
    count = 0
    for oid in order_ids:
        for k in known_ids:
            if oid == k:
                count += 1
                break
    return count
```

```python solution
def count_known(order_ids, known_ids):
    known = set(known_ids)
    count = 0
    for oid in order_ids:
        if oid in known:
            count += 1
    return count
```

```python tests
@test("correct answers", visible=True)
def _():
    expect_equal(count_known([1, 2, 3, 4], [2, 4, 9]), 2, msg="count_known([1, 2, 3, 4], [2, 4, 9])")
    expect_equal(count_known([], [1]), 0, msg="count_known([], [1])")
    expect_equal(count_known([5, 5], [5]), 2, msg="duplicates in order_ids count each time")

@test("fast on big inputs")
def _():
    import time
    ids = list(range(20000))
    t0 = time.time()
    r = count_known(ids, list(range(10000, 30000)))
    elapsed = time.time() - t0
    expect_equal(r, 10000, msg="count_known on large lists")
    expect(elapsed < 1.0, f"That took {elapsed:.1f}s: scanning a list for every id is too slow.")
```

#### Hint
The slow part is looking each id up in a **list**. Which structure answers "is it in there?" quickly?

#### Hint
Convert `known_ids` to a set once, before the loop.
:::

## Recap
- list = ordered & changeable, tuple = fixed record, dict = lookup by key, set = unique & fast `in`.
- A list of dicts is a table; build a dict index when you look things up repeatedly.
- Choosing the right structure often matters more than clever code.
