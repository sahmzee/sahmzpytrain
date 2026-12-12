---
id: s03
stage: 3
---

::: exercise tb-1 mcq "Where to look first"
concepts: [err.traceback]

A traceback ends with `KeyError: 'EUR'` on line 14 of `convert`, which was called from line 30 of `main`. Where do you start?

- [x] Line 14 of `convert`: that's where the missing key was looked up
  > Yes: the last lines show the deepest point, and the message shows which key was missing.
- [ ] Line 30 of `main`, because it's the last line you wrote
  > Line 30 is the caller; it may be *why* the key is wrong, but line 14 is where it surfaced.
- [ ] The first line, `Traceback (most recent call last)`
  > That line is just a header.
- [ ] Nowhere: KeyErrors are random
  > Errors are deterministic and the traceback tells you precisely where.

#### Hint
Read from the bottom up.
:::

::: exercise tb-2 mcq "What a traceback contains"
concepts: [err.traceback]

Which of these does a Python traceback **not** tell you directly?

- [ ] The type of the error
  > It's on the last line.
- [ ] The line number where it happened
  > Yes, it's shown with the code.
- [ ] Which functions called which
  > That's the call stack above the last line.
- [x] The correct fix for the bug
  > Python can say where and what, but you have to work out the fix.

#### Hint
Look at what each line of a traceback shows.
:::

::: exercise ec-1 predict "Which errors?"
concepts: [err.common]

```python snippet
def kind(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "fine"

print(kind(lambda: int("3.5")))
print(kind(lambda: [][0]))
print(kind(lambda: len(5)))
print(kind(lambda: None.upper()))
```

#### Hint
Think what is wrong in each: a bad string for `int`, an empty list, the wrong type for `len`, a method on `None`.
:::

::: exercise ec-2 fix "None has no append"
concepts: [err.common, list.methods]

`add_sorted(xs, x)` should return a new sorted list with `x` added. It crashes with `AttributeError: 'NoneType' object has no attribute ...` when used. Fix it.

```python starter
def add_sorted(xs, x):
    return (xs + [x]).sort()
```

```python solution
def add_sorted(xs, x):
    return sorted(xs + [x])
```

```python tests
@test("works")
def _():
    expect_equal(add_sorted([1, 5], 3), [1, 3, 5], msg="add_sorted([1, 5], 3)")
    expect_equal(add_sorted([], 2), [2], msg="add_sorted([], 2)")
```

#### Hint
`.sort()` returns... what?

#### Hint
Use the built-in that returns a new sorted list.
:::

::: exercise ds-1 mcq "First debugging step"
concepts: [debug.strategy]

A function returns a wrong answer on a big input. What should you do **first**?

- [ ] Rewrite the whole function
  > You'd lose the chance to learn what's actually wrong.
- [x] Find the smallest input that still gives a wrong answer
  > Yes: small inputs can be traced by hand.
- [ ] Add `try/except` around it
  > That hides errors instead of finding them.
- [ ] Run it again and hope
  > Deterministic bugs don't go away.

#### Hint
Reproduce, then shrink.
:::

::: exercise ds-2 fix "Average that is off"
concepts: [debug.strategy, loop.accumulator]

`average(xs)` gives wrong answers for lists with more than one item. Find the bug and fix it.

```python starter
def average(xs):
    total = 0
    for x in xs:
        total += x
        return total / len(xs)
```

```python solution
def average(xs):
    total = 0
    for x in xs:
        total += x
    return total / len(xs)
```

```python tests
@test("works")
def _():
    expect_close(average([2, 4, 6]), 4.0, msg="average([2, 4, 6])")
    expect_close(average([5]), 5.0, msg="average([5])")
```

#### Hint
Trace it on `[2, 4, 6]` with a print inside the loop. How many times does the loop body run?

#### Hint
Look at the indentation of the `return`.
:::

::: exercise ob-1 predict "Counting with range"
concepts: [debug.offbyone]

```python snippet
print(len(range(1, 10)), len(range(10)), len(range(3, 3)))
xs = [10, 20, 30, 40]
print(len(xs[1:3]), xs[len(xs) - 1], xs[-len(xs)])
```

#### Hint
The end of a range or slice is excluded.
:::

::: exercise ob-2 fix "Sum of the first n"
concepts: [debug.offbyone, loop.for_range]

`sum_first(n)` should return $1+2+\dots+n$. It's off by one. Fix it.

```python starter
def sum_first(n):
    total = 0
    for k in range(1, n):
        total += k
    return total
```

```python solution
def sum_first(n):
    total = 0
    for k in range(1, n + 1):
        total += k
    return total
```

```python tests
@test("works")
def _():
    expect_equal(sum_first(4), 10, msg="sum_first(4)")
    expect_equal(sum_first(1), 1, msg="sum_first(1)")
    expect_equal(sum_first(0), 0, msg="sum_first(0)")
```

#### Hint
Which numbers does `range(1, n)` produce for `n = 4`?

#### Hint
The stop value of `range` is excluded.
:::

::: exercise te-1 predict "try, else, finally"
concepts: [exc.try_except]

```python snippet
def f(s):
    try:
        n = int(s)
    except ValueError:
        print("bad")
        return None
    else:
        print("ok")
        return n
    finally:
        print("end")

print(f("4"))
print(f("x"))
```

#### Hint
`finally` always runs, whichever branch returned.
:::

::: exercise te-2 code "safe_int"
concepts: [exc.try_except, types.convert]

Write `safe_int(text, default=0)` returning `int(text)`, or `default` if the text isn't a whole number. Catch only the right error.

```python starter
def safe_int(text, default=0):
    ...
```

```python solution
def safe_int(text, default=0):
    try:
        return int(text)
    except ValueError:
        return default
```

```python tests
@test("works")
def _():
    expect_equal(safe_int("42"), 42, msg='safe_int("42")')
    expect_equal(safe_int("4.2"), 0, msg='safe_int("4.2")')
    expect_equal(safe_int("x", -1), -1, msg='safe_int("x", -1)')
    expect_raises(TypeError, safe_int, None)
```

#### Hint
Put only the conversion inside `try`.

#### Hint
`except ValueError:`
:::

::: exercise er-1 code "require_positive"
concepts: [exc.raise]

Write `require_positive(x)` that returns `x` if it's greater than 0 and otherwise raises `ValueError` with a message containing the bad value.

```python starter
def require_positive(x):
    ...
```

```python solution
def require_positive(x):
    if x <= 0:
        raise ValueError(f"expected a positive number, got {x}")
    return x
```

```python tests
@test("works")
def _():
    expect_equal(require_positive(3), 3, msg="require_positive(3)")
    try:
        require_positive(-7)
    except ValueError as e:
        expect("-7" in str(e), f"The message {str(e)!r} should mention -7.")
    else:
        fail("Expected ValueError for -7.")
    expect_raises(ValueError, require_positive, 0)
```

#### Hint
Check the rule, then raise inside the `if`.

#### Hint
`raise ValueError(f"...{x}...")`
:::

::: exercise er-2 mcq "A good message"
concepts: [exc.raise]

Which error message is most useful for debugging?

- [ ] `ValueError("bad")`
  > It doesn't say what or why.
- [x] `ValueError(f"qty must be a positive integer, got {qty!r}")`
  > It states the rule and shows the offending value.
- [ ] `ValueError()`
  > No message at all.
- [ ] `Exception("error")`
  > Vague type and vague message.

#### Hint
What would you want to read at 2 a.m.?
:::

::: exercise as-1 mcq "assert or raise"
concepts: [exc.assert, exc.raise]

Your function receives a list from a file that someone else produced. It must not be empty. What do you use?

- [ ] `assert` only
  > Asserts can be disabled and are for your own invariants.
- [x] `raise ValueError(...)`
  > Outside data can always be wrong, so validate it with a proper exception.
- [ ] `try/except` with `pass`
  > That hides the problem.
- [ ] Nothing: files are always correct
  > They never are.

#### Hint
Is the problem a bug in your code, or bad input from outside?
:::

::: exercise as-2 code "Probabilities sum to 1"
concepts: [exc.assert]

Write `check_probs(ps)` that asserts the numbers sum to 1 (within 1e-9) with a helpful message, and returns `ps` unchanged.

```python starter
def check_probs(ps):
    ...
```

```python solution
def check_probs(ps):
    assert abs(sum(ps) - 1) < 1e-9, f"probabilities sum to {sum(ps)}, not 1"
    return ps
```

```python tests
@test("works")
def _():
    p = [0.5, 0.25, 0.25]
    expect(check_probs(p) is p, "Return the same list.")
    expect_raises(AssertionError, check_probs, [0.5, 0.6])
    expect_raises(AssertionError, check_probs, [])
```

#### Hint
Floats: compare with a tolerance, not `==`.

#### Hint
`assert abs(sum(ps) - 1) < 1e-9, message`
:::

::: exercise md-1 predict "The shared default"
concepts: [trap.mutable_default]

```python snippet
def collect(x, bag=[]):
    bag.append(x)
    return len(bag)

print(collect("a"), collect("b"), collect("c", []), collect("d"))
```

#### Hint
Calls without `bag` share one list.
:::

::: exercise md-2 fix "Fix the default"
concepts: [trap.mutable_default, func.defaults]

`tally(item, counts={})` should add one to `counts[item]` and return the dict; separate calls without `counts` should be independent. Fix the default.

```python starter
def tally(item, counts={}):
    counts[item] = counts.get(item, 0) + 1
    return counts
```

```python solution
def tally(item, counts=None):
    if counts is None:
        counts = {}
    counts[item] = counts.get(item, 0) + 1
    return counts
```

```python tests
@test("independent calls")
def _():
    expect_equal(tally("a"), {"a": 1}, msg='tally("a")')
    expect_equal(tally("b"), {"b": 1}, msg='tally("b") after tally("a")')
    d = {"a": 5}
    expect_equal(tally("a", d), {"a": 6}, msg='tally("a", {"a": 5})')
```

#### Hint
The default is created once at definition time.

#### Hint
Use `None` and create the dict inside.
:::

::: exercise sh-1 mcq "Shadowing"
concepts: [trap.shadowing]

After `max = 10`, what does `max([3, 8])` do?

- [ ] Returns 8
  > The name `max` no longer refers to the built-in.
- [x] Raises `TypeError: 'int' object is not callable`
  > Yes: `max` is now the number 10.
- [ ] Returns 10
  > It's not that either: calling an int is an error.
- [ ] Nothing: the built-in is protected
  > Python lets you overwrite built-in names.

#### Hint
What is `max` now?
:::

::: exercise sh-2 fix "Rename it"
concepts: [trap.shadowing]

`top_two(xs)` should return `(largest, second_largest)` of a list of positive numbers whose maximum appears once. It crashes with `'int' object is not callable`. Fix it by renaming a variable.

```python starter
def top_two(xs):
    max = 0
    for x in xs:
        if x > max:
            max = x
    rest = [x for x in xs if x != max]
    return max, max(rest)
```

```python solution
def top_two(xs):
    best = 0
    for x in xs:
        if x > best:
            best = x
    rest = [x for x in xs if x != best]
    return best, max(rest)
```

```python tests
@test("works")
def _():
    expect_equal(top_two([3, 9, 5]), (9, 5), msg="top_two([3, 9, 5])")
    expect_equal(top_two([1, 2]), (2, 1), msg="top_two([1, 2])")
```

#### Hint
Which line gives a new meaning to a built-in name that is used later?

#### Hint
Pick a name like `best` for the variable.
:::

::: exercise mi-1 predict "Removing while looping"
concepts: [trap.modify_iter]

```python snippet
xs = [1, 2, 2, 3]
for x in xs:
    if x == 2:
        xs.remove(x)
print(xs)
```

#### Hint
After the first removal the list shifts left, and the loop skips the next item.
:::

::: exercise mi-2 code "Remove zeros"
concepts: [trap.modify_iter, comp.list]

Write `without_zeros(xs)` returning a new list with all zeros removed; the input must not change.

```python starter
def without_zeros(xs):
    ...
```

```python solution
def without_zeros(xs):
    return [x for x in xs if x != 0]
```

```python tests
@test("works")
def _():
    d = [0, 0, 1, 0, 2]
    expect_equal(without_zeros(d), [1, 2], msg="without_zeros([0, 0, 1, 0, 2])")
    expect_equal(d, [0, 0, 1, 0, 2], msg="the input")
```

#### Hint
Build a new list instead of deleting from the old one.

#### Hint
A comprehension with an `if` does it in one line.
:::

::: exercise fe-1 predict "Float equality"
concepts: [trap.float_eq, float.imprecision]

```python snippet
import math
x = 0.1 + 0.2
print(x == 0.3, abs(x - 0.3) < 1e-9, math.isclose(x, 0.3))
print(0.1 * 3 == 0.3)
```

#### Hint
Floats carry tiny rounding errors.
:::

::: exercise fe-2 code "Close enough"
concepts: [trap.float_eq]

Write `almost_equal(a, b, tol=1e-9)` returning `True` if `a` and `b` differ by less than `tol`.

```python starter
def almost_equal(a, b, tol=1e-9):
    ...
```

```python solution
def almost_equal(a, b, tol=1e-9):
    return abs(a - b) < tol
```

```python tests
@test("works")
def _():
    expect_equal(almost_equal(0.1 + 0.2, 0.3), True, msg="almost_equal(0.1 + 0.2, 0.3)")
    expect_equal(almost_equal(1.0, 1.1), False, msg="almost_equal(1.0, 1.1)")
    expect_equal(almost_equal(1.0, 1.05, tol=0.1), True, msg="almost_equal(1.0, 1.05, tol=0.1)")
```

#### Hint
Compare the *difference* with a tolerance.

#### Hint
`abs(a - b) < tol`
:::

::: exercise ac-1 code "Average cost"
concepts: [market.avg_cost, market.position]

You hold `qty` shares at average cost `avg` and buy `new_qty` more at `price`. Write `new_average(qty, avg, new_qty, price)` returning the new average cost per share.

```python starter
def new_average(qty, avg, new_qty, price):
    ...
```

```python solution
def new_average(qty, avg, new_qty, price):
    return (qty * avg + new_qty * price) / (qty + new_qty)
```

```python tests
@test("works")
def _():
    expect_close(new_average(100, 99.5, 50, 101.0), 100.0, msg="new_average(100, 99.5, 50, 101.0)")
    expect_close(new_average(0, 0.0, 10, 5.0), 5.0, msg="new_average(0, 0.0, 10, 5.0)")
```

#### Hint
It's a weighted average of old cost and new price.

#### Hint
Total cost divided by total shares.
:::

::: exercise ac-2 predict "Realised PnL"
concepts: [market.avg_cost]

```python snippet
qty, avg = 10, 20.0
sell_qty, sell_price = 4, 23.0
realised = (sell_price - avg) * sell_qty
qty -= sell_qty
print(realised, qty, avg)
```

#### Hint
A sale realises `(price − avg cost) × quantity`, and doesn't change the average cost of the rest.
:::

::: exercise vw-1 code "VWAP of a list"
concepts: [market.vwap]

Trades are `(price, qty)` tuples. Write `vwap_of(trades)` returning $\sum p q/\sum q$ (assume at least one trade).

```python starter
def vwap_of(trades):
    ...
```

```python solution
def vwap_of(trades):
    value = sum(p * q for p, q in trades)
    volume = sum(q for p, q in trades)
    return value / volume
```

```python tests
@test("works")
def _():
    expect_close(vwap_of([(10.0, 100), (20.0, 300)]), 17.5, msg="vwap_of([(10.0, 100), (20.0, 300)])")
    expect_close(vwap_of([(5.0, 1)]), 5.0, msg="vwap_of([(5.0, 1)])")
```

#### Hint
Weight each price by its quantity.

#### Hint
Total notional divided by total quantity.
:::

::: exercise vw-2 mcq "VWAP vs average"
concepts: [market.vwap, stats.mean_var]

You traded 1 share at 100 and 999 shares at 110. Which is closer to the true average price you paid per share?

- [ ] The simple average of the two prices, 105
  > It ignores that almost all shares were at 110.
- [x] The VWAP, about 109.99
  > Yes: weighting by quantity reflects what you actually paid.
- [ ] The median trade size
  > That isn't a price.
- [ ] 100, the first trade
  > The first trade is only 1 share.

#### Hint
Weight by size.
:::

::: exercise lp-1 predict "Splitting log lines"
concepts: [log.parse, str.split_join]

```python snippet
line = "  2026-01-05   BUY ABC 100 @ 99.50 "
parts = line.split()
print(len(parts), parts[1], parts[-1])
print("a,b,,c".split(","))
```

#### Hint
`split()` with no argument collapses runs of whitespace; `split(",")` keeps empty pieces.
:::

::: exercise lp-2 code "Parse or complain"
concepts: [log.parse, exc.raise]

Write `parse_qty_line(line)` for lines like `"BUY 100"` returning `("BUY", 100)` and raising `ValueError` (message mentioning the line) if it doesn't have exactly two fields or the quantity isn't a positive integer.

```python starter
def parse_qty_line(line):
    ...
```

```python solution
def parse_qty_line(line):
    parts = line.split()
    if len(parts) != 2:
        raise ValueError(f"expected 'SIDE QTY', got {line!r}")
    side, qty_text = parts
    try:
        qty = int(qty_text)
    except ValueError:
        raise ValueError(f"bad quantity in {line!r}") from None
    if qty <= 0:
        raise ValueError(f"quantity must be positive in {line!r}")
    return side, qty
```

```python tests
@test("works")
def _():
    expect_equal(parse_qty_line(" BUY   100 "), ("BUY", 100), msg="parse_qty_line(' BUY   100 ')")
    for bad in ["", "BUY", "BUY 1 2", "BUY x", "BUY -3", "BUY 0"]:
        expect_raises(ValueError, parse_qty_line, bad)
```

#### Hint
Split, count the fields, then convert and validate the number.

#### Hint
Catch the `int` conversion error and raise your own, clearer one.
:::
