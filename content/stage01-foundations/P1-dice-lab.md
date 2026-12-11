---
id: s01-p1
title: "Project: Dice Lab"
minutes: 40
kind: project
concepts: [random.basic, random.seed, prob.estimate, loop.nested, loop.accumulator]
---

## What you'll build

A small **dice laboratory**: it rolls dice, works out exact probabilities by counting, estimates
the same probabilities by simulation, and prints a table showing the estimate homing in on
the truth as the number of trials grows.

This is the **first rung of the ladder** to the market-making simulator. Every simulator in
this course works the same way: a random process, run many times, compared with what theory says.

Each part builds on the previous one. Your earlier functions are copied into the starter for you.
Hints are there if you get stuck, but the solutions unlock later than in lessons: this is
your chance to put it together yourself.

::: exercise part1 code "Part 1: roll some dice"
concepts: [random.basic, loop.accumulator]
reviews: [func.params, loop.for_range]
seeds: 20
solutionAfter: 5

Write `roll_dice(n)` that rolls `n` fair six-sided dice and returns their **total**.

```python starter
import random

def roll_dice(n):
    ...
```

```python solution
import random

def roll_dice(n):
    total = 0
    for _ in range(n):
        total += random.randint(1, 6)
    return total
```

```python tests
@test("one die gives 1–6", visible=True)
def _():
    seen = set(roll_dice(1) for _ in range(500))
    expect(seen == {1, 2, 3, 4, 5, 6}, f"roll_dice(1) gave these values in 500 rolls: {sorted(seen)}; expected exactly 1 to 6.")

@test("three dice give totals from 3 to 18")
def _():
    vals = [roll_dice(3) for _ in range(3000)]
    expect(min(vals) >= 3 and max(vals) <= 18, f"roll_dice(3) gave totals from {min(vals)} to {max(vals)}.")
    expect(len(set(vals)) >= 14, "roll_dice(3) should reach almost every total from 3 to 18 in 3000 rolls.")

@test("the average of n dice is 3.5n")
def _():
    expect_mean_near([roll_dice(4) for _ in range(3000)], 14, sigma=(4 * 35 / 12) ** 0.5, msg="Mean of roll_dice(4)")

@test("zero dice total 0")
def _():
    expect_equal(roll_dice(0), 0, msg="roll_dice(0)")
```

#### Hint
An accumulator: start the total at 0 and add one die roll per iteration.

#### Hint
Loop `n` times with `for _ in range(n):` and add `random.randint(1, 6)` each time.
:::

::: exercise part2 code "Part 2: exact probabilities by counting"
concepts: [loop.nested, loop.counter]
reviews: [arith.ops, func.return]
solutionAfter: 5

Now the theory. When **three** dice are rolled there are $6^3 = 216$ equally likely outcomes.

Write `exact_probability(total)` that returns the exact probability that **three** dice add up
to `total`, by counting the outcomes with three nested loops and dividing by 216.

(For example, a total of 3 needs (1, 1, 1): probability 1/216.)

```python starter
def exact_probability(total):
    ...
```

```python solution
def exact_probability(total):
    count = 0
    for a in range(1, 7):
        for b in range(1, 7):
            for c in range(1, 7):
                if a + b + c == total:
                    count += 1
    return count / 216
```

```python tests
@test("a total of 3 has probability 1/216", visible=True)
def _():
    expect_close(exact_probability(3), 1 / 216, msg="exact_probability(3)")

@test("10 and 11 are the most likely totals (27/216 each)")
def _():
    expect_close(exact_probability(10), 27 / 216, msg="exact_probability(10)")
    expect_close(exact_probability(11), 27 / 216, msg="exact_probability(11)")

@test("all the probabilities add up to 1")
def _():
    s = 0
    for t in range(3, 19):
        s += exact_probability(t)
    expect_close(s, 1.0, msg="Sum of exact_probability(t) for t = 3..18")

@test("impossible totals have probability 0")
def _():
    expect_close(exact_probability(2), 0, msg="exact_probability(2)")
    expect_close(exact_probability(19), 0, msg="exact_probability(19)")

@test("counts exactly, without randomness")
def _():
    expect(not uses("import") and "random" not in source(), "This part is pure counting: no random numbers needed.")
```

#### Hint
Exactly like "Ways to roll a total" from the Loop patterns lesson, with a third die. The
innermost line runs 216 times.

#### Hint
Three nested `for` loops over `range(1, 7)`; count the combinations whose sum is `total`;
return `count / 216`.
:::

::: exercise part3 code "Part 3: estimate by simulation (reproducibly)"
concepts: [prob.estimate, random.seed]
reviews: [loop.counter]
seeds: 5
timeout: 20
solutionAfter: 5

Write `estimate_probability(total, trials, seed)` that:

1. seeds the random generator with `seed`,
2. rolls three dice (with your `roll_dice`) `trials` times,
3. returns the **fraction** of rolls whose total equals `total`.

Because of the seed, calling it twice with the same arguments must give exactly the same answer.

```python starter
import random

def roll_dice(n):
    total = 0
    for _ in range(n):
        total += random.randint(1, 6)
    return total

def estimate_probability(total, trials, seed):
    ...
```

```python solution
import random

def roll_dice(n):
    total = 0
    for _ in range(n):
        total += random.randint(1, 6)
    return total

def estimate_probability(total, trials, seed):
    random.seed(seed)
    hits = 0
    for _ in range(trials):
        if roll_dice(3) == total:
            hits += 1
    return hits / trials
```

```python tests
@test("returns a fraction", visible=True)
def _():
    p = estimate_probability(10, 1000, seed=1)
    expect(isinstance(p, float) and 0 <= p <= 1, f"estimate_probability(10, 1000, seed=1) returned {p!r}; expected a fraction between 0 and 1.")

@test("same seed, same answer")
def _():
    a = estimate_probability(10, 2000, seed=42)
    b = estimate_probability(10, 2000, seed=42)
    expect(a == b, f"Two calls with seed=42 gave {a} and {b}. Seed the generator inside the function, before rolling.")

@test("different seeds, different answers")
def _():
    vals = set(estimate_probability(10, 500, seed=s) for s in range(8))
    expect(len(vals) > 1, "Every seed gave the same answer: is the seed actually used?")

@test("close to the exact answer 27/216 = 0.125")
def _():
    n = 20000
    p = estimate_probability(10, n, seed=7)
    se = (0.125 * 0.875 / n) ** 0.5
    expect(abs(p - 0.125) < 4.5 * se, f"estimate_probability(10, {n}, seed=7) = {p:.4f}, too far from 0.125. Are you rolling three dice?")
```

#### Hint
The first line inside the function is `random.seed(seed)`. The rest is the counting pattern
from "Estimate P(heads)".

#### Hint
Loop `trials` times; each time, compare `roll_dice(3)` with `total` and count the matches.
:::

::: exercise part4 code "Part 4: the convergence table"
concepts: [prob.estimate, loop.for_range]
reviews: [str.format_spec, func.compose]
timeout: 30
solutionAfter: 5

Finally, put it together. Write `convergence_table(total, seed)` that **prints** a table
comparing the estimate with the exact value for 10, 100, 1,000 and 10,000 trials,
using `seed` every time:

```text
 trials   estimate      exact      error
     10   0.200000   0.125000   0.075000
    100   0.120000   0.125000   0.005000
   1000   0.128000   0.125000   0.003000
  10000   0.124300   0.125000   0.000700
```

(Your estimate numbers will differ; the layout must match.) Columns: trials right-aligned in
width 7, then the estimate, the exact probability and the **absolute** error, each with 6
decimals in width 11. The header is exactly the first line above.

Watch the error column: it shrinks by about $\sqrt{10} \approx 3.2$ for each 10× more trials.

```python starter
import random

def roll_dice(n):
    total = 0
    for _ in range(n):
        total += random.randint(1, 6)
    return total

def exact_probability(total):
    count = 0
    for a in range(1, 7):
        for b in range(1, 7):
            for c in range(1, 7):
                if a + b + c == total:
                    count += 1
    return count / 216

def estimate_probability(total, trials, seed):
    random.seed(seed)
    hits = 0
    for _ in range(trials):
        if roll_dice(3) == total:
            hits += 1
    return hits / trials

def convergence_table(total, seed):
    print(" trials   estimate      exact      error")
    ...

convergence_table(10, seed=1)
```

```python solution
import random

def roll_dice(n):
    total = 0
    for _ in range(n):
        total += random.randint(1, 6)
    return total

def exact_probability(total):
    count = 0
    for a in range(1, 7):
        for b in range(1, 7):
            for c in range(1, 7):
                if a + b + c == total:
                    count += 1
    return count / 216

def estimate_probability(total, trials, seed):
    random.seed(seed)
    hits = 0
    for _ in range(trials):
        if roll_dice(3) == total:
            hits += 1
    return hits / trials

def convergence_table(total, seed):
    print(" trials   estimate      exact      error")
    exact = exact_probability(total)
    trials = 10
    while trials <= 10000:
        est = estimate_probability(total, trials, seed)
        print(f"{trials:7d}{est:11.6f}{exact:11.6f}{abs(est - exact):11.6f}")
        trials *= 10

convergence_table(10, seed=1)
```

```python tests
def _expected(total, seed):
    exact = exact_probability(total)
    lines = [" trials   estimate      exact      error"]
    for n in [10, 100, 1000, 10000]:
        est = estimate_probability(total, n, seed)
        lines.append(f"{n:7d}{est:11.6f}{exact:11.6f}{abs(est - exact):11.6f}")
    return "\n".join(lines)

@test("the table for total 10, seed 1", visible=True)
def _():
    expect_output(output_of(convergence_table, 10, 1), _expected(10, 1))

@test("another total and seed")
def _():
    expect_output(output_of(convergence_table, 4, 99), _expected(4, 99))
```

#### Hint
The trial counts 10, 100, 1000, 10000 can come from a `while` loop that multiplies by 10,
or from `10 ** k` for k in 1 to 4.

#### Hint
One f-string per row: `f"{trials:7d}{est:11.6f}…"`. The error is `abs(est - exact)`.
:::

::: exercise part5 code "Bonus: waiting for a six"
concepts: [prob.estimate, loop.while]
reviews: [random.seed]
optional: true
seeds: 10
timeout: 20
solutionAfter: 5

How many rolls does it take, **on average**, to get the first six? Probability theory (the
geometric distribution) says exactly $1/p = 6$.

Write `rolls_until_six()` that rolls a die until it shows a six and returns how many rolls that
took (including the six). Then write `mean_rolls_until_six(trials)` that returns the average
over `trials` repetitions.

```python starter
import random

def rolls_until_six():
    ...

def mean_rolls_until_six(trials):
    ...
```

```python solution
import random

def rolls_until_six():
    rolls = 1
    while random.randint(1, 6) != 6:
        rolls += 1
    return rolls

def mean_rolls_until_six(trials):
    total = 0
    for _ in range(trials):
        total += rolls_until_six()
    return total / trials
```

```python tests
@test("rolls_until_six gives whole numbers ≥ 1")
def _():
    vals = [rolls_until_six() for _ in range(2000)]
    expect(all(isinstance(v, int) and v >= 1 for v in vals), "rolls_until_six() should return a whole number, at least 1.")
    expect(1 in vals, "Sometimes the very first roll is a six, so 1 should appear. Do you count the six itself?")

@test("the average is about 6")
def _():
    expect_mean_near([rolls_until_six() for _ in range(6000)], 6, sigma=30 ** 0.5, msg="Mean of rolls_until_six()")

@test("mean_rolls_until_six(5000) ≈ 6")
def _():
    m = mean_rolls_until_six(5000)
    expect(abs(m - 6) < 4.5 * (30 / 5000) ** 0.5, f"mean_rolls_until_six(5000) = {m:.3f}; expected about 6.")
```

#### Hint
You don't know how many rolls you'll need, so this is a `while` loop: keep rolling while the
die is **not** a six.

#### Hint
Start counting at 1 (the first roll), and add 1 each time the loop goes round again.
:::

## What you built

- `roll_dice`: a **random process** (the thing a simulator simulates).
- `exact_probability`: the **theory**, by exhaustive counting.
- `estimate_probability`: a **Monte Carlo estimate**, reproducible thanks to the seed.
- `convergence_table`: evidence that the estimate converges, with error ∝ $1/\sqrt{n}$.

Later you'll swap the dice for price moves, and the probabilities for profits and losses, but
the shape of the program stays the same.
