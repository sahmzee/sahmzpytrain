---
id: s01-l12
title: Randomness
minutes: 30
concepts: [random.basic, random.seed, prob.estimate]
---

## Random numbers

Simulation, the heart of this course, runs on random numbers. Python's `random` module provides them:

```python run
import random

print(random.random())        # uniform float in [0, 1)
print(random.randint(1, 6))   # whole number from 1 to 6, BOTH ends included
print(random.choice("HT"))    # a random character from the string
```

Run it a few times: you get different numbers each time.

(Strictly these are **pseudo-random**: a deterministic algorithm whose output passes
statistical tests for randomness. That's exactly what we want for simulation.)

::: exercise ex1 code "A die and a coin"
concepts: [random.basic]
reviews: [func.return]
seeds: 20

Write two functions:

- `roll_die()` returns a random whole number from 1 to 6.
- `coin_flip()` returns `"H"` or `"T"`, each with probability ½.

```python starter
import random

def roll_die():
    ...

def coin_flip():
    ...
```

```python solution
import random

def roll_die():
    return random.randint(1, 6)

def coin_flip():
    return random.choice("HT")
```

```python tests
@test("roll_die gives whole numbers 1–6", visible=True)
def _():
    for _ in range(600):
        r = roll_die()
        expect(isinstance(r, int) and 1 <= r <= 6, f"roll_die() returned {r!r}: it must be a whole number from 1 to 6.")

@test("every face appears")
def _():
    seen = set(roll_die() for _ in range(600))
    expect(seen == {1, 2, 3, 4, 5, 6}, f"In 600 rolls only these faces appeared: {sorted(seen)}. Is 6 included?")

@test("roll_die averages 3.5")
def _():
    expect_mean_near([roll_die() for _ in range(6000)], 3.5, sigma=(35 / 12) ** 0.5, msg="Mean of 6000 rolls")

@test("coin_flip gives H and T about equally")
def _():
    flips = [coin_flip() for _ in range(4000)]
    expect(set(flips) == {"H", "T"}, f"coin_flip() should return 'H' or 'T'; got {sorted(set(flips))}.")
    expect_mean_near([f == "H" for f in flips], 0.5, sigma=0.5, msg="Fraction of heads")
```

#### Hint
`random.randint(a, b)` includes both `a` and `b` (unlike `range`).

#### Hint
`random.choice("HT")` picks one character of the string.
:::

## Estimating probabilities by simulation

To estimate a probability, repeat the experiment many times and count how often the event
happens:

$$\hat p = \frac{\text{number of times the event happened}}{\text{number of trials}}$$

The **law of large numbers** says $\hat p \to p$ as the number of trials grows. How fast? The
standard error is $\sqrt{p(1-p)/n}$, so 100× more trials gives a 10× more accurate estimate.
You'll use this idea all course long; it's the basis of Monte Carlo methods.

::: exercise ex2 code "Estimate P(heads)"
concepts: [prob.estimate]
reviews: [loop.counter, random.basic]
seeds: 20

Write `estimate_heads(n)` that flips a fair coin `n` times (with `random`) and returns the
**fraction** of flips that were heads.

```python starter
import random

def estimate_heads(n):
    heads = 0
    ...
```

```python solution
import random

def estimate_heads(n):
    heads = 0
    for _ in range(n):
        if random.random() < 0.5:
            heads += 1
    return heads / n
```

```python tests
@test("returns a fraction between 0 and 1", visible=True)
def _():
    p = estimate_heads(100)
    expect(isinstance(p, float) and 0 <= p <= 1, f"estimate_heads(100) returned {p!r}; it should be a fraction like 0.48.")

@test("close to 0.5 for many flips")
def _():
    n = 20000
    p = estimate_heads(n)
    se = (0.25 / n) ** 0.5
    expect(abs(p - 0.5) < 4.5 * se, f"estimate_heads({n}) = {p}, too far from 0.5.")

@test("it's really random")
def _():
    vals = set(estimate_heads(50) for _ in range(20))
    expect(len(vals) > 1, "Every call gave the same answer. Is the coin really being flipped?")
```

#### Hint
Loop `n` times, flip a coin each time, and count the heads. Return the count divided by `n`.

#### Hint
`for _ in range(n):` is the usual way to repeat `n` times when you don't need the loop
variable. A flip can be `random.random() < 0.5` or `random.choice("HT") == "H"`.
:::

## Seeds: reproducible randomness

The generator starts from a number called the **seed**. Same seed → same sequence of
"random" numbers, every time, on every computer:

```python run
import random
random.seed(42)
print(random.randint(1, 100), random.randint(1, 100))
random.seed(42)
print(random.randint(1, 100), random.randint(1, 100))
```

Seeds make simulations **reproducible**: when you find a bug or an interesting result, you can
rerun exactly the same random scenario. Every serious simulation records its seed.

::: exercise ex3 mcq "What does a seed guarantee?"
concepts: [random.seed]

After `random.seed(7)`, which statement is true?

- [ ] Every number drawn afterwards is 7.
  > No: the seed is the generator's *starting point*, not a value it returns.
- [x] Running the same program again produces exactly the same sequence of random numbers.
  > Yes. That's what makes seeded simulations reproducible.
- [ ] The numbers are now "more random".
  > Seeding doesn't change the quality of the numbers, only where the sequence starts.
- [ ] Two consecutive calls to `random.randint(1, 6)` return the same number.
  > No: consecutive draws still differ. It's re-seeding with the same value that repeats the *sequence*.

#### Hint
Look at the example above: what happened after the second `random.seed(42)`?
:::

::: exercise ex4 code "The Chevalier de Méré's bet"
concepts: [prob.estimate]
reviews: [loop.nested, loop.break_continue, random.basic]
seeds: 20
timeout: 15

In 17th-century France, the gambler de Méré bet that he'd get **at least one six in four rolls
of a die**. His winnings got Pascal and Fermat thinking, which helped found probability theory.

Write `prob_six_in_four(trials)` that simulates `trials` games of four rolls and returns the
fraction of games with at least one six. Compare it with the exact answer $1 - (5/6)^4 \approx 0.5177$.

```python starter
import random

def prob_six_in_four(trials):
    wins = 0
    for _ in range(trials):
        # roll four times; did a six appear?
        ...
    return wins / trials
```

```python solution
import random

def prob_six_in_four(trials):
    wins = 0
    for _ in range(trials):
        for _ in range(4):
            if random.randint(1, 6) == 6:
                wins += 1
                break
    return wins / trials
```

```python tests
@test("returns a probability", visible=True)
def _():
    p = prob_six_in_four(200)
    expect(isinstance(p, float) and 0 <= p <= 1, f"Got {p!r}; expected a fraction between 0 and 1.")

@test("close to 1 − (5/6)⁴ ≈ 0.5177")
def _():
    n = 20000
    exact = 1 - (5 / 6) ** 4
    p = prob_six_in_four(n)
    se = (exact * (1 - exact) / n) ** 0.5
    expect(abs(p - exact) < 4.5 * se,
           f"prob_six_in_four({n}) = {p:.4f}, but the exact value is {exact:.4f}. Do you count a game with two sixes twice?")
```

#### Hint
For each game, roll four times. The game is a win if **any** roll is a six, but a game with two
sixes must still count only once.

#### Hint
In the inner loop, as soon as you see a six: count the win and `break` out of the inner loop.
:::

::: exercise ex5 code "De Méré's second bet"
concepts: [prob.estimate]
reviews: [loop.nested]
optional: true
seeds: 10
timeout: 20

De Méré also bet on **at least one double six in 24 rolls of two dice**, reasoning that it was
"the same" as the first bet. He lost money. Simulate it: write `prob_double_six(trials)` and
compare with $1 - (35/36)^{24}$. Is it above or below ½?

```python starter
import random

def prob_double_six(trials):
    ...
```

```python solution
import random

def prob_double_six(trials):
    wins = 0
    for _ in range(trials):
        for _ in range(24):
            if random.randint(1, 6) == 6 and random.randint(1, 6) == 6:
                wins += 1
                break
    return wins / trials
```

```python tests
@test("close to 1 − (35/36)²⁴ ≈ 0.4914")
def _():
    n = 6000
    exact = 1 - (35 / 36) ** 24
    p = prob_double_six(n)
    se = (exact * (1 - exact) / n) ** 0.5
    expect(abs(p - exact) < 4.5 * se, f"prob_double_six({n}) = {p:.4f}; the exact value is {exact:.4f}.")
```

#### Hint
The same structure as the four-rolls bet, with 24 rolls of a *pair*.

#### Hint
A double six is `random.randint(1, 6) == 6 and random.randint(1, 6) == 6`.
:::

## Recap

- `random.random()` is uniform on [0, 1); `random.randint(a, b)` includes both ends; `random.choice(s)` picks an item.
- Estimate a probability by repeating an experiment and counting: $\hat p = \text{count}/n$.
- The error shrinks like $1/\sqrt{n}$: 100× more trials, 10× more accuracy.
- `random.seed(n)` makes a simulation reproducible.
