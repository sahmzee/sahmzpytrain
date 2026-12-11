---
id: s02-l11
title: Sorting with keys
minutes: 25
concepts: [sort.key, sort.stable, market.order_priority]
---

## Sorting by something

`sorted(xs, key=f)` orders items by `f(item)`. `reverse=True` flips it. `min` and `max` take
`key=` too. A `lambda` is a tiny anonymous function, handy for keys:

```python run
trades = [("ABC", 5, 99.5), ("XYZ", 2, 10.0), ("QRS", 9, 55.0)]
print(sorted(trades, key=lambda t: t[2]))                 # by price
print(sorted(trades, key=lambda t: t[1], reverse=True))   # by quantity, biggest first
print(max(trades, key=lambda t: t[1]))
print(sorted(trades, key=lambda t: (t[1] > 4, t[0])))     # a tuple key: sort by several things
```

Sorting is **stable**: items with equal keys keep their original relative order.

> 📈 **Market note: the order book.** An exchange keeps buy orders (**bids**) and sell orders (**asks**).
> The **best bid** is the highest price someone will pay; the **best ask** is the lowest price someone will
> accept. Among orders at the same price, the **earliest** gets filled first (**price-time priority**), which
> is exactly what a stable sort gives you.

::: exercise ex1 code "Sort by price, then time"
concepts: [sort.key]
reviews: [tuple.basic]

Each order is a tuple `(time, price)`. Write `by_price_then_time(orders)` returning a **new** list
sorted by price (lowest first), ties broken by earlier time. Use a tuple as the key.

```python starter
def by_price_then_time(orders):
    ...
```

```python solution
def by_price_then_time(orders):
    return sorted(orders, key=lambda o: (o[1], o[0]))
```

```python tests
@test("example", visible=True)
def _():
    orders = [(3, 100), (1, 101), (2, 100), (4, 99)]
    expect_equal(by_price_then_time(orders), [(4, 99), (2, 100), (3, 100), (1, 101)], msg="by_price_then_time(...)")

@test("input unchanged, empty")
def _():
    o = [(2, 5), (1, 5)]
    by_price_then_time(o)
    expect_equal(o, [(2, 5), (1, 5)], msg="The original list")
    expect_equal(by_price_then_time([]), [], msg="by_price_then_time([])")
```

#### Hint
`key=lambda o: ...` should return both pieces, price first.

#### Hint
A tuple key compares its first element, then the second when they tie: `(o[1], o[0])`.
:::

::: exercise ex2 code "Best bid and best ask"
concepts: [sort.key, market.order_priority]
reviews: [market.bid_ask, func.multi_return]

Orders are `(price, qty)` tuples. Write `best_bid_ask(bids, asks)` returning
`(best_bid_price, best_ask_price)`: the **highest** bid price and the **lowest** ask price.
If a side is empty use `None` for it.

```python starter
def best_bid_ask(bids, asks):
    ...
```

```python solution
def best_bid_ask(bids, asks):
    best_bid = max(bids, key=lambda o: o[0])[0] if bids else None
    best_ask = min(asks, key=lambda o: o[0])[0] if asks else None
    return best_bid, best_ask
```

```python tests
@test("example", visible=True)
def _():
    bids = [(99.5, 10), (99.75, 3), (99.0, 8)]
    asks = [(100.25, 5), (100.0, 7)]
    expect_equal(best_bid_ask(bids, asks), (99.75, 100.0), msg="best_bid_ask(...)")

@test("empty sides")
def _():
    expect_equal(best_bid_ask([], [(101, 1)]), (None, 101), msg="empty bids")
    expect_equal(best_bid_ask([(99, 1)], []), (99, None), msg="empty asks")
    expect_equal(best_bid_ask([], []), (None, None), msg="both empty")
```

#### Hint
`max` and `min` accept `key=` just like `sorted`. Remember the answer is a price, not a whole order.

#### Hint
Guard the empty case with `if bids:` before calling `max`.
:::

::: exercise ex3 code "Top 3 by volume"
concepts: [sort.key, dict.items]
reviews: [dict.get_count, tuple.unpack]

Given `volumes`, a dict `{symbol: shares traded}`, write `top_n(volumes, n)` returning the list of the
`n` symbols with the largest volume, biggest first. (Assume no ties.)

```python starter
def top_n(volumes, n):
    ...
```

```python solution
def top_n(volumes, n):
    ranked = sorted(volumes.items(), key=lambda kv: kv[1], reverse=True)
    return [symbol for symbol, vol in ranked[:n]]
```

```python tests
@test("example", visible=True)
def _():
    v = {"A": 50, "B": 900, "C": 20, "D": 400}
    expect_equal(top_n(v, 3), ["B", "D", "A"], msg="top_n(v, 3)")

@test("n bigger than the dict, n = 0")
def _():
    expect_equal(top_n({"A": 1, "B": 2}, 5), ["B", "A"], msg="top_n(..., 5)")
    expect_equal(top_n({"A": 1}, 0), [], msg="top_n(..., 0)")
```

#### Hint
Sort `volumes.items()` by the **value** part of each pair, descending.

#### Hint
Take the first `n` of the sorted pairs with a slice and keep only the symbols.
:::

::: exercise ex4 predict "Stability"
concepts: [sort.stable, market.order_priority]

Orders are `(arrival_order, price)`:

```python snippet
orders = [(1, 100), (2, 99), (3, 100), (4, 99)]
by_price = sorted(orders, key=lambda o: o[1])
print(by_price)
print([o[0] for o in sorted(orders, key=lambda o: o[1], reverse=True)])
```

#### Hint
Equal keys keep their original relative order, even with `reverse=True`.
:::

## Recap
- `sorted(xs, key=..., reverse=...)`, `min`/`max` with `key`; `lambda` for short keys.
- A tuple key sorts by several criteria in turn.
- Sorting is stable, which gives you price-time priority for free.
