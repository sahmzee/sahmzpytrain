---
id: s03-p3
title: "Project: Trade Log Analyser"
minutes: 50
kind: project
concepts: [log.parse, market.avg_cost, market.vwap, exc.raise, exc.try_except]
---

## What you'll build

You've been handed a **trade log**: a text file with one trade per line, like

```text
2026-01-05 BUY ABC 100 @ 99.50
```

Real logs are messy: typos, missing fields, blank lines. Your analyser must **never crash on bad data**: it reports
each bad line with a clear message and carries on with the rest. Then it computes the numbers a trader cares about.

> 📈 **Market note: average cost and PnL.** If you buy 100 shares at 99.50 and 50 more at 101.00, your
> **average cost** is the weighted average: $(100\times99.50+50\times101.00)/150 = 100.00$. When you **sell**, you
> *realise* a profit or loss of $(\text{sell price}-\text{average cost})\times\text{quantity}$; selling doesn't change the
> average cost of what's left. Profit on shares you still hold is **unrealised**.
>
> The **VWAP** (volume-weighted average price) of your trades is $\sum p\,q/\sum q$. It tells you the typical price
> you traded at, weighted by size.

The hidden tests include hostile inputs. Each part's earlier functions are included in the starter.

::: exercise part1 code "Part 1: parse one line"
concepts: [log.parse, exc.raise]
reviews: [str.split_join, types.convert]
solutionAfter: 5

Write `parse_line(line)` for lines `"DATE SIDE SYMBOL QTY @ PRICE"` returning a dict with keys `date`, `side` (upper-case), `symbol` (upper-case), `qty` (int) and `price` (float). Raise `ValueError` with a **clear message naming the bad part** when:

- there aren't exactly six whitespace-separated fields, or the fifth isn't `@`;
- the date isn't `YYYY-MM-DD` (month 01–12, day 01–31);
- the side isn't BUY or SELL (any letter case is accepted);
- the symbol isn't made of letters only;
- the quantity isn't a positive whole number;
- the price isn't a positive, finite number.

Never let any other kind of exception escape.

```python starter
def parse_line(line):
    ...
```

```python solution
def parse_line(line):
    parts = line.split()
    if len(parts) != 6 or parts[4] != "@":
        raise ValueError(f"expected 'DATE SIDE SYMBOL QTY @ PRICE', got {line!r}")
    date, side, symbol, qty_text, _, price_text = parts
    if not (len(date) == 10 and date[4] == "-" and date[7] == "-"
            and (date[:4] + date[5:7] + date[8:]).isdigit()
            and 1 <= int(date[5:7]) <= 12 and 1 <= int(date[8:]) <= 31):
        raise ValueError(f"bad date {date!r} (expected YYYY-MM-DD)")
    side = side.upper()
    if side not in ("BUY", "SELL"):
        raise ValueError(f"bad side {side!r} (must be BUY or SELL)")
    if not symbol.isalpha():
        raise ValueError(f"bad symbol {symbol!r}")
    try:
        qty = int(qty_text)
    except ValueError:
        raise ValueError(f"bad quantity {qty_text!r}") from None
    if qty <= 0:
        raise ValueError(f"quantity must be positive, got {qty}")
    try:
        price = float(price_text)
    except ValueError:
        raise ValueError(f"bad price {price_text!r}") from None
    if not (price > 0 and price != float("inf")):
        raise ValueError(f"price must be positive and finite, got {price_text!r}")
    return {"date": date, "side": side, "symbol": symbol.upper(), "qty": qty, "price": price}
```

```python tests
@test("a valid line", visible=True)
def _():
    expect_equal(parse_line("2026-01-05 BUY ABC 100 @ 99.50"),
                 {"date": "2026-01-05", "side": "BUY", "symbol": "ABC", "qty": 100, "price": 99.5},
                 msg="parse_line('2026-01-05 BUY ABC 100 @ 99.50')")

@test("case and spacing are normalised")
def _():
    expect_equal(parse_line("  2026-02-01   sell  xyz  7  @  10  "),
                 {"date": "2026-02-01", "side": "SELL", "symbol": "XYZ", "qty": 7, "price": 10.0},
                 msg="messy but valid line")

@test("wrong shape")
def _():
    for bad in ["", "BUY", "2026-01-05 BUY ABC 100 99.50", "2026-01-05 BUY ABC 100 @ 99.50 extra", "2026-01-05 BUY ABC 100 # 99.50"]:
        expect_raises(ValueError, parse_line, bad)

@test("bad dates")
def _():
    for bad in ["2026-1-05 BUY ABC 1 @ 1", "2026-13-05 BUY ABC 1 @ 1", "2026-01-32 BUY ABC 1 @ 1", "20260105 BUY ABC 1 @ 1", "2026-0a-05 BUY ABC 1 @ 1"]:
        expect_raises(ValueError, parse_line, bad)

@test("bad side, symbol")
def _():
    expect_raises(ValueError, parse_line, "2026-01-05 HOLD ABC 1 @ 1")
    expect_raises(ValueError, parse_line, "2026-01-05 BUY AB1 1 @ 1")

@test("bad quantities")
def _():
    for q in ["0", "-5", "1.5", "1e2", "abc"]:
        expect_raises(ValueError, parse_line, f"2026-01-05 BUY ABC {q} @ 1")

@test("bad prices")
def _():
    for p in ["0", "-1", "abc", "nan", "inf"]:
        expect_raises(ValueError, parse_line, f"2026-01-05 BUY ABC 1 @ {p}")

@test("messages name the problem")
def _():
    for line, needle in [("2026-01-05 HOLD ABC 1 @ 1", "HOLD"), ("2026-01-05 BUY ABC x7 @ 1", "x7"), ("2026-01-05 BUY ABC 1 @ -2", "-2")]:
        try:
            parse_line(line)
        except ValueError as e:
            expect(needle in str(e), f"The message {str(e)!r} should mention {needle!r}.")
        else:
            fail(f"{line!r} should raise ValueError.")
```

#### Hint
Split the line first, then check the pieces one at a time, raising `ValueError` with an f-string message as soon as one is wrong.

#### Hint
Converting with `int(...)`/`float(...)` raises its own `ValueError`; catch it and raise yours with a clearer message. `float('nan') > 0` is `False`, and infinity needs its own check.
:::

::: exercise part2 code "Part 2: parse a whole log"
concepts: [log.parse, exc.try_except]
reviews: [iter.enumerate_zip, tuple.basic]
solutionAfter: 5

Write `parse_log(text)` that returns `(trades, errors)`: `trades` is the list of parsed trade dicts (in order), and `errors` is a list of `(line_number, message)` tuples for the lines that failed (line numbers start at 1). **Blank lines and lines starting with `#` are skipped silently.**

```python starter
def parse_line(line):
    parts = line.split()
    if len(parts) != 6 or parts[4] != "@":
        raise ValueError(f"expected 'DATE SIDE SYMBOL QTY @ PRICE', got {line!r}")
    date, side, symbol, qty_text, _, price_text = parts
    if not (len(date) == 10 and date[4] == "-" and date[7] == "-"
            and (date[:4] + date[5:7] + date[8:]).isdigit()
            and 1 <= int(date[5:7]) <= 12 and 1 <= int(date[8:]) <= 31):
        raise ValueError(f"bad date {date!r} (expected YYYY-MM-DD)")
    side = side.upper()
    if side not in ("BUY", "SELL"):
        raise ValueError(f"bad side {side!r} (must be BUY or SELL)")
    if not symbol.isalpha():
        raise ValueError(f"bad symbol {symbol!r}")
    try:
        qty = int(qty_text)
    except ValueError:
        raise ValueError(f"bad quantity {qty_text!r}") from None
    if qty <= 0:
        raise ValueError(f"quantity must be positive, got {qty}")
    try:
        price = float(price_text)
    except ValueError:
        raise ValueError(f"bad price {price_text!r}") from None
    if not (price > 0 and price != float("inf")):
        raise ValueError(f"price must be positive and finite, got {price_text!r}")
    return {"date": date, "side": side, "symbol": symbol.upper(), "qty": qty, "price": price}

def parse_log(text):
    ...
```

```python solution
def parse_line(line):
    parts = line.split()
    if len(parts) != 6 or parts[4] != "@":
        raise ValueError(f"expected 'DATE SIDE SYMBOL QTY @ PRICE', got {line!r}")
    date, side, symbol, qty_text, _, price_text = parts
    if not (len(date) == 10 and date[4] == "-" and date[7] == "-"
            and (date[:4] + date[5:7] + date[8:]).isdigit()
            and 1 <= int(date[5:7]) <= 12 and 1 <= int(date[8:]) <= 31):
        raise ValueError(f"bad date {date!r} (expected YYYY-MM-DD)")
    side = side.upper()
    if side not in ("BUY", "SELL"):
        raise ValueError(f"bad side {side!r} (must be BUY or SELL)")
    if not symbol.isalpha():
        raise ValueError(f"bad symbol {symbol!r}")
    try:
        qty = int(qty_text)
    except ValueError:
        raise ValueError(f"bad quantity {qty_text!r}") from None
    if qty <= 0:
        raise ValueError(f"quantity must be positive, got {qty}")
    try:
        price = float(price_text)
    except ValueError:
        raise ValueError(f"bad price {price_text!r}") from None
    if not (price > 0 and price != float("inf")):
        raise ValueError(f"price must be positive and finite, got {price_text!r}")
    return {"date": date, "side": side, "symbol": symbol.upper(), "qty": qty, "price": price}

def parse_log(text):
    trades, errors = [], []
    for line_no, line in enumerate(text.splitlines(), 1):
        if line.strip() == "" or line.strip().startswith("#"):
            continue
        try:
            trades.append(parse_line(line))
        except ValueError as e:
            errors.append((line_no, str(e)))
    return trades, errors
```

```python tests
LOG = """# my trades
2026-01-05 BUY ABC 100 @ 99.50

2026-01-06 BUY ABC x @ 101
  # indented comment
2026-01-07 SELL ABC 60 @ 102.00
garbage line here
"""

@test("good and bad lines", visible=True)
def _():
    trades, errors = parse_log(LOG)
    expect_equal([t["date"] for t in trades], ["2026-01-05", "2026-01-07"], msg="dates of the good trades")
    expect_equal([n for n, m in errors], [4, 7], msg="line numbers of the bad lines")
    expect(all(isinstance(m, str) and m for n, m in errors), "Each error needs a non-empty message string.")

@test("empty and all-bad logs")
def _():
    expect_equal(parse_log(""), ([], []), msg="parse_log('')")
    trades, errors = parse_log("a\nb\nc")
    expect_equal(trades, [], msg="trades")
    expect_equal([n for n, m in errors], [1, 2, 3], msg="error line numbers")

@test("never crashes")
def _():
    nasty = "\x00\n\t\n  \n2026-01-05 BUY ABC 1 @ 1\r\n" + "9" * 500 + "\n@ @ @ @ @ @"
    trades, errors = parse_log(nasty)
    expect_equal(len(trades), 1, msg="the one good line is still found")
```

#### Hint
Loop over `text.splitlines()` with `enumerate(..., 1)` to get line numbers that start at 1.

#### Hint
Wrap `parse_line(line)` in `try`/`except ValueError as e` and store `(line_no, str(e))`. Skip lines that are empty after `strip()` or that start with `#`.
:::

::: exercise part3 code "Part 3: positions and average cost"
concepts: [market.avg_cost, dict.nested]
reviews: [dict.basic, market.position]
solutionAfter: 5

Write `positions(trades)` returning `{symbol: {"qty": quantity held, "avg_cost": average cost per share}}` using the **average-cost method**: a BUY of `q` at price `p` gives new average `(old_qty*old_avg + q*p) / (old_qty + q)`; a SELL reduces `qty` and leaves `avg_cost` unchanged (set it to `0.0` when the position reaches 0). Selling more than you hold is invalid: raise `ValueError` whose message contains the symbol.

```python starter
def parse_line(line):
    parts = line.split()
    if len(parts) != 6 or parts[4] != "@":
        raise ValueError(f"expected 'DATE SIDE SYMBOL QTY @ PRICE', got {line!r}")
    date, side, symbol, qty_text, _, price_text = parts
    if not (len(date) == 10 and date[4] == "-" and date[7] == "-"
            and (date[:4] + date[5:7] + date[8:]).isdigit()
            and 1 <= int(date[5:7]) <= 12 and 1 <= int(date[8:]) <= 31):
        raise ValueError(f"bad date {date!r} (expected YYYY-MM-DD)")
    side = side.upper()
    if side not in ("BUY", "SELL"):
        raise ValueError(f"bad side {side!r} (must be BUY or SELL)")
    if not symbol.isalpha():
        raise ValueError(f"bad symbol {symbol!r}")
    try:
        qty = int(qty_text)
    except ValueError:
        raise ValueError(f"bad quantity {qty_text!r}") from None
    if qty <= 0:
        raise ValueError(f"quantity must be positive, got {qty}")
    try:
        price = float(price_text)
    except ValueError:
        raise ValueError(f"bad price {price_text!r}") from None
    if not (price > 0 and price != float("inf")):
        raise ValueError(f"price must be positive and finite, got {price_text!r}")
    return {"date": date, "side": side, "symbol": symbol.upper(), "qty": qty, "price": price}

def parse_log(text):
    trades, errors = [], []
    for line_no, line in enumerate(text.splitlines(), 1):
        if line.strip() == "" or line.strip().startswith("#"):
            continue
        try:
            trades.append(parse_line(line))
        except ValueError as e:
            errors.append((line_no, str(e)))
    return trades, errors

def positions(trades):
    ...
```

```python solution
def parse_line(line):
    parts = line.split()
    if len(parts) != 6 or parts[4] != "@":
        raise ValueError(f"expected 'DATE SIDE SYMBOL QTY @ PRICE', got {line!r}")
    date, side, symbol, qty_text, _, price_text = parts
    if not (len(date) == 10 and date[4] == "-" and date[7] == "-"
            and (date[:4] + date[5:7] + date[8:]).isdigit()
            and 1 <= int(date[5:7]) <= 12 and 1 <= int(date[8:]) <= 31):
        raise ValueError(f"bad date {date!r} (expected YYYY-MM-DD)")
    side = side.upper()
    if side not in ("BUY", "SELL"):
        raise ValueError(f"bad side {side!r} (must be BUY or SELL)")
    if not symbol.isalpha():
        raise ValueError(f"bad symbol {symbol!r}")
    try:
        qty = int(qty_text)
    except ValueError:
        raise ValueError(f"bad quantity {qty_text!r}") from None
    if qty <= 0:
        raise ValueError(f"quantity must be positive, got {qty}")
    try:
        price = float(price_text)
    except ValueError:
        raise ValueError(f"bad price {price_text!r}") from None
    if not (price > 0 and price != float("inf")):
        raise ValueError(f"price must be positive and finite, got {price_text!r}")
    return {"date": date, "side": side, "symbol": symbol.upper(), "qty": qty, "price": price}

def parse_log(text):
    trades, errors = [], []
    for line_no, line in enumerate(text.splitlines(), 1):
        if line.strip() == "" or line.strip().startswith("#"):
            continue
        try:
            trades.append(parse_line(line))
        except ValueError as e:
            errors.append((line_no, str(e)))
    return trades, errors

def positions(trades):
    book = {}
    for t in trades:
        p = book.setdefault(t["symbol"], {"qty": 0, "avg_cost": 0.0})
        if t["side"] == "BUY":
            new_qty = p["qty"] + t["qty"]
            p["avg_cost"] = (p["qty"] * p["avg_cost"] + t["qty"] * t["price"]) / new_qty
            p["qty"] = new_qty
        else:
            if t["qty"] > p["qty"]:
                raise ValueError(f"cannot sell {t['qty']} {t['symbol']}: only {p['qty']} held")
            p["qty"] -= t["qty"]
            if p["qty"] == 0:
                p["avg_cost"] = 0.0
    return book
```

```python tests
def T(side, sym, qty, price):
    return {"date": "2026-01-01", "side": side, "symbol": sym, "qty": qty, "price": price}

@test("average cost after two buys", visible=True)
def _():
    p = positions([T("BUY", "ABC", 100, 99.5), T("BUY", "ABC", 50, 101.0)])
    expect_equal(p["ABC"]["qty"], 150, msg="qty")
    expect_close(p["ABC"]["avg_cost"], 100.0, msg="avg_cost")

@test("a sell reduces quantity but keeps the average cost")
def _():
    p = positions([T("BUY", "ABC", 100, 10.0), T("SELL", "ABC", 40, 12.0)])
    expect_equal(p["ABC"]["qty"], 60, msg="qty")
    expect_close(p["ABC"]["avg_cost"], 10.0, msg="avg_cost")

@test("several symbols, and back to flat")
def _():
    p = positions([T("BUY", "A", 10, 5.0), T("BUY", "B", 3, 7.0), T("SELL", "A", 10, 6.0)])
    expect_equal(sorted(p), ["A", "B"], msg="symbols")
    expect_equal(p["A"], {"qty": 0, "avg_cost": 0.0}, msg="a flat position")
    expect_close(p["B"]["avg_cost"], 7.0, msg="B avg_cost")

@test("a buy after being flat starts afresh")
def _():
    p = positions([T("BUY", "A", 10, 5.0), T("SELL", "A", 10, 6.0), T("BUY", "A", 5, 8.0)])
    expect_close(p["A"]["avg_cost"], 8.0, msg="avg_cost after re-entering")

@test("overselling is an error that names the symbol")
def _():
    try:
        positions([T("BUY", "ABC", 5, 1.0), T("SELL", "ABC", 6, 1.0)])
    except ValueError as e:
        expect("ABC" in str(e), f"The message {str(e)!r} should mention the symbol.")
    else:
        fail("Selling more than you hold should raise ValueError.")
    expect_raises(ValueError, positions, [T("SELL", "ZZZ", 1, 1.0)])
```

#### Hint
Keep a dict of dicts. Use `setdefault` (or an `if symbol not in book`) to start each symbol at `{"qty": 0, "avg_cost": 0.0}`.

#### Hint
For a BUY the new average is the total cost of old plus new shares divided by the new quantity. Check the oversell condition **before** reducing the quantity.
:::

::: exercise part4 code "Part 4: realised PnL"
concepts: [market.avg_cost]
reviews: [dict.get_count, trap.float_eq]
solutionAfter: 5

Write `realised_pnl(trades)` returning `{symbol: realised profit or loss}` (a float for every symbol that appears), using the same average-cost bookkeeping: each SELL realises `(price - avg_cost) * qty`. Raise `ValueError` for overselling as before.

```python starter
def parse_line(line):
    parts = line.split()
    if len(parts) != 6 or parts[4] != "@":
        raise ValueError(f"expected 'DATE SIDE SYMBOL QTY @ PRICE', got {line!r}")
    date, side, symbol, qty_text, _, price_text = parts
    if not (len(date) == 10 and date[4] == "-" and date[7] == "-"
            and (date[:4] + date[5:7] + date[8:]).isdigit()
            and 1 <= int(date[5:7]) <= 12 and 1 <= int(date[8:]) <= 31):
        raise ValueError(f"bad date {date!r} (expected YYYY-MM-DD)")
    side = side.upper()
    if side not in ("BUY", "SELL"):
        raise ValueError(f"bad side {side!r} (must be BUY or SELL)")
    if not symbol.isalpha():
        raise ValueError(f"bad symbol {symbol!r}")
    try:
        qty = int(qty_text)
    except ValueError:
        raise ValueError(f"bad quantity {qty_text!r}") from None
    if qty <= 0:
        raise ValueError(f"quantity must be positive, got {qty}")
    try:
        price = float(price_text)
    except ValueError:
        raise ValueError(f"bad price {price_text!r}") from None
    if not (price > 0 and price != float("inf")):
        raise ValueError(f"price must be positive and finite, got {price_text!r}")
    return {"date": date, "side": side, "symbol": symbol.upper(), "qty": qty, "price": price}

def parse_log(text):
    trades, errors = [], []
    for line_no, line in enumerate(text.splitlines(), 1):
        if line.strip() == "" or line.strip().startswith("#"):
            continue
        try:
            trades.append(parse_line(line))
        except ValueError as e:
            errors.append((line_no, str(e)))
    return trades, errors

def positions(trades):
    book = {}
    for t in trades:
        p = book.setdefault(t["symbol"], {"qty": 0, "avg_cost": 0.0})
        if t["side"] == "BUY":
            new_qty = p["qty"] + t["qty"]
            p["avg_cost"] = (p["qty"] * p["avg_cost"] + t["qty"] * t["price"]) / new_qty
            p["qty"] = new_qty
        else:
            if t["qty"] > p["qty"]:
                raise ValueError(f"cannot sell {t['qty']} {t['symbol']}: only {p['qty']} held")
            p["qty"] -= t["qty"]
            if p["qty"] == 0:
                p["avg_cost"] = 0.0
    return book

def realised_pnl(trades):
    ...
```

```python solution
def parse_line(line):
    parts = line.split()
    if len(parts) != 6 or parts[4] != "@":
        raise ValueError(f"expected 'DATE SIDE SYMBOL QTY @ PRICE', got {line!r}")
    date, side, symbol, qty_text, _, price_text = parts
    if not (len(date) == 10 and date[4] == "-" and date[7] == "-"
            and (date[:4] + date[5:7] + date[8:]).isdigit()
            and 1 <= int(date[5:7]) <= 12 and 1 <= int(date[8:]) <= 31):
        raise ValueError(f"bad date {date!r} (expected YYYY-MM-DD)")
    side = side.upper()
    if side not in ("BUY", "SELL"):
        raise ValueError(f"bad side {side!r} (must be BUY or SELL)")
    if not symbol.isalpha():
        raise ValueError(f"bad symbol {symbol!r}")
    try:
        qty = int(qty_text)
    except ValueError:
        raise ValueError(f"bad quantity {qty_text!r}") from None
    if qty <= 0:
        raise ValueError(f"quantity must be positive, got {qty}")
    try:
        price = float(price_text)
    except ValueError:
        raise ValueError(f"bad price {price_text!r}") from None
    if not (price > 0 and price != float("inf")):
        raise ValueError(f"price must be positive and finite, got {price_text!r}")
    return {"date": date, "side": side, "symbol": symbol.upper(), "qty": qty, "price": price}

def parse_log(text):
    trades, errors = [], []
    for line_no, line in enumerate(text.splitlines(), 1):
        if line.strip() == "" or line.strip().startswith("#"):
            continue
        try:
            trades.append(parse_line(line))
        except ValueError as e:
            errors.append((line_no, str(e)))
    return trades, errors

def positions(trades):
    book = {}
    for t in trades:
        p = book.setdefault(t["symbol"], {"qty": 0, "avg_cost": 0.0})
        if t["side"] == "BUY":
            new_qty = p["qty"] + t["qty"]
            p["avg_cost"] = (p["qty"] * p["avg_cost"] + t["qty"] * t["price"]) / new_qty
            p["qty"] = new_qty
        else:
            if t["qty"] > p["qty"]:
                raise ValueError(f"cannot sell {t['qty']} {t['symbol']}: only {p['qty']} held")
            p["qty"] -= t["qty"]
            if p["qty"] == 0:
                p["avg_cost"] = 0.0
    return book

def realised_pnl(trades):
    book = {}
    pnl = {}
    for t in trades:
        sym = t["symbol"]
        p = book.setdefault(sym, {"qty": 0, "avg_cost": 0.0})
        pnl.setdefault(sym, 0.0)
        if t["side"] == "BUY":
            new_qty = p["qty"] + t["qty"]
            p["avg_cost"] = (p["qty"] * p["avg_cost"] + t["qty"] * t["price"]) / new_qty
            p["qty"] = new_qty
        else:
            if t["qty"] > p["qty"]:
                raise ValueError(f"cannot sell {t['qty']} {sym}: only {p['qty']} held")
            pnl[sym] += (t["price"] - p["avg_cost"]) * t["qty"]
            p["qty"] -= t["qty"]
            if p["qty"] == 0:
                p["avg_cost"] = 0.0
    return pnl
```

```python tests
def T(side, sym, qty, price):
    return {"date": "2026-01-01", "side": side, "symbol": sym, "qty": qty, "price": price}

@test("the worked example", visible=True)
def _():
    trades = [T("BUY", "ABC", 100, 99.5), T("BUY", "ABC", 50, 101.0), T("SELL", "ABC", 60, 102.0)]
    expect_close(realised_pnl(trades)["ABC"], 120.0, msg="realised PnL (avg cost 100.00, sold 60 at 102)")

@test("losses are negative; buys alone realise nothing")
def _():
    r = realised_pnl([T("BUY", "A", 10, 10.0), T("SELL", "A", 4, 8.0), T("BUY", "B", 5, 3.0)])
    expect_close(r["A"], -8.0, msg="loss on A")
    expect_close(r["B"], 0.0, msg="B has no sales")

@test("average cost carries across partial sales and new buys")
def _():
    r = realised_pnl([T("BUY", "A", 10, 10.0), T("SELL", "A", 5, 12.0), T("BUY", "A", 5, 14.0), T("SELL", "A", 10, 13.0)])
    # after first sale: 5 @ 10; buy 5 @ 14 -> avg 12; sell 10 @ 13 -> +10
    expect_close(r["A"], 10.0 + 10.0, msg="realised PnL for A")

@test("overselling is still an error")
def _():
    expect_raises(ValueError, realised_pnl, [T("SELL", "A", 1, 1.0)])
```

#### Hint
It's the same bookkeeping as `positions`: update the average cost on buys; on sells, add `(price - avg_cost) * qty` to that symbol's total first.

#### Hint
Compute the profit **before** reducing the quantity or resetting the average cost.
:::

::: exercise part5 code "Part 5: VWAP"
concepts: [market.vwap, dict.get_count]
reviews: [dict.comp, stats.mean_var]
solutionAfter: 5

Write `vwap(trades)` returning `{symbol: volume-weighted average price}` over **all** that symbol's trades (buys and sells): $\sum p\,q/\sum q$.

```python starter
def parse_line(line):
    parts = line.split()
    if len(parts) != 6 or parts[4] != "@":
        raise ValueError(f"expected 'DATE SIDE SYMBOL QTY @ PRICE', got {line!r}")
    date, side, symbol, qty_text, _, price_text = parts
    if not (len(date) == 10 and date[4] == "-" and date[7] == "-"
            and (date[:4] + date[5:7] + date[8:]).isdigit()
            and 1 <= int(date[5:7]) <= 12 and 1 <= int(date[8:]) <= 31):
        raise ValueError(f"bad date {date!r} (expected YYYY-MM-DD)")
    side = side.upper()
    if side not in ("BUY", "SELL"):
        raise ValueError(f"bad side {side!r} (must be BUY or SELL)")
    if not symbol.isalpha():
        raise ValueError(f"bad symbol {symbol!r}")
    try:
        qty = int(qty_text)
    except ValueError:
        raise ValueError(f"bad quantity {qty_text!r}") from None
    if qty <= 0:
        raise ValueError(f"quantity must be positive, got {qty}")
    try:
        price = float(price_text)
    except ValueError:
        raise ValueError(f"bad price {price_text!r}") from None
    if not (price > 0 and price != float("inf")):
        raise ValueError(f"price must be positive and finite, got {price_text!r}")
    return {"date": date, "side": side, "symbol": symbol.upper(), "qty": qty, "price": price}

def parse_log(text):
    trades, errors = [], []
    for line_no, line in enumerate(text.splitlines(), 1):
        if line.strip() == "" or line.strip().startswith("#"):
            continue
        try:
            trades.append(parse_line(line))
        except ValueError as e:
            errors.append((line_no, str(e)))
    return trades, errors

def vwap(trades):
    ...
```

```python solution
def parse_line(line):
    parts = line.split()
    if len(parts) != 6 or parts[4] != "@":
        raise ValueError(f"expected 'DATE SIDE SYMBOL QTY @ PRICE', got {line!r}")
    date, side, symbol, qty_text, _, price_text = parts
    if not (len(date) == 10 and date[4] == "-" and date[7] == "-"
            and (date[:4] + date[5:7] + date[8:]).isdigit()
            and 1 <= int(date[5:7]) <= 12 and 1 <= int(date[8:]) <= 31):
        raise ValueError(f"bad date {date!r} (expected YYYY-MM-DD)")
    side = side.upper()
    if side not in ("BUY", "SELL"):
        raise ValueError(f"bad side {side!r} (must be BUY or SELL)")
    if not symbol.isalpha():
        raise ValueError(f"bad symbol {symbol!r}")
    try:
        qty = int(qty_text)
    except ValueError:
        raise ValueError(f"bad quantity {qty_text!r}") from None
    if qty <= 0:
        raise ValueError(f"quantity must be positive, got {qty}")
    try:
        price = float(price_text)
    except ValueError:
        raise ValueError(f"bad price {price_text!r}") from None
    if not (price > 0 and price != float("inf")):
        raise ValueError(f"price must be positive and finite, got {price_text!r}")
    return {"date": date, "side": side, "symbol": symbol.upper(), "qty": qty, "price": price}

def parse_log(text):
    trades, errors = [], []
    for line_no, line in enumerate(text.splitlines(), 1):
        if line.strip() == "" or line.strip().startswith("#"):
            continue
        try:
            trades.append(parse_line(line))
        except ValueError as e:
            errors.append((line_no, str(e)))
    return trades, errors

def vwap(trades):
    notional, volume = {}, {}
    for t in trades:
        s = t["symbol"]
        notional[s] = notional.get(s, 0.0) + t["price"] * t["qty"]
        volume[s] = volume.get(s, 0) + t["qty"]
    return {s: notional[s] / volume[s] for s in notional}
```

```python tests
def T(side, sym, qty, price):
    return {"date": "2026-01-01", "side": side, "symbol": sym, "qty": qty, "price": price}

@test("weighted by size", visible=True)
def _():
    v = vwap([T("BUY", "A", 100, 10.0), T("BUY", "A", 300, 20.0)])
    expect_close(v["A"], 17.5, msg="vwap of 100 @ 10 and 300 @ 20")

@test("buys and sells both count; symbols are separate")
def _():
    v = vwap([T("BUY", "A", 10, 5.0), T("SELL", "A", 10, 7.0), T("BUY", "B", 1, 100.0)])
    expect_close(v["A"], 6.0, msg="vwap A")
    expect_close(v["B"], 100.0, msg="vwap B")

@test("empty input")
def _():
    expect_equal(vwap([]), {}, msg="vwap([])")
```

#### Hint
Keep two running totals per symbol: total traded value (price × quantity) and total quantity.

#### Hint
Then divide the first by the second for each symbol, perhaps with a dict comprehension.
:::

::: exercise part6 code "Part 6: the report"
concepts: [log.parse, str.fstring]
reviews: [str.format_spec, sort.key]
solutionAfter: 5

Put it all together. Write `report(text)` that returns one string, with these lines in order:

1. for each symbol in alphabetical order, one line formatted exactly as
   `f"{sym:<5} qty={qty:>5d} avg={avg:>9.2f} realised={pnl:>+10.2f} vwap={vwap:>9.2f}"`
2. for each bad line, `f"line {n}: {message}"`
3. a final line `f"{n_trades} trades, {n_errors} errors"`

Join the lines with `"\n"` (no trailing newline).

```python starter
def parse_line(line):
    parts = line.split()
    if len(parts) != 6 or parts[4] != "@":
        raise ValueError(f"expected 'DATE SIDE SYMBOL QTY @ PRICE', got {line!r}")
    date, side, symbol, qty_text, _, price_text = parts
    if not (len(date) == 10 and date[4] == "-" and date[7] == "-"
            and (date[:4] + date[5:7] + date[8:]).isdigit()
            and 1 <= int(date[5:7]) <= 12 and 1 <= int(date[8:]) <= 31):
        raise ValueError(f"bad date {date!r} (expected YYYY-MM-DD)")
    side = side.upper()
    if side not in ("BUY", "SELL"):
        raise ValueError(f"bad side {side!r} (must be BUY or SELL)")
    if not symbol.isalpha():
        raise ValueError(f"bad symbol {symbol!r}")
    try:
        qty = int(qty_text)
    except ValueError:
        raise ValueError(f"bad quantity {qty_text!r}") from None
    if qty <= 0:
        raise ValueError(f"quantity must be positive, got {qty}")
    try:
        price = float(price_text)
    except ValueError:
        raise ValueError(f"bad price {price_text!r}") from None
    if not (price > 0 and price != float("inf")):
        raise ValueError(f"price must be positive and finite, got {price_text!r}")
    return {"date": date, "side": side, "symbol": symbol.upper(), "qty": qty, "price": price}

def parse_log(text):
    trades, errors = [], []
    for line_no, line in enumerate(text.splitlines(), 1):
        if line.strip() == "" or line.strip().startswith("#"):
            continue
        try:
            trades.append(parse_line(line))
        except ValueError as e:
            errors.append((line_no, str(e)))
    return trades, errors

def positions(trades):
    book = {}
    for t in trades:
        p = book.setdefault(t["symbol"], {"qty": 0, "avg_cost": 0.0})
        if t["side"] == "BUY":
            new_qty = p["qty"] + t["qty"]
            p["avg_cost"] = (p["qty"] * p["avg_cost"] + t["qty"] * t["price"]) / new_qty
            p["qty"] = new_qty
        else:
            if t["qty"] > p["qty"]:
                raise ValueError(f"cannot sell {t['qty']} {t['symbol']}: only {p['qty']} held")
            p["qty"] -= t["qty"]
            if p["qty"] == 0:
                p["avg_cost"] = 0.0
    return book

def realised_pnl(trades):
    book = {}
    pnl = {}
    for t in trades:
        sym = t["symbol"]
        p = book.setdefault(sym, {"qty": 0, "avg_cost": 0.0})
        pnl.setdefault(sym, 0.0)
        if t["side"] == "BUY":
            new_qty = p["qty"] + t["qty"]
            p["avg_cost"] = (p["qty"] * p["avg_cost"] + t["qty"] * t["price"]) / new_qty
            p["qty"] = new_qty
        else:
            if t["qty"] > p["qty"]:
                raise ValueError(f"cannot sell {t['qty']} {sym}: only {p['qty']} held")
            pnl[sym] += (t["price"] - p["avg_cost"]) * t["qty"]
            p["qty"] -= t["qty"]
            if p["qty"] == 0:
                p["avg_cost"] = 0.0
    return pnl

def vwap(trades):
    notional, volume = {}, {}
    for t in trades:
        s = t["symbol"]
        notional[s] = notional.get(s, 0.0) + t["price"] * t["qty"]
        volume[s] = volume.get(s, 0) + t["qty"]
    return {s: notional[s] / volume[s] for s in notional}

def report(text):
    ...
```

```python solution
def parse_line(line):
    parts = line.split()
    if len(parts) != 6 or parts[4] != "@":
        raise ValueError(f"expected 'DATE SIDE SYMBOL QTY @ PRICE', got {line!r}")
    date, side, symbol, qty_text, _, price_text = parts
    if not (len(date) == 10 and date[4] == "-" and date[7] == "-"
            and (date[:4] + date[5:7] + date[8:]).isdigit()
            and 1 <= int(date[5:7]) <= 12 and 1 <= int(date[8:]) <= 31):
        raise ValueError(f"bad date {date!r} (expected YYYY-MM-DD)")
    side = side.upper()
    if side not in ("BUY", "SELL"):
        raise ValueError(f"bad side {side!r} (must be BUY or SELL)")
    if not symbol.isalpha():
        raise ValueError(f"bad symbol {symbol!r}")
    try:
        qty = int(qty_text)
    except ValueError:
        raise ValueError(f"bad quantity {qty_text!r}") from None
    if qty <= 0:
        raise ValueError(f"quantity must be positive, got {qty}")
    try:
        price = float(price_text)
    except ValueError:
        raise ValueError(f"bad price {price_text!r}") from None
    if not (price > 0 and price != float("inf")):
        raise ValueError(f"price must be positive and finite, got {price_text!r}")
    return {"date": date, "side": side, "symbol": symbol.upper(), "qty": qty, "price": price}

def parse_log(text):
    trades, errors = [], []
    for line_no, line in enumerate(text.splitlines(), 1):
        if line.strip() == "" or line.strip().startswith("#"):
            continue
        try:
            trades.append(parse_line(line))
        except ValueError as e:
            errors.append((line_no, str(e)))
    return trades, errors

def positions(trades):
    book = {}
    for t in trades:
        p = book.setdefault(t["symbol"], {"qty": 0, "avg_cost": 0.0})
        if t["side"] == "BUY":
            new_qty = p["qty"] + t["qty"]
            p["avg_cost"] = (p["qty"] * p["avg_cost"] + t["qty"] * t["price"]) / new_qty
            p["qty"] = new_qty
        else:
            if t["qty"] > p["qty"]:
                raise ValueError(f"cannot sell {t['qty']} {t['symbol']}: only {p['qty']} held")
            p["qty"] -= t["qty"]
            if p["qty"] == 0:
                p["avg_cost"] = 0.0
    return book

def realised_pnl(trades):
    book = {}
    pnl = {}
    for t in trades:
        sym = t["symbol"]
        p = book.setdefault(sym, {"qty": 0, "avg_cost": 0.0})
        pnl.setdefault(sym, 0.0)
        if t["side"] == "BUY":
            new_qty = p["qty"] + t["qty"]
            p["avg_cost"] = (p["qty"] * p["avg_cost"] + t["qty"] * t["price"]) / new_qty
            p["qty"] = new_qty
        else:
            if t["qty"] > p["qty"]:
                raise ValueError(f"cannot sell {t['qty']} {sym}: only {p['qty']} held")
            pnl[sym] += (t["price"] - p["avg_cost"]) * t["qty"]
            p["qty"] -= t["qty"]
            if p["qty"] == 0:
                p["avg_cost"] = 0.0
    return pnl

def vwap(trades):
    notional, volume = {}, {}
    for t in trades:
        s = t["symbol"]
        notional[s] = notional.get(s, 0.0) + t["price"] * t["qty"]
        volume[s] = volume.get(s, 0) + t["qty"]
    return {s: notional[s] / volume[s] for s in notional}

def report(text):
    trades, errors = parse_log(text)
    book = positions(trades)
    pnl = realised_pnl(trades)
    px = vwap(trades)
    lines = []
    for sym in sorted(book):
        p = book[sym]
        lines.append(f"{sym:<5} qty={p['qty']:>5d} avg={p['avg_cost']:>9.2f} realised={pnl[sym]:>+10.2f} vwap={px[sym]:>9.2f}")
    for line_no, msg in errors:
        lines.append(f"line {line_no}: {msg}")
    lines.append(f"{len(trades)} trades, {len(errors)} errors")
    return "\n".join(lines)
```

```python tests
SAMPLE = """# trade log
2026-01-05 BUY ABC 100 @ 99.50
2026-01-06 BUY ABC 50 @ 101.00
2026-01-07 SELL ABC 60 @ 102.00
oops
2026-01-08 BUY XYZ 10 @ 20.00

2026-01-09 HOLD XYZ 5 @ 21.00
2026-01-10 sell xyz 4 @ 22.50"""

@test("the sample log", visible=True)
def _():
    expect_equal(report(SAMPLE), "ABC   qty=   90 avg=   100.00 realised=   +120.00 vwap=   100.57\nXYZ   qty=    6 avg=    20.00 realised=    +10.00 vwap=    20.71\nline 5: expected 'DATE SIDE SYMBOL QTY @ PRICE', got 'oops'\nline 8: bad side 'HOLD' (must be BUY or SELL)\n5 trades, 2 errors", msg="report(SAMPLE)")

@test("an empty log")
def _():
    expect_equal(report(""), "0 trades, 0 errors", msg="report('')")

@test("only bad lines")
def _():
    r = report("nonsense\n2026-01-05 BUY ABC 0 @ 1")
    lines = r.split("\n")
    expect_equal(len(lines), 3, msg="number of lines")
    expect(lines[0].startswith("line 1:") and lines[1].startswith("line 2:"), "Error lines should come first, numbered.")
    expect_equal(lines[2], "0 trades, 2 errors", msg="last line")
```

#### Hint
Reuse your four functions: parse the log, then compute positions, realised PnL and VWAP from the good trades.

#### Hint
Look carefully at the format spec widths: `<5` left-aligns the symbol; `>+10.2f` right-aligns a signed number with 2 decimals.
:::

## What you built

A small but real data pipeline: **parse → validate → aggregate → report**, and it survives hostile input.
Every trading system you will ever read does these four jobs, and your market-making simulator will produce a log
like this one that you can analyse with this very code.
