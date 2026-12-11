---
id: s01-l11
title: Loop patterns
minutes: 25
concepts: [loop.counter, loop.break_continue, loop.nested]
---

## Counting and keeping the best so far

Two patterns you'll use constantly:

- **Counter**: start at 0, add 1 whenever something happens.
- **Running maximum/minimum**: keep the best value seen so far, and replace it when you find a better one.

```python run
count = 0
best = None
for n in range(1, 20):
    if n % 3 == 0:
        count += 1
    value = (n * 7) % 11
    if best is None or value > best:
        best = value
print(count, best)
```

::: exercise ex1 code "Count the divisors"
concepts: [loop.counter]
reviews: [arith.intdiv_mod, loop.for_range]

Write `count_divisors(n)` that returns how many whole numbers from 1 to `n` divide `n` exactly.
For example 12 has 6 divisors: 1, 2, 3, 4, 6, 12.

```python starter
def count_divisors(n):
    ...
```

```python solution
def count_divisors(n):
    count = 0
    for d in range(1, n + 1):
        if n % d == 0:
            count += 1
    return count
```

```python tests
@test("count_divisors(12) is 6", visible=True)
def _():
    expect_equal(count_divisors(12), 6, msg="count_divisors(12)")

@test("primes have 2 divisors, 1 has 1")
def _():
    expect_equal(count_divisors(13), 2, msg="count_divisors(13)")
    expect_equal(count_divisors(1), 1, msg="count_divisors(1)")

@test("perfect squares have an odd number")
def _():
    expect_equal(count_divisors(36), 9, msg="count_divisors(36)")
```

#### Hint
Try every candidate `d` from 1 to `n`. When is `d` a divisor?

#### Hint
`if n % d == 0: count += 1`
:::

## break and continue

- `break` leaves the loop immediately.
- `continue` skips the rest of this iteration and moves on to the next one.

Inside a function, `return` also ends the loop (and the whole function), which is often the
cleanest way to stop early.

::: exercise ex2 predict "break and continue"
concepts: [loop.break_continue]

What does this print?

```python snippet
for n in range(1, 10):
    if n % 2 == 0:
        continue
    if n > 6:
        break
    print(n)
print("done", n)
```

#### Hint
Even numbers are skipped by `continue`. The loop stops completely at the first odd number
above 6, and that value of `n` is still there after the loop.
:::

::: exercise ex3 code "Is it prime?"
concepts: [loop.break_continue]
reviews: [bool.compare, loop.for_range]

Write `is_prime(n)` that returns `True` if `n` is prime. Numbers below 2 are not prime. Stop
as soon as you find a divisor; there's no need to keep checking.

**Speed-up:** if `n` has a divisor, it has one that's at most $\sqrt{n}$, so you only need to
test `d` while `d * d <= n`. The tests include a large prime, so a full scan up to `n` may be too slow.

```python starter
def is_prime(n):
    if n < 2:
        return False
    ...
```

```python solution
def is_prime(n):
    if n < 2:
        return False
    d = 2
    while d * d <= n:
        if n % d == 0:
            return False
        d += 1
    return True
```

```python tests
@test("small numbers", visible=True)
def _():
    for n, want in [(0, False), (1, False), (2, True), (3, True), (4, False), (9, False), (17, True)]:
        expect_equal(is_prime(n), want, msg=f"is_prime({n})")

@test("squares of primes are not prime")
def _():
    for n in [25, 49, 121, 169]:
        expect_equal(is_prime(n), False, msg=f"is_prime({n})")

@test("primes below 100")
def _():
    primes = [n for n in range(100) if is_prime(n)]
    expect_equal(len(primes), 25, msg="How many primes below 100")

@test("a large prime, quickly")
def _():
    expect_equal(is_prime(1_000_000_007), True, msg="is_prime(1_000_000_007)")
```

#### Hint
Try divisors `d = 2, 3, 4, …`. As soon as one divides `n`, you know the answer: return `False`.
If none does, it's prime.

#### Hint
A `while d * d <= n:` loop with `d += 1` covers exactly the divisors you need. Watch the
squares: 25 = 5 × 5, so the loop must include `d * d == n`.
:::

## Loops inside loops

A loop can contain another loop. The inner loop runs completely for **each** iteration of the
outer loop, which is perfect for going through every combination:

```python run
for row in range(1, 4):
    for col in range(1, 4):
        print(row * col, end="\t")
    print()
```

::: exercise ex4 code "Ways to roll a total"
concepts: [loop.nested, loop.counter]
reviews: [bool.compare]

Two fair dice are rolled. Write `ways_to_roll(total)` that returns how many of the 36 equally
likely outcomes (first die, second die) add up to `total`. Use two nested loops.

Then `ways_to_roll(total) / 36` is the exact probability. You'll need this in the Dice Lab project.

```python starter
def ways_to_roll(total):
    count = 0
    # first die: 1..6, second die: 1..6
    ...
    return count
```

```python solution
def ways_to_roll(total):
    count = 0
    for d1 in range(1, 7):
        for d2 in range(1, 7):
            if d1 + d2 == total:
                count += 1
    return count
```

```python tests
@test("7 can be rolled 6 ways", visible=True)
def _():
    expect_equal(ways_to_roll(7), 6, msg="ways_to_roll(7)")

@test("every total from 2 to 12")
def _():
    want = {2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 7: 6, 8: 5, 9: 4, 10: 3, 11: 2, 12: 1}
    for t, w in want.items():
        expect_equal(ways_to_roll(t), w, msg=f"ways_to_roll({t})")

@test("impossible totals")
def _():
    expect_equal(ways_to_roll(1), 0, msg="ways_to_roll(1)")
    expect_equal(ways_to_roll(13), 0, msg="ways_to_roll(13)")

@test("uses nested loops")
def _():
    import ast
    tree = ast.parse(source())
    nested = any(isinstance(inner, ast.For) for outer in ast.walk(tree) if isinstance(outer, ast.For)
                 for inner in ast.walk(outer) if inner is not outer)
    expect(nested, "Use a for loop inside another for loop.")
```

#### Hint
The outer loop picks the first die, the inner loop the second. For each pair, check whether they add up to `total`.

#### Hint
`range(1, 7)` gives 1 to 6.
:::

::: exercise ex5 code "Largest gap between primes"
concepts: [loop.counter]
reviews: [loop.break_continue]
optional: true

Write `largest_prime_gap(n)` that returns the largest difference between **consecutive**
primes that are both ≤ `n`. (Primes up to 30: 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, so the
largest gap is 6, between 23 and 29.) Your `is_prime` from above is included.

```python starter
def is_prime(n):
    if n < 2:
        return False
    d = 2
    while d * d <= n:
        if n % d == 0:
            return False
        d += 1
    return True

def largest_prime_gap(n):
    ...
```

```python solution
def is_prime(n):
    if n < 2:
        return False
    d = 2
    while d * d <= n:
        if n % d == 0:
            return False
        d += 1
    return True

def largest_prime_gap(n):
    best = 0
    previous = None
    for k in range(2, n + 1):
        if is_prime(k):
            if previous is not None and k - previous > best:
                best = k - previous
            previous = k
    return best
```

```python tests
@test("up to 30")
def _():
    expect_equal(largest_prime_gap(30), 6, msg="largest_prime_gap(30)")

@test("up to 1000")
def _():
    expect_equal(largest_prime_gap(1000), 20, msg="largest_prime_gap(1000)")

@test("tiny n")
def _():
    expect_equal(largest_prime_gap(3), 1, msg="largest_prime_gap(3)")
```

#### Hint
Remember the previous prime you saw. Each time you find a new prime, compare the gap with
the best so far.

#### Hint
Start with `previous = None` and skip the comparison until the first prime has been seen.
:::

## Recap

- Counter: `count += 1` when something happens. Running max: compare and replace.
- `break` leaves a loop; `continue` skips to the next iteration; `return` leaves the whole function.
- Nested loops visit every combination: 6 × 6 = 36 dice outcomes.
- Stopping early (and only checking up to $\sqrt{n}$) can make code dramatically faster.
