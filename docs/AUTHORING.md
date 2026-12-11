# Authoring lessons

How to write lessons for this course. Read this, `CURRICULUM.md` (what to teach) and
`PROGRESS.md` (where we are) before writing content. The source of truth for each lesson's
goals and exercises is its entry in `CURRICULUM.md`; adapt the details if something teaches
better, but keep the concept order.

## Workflow

1. Add any new concept ids to `content/concepts.yaml` (one per idea that's worth reviewing).
2. Write `content/stageNN-name/NN-slug.md` (one file per lesson). Projects are `P<n>-slug.md`
   with `kind: project`; the stage quiz is `checkpoint.md` with `kind: checkpoint`. Each stage
   folder has a `stage.yaml` (`n`, `title`, `goal`).
3. Add review cards for the stage in `content/reviews/stageNN.md` (see below).
4. Run `tools/build.sh` (or `tools/build.sh s02` for one stage). It compiles to
   `site/content/` and validates **every** exercise in Pyodide: the solution must pass, the
   starter must fail, and predict outputs are computed. Fix everything it reports.
5. Run `node tools/e2e/smoke.mjs` if you touched anything in `site/`.
6. Update `PROGRESS.md`, commit, push.

Build deps (once per container): `pip install markdown-it-py mdit-py-plugins pygments pyyaml`.

## Lesson file format

````markdown
---
id: s01-l04               # sNN-lNN; projects sNN-pN; checkpoint sNN-check
title: Functions I
minutes: 25
concepts: [func.def, func.return]   # the lesson's main concepts
kind: lesson              # lesson | project | checkpoint
---

## Section heading
Short explanation (aim for less than a screen between exercises). Maths: $x^2$, $$\sum_k$$.

```python run
print("a runnable example: the learner gets a ▶ Run button")
```

> 📈 **Market note: the bid and the ask.** Market ideas go in blockquotes like this.

::: exercise ex1 code "A polynomial"
concepts: [func.def, func.return]   # what this exercise practises
reviews: [arith.power]              # earlier concepts it deliberately reuses (↺)
optional: true                      # ★ stretch exercise (not needed to complete the lesson)
timeout: 10                         # seconds (default 10)
seeds: 20                           # validate the solution under 20 different random seeds
solutionAfter: 3                    # failed checks before the solution unlocks (default 3)

Prompt in Markdown. Say exactly what to write: function name, parameters, return value.

```python starter
def f(x):
    # return 3x² − 2x + 1
    ...
```

```python solution
def f(x):
    return 3 * x**2 - 2 * x + 1
```

```python tests
@test("f(0) is 1", visible=True)
def _():
    expect_equal(f(0), 1)
```

#### Hint
A nudge: what to think about. Never the answer.

#### Hint
More specific: which tool or structure to use. Still not the code itself.
:::
````

Rules the build enforces: unique ids, known concept ids, at least 2 hints (1 for `mcq`/`predict`),
every code-type exercise has tests, the solution passes, and the starter fails.

### Exercise types

| Type | Blocks | Notes |
|------|--------|-------|
| `code` | starter, solution, tests | The default |
| `fix` | starter (buggy), solution, tests | Say how many bugs there are |
| `plot` | starter, solution, tests | Tests inspect the figure |
| `predict` | `python snippet` | Expected output is computed at build time. Keep it short (≤ 6 lines of output) |
| `mcq` | `- [x] right` / `- [ ] wrong`, then `  > why` lines under each option | Explain why **each** option is right or wrong |
| `tests` | `python starter file=test_x.py`, `python solution file=test_x.py`, `python impl file=x.py`, ≥ 2 × `python mutant clue="…"` | The learner writes pytest tests; `minKilled: n` optional |
| `check` | `text patterns` (one regex per line, `regex  ## description`), `text sample` | Local-setup tasks (Stage 7) |

Multi-file exercises: `python starter file=helpers.py`, and `python file=data.py readonly` for
provided read-only files. `entry: main.py` sets which file runs.

## Writing tests (harness API)

Tests run in the learner's namespace, so call their functions directly. Each `@test` is
independent; only the first failing test's message is shown expanded, so **order tests from
basic to subtle** and write messages that teach.

| Helper | Use |
|--------|-----|
| `@test("name", visible=True)` | Register a test. Visible ones are examples the learner can see |
| `expect(cond, msg)` | General assertion with your own message |
| `expect_equal(actual, expected, msg="desc")` | Adds "expected X, got Y" and spots `None` (missing return) and type mismatches |
| `expect_close(a, b, rel=1e-9, abs=1e-9, msg=)` | Floats |
| `expect_array_close(a, b, rtol, atol, msg=)` | NumPy arrays (shape checked first) |
| `expect_raises(ValueError, fn, *args)` | Must raise |
| `printed()` | Everything the program printed at top level |
| `expect_output(actual, expected)` | Line-by-line comparison (ignores trailing spaces) |
| `output_of(fn, *args)` / `call_capturing(fn, *args)` | Printed text / (return value, printed text) |
| `expect_mean_near(samples, mu, sigma=None, k=4.5)` | Statistical check in standard errors |
| `source()` | The learner's code as text |
| `uses("for")`, `expect_uses("while")`, `expect_not_uses("for", "while")` | AST checks. Kinds: for while if def class lambda return try with import comprehension listcomp fstring yield raise assert break continue global |
| `calls("sorted")`, `expect_calls("np.cumsum")` | Did they call it (`.append` matches any `x.append`) |
| `user_function("name")` | Fetch a function with a clear error if missing |
| `user` | The learner's namespace dict (e.g. `user.get("balance")`) |
| `rerun()` | Run the program again in a fresh namespace → (namespace, printed) |
| `figures()`, `the_figure()`, `the_axes(n=1)`, `expect_labels(ax, xlabel, ylabel, title)` | Plot checks (`ax.get_lines()[0].get_ydata()` for data) |

Good tests:
- **Test behaviour, not the exact code**, unless the point is a construct ("solve it without a
  loop" → `expect_not_uses`).
- **Include edge cases** (empty list, zero, negative, a single element) in later tests.
- **Don't leak the answer** in messages: "`mean([2, 4])` should be 3.0, got 6", not "divide
  by len".
- **Randomness:** tests must not be flaky. Either make the learner take a `seed`/`rng`
  parameter, or check statistics with `expect_mean_near` (k ≥ 4.5) and set `seeds: 20` so the
  validator tries 20 seeds.
- **Speed:** Pyodide pure-Python loops are 2–5× slower than desktop Python. Keep any test
  under ~1 s; big simulations belong in NumPy stages.
- In early stages, prefer exercises that define functions (testable with many inputs) over
  top-level scripts. Lessons 1–3 of Stage 1 test `printed()` and variables because functions
  haven't been taught yet.

## Pedagogy rules (from the user's brief)

- **Learning by doing:** explanation chunks are short; there's an exercise within every screen
  or so. Every lesson has 3–5 exercises: direct → variation → mix with an earlier concept (↺,
  list it in `reviews:`) → optional ★ stretch.
- **Don't give answers away.** Starters give structure, not logic. Hint 1 is a nudge, hint 2 is
  more specific, and neither is code that solves it. The solution is gated automatically.
- **Scaffolding fades:** Stages 1–3 have a signature plus step comments; 4–6 a signature and
  docstring; 8–10 signature only; 11–12 a spec only; capstone interface only and `noSolution: true`.
- **Maths welcome, finance explained:** the learner is a maths student but has no finance
  background. Introduce every market term in a `> 📈 **Market note: …**` box before using it.
- **Tone:** friendly, direct, encouraging, no fluff. Use British spelling (the learner is in the
  UK): "visualise", "colour", "£".
- **Recap** section at the end: 3–5 bullets.

## Review cards (`content/reviews/stageNN.md`)

````markdown
---
id: s01
stage: 1
---

::: exercise mod-even code "Even or odd?"
concepts: [arith.intdiv_mod, func.return]

Write `is_even(n)` that returns `True` if `n` is even.
```python starter
def is_even(n):
    ...
```
```python solution
def is_even(n):
    return n % 2 == 0
```
```python tests
@test("works")
def _():
    for n, want in [(0, True), (3, False), (-4, True)]:
        expect_equal(is_even(n), want, msg=f"is_even({n})")
```
#### Hint
Think about the remainder.
#### Hint
`%` gives the remainder.
:::
````

Cards are small (1–2 minutes), each tagged with the concepts it reviews. Aim for **≥ 2 cards per
concept** so reviews vary. Mix types: predict and mcq for quick recall, small code for skills.

## Projects and checkpoints

- **Projects** (`kind: project`): one exercise per part (4–6 parts), building one program
  step by step; later parts can include earlier parts as read-only files or ask the learner to
  paste their function. `solutionAfter: 5`. A short "what you built" recap at the end.
- **Checkpoints** (`kind: checkpoint`): 10–12 mixed items spanning **all stages so far**,
  roughly ⅓ current stage and ⅔ earlier. No new teaching.
