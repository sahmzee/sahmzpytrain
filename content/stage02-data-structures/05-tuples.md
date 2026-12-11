---
id: s02-l05
title: Tuples and unpacking
minutes: 25
concepts: [tuple.basic, tuple.unpack]
---

## A tuple is a fixed list

```python run
quote = (99.5, 100.5)     # (bid, ask)
print(quote[0], len(quote))
bid, ask = quote          # unpacking
print(ask - bid)
```

A tuple can't be changed after creation (`quote[0] = 1` is a `TypeError`), which makes it a good
**record**: a small bundle of related values such as `(price, qty)`. Functions that "return two
values" really return a tuple.

`*` collects the leftovers when unpacking:

```python run
first, *middle, last = [1, 2, 3, 4, 5]
print(first, middle, last)
```

::: exercise ex1 code "Total notional"
concepts: [tuple.unpack, iter.for_each]
reviews: [loop.accumulator]

A trade is a tuple `(price, qty)`. The **notional** of a trade is `price * qty`. Write
`total_notional(trades)` returning the sum over a list of trades, unpacking each tuple in the loop header.
`[(100, 5), (50, 2)]` gives `600`.

```python starter
def total_notional(trades):
    ...
```

```python solution
def total_notional(trades):
    total = 0
    for price, qty in trades:
        total += price * qty
    return total
```

```python tests
@test("example", visible=True)
def _():
    expect_equal(total_notional([(100, 5), (50, 2)]), 600, msg="total_notional([(100, 5), (50, 2)])")

@test("edge cases")
def _():
    expect_equal(total_notional([]), 0, msg="total_notional([])")
    expect_close(total_notional([(99.5, 10), (100.5, -10)]), -10.0, msg="mixed signs")
```

#### Hint
`for price, qty in trades:` unpacks each pair as you loop.

#### Hint
Add `price * qty` to an accumulator starting at 0.
:::

::: exercise ex2 code "Spread of a quote"
concepts: [tuple.unpack, market.bid_ask]
reviews: [str.format_spec]

Write `describe_quote(quote)` for a `(bid, ask)` tuple returning a string such as
`"99.50 / 100.50 (spread 1.00)"`.

```python starter
def describe_quote(quote):
    ...
```

```python solution
def describe_quote(quote):
    bid, ask = quote
    return f"{bid:.2f} / {ask:.2f} (spread {ask - bid:.2f})"
```

```python tests
@test("example", visible=True)
def _():
    expect_equal(describe_quote((99.5, 100.5)), "99.50 / 100.50 (spread 1.00)", msg="describe_quote((99.5, 100.5))")
    expect_equal(describe_quote((10, 10.25)), "10.00 / 10.25 (spread 0.25)", msg="describe_quote((10, 10.25))")
```

#### Hint
Unpack the tuple into two names first.

#### Hint
An f-string with `:.2f` three times: bid, ask and `ask - bid`.
:::

::: exercise ex3 predict "Unpacking with *"
concepts: [tuple.unpack]

```python snippet
a, b = 1, 2
a, b = b, a + b
head, *tail = (10, 20, 30, 40)
*init, last = "abc"
print(a, b)
print(head, tail)
print(init, last)
```

#### Hint
The right side is evaluated completely before assigning. `*name` always becomes a list.
:::

::: exercise ex4 mcq "Why tuples can be dict keys"
concepts: [tuple.basic]

Python allows `{(1, 2): "a"}` but not `{[1, 2]: "a"}`. Why?

- [x] Tuples can't be changed, so their value (and hash) is stable; lists could change while stored as a key.
  > Right: dictionary keys must be hashable, which in practice means immutable.
- [ ] Tuples are faster than lists.
  > They're slightly cheaper, but that isn't the reason.
- [ ] Lists can't contain numbers.
  > They can; this has nothing to do with the contents.
- [ ] Brackets `[ ]` are reserved for indexing.
  > `[1, 2]` is a perfectly good list value; the problem is mutability.

#### Hint
What would happen to the dictionary's lookup if a key changed after being stored?
:::

## Recap
- Tuples are immutable sequences, good for small records and for dict keys.
- Unpack with `a, b = pair`, in loop headers, and with `*rest`.
- `a, b = b, a` swaps; multiple return values are a tuple.
