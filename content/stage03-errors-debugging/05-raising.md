---
id: s03-l05
title: Raising exceptions
minutes: 25
concepts: [exc.raise]
---

## Failing loudly, on purpose

If a function gets input it can't sensibly work with, **raise** an exception rather than returning a
nonsense value or `None`:

```python run
def sqrt_of(x):
    if x < 0:
        raise ValueError(f"sqrt_of needs x >= 0, got {x}")
    return x ** 0.5

try:
    sqrt_of(-4)
except ValueError as e:
    print("caught:", e)
```

A good error message says **what** was wrong, **which value** was bad, and what was expected. Choose the
type that fits: `ValueError` for a bad value, `TypeError` for a bad type.

You can also catch an error, add context, and raise a new one that remembers the original:

```python run
try:
    try:
        int("x1")
    except ValueError as e:
        raise ValueError("line 7: bad quantity 'x1'") from e
except ValueError as e:
    print(e, "| caused by:", repr(e.__cause__))
```

> 📈 **Market note: orders.** An **order** says: buy or sell, how many, and (for a limit order) at what
> price. Exchanges reject nonsense: a zero quantity or a negative price. Your own code should too.

::: exercise ex1 code "Validate an order"
concepts: [exc.raise, market.bid_ask]
reviews: [bool.logic, dict.basic]

Write `make_order(side, qty, price)` that returns `{"side": side, "qty": qty, "price": price}` but raises
`ValueError` when:

- `side` is not `"BUY"` or `"SELL"`,
- `qty` is not a positive whole number (`int`),
- `price` is not greater than 0.

```python starter
def make_order(side, qty, price):
    ...
```

```python solution
def make_order(side, qty, price):
    if side not in ("BUY", "SELL"):
        raise ValueError(f"side must be BUY or SELL, got {side!r}")
    if not isinstance(qty, int) or qty <= 0:
        raise ValueError(f"qty must be a positive integer, got {qty!r}")
    if price <= 0:
        raise ValueError(f"price must be positive, got {price!r}")
    return {"side": side, "qty": qty, "price": price}
```

```python tests
@test("a valid order", visible=True)
def _():
    expect_equal(make_order("BUY", 100, 99.5), {"side": "BUY", "qty": 100, "price": 99.5}, msg='make_order("BUY", 100, 99.5)')

@test("bad side")
def _():
    expect_raises(ValueError, make_order, "HOLD", 1, 1.0)
    expect_raises(ValueError, make_order, "buy", 1, 1.0)

@test("bad quantity")
def _():
    expect_raises(ValueError, make_order, "SELL", 0, 1.0)
    expect_raises(ValueError, make_order, "SELL", -5, 1.0)
    expect_raises(ValueError, make_order, "SELL", 2.5, 1.0)

@test("bad price")
def _():
    expect_raises(ValueError, make_order, "SELL", 1, 0)
    expect_raises(ValueError, make_order, "SELL", 1, -3.2)
```

#### Hint
Check each rule in turn, and `raise ValueError(...)` the moment one fails; return the dict only at the end.

#### Hint
`isinstance(qty, int)` checks the type. Remember that quantity must also be positive.
:::

::: exercise ex2 code "A message that names the bad value"
concepts: [exc.raise, str.fstring]

Prices are whole numbers of pence and must be a multiple of the tick size. Write `check_tick(price, tick)` that
does nothing when `price % tick == 0`, and otherwise raises `ValueError` whose message contains **both** the
bad price and the tick size, e.g. `"price 103 is not a multiple of tick 5"`.

```python starter
def check_tick(price, tick):
    ...
```

```python solution
def check_tick(price, tick):
    if price % tick != 0:
        raise ValueError(f"price {price} is not a multiple of tick {tick}")
```

```python tests
@test("valid prices are accepted", visible=True)
def _():
    check_tick(100, 5)
    check_tick(0, 5)

@test("invalid price raises ValueError with a useful message")
def _():
    try:
        check_tick(103, 5)
    except ValueError as e:
        msg = str(e)
        expect("103" in msg, f"The message {msg!r} should mention the bad price (103).")
        expect("5" in msg, f"The message {msg!r} should mention the tick size (5).")
    else:
        fail("check_tick(103, 5) should raise a ValueError.")

@test("returns nothing")
def _():
    expect(check_tick(10, 5) is None, "A valid price should just return None.")
```

#### Hint
An f-string lets you put both values straight into the message.

#### Hint
`raise ValueError(f"price {price} is not a multiple of tick {tick}")`
:::

::: exercise ex3 code "Re-raise with context"
concepts: [exc.raise, exc.try_except]
reviews: [types.convert]

Write `read_price(text, line_no)` that returns `float(text)`. If the conversion fails, raise a **new**
`ValueError` whose message includes the line number and the bad text (e.g. `"line 7: bad price 'x1'"`), chained
to the original error with `raise ... from e`.

```python starter
def read_price(text, line_no):
    ...
```

```python solution
def read_price(text, line_no):
    try:
        return float(text)
    except ValueError as e:
        raise ValueError(f"line {line_no}: bad price {text!r}") from e
```

```python tests
@test("valid input", visible=True)
def _():
    expect_close(read_price("12.5", 3), 12.5, msg='read_price("12.5", 3)')

@test("context in the message")
def _():
    try:
        read_price("x1", 7)
    except ValueError as e:
        msg = str(e)
        expect("7" in msg and "x1" in msg, f"The message {msg!r} should mention the line number (7) and the bad text (x1).")
    else:
        fail('read_price("x1", 7) should raise a ValueError.')

@test("the original error is chained")
def _():
    try:
        read_price("zz", 1)
    except ValueError as e:
        expect(isinstance(e.__cause__, ValueError), "Use `raise ... from e` so the original error is kept as the cause.")
    else:
        fail("Expected a ValueError.")
```

#### Hint
Catch the conversion error with `except ValueError as e`, then raise a new, more informative error inside that block.

#### Hint
`raise ValueError(f"line {line_no}: bad price {text!r}") from e`
:::

## Recap
- `raise SomeError("message")` stops the function immediately.
- Good messages name the bad value and what was expected.
- `raise NewError(...) from e` adds context while keeping the original cause.
