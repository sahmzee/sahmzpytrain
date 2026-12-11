# Zero to Market Maker — Curriculum

An interactive Python course that starts at "what is a variable" and ends with you building a
market-making simulator in NumPy on your own.

## At a glance

| # | Stage | Lessons | Project at the end | Sessions* |
|---|-------|---------|--------------------|-----------|
| 1 | Python foundations | 12 | **P1 Dice Lab** | ~15 |
| 2 | Data structures | 12 | **P2 Random Walk Lab** | ~15 |
| 3 | Errors and debugging | 8 | **P3 Trade Log Analyser** | ~10 |
| 4 | Functions and the standard library | 7 | **P4 Price Stream Toolkit** | ~9 |
| 5 | Classes and objects (OOP) | 10 | **P5 Order Book v1** | ~13 |
| 6 | Modules, project structure and testing | 8 | **P6 Packaged, tested order book** | ~10 |
| 7 | Python on your own computer | 4 | (setup checklist) | ~4 |
| 8 | NumPy in depth | 12 | **P8 Vectorised Random Walk Lab** | ~15 |
| 9 | Plotting and analysing results | 7 | **P9 Simulation Report** | ~9 |
| 10 | Simulation and Monte Carlo | 11 | **P10 Monte Carlo Option Pricer** | ~14 |
| 11 | Market microstructure | 8 | **P11 Spread and Adverse Selection Game** | ~10 |
| 12 | Building simulators | 9 | **P12 Guided Market-Making Simulator** | ~12 |
| 13 | Capstone | 6 milestones | **Your own market-making simulator** | ~12 |

\* One session is about 20–30 minutes. That's about 150 sessions in total: roughly 6–7 months
at 5 sessions a week, or less if you sometimes do two in one day. Stage checkpoints and daily
reviews are short and fit around lessons.

## How every lesson works

Each lesson is **one sitting of 20–30 minutes** and follows the same shape:

1. **Warm-up (2–3 min).** 1–2 review items picked by the spaced-repetition scheduler from
   concepts due for review. Skipped if nothing is due.
2. **Learn → do, repeated.** A short explanation (rarely more than a screen), then an exercise
   straight away. Usually 2–3 of these cycles.
3. **Exercises** (3–5 per lesson), always in this order:
   - **Ex 1 — direct:** apply the new idea once, with a scaffolded starter.
   - **Ex 2 — variation:** the same idea in a slightly different shape, less scaffolding.
   - **Ex 3 — mix:** combine the new idea with something from an earlier lesson
     (marked ↺ below). This is the built-in spaced repetition.
   - **Ex 4 — stretch ★ (optional):** harder, often maths- or market-flavoured. Not needed to
     complete the lesson, but it counts towards mastery.
4. **Recap card.** 3–5 bullet points, which become the review cards for later.

### Exercise types

| Tag | Type | Checked by |
|-----|------|------------|
| `code` | Write a function or script | Hidden tests run your code |
| `predict` | Predict the exact output of a snippet before running it | Comparison with the real output |
| `fix` | Broken code: find and fix the bug(s) | Hidden tests |
| `mcq` | Multiple choice (concept checks only, used sparingly) | Answer key, with an explanation for each wrong option |
| `tests` | Write the tests yourself | Your tests must pass on correct code and **fail** on planted buggy versions |
| `plot` | Make a figure | Tests inspect the figure: lines, labels, data, axis scales |
| `check` | Setup task on your own computer | You paste the output (e.g. `pytest` summary) and it's pattern-checked |

### Hints and solutions (don't give it away too early)

- **Hint 1** (a nudge: what to think about) unlocks after your **first failed check**.
- **Hint 2** (more specific: which tool or structure to use) unlocks after **2 failed checks**
  and once you've read Hint 1.
- **Full solution** unlocks only after **3 failed checks and both hints read**, behind a
  "Are you sure?" prompt. Seeing the solution marks the exercise *completed with help*. Its
  concepts drop to the bottom of the review schedule, and a **redo** (the same exercise from a
  blank editor) is queued for 2 days later.
- Wrong answers always get a specific message ("`mean([2, 4])` should be 3.0 but you returned
  6"), never just "failed". Python errors come with a plain-English explanation and the line in
  *your* code where things went wrong.

### Spaced repetition

- Every exercise and review card is tagged with **concepts** (e.g. `loops.for`,
  `dict.get`, `numpy.broadcasting`, `market.spread`); there are about 200 in total.
- Each concept has a **review box** (Leitner system: due again after 1 → 3 → 7 → 14 → 30 → 60
  days). A clean pass moves it up a box; a pass with hints keeps it in place; seeing the
  solution or failing a review sends it back to box 1.
- **Daily review** (dashboard button): 5–8 quick items from due concepts, most overdue first.
- **Lesson warm-ups** pull 1–2 due items.
- **Stage checkpoints:** a cumulative 10–12 item quiz at the end of each stage, mixing every
  stage so far (predict, fix, small code). Passing marks the stage *mastered*. It's not a gate:
  you can carry on regardless, but the dashboard nudges you to revisit weak concepts.
- **Interleaving:** the ↺ markers below show where later exercises deliberately reuse earlier
  ideas.

### How the difficulty ramps up

| Stages | Starter code you're given | Tests you see | Hints |
|--------|---------------------------|---------------|-------|
| 1–3 | Function signature plus comments outlining the steps | 1–2 example tests visible | Very specific |
| 4–6 | Signature and docstring only | 1 example visible | Specific |
| 8–10 | Signature only, sometimes not even that | Examples in the prompt only | Conceptual |
| 11–12 | A spec (inputs, outputs, behaviour) | None visible | Conceptual, plus pointers to earlier lessons |
| 13 Capstone | A design brief and required interface only | Acceptance tests per milestone | Questions to ask yourself, no code. No solutions. |

### Maths and markets

You're strong at maths, so the course leans on it: series, expectations, variance, CLT,
gambler's ruin, Brownian scaling, GBM. **No finance knowledge is assumed.** Market ideas arrive
as short **📈 Market note** boxes just before they're needed: price and return (S1), bid/ask and
position (S2), PnL (S3), option payoffs (S4), orders and the order book (S5), volatility (S8),
option pricing (S10), then the full microstructure in S11.

---

## Stage 1 — Python foundations

*Goal: write small programs with variables, functions, branches and loops, and use
randomness.*

**S1-L01 Hello, Python**
Goal: run code, `print`, comments, the Run/Check workflow, reading output.
1. `code` Print a greeting on two lines.
2. `code` Print a calculation alongside a label (`print` with several arguments, `sep`).
3. `predict` Output of `print` with `sep` and `end`.
4. `fix` A missing quote and bracket: your first `SyntaxError`, read calmly.

**S1-L02 Numbers and arithmetic**
Goal: `int`/`float`, `+ - * / // % **`, precedence, `round`, `abs`, floats aren't exact,
`import math`.
1. `code` Convert 7384 seconds to "2 h 3 min 4 s" using `//` and `%`.
2. `predict` Six expressions: `7 // 2`, `-7 // 2`, `2 ** -1`, `2 + 3 * 4 ** 2`, …
3. `code` Compute (1 + 1/n)ⁿ for n = 10, 1000, 10⁶ and compare with `math.e`.
4. ★ `mcq` + `code` Why `0.1 + 0.2 != 0.3`; fix the comparison with `math.isclose`.

**S1-L03 Variables**
Goal: assignment as name binding, naming rules, reassignment, `+=`, swapping, multiple
assignment.
📈 *Market note: price, return, compound growth.*
1. `code` A £1,000 balance at 5% for three years, step by step with `+=`/`*=`.
2. `code` Swap two variables (the Python way).
3. `predict` Trace a sequence of reassignments.
4. `fix` A `NameError` caused by a typo.

**S1-L04 Functions I**
Goal: `def`, parameters, `return`; *return vs print*; calling functions; functions as maths
functions.
1. `code` `f(x) = 3x² − 2x + 1`.
2. `code` `compound(principal, rate, years)`. ↺ L03
3. `code` `simple_return(p0, p1)` and `log_return(p0, p1)`. ↺ math
4. `fix` A function that prints instead of returning (tests show why that matters).

**S1-L05 Strings and types**
Goal: `str`, concatenation, `len`, indexing, f-strings with format specs (`:.2f`, `:,`, `:>8`,
`:.1%`), `type()`, `int()`/`float()`/`str()`.
📈 *Market note: bid and ask, quoted to the tick.*
1. `code` `format_quote(symbol, bid, ask)` → `"ABC  99.50 / 99.55"`.
2. `code` `format_pct(x)` → `"+3.25%"` (signs and percentages). ↺ L04
3. `predict` `"ab" * 3`, `len("")`, `int("7") + 1`, `"7" + "1"`, …
4. `fix` `"Price: " + 5` → `TypeError`. Fix it two ways.

**S1-L06 Booleans and comparisons**
Goal: `bool`, `== != < <= > >=`, chained comparisons, `and`/`or`/`not`, short-circuiting,
truthiness.
1. `code` `is_valid_price(p, tick)`: positive and on the tick grid (work in integer pence). ↺ `%`
2. `code` `in_range(x, lo, hi)` with a chained comparison.
3. `predict` Truth tables and truthiness of `0`, `""`, `"0"`, `[]`.
4. ★ `code` `is_leap_year(y)` in a single boolean expression.

**S1-L07 if / elif / else**
Goal: branching, nesting vs `elif`, guard clauses.
1. `code` `grade(score)`.
2. `code` `order_side(signal)` → `"BUY"`, `"SELL"` or `"HOLD"` using thresholds.
3. `code` `quadratic_roots(a, b, c)`: handle two, one or no real roots. ↺ `math.sqrt`, L04
4. `fix` Overlapping conditions in the wrong order.

**S1-L08 Functions II**
Goal: default arguments, returning several values (a tuple, lightly), local vs global scope,
docstrings, functions calling functions.
1. `code` `compound(principal, rate, years, periods_per_year=1)`.
2. `code` `min_max_of_three(a, b, c)` returns two values. ↺ L07
3. `predict` A scope puzzle: local vs global names.
4. `code` Split a calculation into three small functions that call each other.

**S1-L09 while loops**
Goal: `while`, loop conditions, avoiding infinite loops (there's a Stop button), counters.
1. `code` `years_to_double(rate)` by simulation; compare with the rule of 72. ↺ L08
2. `code` `collatz_steps(n)`. ↺ `%`, L07
3. `code` Newton's method for √a until the change is < 1e-12.
4. ★ `code` Bisection to find the root of a function you're given.

**S1-L10 for loops and range**
Goal: `for`, `range(start, stop, step)`, accumulating.
1. `code` `factorial(n)`.
2. `code` `partial_sum(n)` of 1/k²; compare with π²/6.
3. `code` Print a compound-interest table, one row per year with formatting. ↺ L05
4. ★ `code` Leibniz series for π; how many terms for 6 decimal places? ↺ `while`

**S1-L11 Loop patterns**
Goal: accumulator, counter, running max/min, `break`, `continue`, nested loops.
1. `code` Count the divisors of n.
2. `code` `is_prime(n)` with an early `break`/`return`.
3. `code` Nested loops: count the outcomes of two dice that sum to 7. ↺ L06
4. `code` Exact distribution of the sum of two dice (36 outcomes, 11 sums), printed as a table.

**S1-L12 Randomness I**
Goal: `random.random`, `randint`, `choice`, `seed`, reproducibility; frequency vs probability.
1. `code` `roll_die()` and `coin_flip()`.
2. `code` Estimate P(heads) from n flips; watch it converge. ↺ loops
3. `predict` What `random.seed(42)` guarantees, and what it doesn't.
4. `code` Estimate P(at least one six in four rolls); compare with 1 − (5/6)⁴.

**🎲 Project P1 — Dice Lab** (2 sessions)
Build `roll_dice(n)`, `exact_sum_distribution()` (by enumeration),
`estimate_probability(target, n_dice, trials, seed)` and a comparison table for 10², 10³, 10⁴,
10⁵ trials (the law of large numbers in action). Bonus: the average number of rolls until the
first six (≈ 6, geometric). Tests check the exact values and the estimates against statistical
tolerances.

**✅ Checkpoint 1** — 10 mixed items from Stage 1.

---

## Stage 2 — Data structures

*Goal: store and process collections: lists, tuples, strings, dicts, sets; descriptive
statistics from scratch.*

**S2-L01 Lists I** — create, index, negative indices, slicing, `len`, `append`, `in`.
1. `code` First, last and middle of a price list.
2. `code` Returns from a list of prices with a loop. ↺ S1-L04
3. `predict` Slicing puzzles: `p[1:4]`, `p[::-1]`, `p[-3:]`.
4. `fix` Off-by-one `IndexError`.

**S2-L02 Lists II: mutation and aliasing** — methods (`insert`, `pop`, `remove`, `sort`,
`extend`), `sorted` vs `.sort()`, `b = a` vs `a.copy()`.
1. `predict` The aliasing trap: what does `a` print?
2. `code` `remove_outliers(xs, lo, hi)` *without* changing the input.
3. `code` A queue of orders: append at the back, pop from the front.
4. `fix` A function that accidentally changes its argument.

**S2-L03 Iterating** — `for x in xs`, `enumerate`, `zip`, building lists with loops.
📈 *Market note: a position; buys and sells over time.*
1. `code` `running_position(trades)` from signed quantities.
2. `code` `pairwise_returns(prices)` with `zip(prices, prices[1:])`.
3. `code` Index of the largest one-day loss with `enumerate`. ↺ S1-L11
4. ★ `code` `max_drawdown(prices)` in a single pass.

**S2-L04 List comprehensions** — `[f(x) for x in xs if cond]`, when *not* to use them.
1. `code` Squares of the odd numbers below 20.
2. `code` Rewrite three loops as comprehensions.
3. `code` Log returns as a one-liner. ↺ `math.log`
4. `predict` Nested comprehension output.

**S2-L05 Tuples and unpacking** — immutability, `a, b = …`, `*rest`, tuples as records,
returning tuples.
1. `code` `(price, qty)` trades → total notional.
2. `code` `bid_ask_spread(quote)` from a `(bid, ask)` tuple. ↺ S1-L05
3. `predict` Unpacking with `*`.
4. `mcq` Why tuples can be dict keys and lists can't.

**S2-L06 Strings II** — `split`, `join`, `strip`, `upper`, `replace`, `startswith`, `in`;
parsing.
1. `code` Parse `"BUY 100 ABC @ 99.50"` into a tuple. ↺ L05
2. `code` `join` a list of quotes into one report line.
3. `code` Validate and clean messy symbols (`" abc\n"` → `"ABC"`).
4. ★ `code` Parse a tiny CSV string into a list of rows. ↺ L04

**S2-L07 Dictionaries I** — key → value, `[]` vs `.get`, `in`, adding and updating, counting.
1. `code` Count the frequency of each sum in 1,000 two-dice rolls. ↺ S1-L12
2. `code` Positions per symbol from a list of trades. ↺ L06
3. `predict` `KeyError` vs `.get(k, 0)`.
4. `code` Invert a dict.

**S2-L08 Dictionaries II** — `.items()`, `.keys()`, `.values()`, nested dicts, dict of lists,
dict comprehensions.
1. `code` A portfolio as `{symbol: {"qty":…, "avg_price":…}}`; compute market value.
2. `code` Group trades by symbol into a dict of lists.
3. `code` Empirical probabilities from counts with a dict comprehension. ↺ L07
4. ★ `code` Merge two order-count dicts.

**S2-L09 Sets** — membership, de-duplication, `| & - ^`.
1. `code` Unique symbols traded.
2. `code` Symbols traded on both days / only on Monday.
3. `mcq` + `code` Is `x in set` really faster than `x in list`? Time it.

**S2-L10 Statistics from scratch** — mean, population vs sample variance, std, median,
quantile, covariance, correlation, all with plain Python.
1. `code` `mean`, `variance(xs, ddof=0)`, `std`. ↺ S1-L08 defaults
2. `code` `median` (even/odd cases). ↺ sorting
3. `code` `covariance(xs, ys)` and `correlation(xs, ys)`. ↺ `zip`
4. ★ `code` Check that the sample variance of 10,000 dice rolls is ≈ 35/12. ↺ L07

**S2-L11 Sorting with keys** — `sorted(key=…)`, `lambda`, `reverse`, `min`/`max` with a key,
stable sorts.
1. `code` Sort trades by price, then by time.
2. `code` Best bid = highest price, best ask = lowest price, in a list of order tuples.
3. `code` The top 3 symbols by traded volume. ↺ L07
4. `predict` Stability: equal keys keep their original order (a hint of price–time priority).

**S2-L12 Choosing data structures** — lists of dicts as records, dict lookup vs list scan,
nested structures, when to use what.
1. `code` From a list of records, a dict index by id.
2. `code` Fill-in: pick list / tuple / dict / set for six scenarios and implement two of them.
3. `fix` A slow nested-loop lookup → a dict.

**🚶 Project P2 — Random Walk Lab** (2 sessions)
`simulate_walk(n_steps, p, seed)` → path list; the distribution of final positions as a dict;
`first_passage_time(path, level)`; `max_drawdown`; estimate P(reach +a before −b) and compare
with the gambler's ruin formula (with the derivation sketched). Mean and variance of the final
position vs theory (0 and n for a fair walk).

**✅ Checkpoint 2** — cumulative across Stages 1–2.

---

## Stage 3 — Errors and debugging

*Goal: read any traceback without panic, find bugs systematically, and write code that fails
loudly and clearly.*

**S3-L01 Anatomy of a traceback** — read from the bottom up: error type, message, the line in
your code, the call stack.
1. `mcq` For three tracebacks: which line is the bug on?
2. `fix` Three short programs, each with one error, found from the traceback alone.
3. `predict` Which error does each snippet raise?

**S3-L02 The common errors** — `NameError`, `TypeError`, `ValueError`, `IndexError`,
`KeyError`, `AttributeError`, `ZeroDivisionError`, `IndentationError`.
1. `fix` Error zoo: six snippets, six different errors.
2. `code` Write code that deliberately triggers a given error (learn them from the inside).
3. `fix` A function that crashes only on an empty list. ↺ S2-L10

**S3-L03 Debugging strategy** — reproduce → isolate → hypothesise → test; print-tracing;
rubber-ducking; off-by-one errors; the smallest failing input.
1. `fix` A wrong `max_drawdown` (no error, just a wrong answer). ↺ S2-L03
2. `code` Shrink a failing input to the minimal case that still fails.
3. `fix` Off-by-one in a moving-window sum.

**S3-L04 try / except** — catching specific exceptions, `else`, `finally`, why not to use a
bare `except`.
1. `code` `safe_float(s, default)`.
2. `code` Parse a list of price strings, collecting the bad ones separately. ↺ S2-L06
3. `fix` A bare `except` that hides a real bug.

**S3-L05 Raising exceptions** — `raise ValueError(...)`, good error messages, validating input.
1. `code` `make_order(side, qty, price)` raises for invalid side, quantity or price.
2. `code` Custom message containing the bad value. ↺ f-strings
3. `code` Re-raise with context.

**S3-L06 assert and invariants** — `assert`, invariants, defensive checks vs exceptions.
1. `code` Add invariant checks to a position tracker (position never exceeds a limit).
2. `mcq` `assert` vs `raise`: which goes where?
3. `fix` An assertion that's always true (a classic tuple bug).

**S3-L07 Classic Python traps** — mutable default arguments, aliasing, `==` on floats, `is`
vs `==`, shadowing built-ins (`list = …`), modifying a list while looping over it.
1. `predict` + `fix` The mutable default argument.
2. `fix` `sum = 0` shadowing, then `sum(xs)` fails.
3. `fix` Removing items while iterating.
4. `fix` Float equality in a loop condition never ends. ↺ S1-L09

**S3-L08 Debug detective** — longer programs (40–60 lines) with 3–4 bugs each, found by
testing and reading.
1. `fix` A buggy dice-statistics program. ↺ P1
2. `fix` A buggy portfolio valuation. ↺ S2-L08

**🧾 Project P3 — Trade Log Analyser** (2 sessions)
📈 *Market note: realised vs unrealised PnL, average cost.*
Parse a log of lines such as `"2026-01-05 BUY ABC 100 @ 99.50"`. Collect malformed lines with
clear error messages instead of crashing. Compute the position and average cost per symbol,
realised PnL (average-cost method), VWAP per symbol, and a summary report. Hidden tests include
hostile inputs.

**✅ Checkpoint 3**

---

## Stage 4 — Functions and the standard library

*Goal: write flexible, reusable functions and use Python's built-in power tools.*

**S4-L01 Flexible arguments** — keyword arguments, `*args`, `**kwargs`, keyword-only arguments.
1. `code` `mean(*xs)`.
2. `code` `make_quote(symbol, *, bid, ask)` (keyword-only to avoid swapping bid and ask).
3. `predict` Argument-matching puzzles.

**S4-L02 Functions as values** — passing functions around, `lambda`, higher-order functions.
📈 *Market note: call and put payoffs as functions of the final price.*
1. `code` `call_payoff(K)` and `put_payoff(K)` returning functions; payoff tables. ↺ S2-L04
2. `code` `derivative(f, x, h)` numerically; compare with the analytic answer.
3. `code` `bisect_root(f, a, b, tol)` taking any function. ↺ S1-L09
4. ★ `code` `apply_n_times(f, n)`.

**S4-L03 Recursion** — base case and recursive case, the call stack, memoisation.
1. `code` `binomial(n, k)` via Pascal's rule.
2. `code` Count paths in a binomial tree; memoise it. ↺ dicts
3. `fix` A missing base case (`RecursionError`).

**S4-L04 Iterators and generators** — `iter`, `next`, `yield`, infinite generators,
`itertools.islice`.
1. `code` `random_walk_prices(start, step, seed)`, an infinite generator. ↺ S1-L12
2. `code` `take(gen, n)`.
3. `code` A generator pipeline: prices → returns → only the large moves.

**S4-L05 collections** — `Counter`, `defaultdict`, `deque`, `namedtuple`.
1. `code` Redo the dice histogram with `Counter`. ↺ S2-L07
2. `code` Group trades with `defaultdict(list)`. ↺ S2-L08
3. `code` A FIFO queue of orders at one price level with `deque` (this becomes the order
   book's building block).
4. `code` A rolling window mean with `deque(maxlen=n)`.

**S4-L06 math, statistics, itertools, bisect**
1. `code` Enumerate the sums of three dice with `itertools.product`. ↺ P1
2. `code` `combinations` → probability of a poker pair (exact).
3. `code` Keep a sorted list of prices with `bisect.insort`; find the insertion point.

**S4-L07 Good function design** — decomposition, pure functions vs side effects, type hints,
docstrings, `help()`, reading documentation.
1. `code` Refactor a 40-line monolith into 4 functions (the tests target the new functions).
2. `code` Add type hints and docstrings; run `help()` on your own function.
3. `mcq` Pure or impure?

**📡 Project P4 — Price Stream Toolkit** (2 sessions)
A price generator (random walk on a tick grid); a rolling mean and rolling volatility with
`deque`; an event counter (`Counter` of up/down/flat moves); a threshold rule that buys after a
fall and sells after a rise. Run it on a stream and report PnL with the P3 accounting code.
Strategies are passed in as functions.

**✅ Checkpoint 4**

---

## Stage 5 — Classes and objects

*Goal: model things with state and behaviour: orders, positions, books, strategies.*

**S5-L01 Classes and objects** — `class`, `__init__`, attributes, methods, `self`.
1. `code` A `Die` class with `sides` and `roll()`. ↺ S1-L12
2. `code` A `Counter`-like `Tally` class.
3. `predict` Two instances, separate state.

**S5-L02 Methods and state**
📈 *Market note: an order: side, price, quantity, id, time.*
1. `code` A `Position` class with `buy(qty, price)`, `sell(qty, price)`, `avg_price`,
   `realised_pnl`. ↺ P3
2. `code` `unrealised_pnl(mark)`.
3. `fix` A method that forgets `self.`

**S5-L03 Special methods** — `__repr__`, `__str__`, `__eq__`, `__lt__`, `__len__`.
1. `code` `Order.__repr__`.
2. `code` `Order.__lt__` for price–time priority (bids: higher price first, then earlier
   time). ↺ S2-L11
3. `code` `sorted(orders)` just works.

**S5-L04 dataclasses** — `@dataclass`, defaults, `field(default_factory=…)`, `frozen=True`,
`order=True`.
1. `code` Rewrite `Order` as a dataclass.
2. `code` A frozen `Trade` record.
3. `fix` A mutable default inside a dataclass. ↺ S3-L07

**S5-L05 Encapsulation and invariants** — `@property`, setters with validation, "private"
by convention.
1. `code` `Order.qty` must stay positive and on the lot size. ↺ S3-L05
2. `code` A read-only `mid` property on a `Quote`.
3. `code` `Position` that refuses to exceed `max_position`. ↺ S3-L06

**S5-L06 Composition** — objects that contain objects.
1. `code` A `Portfolio` of `Position`s with `total_value(marks)`. ↺ S2-L08
2. `code` An `Account` with cash plus a portfolio; `apply_trade(trade)`.
3. `code` A `PriceLevel` holding a `deque` of orders. ↺ S4-L05

**S5-L07 Inheritance** — subclasses, `super()`, overriding.
1. `code` `Instrument` → `Stock`, `Option` with different `value()`. ↺ S4-L02 payoffs
2. `code` `Strategy` base class with `on_price(price)`; two subclasses.
3. `mcq` "Is-a" vs "has-a".

**S5-L08 Polymorphism and duck typing**
1. `code` Run several strategies through the same loop. ↺ P4
2. `code` Anything with `.value()` can join the portfolio.
3. `fix` `AttributeError` from a missing method in one subclass.

**S5-L09 Enums and class attributes** — `Enum`, class vs instance attributes, id counters.
1. `code` A `Side` enum with `BUY`/`SELL` and a `.sign` property.
2. `code` Auto-incrementing order ids.
3. `predict` The class-attribute surprise.

**S5-L10 Designing classes** — from a written spec to classes; responsibilities; when *not*
to use a class.
1. `code` Given a spec, design and implement a small `Auction` class.
2. `mcq` Spot the class with too many responsibilities.

**📚 Project P5 — Order Book v1** (3 sessions)
📈 *Market note: the limit order book, best bid/ask, spread, mid, price–time priority,
crossing orders, partial fills.*
`Order`, `Trade`, `Side` and an `OrderBook` with `add_limit`, `cancel`, `best_bid`,
`best_ask`, `spread`, `mid`, `depth(levels)`, and matching of incoming orders (market orders
and crossing limit orders) with price–time priority and partial fills, returning `Trade`s.
Pure Python with a dict of price → `deque`. Extensive hidden tests, including edge cases.

**✅ Checkpoint 5**

---

## Stage 6 — Modules, project structure and testing

*Goal: organise code into files and packages, and prove it works with automated tests.*
(Exercises in this stage have several file tabs in the editor.)

**S6-L01 Imports** — `import x`, `from x import y`, `as`, namespaces, what happens on import.
1. `code` Use a provided `stats.py` module from `main.py`.
2. `fix` A circular or misnamed import.
3. `predict` The order of print statements in an imported module.

**S6-L02 Your own modules and packages** — `__init__.py`, relative imports,
`if __name__ == "__main__":`.
1. `code` Split the P1 dice code into `dice.py` and `main.py`.
2. `code` A `market/` package with `orders.py` and `book.py`.

**S6-L03 Project structure** — engine / strategy / analysis separation, configuration,
avoiding circular dependencies.
1. `mcq` Where does each function belong?
2. `code` Restructure a messy single-file simulator into modules.

**S6-L04 Testing I** — test functions with `assert`; normal, edge and error cases; what makes a
good test.
1. `tests` Test `median()`: your tests must catch 3 planted bugs. ↺ S2-L10
2. `tests` Test `is_valid_price()`. ↺ S1-L06

**S6-L05 Testing II: pytest style** — `pytest.raises`, `pytest.approx`,
`@pytest.mark.parametrize`, fixtures.
1. `tests` Parametrised tests for `format_quote()`. ↺ S1-L05
2. `tests` A fixture that builds a small order book; test `best_bid`/`best_ask`. ↺ P5
3. `tests` `pytest.raises` for invalid orders. ↺ S3-L05

**S6-L06 Testing randomness** — seeding, testing distributions with tolerances based on the
standard error (k·σ/√n), invariants that must hold on any random input.
1. `tests` Test `roll_die()` statistically without flaky tests.
2. `tests` Invariant tests: a random walk path has the right length and steps of ±1.

**S6-L07 Test-driven development** — red → green → refactor.
1. `tests` + `code` Write tests for `round_to_tick(price, tick, side)` first, then implement it.

**S6-L08 Refactoring with a safety net**
1. `code` Refactor a working but ugly function; the hidden tests make sure nothing breaks.
2. `fix` A refactor that broke an edge case your tests should have caught.

**🧪 Project P6 — Packaged, tested order book** (2 sessions)
Split P5 into a package (`orders.py`, `book.py`, `matching.py`) and write a test suite. Your
tests must pass on the correct book and catch at least 6 of 8 planted bugs (mutation testing).

**✅ Checkpoint 6**

---

## Stage 7 — Python on your own computer

*Goal: work like a real developer: local Python, an editor, virtual environments, git, pytest.*
These are guided checklists. You paste output from your terminal and the site checks it.

**S7-L01 Python, VS Code and the terminal** — install, `cd`/`ls`/`dir`, `python file.py`.
`check` Paste the output of `python --version` and of running `hello.py`.

**S7-L02 Virtual environments and pip** — `python -m venv`, activate,
`pip install numpy matplotlib pytest`, `requirements.txt`.
`check` Paste `pip list` showing numpy, matplotlib and pytest.

**S7-L03 git and GitHub** — `init`, `add`, `commit`, `log`, `.gitignore`, pushing to GitHub.
`check` Paste `git log --oneline`.

**S7-L04 Running and debugging locally** — export your P6 package from the site (download as
a zip), run `pytest`, use the VS Code debugger with breakpoints.
`check` Paste the pytest summary line.

From here on, every project can optionally be done locally as well.

---

## Stage 8 — NumPy in depth

*Goal: think in arrays; write fast, vectorised numerical code.*

**S8-L01 Why NumPy** — arrays vs lists, timing; `np.array`, `zeros`, `ones`, `arange`,
`linspace`.
1. `code` A grid of 101 points on [0, 1]; f(x) evaluated on the grid without a loop.
2. `code` Time a list loop vs an array expression. ↺ S2-L09 timing
3. `predict` `np.arange(0, 1, 0.25)` vs `np.linspace(0, 1, 5)`.

**S8-L02 dtype and shape** — `dtype`, `shape`, `ndim`, `reshape`, integer overflow, `astype`.
1. `code` Reshape 12 numbers into 3×4 and 4×3.
2. `predict` Integer division and dtype surprises.
3. `fix` A silent integer truncation.

**S8-L03 Indexing, slicing, views** — 1D/2D indexing, slices are *views*, `copy()`. ↺ S2-L02
aliasing
1. `code` Rows, columns and sub-blocks of a matrix of paths (paths × time).
2. `predict` + `fix` A view that changes the original.

**S8-L04 Vectorised arithmetic and ufuncs** — elementwise ops, `np.exp`, `np.log`,
`np.sqrt`, `np.maximum`.
1. `code` Simple and log returns from a price array, no loops. ↺ S2-L04
2. `code` A vectorised call payoff `np.maximum(S − K, 0)`. ↺ S4-L02
3. `code` Convert three loop functions to array code.

**S8-L05 Aggregations and axes** — `sum`, `mean`, `std(ddof=…)`, `cumsum`, `cumprod`,
`min`/`max`, `argmax`, `axis=0/1`.
1. `code` Mean and sample std of returns; check against your S2 functions. ↺ S2-L10
2. `code` A price path from returns with `cumprod`.
3. `code` The final value of each of 1,000 paths (axis practice).

**S8-L06 Boolean masks and fancy indexing** — masks, `np.where`, `np.any`/`np.all`, counting
with `sum(mask)`.
1. `code` The fraction of days with |return| > 2σ.
2. `code` Clip outliers with `np.where`.
3. `code` First index where a path hits a level (`argmax` on a mask, with the "never hits"
   edge case). ↺ P2

**S8-L07 Broadcasting** — the rules, `None`/`newaxis`, outer operations.
1. `code` Payoffs for every (strike, final price) pair: a 2D table without loops.
2. `code` Standardise each column of a matrix (z-scores).
3. `predict` Which shapes broadcast, and which raise errors?

**S8-L08 Random numbers in NumPy** — `np.random.default_rng(seed)`, `integers`, `random`,
`normal`, `uniform`, `binomial`, `poisson`, `exponential`; generators vs the legacy API; passing
an `rng` around.
1. `code` 10⁶ dice rolls in one call; the empirical distribution. ↺ P1
2. `code` Check the sample mean and variance of each distribution against theory. ↺ S6-L06
3. `fix` Re-seeding inside a loop (every result identical).

**S8-L09 Vectorised simulation** — many random walks at once as a 2D array with
`cumsum(axis=1)`.
1. `code` 10,000 walks of 1,000 steps; the distribution of final positions. ↺ P2
2. `code` Estimate E[max of the walk] and compare with the reflection-principle result.
3. `code` Simulate many rounds of a game whose payoff depends on two dice.

**S8-L10 Linear algebra for simulation** — `@`, `np.linalg.solve`, covariance matrices,
Cholesky for correlated normals.
1. `code` Solve a 3×3 system.
2. `code` Generate correlated normal pairs with ρ = 0.7; check the sample correlation.
   ↺ S2-L10
3. ★ `code` A three-asset portfolio's variance from weights and a covariance matrix (wᵀΣw).

**S8-L11 Performance patterns** — `np.diff`, `np.maximum.accumulate` (drawdown),
`np.searchsorted`, preallocation, avoiding Python loops.
1. `code` Vectorised max drawdown for many paths at once. ↺ S2-L03
2. `code` `searchsorted` to bucket prices into ticks.
3. `code` Preallocate vs append: time both.

**S8-L12 When loops are right** — path-dependent state (inventory, cash) needs a time loop,
but vectorise across paths or within each step. A hybrid design.
1. `code` A simulation with state carried over time: loop over time, vectorised across 1,000
   paths.
2. `mcq` For four problems: vectorise fully, loop over time, or loop over paths?

**🧮 Project P8 — Vectorised Random Walk Lab** (2 sessions)
Re-implement P2 in NumPy: 10⁵ walks, first-passage probabilities vs the gambler's ruin formula,
E[hitting time] vs theory, the scaling of std(final) with √n, and a speed-up comparison with your
P2 list version.

**✅ Checkpoint 8** (covers Stages 1–8, Stage 7 excluded)

---

## Stage 9 — Plotting and analysing results

*Goal: turn simulation output into clear figures and statistics you can reason about.*

**S9-L01 matplotlib basics** — `fig, ax = plt.subplots()`, `ax.plot`, labels, title, legend.
1. `plot` A price path with labelled axes.
2. `plot` Five random walks on one chart with a legend. ↺ S8-L09

**S9-L02 Histograms and distributions** — `ax.hist`, `density=True`, overlaying a theoretical
PDF.
1. `plot` A histogram of sums of 12 uniforms vs the normal PDF (the CLT). ↺ S8-L08
2. `plot` The final positions of walks vs N(0, n).

**S9-L03 Subplots and fan charts** — grids of axes, percentile bands with `fill_between`.
1. `plot` A 2×2 grid: path, returns, histogram, drawdown. ↺ S8-L11
2. `plot` A fan chart of the 5/25/50/75/95th percentiles over time.

**S9-L04 Scales and convergence** — log scales, error bars, log–log convergence plots.
1. `plot` Monte Carlo error vs n on log–log axes; fit the slope (≈ −½).
2. `plot` Means with 95% confidence-interval error bars.

**S9-L05 Summary statistics and reporting** — quantiles, mean ± CI, Sharpe-like ratios,
drawdown; formatted results tables.
📈 *Market note: volatility, Sharpe ratio, drawdown as risk measures.*
1. `code` `summarise(pnl_paths)` → dict of statistics. ↺ S2-L08
2. `code` Print an aligned report table. ↺ S1-L05

**S9-L06 Reading plots critically** — misleading axes, bin choices, overplotting; what each
chart is for.
1. `mcq` Four flawed charts: name the flaw.
2. `plot` Fix a misleading chart.

**S9-L07 Saving and loading data** — `np.savetxt`/`loadtxt`, the `csv` module, `np.save`, the
in-browser file system.
1. `code` Save simulation results, load them back, verify. ↺ S2-L06 parsing

**📊 Project P9 — Simulation Report** (2 sessions)
A "CLT explorer": for several distributions (dice, exponential, Bernoulli), simulate sample
means for growing n, plot the distribution grid, a convergence plot and a summary table, and
write a short conclusion in comments.

**✅ Checkpoint 9**

---

## Stage 10 — Simulation and Monte Carlo

*Goal: simulate stochastic processes and estimate quantities with known error.*

**S10-L01 Monte Carlo basics** — estimate π and integrals by sampling.
1. `code` π from random points in the unit square. ↺ S8-L06 masks
2. `code` ∫₀¹ e^(−x²) dx by Monte Carlo vs the trapezoid rule.

**S10-L02 Error and confidence intervals** — standard error, 95% CI, the 1/√n rate, how many
samples you need.
1. `code` `mc_estimate(samples)` → (mean, se, ci). ↺ S9-L05
2. `code` Samples needed for a given precision.
3. `code` CI coverage check: does the 95% CI contain the truth ~95% of the time?

**S10-L03 From random walk to Brownian motion** — scaling steps by √dt, W(t) ~ N(0, t),
independent increments.
1. `code` Simulate Brownian paths on [0, 1]; check Var(W(t)) = t. ↺ S8-L09
2. `plot` Zooming in: walks with finer steps look the same.

**S10-L04 Returns and volatility** — simple vs log returns, compounding, volatility,
annualising (√252).
📈 *Market note: why log returns add up over time.*
1. `code` Annualised volatility from daily prices. ↺ S8-L04
2. `code` Show that log returns sum to the total log return.

**S10-L05 Geometric Brownian motion** — the SDE in words; the exact discretisation
S(t+dt) = S(t)·exp((μ − σ²/2)dt + σ√dt·Z).
1. `code` `gbm_paths(S0, mu, sigma, T, n_steps, n_paths, rng)`.
2. `code` Check E[S_T] = S0·e^(μT) within a CI. ↺ L02
3. `fix` The "forgot the −σ²/2" bug: why the median drifts.

**S10-L06 Options from scratch** — what a European call/put is, payoffs, why options need
pricing; risk-neutral pricing as "expected discounted payoff under μ = r".
1. `mcq` Payoff and moneyness checks. ↺ S4-L02
2. `code` Discounted expected payoff for a simple two-state model.

**S10-L07 Monte Carlo option pricing** — price a European call; compare with Black–Scholes
(you implement the formula with `math.erf`).
1. `code` `bs_call(S, K, T, r, sigma)`.
2. `code` `mc_call(...)` → price and CI; check that BS lies inside the CI.
3. `code` Put–call parity check by simulation.

**S10-L08 Variance reduction** — antithetic variates, control variates; measuring the
improvement.
1. `code` Antithetic MC call: the variance ratio.
2. `code` Control variate using S_T (known mean).

**S10-L09 Path-dependent options** — Asian and barrier options need whole paths.
1. `code` Price an arithmetic Asian call. ↺ L05
2. `code` An up-and-out call; the effect of the time-step size.

**S10-L10 Poisson processes** — exponential inter-arrival times, counts ~ Poisson(λt),
superposition and thinning.
📈 *Market note: orders arrive randomly in time.*
1. `code` Simulate arrival times; check the counts' mean and variance. ↺ S8-L08
2. `code` Merge buy and sell arrival streams (superposition).
3. `code` Thinning: each arrival fills with probability p.

**S10-L11 Mean reversion** — AR(1) / Ornstein–Uhlenbeck; half-life.
1. `code` Simulate OU; check the stationary variance σ²/(2θ).
2. `code` Estimate θ from a simulated path by regression. ↺ S8-L10

**💹 Project P10 — Monte Carlo Option Pricer** (3 sessions)
A small module: GBM path simulator, European and Asian pricers with CIs, antithetic and control
variates, Black–Scholes comparison, a convergence plot, and tests (statistical, seeded).

**✅ Checkpoint 10**

---

## Stage 11 — Market microstructure

*Goal: understand how real markets match orders and how a market maker makes or loses money.
Concepts first, each with code.*

**S11-L01 What a market is** — exchanges, participants (investors, market makers, informed
traders), bid/ask, spread, mid, tick size, lot size.
1. `mcq` Vocabulary checks.
2. `code` Compute spread, mid and spread in basis points from quotes. ↺ S1-L05

**S11-L02 Order types and the book** — limit, market, cancel; depth; how a book is displayed.
1. `code` Build a depth table from a list of orders. ↺ S2-L08
2. `predict` What does the book look like after this sequence of orders? ↺ P5

**S11-L03 Matching** — price–time priority, walking the book, partial fills, slippage, the
average fill price.
1. `code` `market_impact(book, qty)` → average fill price and slippage vs mid. ↺ P5
2. `code` Is a pro-rata allocation fairer? Implement it and compare.

**S11-L04 Market makers** — quoting both sides, earning the spread, inventory risk, why market
makers exist.
1. `code` Simulate a market maker with fixed quotes and random 50/50 buyers/sellers: PnL and
   inventory. ↺ S8-L12
2. `code` What happens to inventory as a random walk? (Variance grows with time.)

**S11-L05 Adverse selection** — informed traders; why spreads exist (Glosten–Milgrom
intuition); losing to better-informed flow.
1. `code` A simulation with a fraction α of informed traders; PnL vs spread.
2. `code` Find the break-even spread numerically (bisection). ↺ S4-L02

**S11-L06 Marking to market and PnL** — cash + inventory × mid; realised vs unrealised; fees
and rebates.
1. `code` `mark_to_market(cash, inventory, mid)` vectorised across paths. ↺ P3
2. `code` PnL attribution: spread capture vs inventory revaluation.

**S11-L07 Modelling order flow** — Poisson arrivals; fill probability decaying with distance
from mid, λ(δ) = A·e^(−kδ).
1. `code` Simulate fills for a quote at distance δ; estimate λ(δ) and fit A and k. ↺ S10-L10
2. `code` Expected spread capture per unit of time vs δ: the trade-off curve.

**S11-L08 Inventory risk and skewing** — inventory limits, skewing quotes, the reservation
price idea (Avellaneda–Stoikov intuition, no stochastic control needed).
1. `code` `skewed_quotes(mid, inventory, half_spread, skew)`. ↺ S5-L05
2. `code` Compare inventory variance with and without skew.

**🎯 Project P11 — Spread and Adverse Selection Game** (2 sessions)
A simulator where you choose a spread against a mix of noise and informed traders. Sweep the
spread, plot mean PnL and its risk, and find the optimal spread for different α. Write up what
you see.

**✅ Checkpoint 11**

---

## Stage 12 — Building simulators

*Goal: the engineering of a simulator: architecture, components, experiments.*

**S12-L01 Simulator architecture** — time-stepped vs event-driven; state, events, the main
loop; separating components (book, flow, strategy, accounting, analysis).
1. `mcq` Time-stepped or event-driven for four scenarios?
2. `code` A minimal event-driven loop with a priority queue (`heapq`).

**S12-L02 Order book v2** — price levels as a dict of `deque`s plus sorted price lists
(`bisect`), on an integer tick grid; performance. ↺ P5, S4-L06
1. `code` Re-implement `add`/`cancel`/`match` with ticks; the same tests as P5 must pass.
2. `code` Benchmark v1 vs v2.

**S12-L03 The price process component** — random walk or GBM mid on a tick grid; a clean
interface (`step(rng) → mid`). ↺ S10-L05
1. `code` A `MidPrice` class with interchangeable models.

**S12-L04 The order flow component** — generating arrivals per step (Poisson), sides, sizes,
aggressive vs passive. ↺ S11-L07
1. `code` An `OrderFlow` class producing a batch of events per step.

**S12-L05 The strategy interface** — `quote(state) → (bid, ask, sizes)`; a fixed-spread market
maker. ↺ S5-L08
1. `code` `FixedSpreadMM` and a `NullStrategy` for testing.

**S12-L06 Risk management** — inventory limits (stop quoting a side), skew, a max-loss kill
switch. ↺ S11-L08
1. `code` `RiskManager` wrapping any strategy.

**S12-L07 Accounting and logging** — cash, inventory, mark-to-market PnL each step; recording
results in preallocated NumPy arrays. ↺ S8-L11, S11-L06
1. `code` An `Accountant` + `Recorder` with a results dict of arrays.

**S12-L08 Analysis** — PnL distribution over many seeds, inventory histogram, drawdown,
Sharpe, fill rates. ↺ S9
1. `plot` + `code` `analyse(results)` producing a standard 4-panel figure and a stats table.

**S12-L09 Experiments** — parameter sweeps (spread × skew), reproducibility with seeds,
comparing strategies fairly (common random numbers).
1. `code` `sweep(param_grid, n_seeds)` → a results table; a heat map of mean PnL. ↺ S8-L07

**🛠 Project P12 — Guided Market-Making Simulator** (3 sessions)
Assemble S12-L02…L09 into one simulator: random-walk mid, Poisson order flow, a fixed-spread
market maker with inventory limits, PnL tracking and an analysis report. Guided with specs and
tests, but no code given.

**✅ Checkpoint 12** (the full cumulative review before the capstone)

---

## Stage 13 — Capstone: your own market-making simulator

*Goal: prove you can do it independently.* You get a **design brief**, a **required public
interface** (so acceptance tests can run) and **acceptance tests per milestone**. Hints are
questions, not code; there are no solutions. You build in the site's multi-file workspace (and,
ideally, locally in VS Code with git and pytest, then export).

The capstone is deliberately *richer* than P12 so it isn't a copy: GBM *and* random-walk
mid; an event-driven loop (not time-stepped); a full limit order book with resting background
liquidity; quotes with sizes; inventory skewing *and* hard limits; fees/rebates; adverse
selection via informed flow; multi-seed analysis.

| Milestone | Deliverable | Acceptance tests check |
|-----------|-------------|------------------------|
| C1 Design | A design doc in comments: components, data flow, interfaces | Self-review checklist (not auto-graded) |
| C2 Order book | Book with limit/market/cancel, price–time priority, depth, on a tick grid; **your own tests** | Interface tests + your test suite must catch planted bugs |
| C3 Market environment | Mid-price models (RW, GBM), background liquidity, Poisson order flow with informed traders | Statistical tests on the generated flow |
| C4 Market maker | Quoting with spread and size, inventory skew, hard limits, kill switch | Behavioural tests (never breaches limits, skews correctly, …) |
| C5 Accounting and engine | Event loop, fills, fees, cash/inventory/PnL, a recorder | Conservation tests (cash + inventory consistent with the trade log), reproducibility |
| C6 Analysis and report | Multi-seed runs, a parameter sweep, a standard figure set, and written conclusions | Figures exist and are correct; a written-conclusion checklist |

Finishing C6 unlocks the "Market Maker" badge. Suggested extensions afterwards: a
queue-position model, a latency model, multiple market makers competing, an
Avellaneda–Stoikov optimal-quote comparison.

---

## Concept threads (spaced-repetition backbone)

These ideas get deliberately reused across stages:

- **Randomness and seeds:** S1-L12 → P1 → P2 → S6-L06 → S8-L08 → S10 → S12.
- **Statistics and error:** S2-L10 → S6-L06 → S8-L05 → S9-L05 → S10-L02 → S12-L08.
- **Random walk:** P2 → S4-L04 → S8-L09 → P8 → S10-L03 → S12-L03.
- **Order book:** S2-L11 → S4-L05 deque → S5 (Order, PriceLevel) → P5 → P6 → S11 → S12-L02
  → C2.
- **PnL and accounting:** P3 → S5-L02 → S9-L05 → S11-L06 → S12-L07 → C5.
- **Errors and validation:** S3 → S5-L05 → S6 tests → every later `fix` exercise.
