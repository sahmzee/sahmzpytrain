---
id: s02-p2
title: "Project: Random Walk Lab"
minutes: 45
kind: project
concepts: [walk.random, dict.get_count, dict.items, list.methods, random.seed]
---

## What you'll build

A **random walk** starts at 0 and, at each step, moves +1 with probability $p$ or −1 with probability
$1-p$. It is the simplest model of a price (or of a gambler's fortune), and the ancestor of the price
process in your final simulator.

In this lab you'll simulate walks, find when they hit a level, study the **distribution** of where they
end up, and test a famous theoretical result, the **gambler's ruin**, by simulation. Each part
builds on the last, and earlier functions are included in the starter code.

::: exercise part1 code "Part 1: one walk"
concepts: [walk.random, list.methods]
reviews: [random.seed, loop.for_range]
seeds: 5
solutionAfter: 5

Write `simulate_walk(n_steps, p, seed)`: seed the generator, then return the **path** as a list of
`n_steps + 1` positions starting at `0`. Each step adds `+1` with probability `p` and `-1` otherwise.

```python starter
import random

def simulate_walk(n_steps, p, seed):
    ...
```

```python solution
import random

def simulate_walk(n_steps, p, seed):
    random.seed(seed)
    path = [0]
    for _ in range(n_steps):
        step = 1 if random.random() < p else -1
        path.append(path[-1] + step)
    return path
```

```python tests
@test("shape of the path", visible=True)
def _():
    path = simulate_walk(10, 0.5, 1)
    expect(isinstance(path, list), "Return a list.")
    expect_equal(len(path), 11, msg="len(simulate_walk(10, 0.5, 1))")
    expect_equal(path[0], 0, msg="The first position")

@test("each step is +1 or -1")
def _():
    path = simulate_walk(200, 0.5, 2)
    steps = [b - a for a, b in zip(path, path[1:])]
    expect(all(s in (1, -1) for s in steps), "Every step must be exactly +1 or -1.")

@test("reproducible, and different seeds differ")
def _():
    expect_equal(simulate_walk(50, 0.5, 9), simulate_walk(50, 0.5, 9), msg="Same seed")
    expect(simulate_walk(50, 0.5, 1) != simulate_walk(50, 0.5, 2), "Different seeds gave identical paths.")

@test("p = 1 and p = 0 are deterministic")
def _():
    expect_equal(simulate_walk(4, 1, 0), [0, 1, 2, 3, 4], msg="simulate_walk(4, 1, 0)")
    expect_equal(simulate_walk(4, 0, 0), [0, -1, -2, -3, -4], msg="simulate_walk(4, 0, 0)")

@test("p controls the drift")
def _():
    path = simulate_walk(4000, 0.7, 3)
    steps = [(b - a) for a, b in zip(path, path[1:])]
    expect_mean_near(steps, 0.4, sigma=(1 - 0.4 ** 2) ** 0.5, msg="Mean step for p = 0.7")
```

#### Hint
Keep the path in a list. The next position is the last one plus a step: `path[-1] + step`.

#### Hint
Draw `random.random()`: if it's below `p` step up, otherwise down. Remember `random.seed(seed)` first.
:::

::: exercise part2 code "Part 2: first passage time"
concepts: [walk.random, iter.enumerate_zip]
reviews: [loop.break_continue]
solutionAfter: 5

Write `first_passage_time(path, level)` returning the **first index** at which the path equals
`level`, or `None` if it never does. (Since steps are ±1 a walk can't jump over a level.)

```python starter
def first_passage_time(path, level):
    ...
```

```python solution
def first_passage_time(path, level):
    for i, x in enumerate(path):
        if x == level:
            return i
    return None
```

```python tests
@test("examples", visible=True)
def _():
    path = [0, 1, 0, 1, 2, 3, 2]
    expect_equal(first_passage_time(path, 2), 4, msg="first_passage_time(path, 2)")
    expect_equal(first_passage_time(path, 3), 5, msg="first_passage_time(path, 3)")

@test("never reached; start; negative level")
def _():
    expect(first_passage_time([0, 1, 2], 5) is None, "A level that is never reached should give None.")
    expect_equal(first_passage_time([0, 1, 2], 0), 0, msg="Level 0 is hit at index 0")
    expect_equal(first_passage_time([0, -1, -2, -1], -2), 2, msg="first_passage_time(..., -2)")
```

#### Hint
You need positions *and* their indices, which tool gives you both?

#### Hint
`for i, x in enumerate(path)`; return `i` as soon as `x == level`, and `None` after the loop.
:::

::: exercise part3 code "Part 3: where do walks end up?"
concepts: [walk.random, dict.get_count]
reviews: [dict.basic, loop.for_range]
seeds: 3
timeout: 20
solutionAfter: 5

Write `final_distribution(n_steps, p, n_paths, seed)` that simulates `n_paths` walks and returns a dict
`{final_position: how many walks ended there}`. Use **one** seed for the whole experiment: seed once, then
generate all the walks from that stream.

```python starter
import random

def simulate_walk(n_steps, p, seed):
    random.seed(seed)
    path = [0]
    for _ in range(n_steps):
        step = 1 if random.random() < p else -1
        path.append(path[-1] + step)
    return path

def final_distribution(n_steps, p, n_paths, seed):
    ...
```

```python solution
import random

def simulate_walk(n_steps, p, seed):
    random.seed(seed)
    path = [0]
    for _ in range(n_steps):
        step = 1 if random.random() < p else -1
        path.append(path[-1] + step)
    return path

def final_distribution(n_steps, p, n_paths, seed):
    random.seed(seed)
    counts = {}
    for _ in range(n_paths):
        pos = 0
        for _ in range(n_steps):
            pos += 1 if random.random() < p else -1
        counts[pos] = counts.get(pos, 0) + 1
    return counts
```

```python tests
@test("counts add up", visible=True)
def _():
    d = final_distribution(10, 0.5, 500, 1)
    expect(isinstance(d, dict), "Return a dict.")
    expect_equal(sum(d.values()), 500, msg="Total number of walks")

@test("parity: after 10 steps the position is even and within ±10")
def _():
    d = final_distribution(10, 0.5, 300, 2)
    expect(all(k % 2 == 0 and -10 <= k <= 10 for k in d), f"Impossible final positions after 10 steps: {sorted(d)}")

@test("reproducible")
def _():
    expect_equal(final_distribution(8, 0.5, 200, 5), final_distribution(8, 0.5, 200, 5), msg="Same seed")

@test("matches the exact probability of 0 after 10 steps (252/1024)")
def _():
    n = 4000
    d = final_distribution(10, 0.5, n, 3)
    p = 252 / 1024
    est = d.get(0, 0) / n
    expect(abs(est - p) < 4.5 * (p * (1 - p) / n) ** 0.5, f"P(final = 0) estimated as {est:.3f}; the exact value is {p:.3f}.")
```

#### Hint
Same shape as counting dice sums: a dict, and `counts[key] = counts.get(key, 0) + 1`.

#### Hint
For each path you only need its final position, so you don't have to store the whole path.
:::

::: exercise part4 code "Part 4: mean and variance from a distribution"
concepts: [dict.items, stats.mean_var]
reviews: [loop.accumulator]
solutionAfter: 5

Write `distribution_stats(counts)` taking a dict `{value: count}` and returning `(mean, variance)` of the
underlying data (population variance, dividing by the total count). Work from the dict directly. Don't
expand it into a list.

For a fair walk of $n$ steps, theory says the mean is $0$ and the variance is $n$. You'll check that next.

```python starter
def distribution_stats(counts):
    ...
```

```python solution
def distribution_stats(counts):
    total = sum(counts.values())
    mean = sum(v * c for v, c in counts.items()) / total
    var = sum(c * (v - mean) ** 2 for v, c in counts.items()) / total
    return mean, var
```

```python tests
@test("small example", visible=True)
def _():
    m, v = distribution_stats({1: 2, 3: 2})
    expect_close(m, 2.0, msg="mean of {1: 2, 3: 2}")
    expect_close(v, 1.0, msg="variance of {1: 2, 3: 2}")

@test("uneven counts")
def _():
    m, v = distribution_stats({0: 1, 10: 3})
    expect_close(m, 7.5, msg="mean of {0: 1, 10: 3}")
    expect_close(v, 18.75, msg="variance of {0: 1, 10: 3}")

@test("single value has zero variance")
def _():
    m, v = distribution_stats({4: 9})
    expect_close(m, 4.0, msg="mean")
    expect_close(v, 0.0, msg="variance")
```

#### Hint
Each value counts `count` times: the mean is $\sum v\cdot c / \sum c$.

#### Hint
Compute the mean first, then $\sum c\,(v-\text{mean})^2 / \sum c$.
:::

::: exercise part5 code "Part 5: the gambler's ruin"
concepts: [walk.random, prob.estimate]
reviews: [random.seed, loop.while]
seeds: 3
timeout: 20
solutionAfter: 5

A gambler starts with 0 and plays a **fair** game (±1 per round). What's the chance of reaching
**+a before −b**?

*Theory (sketch).* Let $h(x)$ be the probability of success from position $x$, so $h(a)=1$, $h(-b)=0$ and, by
conditioning on the first step, $h(x)=\tfrac12 h(x+1)+\tfrac12 h(x-1)$. So $h$ is linear, and
$$h(0)=\frac{b}{a+b}.$$

Write `prob_up_first(a, b, trials, seed)`: seed once, then play `trials` independent fair games,
each ending when the position reaches `+a` or `-b`, and return the **fraction** that ended at `+a`.

```python starter
import random

def prob_up_first(a, b, trials, seed):
    random.seed(seed)
    wins = 0
    for _ in range(trials):
        pos = 0
        # keep stepping until pos reaches +a or -b
        ...
    return wins / trials
```

```python solution
import random

def prob_up_first(a, b, trials, seed):
    random.seed(seed)
    wins = 0
    for _ in range(trials):
        pos = 0
        while -b < pos < a:
            pos += 1 if random.random() < 0.5 else -1
        if pos == a:
            wins += 1
    return wins / trials
```

```python tests
@test("returns a fraction", visible=True)
def _():
    p = prob_up_first(3, 2, 200, 1)
    expect(isinstance(p, float) and 0 <= p <= 1, f"Got {p!r}; expected a fraction between 0 and 1.")

@test("a = 3, b = 2: theory says 2/5")
def _():
    n = 4000
    est = prob_up_first(3, 2, n, 4)
    p = 0.4
    expect(abs(est - p) < 4.5 * (p * (1 - p) / n) ** 0.5, f"Estimated {est:.3f}; theory says {p}.")

@test("a = 1, b = 4: theory says 4/5")
def _():
    n = 4000
    est = prob_up_first(1, 4, n, 6)
    p = 0.8
    expect(abs(est - p) < 4.5 * (p * (1 - p) / n) ** 0.5, f"Estimated {est:.3f}; theory says {p}.")

@test("reproducible")
def _():
    expect_equal(prob_up_first(2, 2, 300, 8), prob_up_first(2, 2, 300, 8), msg="Same seed")
```

#### Hint
The game isn't a fixed length, so it's a `while` loop: keep going while the position is strictly between
`-b` and `a`.

#### Hint
`while -b < pos < a:` step; afterwards `pos` is either `a` (a win) or `-b`.
:::

::: exercise part6 code "Bonus: how long does the game last?"
concepts: [walk.random, prob.estimate]
reviews: [loop.counter]
optional: true
seeds: 3
timeout: 20
solutionAfter: 5

Theory also says the expected number of rounds of the fair game above is $a \times b$. Write
`mean_duration(a, b, trials, seed)` returning the **average number of rounds** over `trials` games.

```python starter
import random

def mean_duration(a, b, trials, seed):
    ...
```

```python solution
import random

def mean_duration(a, b, trials, seed):
    random.seed(seed)
    total_rounds = 0
    for _ in range(trials):
        pos = 0
        while -b < pos < a:
            pos += 1 if random.random() < 0.5 else -1
            total_rounds += 1
    return total_rounds / trials
```

```python tests
@test("a = 3, b = 2: about 6 rounds")
def _():
    m = mean_duration(3, 2, 4000, 2)
    expect(abs(m - 6) < 0.4, f"mean_duration(3, 2, 4000, 2) = {m:.3f}; theory says 6.")

@test("a = 1, b = 1: always exactly 1 round")
def _():
    expect_close(mean_duration(1, 1, 200, 1), 1.0, msg="mean_duration(1, 1, 200, 1)")
```

#### Hint
Same loop as before, but count every round across all games, then divide by `trials`.

#### Hint
Add 1 to a running total inside the `while` loop, after each step.
:::

## What you built

- `simulate_walk`: a **stochastic process** you can reproduce from its seed.
- `first_passage_time`: a statistic of a *whole path*, not just its end.
- `final_distribution` and `distribution_stats`: the **distribution** of an outcome, as a dict of counts.
- `prob_up_first`: a Monte Carlo estimate checked against an exact formula (gambler's ruin).

Soon your walk's steps will be price moves, and "hit −b" will mean "hit a stop-loss".
