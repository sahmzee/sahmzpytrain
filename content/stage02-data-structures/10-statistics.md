---
id: s02-l10
title: Statistics from scratch
minutes: 30
concepts: [stats.mean_var, stats.median, stats.corr]
---

## Your own toolkit

You know these from your degree. Now implement them yourself with plain Python. Later NumPy
will do the heavy lifting, and you'll know exactly what it computes.

For data $x_1,\dots,x_n$ with mean $\bar x$:

$$\operatorname{Var}(x)=\frac{1}{n-\text{ddof}}\sum_i (x_i-\bar x)^2,\qquad \operatorname{sd}=\sqrt{\operatorname{Var}}$$

`ddof=0` is the **population** variance, `ddof=1` the **sample** (unbiased) variance.

::: exercise ex1 code "mean, variance, std"
concepts: [stats.mean_var, func.defaults]
reviews: [loop.accumulator, math.module]

Write `mean(xs)`, `variance(xs, ddof=0)` and `std(xs, ddof=0)`. Assume enough data
(`len(xs) > ddof`).

```python starter
import math

def mean(xs):
    ...

def variance(xs, ddof=0):
    ...

def std(xs, ddof=0):
    ...
```

```python solution
import math

def mean(xs):
    return sum(xs) / len(xs)

def variance(xs, ddof=0):
    m = mean(xs)
    return sum((x - m) ** 2 for x in xs) / (len(xs) - ddof)

def std(xs, ddof=0):
    return math.sqrt(variance(xs, ddof))
```

```python tests
@test("mean", visible=True)
def _():
    expect_close(mean([1, 2, 3, 4]), 2.5, msg="mean([1, 2, 3, 4])")
    expect_close(mean([5]), 5, msg="mean([5])")

@test("variance, population and sample")
def _():
    d = [2, 4, 4, 4, 5, 5, 7, 9]
    expect_close(variance(d), 4.0, msg="variance(d)")
    expect_close(variance(d, ddof=1), 32 / 7, msg="variance(d, ddof=1)")
    expect_close(variance([3, 3, 3]), 0.0, msg="variance([3, 3, 3])")

@test("std")
def _():
    d = [2, 4, 4, 4, 5, 5, 7, 9]
    expect_close(std(d), 2.0, msg="std(d)")
    expect_close(std(d, 1), (32 / 7) ** 0.5, msg="std(d, 1)")
```

#### Hint
Variance needs the mean, so reuse your own `mean` function.

#### Hint
Sum the squared deviations, divide by `len(xs) - ddof`. `std` is the square root of `variance`.
:::

::: exercise ex2 code "Median"
concepts: [stats.median]
reviews: [list.methods, list.alias]

Write `median(xs)`: the middle value of the sorted data, or the average of the two middle values
when there's an even number. Don't change the caller's list.

```python starter
def median(xs):
    ...
```

```python solution
def median(xs):
    s = sorted(xs)
    n = len(s)
    mid = n // 2
    if n % 2 == 1:
        return s[mid]
    return (s[mid - 1] + s[mid]) / 2
```

```python tests
@test("odd and even", visible=True)
def _():
    expect_equal(median([3, 1, 2]), 2, msg="median([3, 1, 2])")
    expect_close(median([4, 1, 3, 2]), 2.5, msg="median([4, 1, 3, 2])")

@test("single, duplicates, input unchanged")
def _():
    expect_equal(median([9]), 9, msg="median([9])")
    expect_close(median([5, 5, 1, 1]), 3.0, msg="median([5, 5, 1, 1])")
    data = [3, 1, 2]
    median(data)
    expect_equal(data, [3, 1, 2], msg="The list after calling median")
```

#### Hint
Sort a copy first. How do the middle position(s) depend on whether `n` is odd or even?

#### Hint
Odd: `s[n // 2]`. Even: average `s[n // 2 - 1]` and `s[n // 2]`.
:::

::: exercise ex3 code "Covariance and correlation"
concepts: [stats.corr, iter.enumerate_zip]
reviews: [stats.mean_var, func.compose]

Using the `mean` and `std` you wrote (they're included), write `covariance(xs, ys)` (population,
dividing by `n`) and `correlation(xs, ys)` $=\operatorname{cov}(x,y)/(\sigma_x\sigma_y)$.

```python starter
import math

def mean(xs):
    return sum(xs) / len(xs)

def std(xs, ddof=0):
    m = mean(xs)
    return math.sqrt(sum((x - m) ** 2 for x in xs) / (len(xs) - ddof))

def covariance(xs, ys):
    ...

def correlation(xs, ys):
    ...
```

```python solution
import math

def mean(xs):
    return sum(xs) / len(xs)

def std(xs, ddof=0):
    m = mean(xs)
    return math.sqrt(sum((x - m) ** 2 for x in xs) / (len(xs) - ddof))

def covariance(xs, ys):
    mx, my = mean(xs), mean(ys)
    return sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / len(xs)

def correlation(xs, ys):
    return covariance(xs, ys) / (std(xs) * std(ys))
```

```python tests
@test("covariance", visible=True)
def _():
    expect_close(covariance([1, 2, 3], [2, 4, 6]), 4 / 3, msg="covariance([1, 2, 3], [2, 4, 6])")
    expect_close(covariance([1, 2, 3], [3, 2, 1]), -2 / 3, msg="covariance([1, 2, 3], [3, 2, 1])")

@test("correlation")
def _():
    expect_close(correlation([1, 2, 3], [2, 4, 6]), 1.0, msg="perfectly correlated")
    expect_close(correlation([1, 2, 3], [3, 2, 1]), -1.0, msg="perfectly anti-correlated")
    expect_close(correlation([1, 2, 3, 4], [1, 3, 2, 4]), 0.8, msg="correlation([1, 2, 3, 4], [1, 3, 2, 4])")
```

#### Hint
Covariance is the average of the products of paired deviations: pair the lists with `zip`.

#### Hint
`correlation` is `covariance` divided by the two standard deviations.
:::

::: exercise ex4 code "Does 35/12 check out?"
concepts: [stats.mean_var, dict.get_count]
reviews: [random.seed, prob.estimate]
optional: true
seeds: 5

A fair die has variance $35/12 \approx 2.9167$. Write `dice_variance(n, seed)` that seeds the
generator, rolls a die `n` times, and returns the **sample** variance (`ddof=1`) of the rolls.

```python starter
import random

def dice_variance(n, seed):
    ...
```

```python solution
import random

def dice_variance(n, seed):
    random.seed(seed)
    rolls = [random.randint(1, 6) for _ in range(n)]
    m = sum(rolls) / n
    return sum((r - m) ** 2 for r in rolls) / (n - 1)
```

```python tests
@test("close to 35/12")
def _():
    v = dice_variance(20000, 5)
    expect(abs(v - 35 / 12) < 0.12, f"dice_variance(20000, 5) = {v:.4f}; expected about {35/12:.4f}.")

@test("reproducible")
def _():
    expect(dice_variance(500, 2) == dice_variance(500, 2), "The same seed should give the same answer.")
```

#### Hint
Make the list of rolls first, then apply the variance formula with `n - 1` in the denominator.

#### Hint
`random.seed(seed)` first, then `[random.randint(1, 6) for _ in range(n)]`.
:::

## Recap
- Population variance divides by $n$, sample variance by $n-1$ (`ddof=1`).
- The median is robust to outliers; sort a copy, not the original.
- Correlation is covariance scaled by both standard deviations, always in $[-1, 1]$.
