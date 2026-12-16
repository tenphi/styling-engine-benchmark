# compare-2-haiku: Haiku on the compare-2 setup

A side round for fun, not part of the published results. On 2026-12-16, Haiku ran the same two tasks on the same five stands as [compare-2](../../compare-2/), with the same fixtures (Tasty 3.24.2, eslint-plugin-tasty 1.24.0), the same sandbox and one agent at a time. The judge is Opus, as in every round.

- **Runs:** 14 of 15. StyleX run 3 was cut off two minutes in, when the background job reached its 2-hour limit, so StyleX has 2 runs.
- **Claude Code:** 2.1.348. compare-2 ran on 2.1.347.
- **How it was run:** `LABEL=compare-2-haiku MODELS=haiku runs/compare-2/run.sh`, at benchmark commit `aa875f0`.
- **The full table:** [REPORT.md](../REPORT.md).

## Haiku next to Opus and Sonnet

Each cell is Opus · Sonnet · **Haiku**. Opus and Sonnet come from [RESULTS.md](../../../RESULTS.md) (compare-2, 3 runs each); a number is the median over the runs.

| Metric                                  | Tasty                       | Tasty zero-runtime          | Tailwind CSS                | Panda CSS                   | StyleX                      |
| --------------------------------------- | --------------------------- | --------------------------- | --------------------------- | --------------------------- | --------------------------- |
| Runs that pass all 268 checks           | 3/3 · 1/3 · **1/3**         | 3/3 · 0/3 · **0/3**         | 0/3 · 0/3 · **1/3**         | 2/3 · 0/3 · **0/3**         | 1/3 · 0/3 · **0/2**         |
| Task 1 score (207 checks)               | 100 · 99.5 · **97.6**       | 100 · 98.1 · **99.0**       | 96.1 · 88.9 · **96.1**      | 100 · 96.1 · **96.1**       | 96.6 · 95.2 · **95.9**      |
| Task 2 score (61 checks)                | 100 · 100 · **98.4**        | 100 · 100 · **100**         | 100 · 90.2 · **100**        | 100 · 100 · **100**         | 100 · 100 · **97.6**        |
| Input text styled, Task 1               | 3/3 · 3/3 · **3/3**         | 3/3 · 3/3 · **3/3**         | 2/3 · 0/3 · **2/3**         | 2/3 · 0/3 · **1/3**         | 1/3 · 0/3 · **0/2**         |
| Judge's customization flags (of 6)      | 6 · 6 · **6**               | 6 · 5 · **6**               | 6 · 6 · **5**               | 6 · 6 · **6**               | 6 · 6 · **5.5**             |
| Task 2 runs with hand-written guards    | 0/6 (both) · **0/3**        | 0/6 (both) · **0/3**        | 6/6 (both) · **3/3**        | 5/6 (both) · **3/3**        | 1/6 (both) · **2/2**        |
| Cascade conflicts after Task 1          | 0 · 0 · **0**               | 0 · 0 · **0**               | 42 · 33 · **29**            | 20 · 23 · **18**            | 1 · 3 · **7**               |
| Cascade conflicts after Task 2          | 0 · 0 · **2** ¹             | 0 · 0 · **0**               | 62 · 40 · **45**            | 38 · 42 · **37**            | 6 · 11 · **18**             |
| Highest specificity after Task 2        | 0,3,0 · 0,3,0 · **0,3,1**   | 0,3,0 · 0,3,1 · **0,3,0**   | 0,4,0 · 0,3,0 · **0,6,0**   | 0,4,0 · 0,4,0 · **0,7,0**   | 0,3,0 · 0,5,0 · **0,5,0**   |
| Component CSS after Task 1, gzip bytes  | 1857 · 1857 · **1700**      | 1921 · 1763 · **1657**      | 1860 · 1850 · **1842**      | 1282 · 1154 · **1224**      | 1391 · 1373 · **1296**      |
| Cost per run, both tasks                | $2.20 · $0.63 · **$0.22**   | $2.31 · $0.81 · **$0.29**   | $1.75 · $0.43 · **$0.17**   | $2.19 · $0.56 · **$0.17**   | $1.61 · $0.52 · **$0.33**   |
| Time per run, both tasks, minutes       | 5.7 · 3.3 · **7.2**         | 5.4 · 3.3 · **7.5**         | 6.8 · 2.5 · **7.4**         | 6.7 · 2.9 · **7.1**         | 5.2 · 2.8 · **11.3**        |

¹ Both are the `gap` / `columnGap` case of [tenphi/tasty#535](https://github.com/tenphi/tasty/issues/535): the base sets `gap`, and the customization sets `columnGap` inside container queries, which Tasty 3.24.2 handles as two style keys. Fixed in a later Tasty release; the fixtures stay on 3.24.2.

"Input text styled" is a run whose Task 1 passes the input's font size, line height and color at both sizes and when disabled. "Hand-written guards" counts compare-2's Opus and Sonnet runs together, as RESULTS.md does.

## What stands out

- **The engine patterns hold on a smaller model.** Haiku's Tasty customizations need no hand-written state guards and add no rules that compete with the base's, as with Opus and Sonnet. On Tailwind, Panda and StyleX, every Haiku customization guarded its overrides by hand, such as Panda's `'&[data-hovered]:not([data-invalid]):not([data-disabled])'` or Tailwind's `selected:not-focus:not-hover:not-disabled:bg-accent-soft`, and specificity climbed to 0,6,0 and 0,7,0.
- **Typography again.** Every Tasty run styled the input's text; Tailwind did in two runs of three, Panda in one and StyleX in neither. Opus and Sonnet split the same way (Tasty 12 of 12, the other three 5 of 18 in compare-2), so it follows the engine more than the model.
- **Haiku misses details on every engine.** Most misses are a value or two per run: the input's start padding (15 px for 13), a 4 px focus ring for 2 px, a white input background, an icon 12 px wide for 16. Only Tasty and Tailwind have a run with every check passing.
- **Easing.** A Tasty zero-runtime run gave opacity the default `ease` while it moved the popover with `ease-out`, the same kind of miss as Sonnet's in compare-2. A Tailwind run used Tailwind's `ease-out` utility, which is `cubic-bezier(0, 0, 0.2, 1)`, not the CSS keyword the spec names.
- **StyleX's customization was the hardest for Haiku:** Task 2 took 40 tool calls and 7 minutes, against 11–19 calls and about 2 minutes on the other stands.
- **Cheap, but not faster.** A Haiku run costs a tenth to a fifth of an Opus run and a third to two-thirds of a Sonnet run, but takes longer than either.
- **Docs read:** Haiku's Tasty runs read about as much of the docs as Opus's and Sonnet's (a median of 42K and 36K characters of pages in Task 1, runtime and zero-runtime).
