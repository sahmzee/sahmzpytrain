---
id: s03-l02
title: The common errors
minutes: 25
concepts: [err.common]
---

## A field guide

| Error | Typical cause |
|---|---|
| `NameError` | A name that doesn't exist: a typo, or used before it's defined |
| `TypeError` | An operation on the wrong type: `"a" + 1`, calling a function with the wrong number of arguments |
| `ValueError` | Right type, unacceptable value: `int("abc")` |
| `IndexError` | List index out of range |
| `KeyError` | Dict key not present |
| `AttributeError` | `x.something` where `x` has no such attribute: e.g. `None.append`, a typo in a method name |
| `ZeroDivisionError` | Dividing by 0 |
| `IndentationError` | Inconsistent indentation (a kind of `SyntaxError`) |

```python run
try:
    x = None
    x.append(3)
except AttributeError as e:
    print("AttributeError:", e)
```

`AttributeError: 'NoneType' ...` almost always means a function you called **returned `None`** (forgot `return`,
or used a method like `.sort()` that returns `None`) and you then used the result as if it were a list.

::: exercise ex1 fix "The error zoo"
concepts: [err.common]

Four functions, four different errors. Run it, read the error, fix it, repeat.

```python starter
def first_word(text):
    return text.split()[1]

def count_up(xs):
    total = 0
    for x in xs:
        total += x
    return total / len(xs)

def sorted_copy(xs):
    return xs.copy().sort()

def price_of(book, symbol):
    return book[symbol.upper]

print(first_word("hello world"))
print(count_up([2, 4]))
print(sorted_copy([3, 1, 2]))
print(price_of({"ABC": 5.0}, "abc"))
```

```python solution
def first_word(text):
    return text.split()[0]

def count_up(xs):
    total = 0
    for x in xs:
        total += x
    return total / len(xs)

def sorted_copy(xs):
    return sorted(xs)

def price_of(book, symbol):
    return book[symbol.upper()]

print(first_word("hello world"))
print(count_up([2, 4]))
print(sorted_copy([3, 1, 2]))
print(price_of({"ABC": 5.0}, "abc"))
```

```python tests
@test("first_word", visible=True)
def _():
    expect_equal(first_word("hello world"), "hello", msg='first_word("hello world")')
    expect_equal(first_word("one"), "one", msg='first_word("one")')

@test("count_up")
def _():
    expect_close(count_up([2, 4]), 3.0, msg="count_up([2, 4])")

@test("sorted_copy returns the sorted list and leaves the input alone")
def _():
    d = [3, 1, 2]
    expect_equal(sorted_copy(d), [1, 2, 3], msg="sorted_copy([3, 1, 2])")
    expect_equal(d, [3, 1, 2], msg="the input after the call")

@test("price_of")
def _():
    expect_close(price_of({"ABC": 5.0}, "abc"), 5.0, msg='price_of({"ABC": 5.0}, "abc")')
```

#### Hint
`count_up` is fine for a non-empty list; the other three each have one slip. Read the error messages: one is a
`NameError`-like confusion about a *method* that was never called, one is an index, one returns `None`.

#### Hint
`.sort()` returns `None`. A method needs its brackets to be called. The first word is at index 0.
:::

::: exercise ex2 code "Cause the errors yourself"
concepts: [err.common, dict.basic]

The best way to learn errors is to cause them on purpose. Write four functions, each taking no arguments and
each **raising** the named error when called (and nothing else):

- `make_key_error()` → `KeyError`
- `make_index_error()` → `IndexError`
- `make_value_error()` → `ValueError`
- `make_type_error()` → `TypeError`

```python starter
def make_key_error():
    ...

def make_index_error():
    ...

def make_value_error():
    ...

def make_type_error():
    ...
```

```python solution
def make_key_error():
    return {"a": 1}["b"]

def make_index_error():
    return [1, 2, 3][10]

def make_value_error():
    return int("not a number")

def make_type_error():
    return "abc" + 5
```

```python tests
@test("KeyError", visible=True)
def _():
    expect_raises(KeyError, make_key_error)

@test("IndexError")
def _():
    expect_raises(IndexError, make_index_error)

@test("ValueError")
def _():
    expect_raises(ValueError, make_value_error)

@test("TypeError")
def _():
    expect_raises(TypeError, make_type_error)
```

#### Hint
Think about what each error means, then write the shortest line that does it.

#### Hint
A missing dict key; an index beyond the end of a list; `int()` of text that isn't a number; adding text to a number.
:::

::: exercise ex3 fix "It only crashes on an empty list"
concepts: [err.common, stats.mean_var]
reviews: [stats.median]

`spread(xs)` should return `max - min` of a list, and `None` for an empty list. It crashes for an empty
list. Fix it so it returns `None` instead.

```python starter
def spread(xs):
    return max(xs) - min(xs)
```

```python solution
def spread(xs):
    if len(xs) == 0:
        return None
    return max(xs) - min(xs)
```

```python tests
@test("normal lists", visible=True)
def _():
    expect_equal(spread([3, 9, 1]), 8, msg="spread([3, 9, 1])")
    expect_equal(spread([4]), 0, msg="spread([4])")

@test("empty list")
def _():
    expect(spread([]) is None, "spread([]) should return None.")
```

#### Hint
`max([])` raises a `ValueError`. Which case do you need to handle *before* calling it?

#### Hint
Check for the empty list at the top of the function and return `None` straight away.
:::

## Recap
- Learn to recognise the eight common errors and what usually causes each.
- `AttributeError: 'NoneType'…` usually means a missing `return`.
- Many crashes are edge cases (empty list, zero). Test them on purpose.
