---
id: s01-l01
title: Hello, Python
minutes: 20
concepts: [print.basic, print.sep_end, comments, errors.syntax]
---

## Welcome

This course teaches you Python by having you **write** Python. Every lesson is a few short
explanations, each followed straight away by an exercise.

Each exercise has an editor and these buttons:

- **▶ Run** (`Ctrl`+`Enter`) runs your code and shows what it prints. Run as often as you like.
- **✓ Check** (`Shift`+`Enter`) runs hidden tests against your code and tells you exactly
  what's wrong if something is. Failing a check is normal and costs nothing.
- **💡 Hints** unlock as you try: hint 1 after your first failed check, hint 2 after the
  second. The full solution comes last, and only if you're truly stuck.

## Your first program

A program is a list of instructions that Python carries out **top to bottom**. The
instruction `print(...)` displays whatever is inside the brackets:

```python run
print("Hello, world!")
print(2 + 3)
```

Text must be wrapped in quotes (`"…"` or `'…'`), which makes it a **string**. Numbers and
calculations don't need quotes: Python works out `2 + 3` and prints `5`. Click **▶ Run** on
the example above to try it.

::: exercise ex1 code "Say hello"
concepts: [print.basic]

Write a program that prints exactly these two lines:

```text
Hello, Python!
I am learning to code.
```

```python starter
# Write two print(...) lines below.

```

```python solution
print("Hello, Python!")
print("I am learning to code.")
```

```python tests
@test("prints exactly the two lines", visible=True)
def _():
    expect_output(printed(), "Hello, Python!\nI am learning to code.")
```

#### Hint
You need two separate `print(...)` instructions, one per line. Text goes inside quotes.

#### Hint
Check the exact spelling, capitals and punctuation: `print("Hello, Python!")` is the first line.
:::

## Printing several things at once

`print` can take several items separated by commas. It prints them on one line with a
**space** between each:

```python run
print("The answer is", 6 * 7)
print("Minutes in a day:", 24 * 60)
```

Lines starting with `#` are **comments**: Python ignores them. They're notes for humans.

::: exercise ex2 code "Seconds in a week"
concepts: [print.basic, comments]

Print one line that starts with the text `Seconds in a week:` followed by the number of
seconds in a week. **Let Python do the arithmetic**: write the calculation, not the answer.

```python starter
# 60 seconds in a minute, 60 minutes in an hour, 24 hours in a day, 7 days in a week

```

```python solution
# 60 seconds in a minute, 60 minutes in an hour, 24 hours in a day, 7 days in a week
print("Seconds in a week:", 60 * 60 * 24 * 7)
```

```python tests
@test("prints the label and the number", visible=True)
def _():
    expect_output(printed(), "Seconds in a week: 604800")

@test("Python does the arithmetic (no typed-in answer)")
def _():
    expect("604800" not in source(), "Write the multiplication in your code instead of typing the answer.")
    expect("*" in source(), "Use * to multiply.")
```

#### Hint
`print` takes two items here, separated by a comma: the label (a string, in quotes) and the
calculation (no quotes).

#### Hint
Multiplication in Python is `*`. The calculation is `60 * 60 * 24 * 7`.
:::

## sep and end

`print` has two optional settings:

- `sep="…"` changes what goes **between** the items (default: a space).
- `end="…"` changes what goes **after** the last item (default: a new line, written `"\n"`).

```python run
print("BID", "ASK", sep=" | ")
print("no newline here...", end="")
print(" so this continues the same line")
```

::: exercise ex3 predict "Predict the output"
concepts: [print.sep_end]

What exactly does this program print? Type the output into the box, one line at a time, then
press **Check**.

```python snippet
print(1, 2, 3, sep="-")
print("a", end="")
print("b", "c")
print("x", "y", sep="", end="!\n")
```

#### Hint
The second line prints `a` with **no** newline after it, so the next print continues on the
same line. Within a single `print`, `sep` goes between the items.
:::

## Your first error message

When Python can't understand your code it stops and shows an **error message**. Errors aren't
failures; they're Python telling you exactly where it got confused. The last line names the
problem, and the lines above show *where* it is.

```text
  File "main.py", line 1
    print("Hello)
          ^
SyntaxError: unterminated string literal (detected at line 1)
```

`SyntaxError` means "this isn't valid Python". Here a string was opened with `"` and never closed.

::: exercise ex4 fix "Fix the broken program"
concepts: [errors.syntax, print.basic]

This program should print:

```text
Market open
Price: 101.5
```

but it has **two** mistakes. Press **Run** to see the error, fix it, and repeat until it works.

```python starter
print("Market open)
print("Price:", 101.5
```

```python solution
print("Market open")
print("Price:", 101.5)
```

```python tests
@test("prints both lines correctly", visible=True)
def _():
    expect_output(printed(), "Market open\nPrice: 101.5")
```

#### Hint
Read the error's last line, then look at the line it points to. Every opening `"` needs a
closing `"`, and every `(` needs a `)`.

#### Hint
Line 1 is missing a closing quote; line 2 is missing a closing bracket.
:::

## Recap

- Python runs your instructions top to bottom.
- `print(a, b, c)` prints items separated by spaces; `sep=` and `end=` change that.
- Text goes in quotes; calculations don't.
- `#` starts a comment.
- An error message's **last line** says what went wrong; the lines above say where.
