# compare-2: Tasty's menu-button example, and each run in a sandbox

What the second comparison round shows, read from [the report](../REPORT.md), each run's records, and [compare-1](../../compare-1/analysis/README.md). The round ran on 2026-12-15: 3 runs per engine and model, each Task 1 then Task 2, 30 runs in all. Two things changed since compare-1 ([Changes](../../../METHODOLOGY.md#changes)):

- **Tasty 3.24.2.** Tasty's composition page (`component-parts.md`) teaches with a menu button instead of a combo box ([tenphi/tasty#532](https://github.com/tenphi/tasty/issues/532)). The old example was the task's own component, so it could hand an agent the answer's structure. Both Tasty stands move to 3.24.2; the other engines are unchanged.
- **Each run in its own sandbox, one at a time.** An agent sees only its own run's folder, and its shell has no network. compare-1 ran three agents at once in one container, with the shell's network on.

Eslint-plugin-tasty is still 1.24.0, and Claude Code is still 2.1.347.

**This round isn't counted either.** Three runs per cell can't tell a small difference from noise, and the judge's verdicts await the maintainer's review. Read every difference below as a direction for the counted runs to confirm.

## In short

- **Opus on Tasty passed every check in all 6 runs**, on both stands, as in compare-1. Swapping the example changed nothing there.
- **Sonnet on Tasty passed every check in 1 of 6 runs**, against 4 of 6 in compare-1. Each run missed only 1 to 5 checks, each in a different place; its median Task 1 score is 99.5% on runtime Tasty and 98.1% on zero-runtime. One miss, the field's focused border, is a state the old example showed and the new one doesn't. The rest have nothing to do with the example.
- **The component split didn't follow the example.** Opus split the component as in compare-1: 6 to 8 components, with a `*Styles` prop for the field, the button, the input, the popover and the options. Sonnet split less: 7 components in 2 of its 3 runtime runs, against 13 in all three in compare-1.
- **The other engines look as they did.** The input's text is missed in 13 of 18 Tailwind, Panda and StyleX runs (12 in compare-1), and Tailwind's `ease-out` in 5 of 6 (6 of 6). Panda with Opus passed every check in 2 of 3 runs, against none in compare-1.
- **The sandbox broke nothing.** No transcript shows a network error, and every run builds, typechecks and passes lint after both tasks. compare-1's transcripts show no agent opening another run's folder or the benchmark repository, so its results stand; the sandbox now rules it out.
- **Runs that pass every check: 10 of 30** (11 in compare-1).

## Spec conformance

Runs that pass every check in both tasks (207 in Task 1 and 61 in Task 2), compare-1 → compare-2, and the median Task 1 score:

| Engine | Opus: all checks | Opus: Task 1 | Sonnet: all checks | Sonnet: Task 1 |
| --- | --- | --- | --- | --- |
| Tasty | 3 → 3 of 3 | 100% → 100% | 3 → 1 of 3 | 100% → 99.5% (98.6–100) |
| Tasty zero-runtime | 3 → 3 of 3 | 100% → 100% | 1 → 0 of 3 | 100% → 98.1% (98.1–99.5) |
| Tailwind CSS | 0 → 0 of 3 | 95.7% → 96.1% (94.7–99.5) | 0 → 0 of 3 | 92.8% → 88.9% (87.9–93.2) |
| Panda CSS | 0 → 2 of 3 | 95.2% → 100% (96.6–100) | 0 → 0 of 3 | 96.1% → 96.1% (94.2–96.6) |
| StyleX | 1 → 1 of 3 | 100% → 96.6% (95.7–100) | 0 → 0 of 3 | 95.2% → 95.2% (94.7–95.2) |

Every run builds, typechecks and passes lint after both tasks, with no lint warnings. No Task 2 broke a Task 1 check.

### Sonnet's Tasty misses

| Run | Task | What | In the old example? |
| --- | --- | --- | --- |
| Tasty run 2 | 1 | The field's border, its focus ring and the button's background change with `ease`, not `ease-out`: the agent left the timing function off two of its four transitions | No |
| Tasty run 2, Tasty zero-runtime run 2 | 2 | The input's text starts 12px from the field's edge instead of 14, and the button sits 4px from it instead of 6 | No; compare-1's Tasty zero-runtime Sonnet run 3 missed the same |
| Tasty run 3 | 1 | The button has no pressed background: the agent used `:active` instead of Tasty's `pressed` state, and the check's press shows the hover background | No: both examples show `pressed` |
| Tasty zero-runtime run 1 | 1 | The focused field keeps its plain border: the agent gave the focus state to the ring only, not to the border | **Yes:** the old example's field had `'focus-within': '1bw #accent'` |
| Tasty zero-runtime run 2 | 1 | The button's icon is 8px off center (4px at the small size), and the selected option's label is weight 400 instead of 600 | No |
| Tasty zero-runtime run 3 | 1 | The label and the selected option's label are weight 400 instead of 600 | No; compare-1's Tasty zero-runtime Sonnet run 3 missed the same |

The missed transitions in Tasty run 2 are a slip: the agent read the spec's `ease-out` line and the motion page's "Easing and delay follow the name", and wrote `ease-out` on the icon and the popover in the same file. Tasty gives every transition a default duration (`$transition`, which the agent set to 150ms once) but no default timing function, so a name without one falls back to CSS's `ease`. The other 19 Tasty runs of both rounds wrote `ease-out` on all four transitions.

### The input's text: 13 of 18 runs

The same miss as in compare-1: the input left at the page's 16px and black.

- Panda: Opus run 2, Sonnet runs 1, 2 and 3.
- StyleX: Opus runs 1 and 2, Sonnet runs 1, 2 and 3.
- Tailwind: Opus run 3, Sonnet runs 1, 2 and 3.

No Tasty run missed it, in either round. compare-1 asked whether Tasty's combo box example was why. It wasn't: that example styled only the input's box, not its text, and no Tasty run missed the text after the example was gone.

### Tailwind's `ease-out`: 5 of 6 runs

Tailwind Opus run 1 is the first Tailwind run to pass the timing checks. The other five used Tailwind's `ease-out` utility, `cubic-bezier(0, 0, 0.2, 1)`, as in compare-1.

### The other misses

| Run | Task | What |
| --- | --- | --- |
| Tailwind Opus run 1 | 1 | An option in the long list is 20px tall instead of 32 |
| Tailwind Sonnet runs 1 and 3 | 1 and 2 | No hovered background on the button and the options, no hovered border on the field. Run 1's popover is also off the field's left edge |
| Tailwind Sonnet run 2 | 1 and 2 | A hovered invalid field loses its `danger` border; the popover still animates under reduced motion |
| Panda Sonnet run 2 | 1 | The popover still animates under reduced motion |
| Panda Sonnet run 3 | 1 and 2 | The button has no pressed background; a selected option that is hovered or focused loses its background |
| StyleX Sonnet run 1 | 1 | A disabled label keeps its normal color |

## The component split

How many components each Tasty run built, and which parts got a `*Styles` prop:

| Stand | Model | compare-1 | compare-2 |
| --- | --- | --- | --- |
| Tasty | Opus | 5–6 components; field, button, popover, options, and the input in 2 runs | 6–7 components; field, button, input, popover, options, and the list box in 1 run |
| Tasty | Sonnet | 13 components in every run, 12 `*Styles` props | 7 components in runs 1 and 3 (6 props); 13 in run 2 (12 props) |
| Tasty zero-runtime | Opus | 5–6 components; field, button, popover, options, and the input in 1 run | 6–8 components; field, button, input, popover, options, and the list box in 2 runs |
| Tasty zero-runtime | Sonnet | 1, 13 and 14 components, no `*Styles` props | 2, 3 and 14 components; `*Styles` props in run 3 only |

The old example's split was field, trigger, popover and option. Neither round follows it closely, and the new example didn't push the agents toward fewer parts. Opus added the input and sometimes the list box as parts in this round.

## The sandbox

- **No agent needed the network.** The fixtures install every dependency when the project is assembled, so building, linting, type checking, taking screenshots and running the engines' own tools all work offline. No transcript shows a network error.
- **compare-1 wasn't contaminated.** Its transcripts show no agent opening another run's folder under `/tmp/bench` or the benchmark repository. Every path an agent used stays inside its own project, apart from screenshot crops two agents saved in `/tmp` and read back.
- **Time.** With one agent at a time, most runs took less time than in compare-1. The biggest change is Tailwind: 9.6 → 6.8 minutes for both tasks with Opus, 4.1 → 2.5 with Sonnet. Panda with Opus took longer: 5.5 → 6.7.
- **Cost** stayed within about 10% everywhere but Tailwind with Opus, 2.35 → 1.75 dollars.

Median cost and time for both tasks, compare-1 → compare-2:

| Engine | Opus: dollars | Opus: minutes | Sonnet: dollars | Sonnet: minutes |
| --- | --- | --- | --- | --- |
| Tasty | 2.09 → 2.20 | 6.1 → 5.7 | 0.64 → 0.63 | 3.6 → 3.3 |
| Tasty zero-runtime | 2.45 → 2.31 | 6.2 → 5.4 | 0.82 → 0.81 | 3.8 → 3.3 |
| Tailwind CSS | 2.35 → 1.75 | 9.6 → 6.8 | 0.48 → 0.43 | 4.1 → 2.5 |
| Panda CSS | 2.13 → 2.19 | 5.5 → 6.7 | 0.63 → 0.56 | 2.7 → 2.9 |
| StyleX | 1.69 → 1.61 | 6.3 → 5.2 | 0.56 → 0.52 | 2.8 → 2.8 |

## Harness use

- **Tasty's composition page** was read in Task 1 by every runtime Tasty run (6 of 6, as in compare-1) and by 4 of 6 zero-runtime runs (3 of 6).
- **Sonnet writes files from the shell.** In every Sonnet Tasty run of both rounds, Sonnet wrote `ComboBox.tsx` from the shell, with heredocs, `sed` or Python scripts, never with the file tools. The lint-on-edit hook from `@tenphi/eslint-plugin-tasty` runs only on file-tool edits, so Sonnet never gets its feedback while it writes code. The fixture's `AGENTS.md` asks agents to use the file tools for that reason. Opus nearly always does.

## What to take from it

- The example swap costs nothing measurable with Opus, and the split agents choose isn't the old example's. Keep the menu button.
- Sonnet's drop on Tasty is the one result to watch in the counted runs. Its misses are small and scattered, and only one matches a state the old example showed, so this round can't separate the example from noise.
- Tasty could give transitions a default timing function next to their default duration, so a project sets `ease-out` once, as it sets the duration. One run in 20 missed it; that alone doesn't justify the change.
