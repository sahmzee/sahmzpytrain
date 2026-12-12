---
id: s03-l01
title: Anatomy of a traceback
minutes: 25
concepts: [err.traceback]
---

## An error message is a map

When Python crashes it prints a **traceback**. Read it **from the bottom up**:

```text
Traceback (most recent call last):
  File "main.py", line 9, in <module>
    report(prices)
  File "main.py", line 6, in report
    return summarise(xs)
  File "main.py", line 3, in summarise
    return total / count
ZeroDivisionError: division by zero
```

1. **Last line**: the exception **type** and **message**: *what* went wrong.
2. The line just above it: *where* it happened (file, line number, the code).
3. The lines above that: the **call stack**, i.e. who called whom to get there.

The bug is usually at (or just before) the deepest line that is *your* code, but remember that the line
shown is where Python *noticed*; the real mistake might be a bad value passed in from higher up the stack.

::: exercise ex1 mcq "Which line is the bug on?"
concepts: [err.traceback]

```text
Traceback (most recent call last):
  File "main.py", line 12, in <module>
    print(average_price(prices))
  File "main.py", line 7, in average_price
    return total / len(prices)
ZeroDivisionError: division by zero
```

`prices` was passed in as an empty list. Where does the **crash** happen, and what is the real cause?

- [ ] Line 12, because `print` is broken.
  > `print` is fine. It's just the line that called the function that crashed.
- [x] Line 7 is where it crashes; the cause is dividing by `len(prices)` when `prices` is empty.
  > Yes: the traceback's deepest line shows the division, and the empty list explains the zero.
- [ ] Line 7, because `total` was never defined.
  > That would be a `NameError`; this error is `ZeroDivisionError`.
- [ ] The traceback doesn't say.
  > It says exactly: the last lines name the type, the message and the line.

#### Hint
Read the bottom line first: what type of error, and on which line of which function?
:::

::: exercise ex2 fix "Fix it from the traceback alone"
concepts: [err.traceback, err.common]

Each of these three small functions has **one** error. **Run** the file: Python reports the first
one. Fix it, run again, and continue until all three work.

```python starter
def total_cost(price, qty):
    return price * quantity

def label(symbol, qty):
    return symbol + ": " + qty

def third(xs):
    return xs[3]

print(total_cost(2.5, 4))
print(label("ABC", 10))
print(third([10, 20, 30]))
```

```python solution
def total_cost(price, qty):
    return price * qty

def label(symbol, qty):
    return symbol + ": " + str(qty)

def third(xs):
    return xs[2]

print(total_cost(2.5, 4))
print(label("ABC", 10))
print(third([10, 20, 30]))
```

```python tests
@test("total_cost", visible=True)
def _():
    expect_close(total_cost(2.5, 4), 10.0, msg="total_cost(2.5, 4)")

@test("label")
def _():
    expect_equal(label("ABC", 10), "ABC: 10", msg='label("ABC", 10)')

@test("third")
def _():
    expect_equal(third([10, 20, 30]), 30, msg="third([10, 20, 30])")
    expect_equal(third([1, 2, 3, 4]), 3, msg="third([1, 2, 3, 4])")

@test("the program prints the three results")
def _():
    expect_output(printed(), "10.0\nABC: 10\n30")
```

#### Hint
Read each error's last line. A `NameError` names a variable Python doesn't know; a `TypeError` says what
couldn't be combined; an `IndexError` says an index was out of range.

#### Hint
Three different fixes: a misspelt variable, converting a number to text, and counting from 0.
:::

::: exercise ex3 predict "Which error?"
concepts: [err.traceback, err.common]

Each snippet is run safely and the **name of the error type** is printed. What is printed?

```python snippet
def run(f):
    try:
        f()
    except Exception as e:
        print(type(e).__name__)

run(lambda: [1, 2][5])
run(lambda: {"a": 1}["b"])
run(lambda: int("abc"))
run(lambda: 1 / 0)
run(lambda: "x" + 1)
run(lambda: undefined_name)
```

#### Hint
Match each one with what the error is about: a bad position, a missing key, a value of the right type but
unusable content, a zero denominator, mixing types, an unknown name.
:::

## Recap
- Read tracebacks from the bottom: type and message, then the line, then the call stack.
- The crash line is where Python *noticed*; the cause may be a bad value from earlier.
- Fix one error at a time and run again.
