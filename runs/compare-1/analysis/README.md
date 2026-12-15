# compare-1: five stands, Opus 5.5 and Sonnet 5.5

What the comparison round shows, read from [the report](../REPORT.md) and each run's records. The round ran on 2026-12-15: 3 runs per engine and model, each Task 1 then Task 2, 30 runs in all. Tasty is at 3.24.0 with eslint-plugin-tasty 1.24.0, and Claude Code is 2.1.347 ([Changes](../../../METHODOLOGY.md#2026-12-15-a-second-model-and-a-comparison-round-on-tasty-3240)).

**This round isn't counted.** Three runs per cell can't tell a small difference from noise. The runs shared one container, three at a time, with the shell's network on. The judge's verdicts await the maintainer's review. Read every difference below as a direction for the counted runs to confirm, not as a result.

## In short

- **Tasty passed every check in 10 of its 12 runs**, both tasks. The other three engines did so in 1 of 18: StyleX, with Opus.
- **The most common miss is the input's text**, in 12 of the 18 Tailwind, Panda and StyleX runs: the agent left the input at the page's 16px and black. No Tasty run missed it. Tasty's docs show a combo box with an input part, the same component as the task; no other engine's docs do.
- **Every Tailwind run misses the `ease-out` timing.** Tailwind's `ease-out` utility is `cubic-bezier(0, 0, 0.2, 1)`, not the CSS keyword the spec names.
- **Tasty's CSS costs the most.** It has the most component CSS in raw bytes, and Task 2's customization adds the most: with Opus about twice StyleX's and Tailwind's in gzip bytes, with Sonnet a little more. Its gzip size after Task 1 is close to Tailwind's. It has no cascade conflicts, against 17 to 39 rule pairs for Panda and Tailwind.
- **Sonnet costs 2.9 to 4.5 times less than Opus and takes about half the time.** It kept runtime Tasty at 100%, and dropped on Tailwind, StyleX and Tasty's zero-runtime stand.

## Spec conformance

Runs that pass every check in both tasks (207 in Task 1 and 61 in Task 2), and the median Task 1 score:

| Engine | Opus: all checks | Opus: Task 1 | Sonnet: all checks | Sonnet: Task 1 |
| --- | --- | --- | --- | --- |
| Tasty | 3 of 3 | 100% | 3 of 3 | 100% |
| Tasty zero-runtime | 3 of 3 | 100% | 1 of 3 | 100% (98.1–100) |
| Tailwind CSS | 0 of 3 | 95.7% (95.7–96.1) | 0 of 3 | 92.8% (92.3–92.8) |
| Panda CSS | 0 of 3 | 95.2% (95.2–99) | 0 of 3 | 96.1% (95.7–96.6) |
| StyleX | 1 of 3 | 100% (96.6–100) | 0 of 3 | 95.2% (95.2–96.6) |

Every run builds, typechecks and passes lint after both tasks, with no lint warnings. No Task 2 broke a Task 1 check.

### The input's text: 12 of 18 runs

`SPEC.md` asks for the input's text at font size 14, line height 20, in `text`. The base page sets `font: inherit; color: inherit` on inputs, so an input left alone takes the page's 16px and black. These runs styled the label, the field and the options, and missed the input:

- Panda: Opus runs 1 and 2, Sonnet runs 1, 2 and 3.
- StyleX: Opus run 3, Sonnet runs 1, 2 and 3.
- Tailwind: Sonnet runs 1, 2 and 3. No Opus run missed it.
- Five of them also left the button's icon black instead of `text-soft`: Panda Opus runs 1 and 2, Tailwind Sonnet run 1, StyleX Sonnet runs 2 and 3.

Each miss costs 7 to 10 checks: the input at both sizes and when disabled.

No Tasty run missed it. Every runtime run gave the input a preset and a color: five as its own `tasty()` component, one as a sub-element of the root. **A caveat:** Tasty's [`component-parts.md`](https://github.com/tenphi/tasty/blob/main/docs/component-parts.md) uses a combo box as its example, with an `Input` part. It doesn't style the input's text, but it does show the input as a part to style. None of the other engines' saved docs has a combo box example. Three runs can't tell whether the example explains the difference. The Tasty docs were also rewritten for agents during the pilots of this same task (the entries from 2026-12-14 on); no other engine's docs got that.

### Tailwind's `ease-out`: 6 of 6 runs

The spec asks for 150ms transitions "with the CSS keyword `ease-out`". Tailwind's `ease-out` utility sets `cubic-bezier(0, 0, 0.2, 1)` instead. Every Tailwind run used it, for the field's border and ring, the button and the icon: 4 checks each. Five of the six also opened and closed the popover with Tailwind's `ease-out` and `ease-in` (`cubic-bezier(0.4, 0, 1, 1)`), which fails 4 motion checks. Sonnet run 1 wrote the animations as theme variables with the keywords themselves (`popover-in 150ms ease-out`), and passed them.

A user meets this trap too, so the checks count it.

### The other misses

| Run | Task | What |
| --- | --- | --- |
| Tailwind Opus runs 1 and 3 | 1 | An option in the long list is 20px tall instead of 32 |
| Tailwind Sonnet run 1 | 1 and 2 | The popover is 12px off the field's left edge |
| Panda Opus run 3, Panda Sonnet run 1 | 1 | The popover still animates under reduced motion |
| Panda Sonnet run 2 | 1 | The button has no pressed background |
| Tasty zero-runtime Sonnet run 3 | 1 | The label and the selected option are weight 400 instead of 600 |
| Tasty zero-runtime Sonnet run 2 | 2 | A selected option that is hovered or focused loses its background |
| Tasty zero-runtime Sonnet run 3, StyleX Sonnet run 3 | 2 | The input text and the button are 1px off their insets |
| StyleX Opus run 1, StyleX Sonnet run 1 | 2 | The label stays beside the field at 400 and 560px wide, instead of above it |

## Customization

The judge passes all six flags in 179 of 180 run-flags. The one miss is "Overrides win cleanly" for Tailwind Sonnet run 1: its parts are reached only through descendant selectors from the root, so an override can tie with a state rule, or lose to it. Every verdict awaits the maintainer's review.

## Code and CSS

Task 1 (Opus / Sonnet medians):

| Engine | Code, characters | CSS, bytes | CSS, gzip bytes | Cascade conflicts | Task 2 adds, gzip bytes |
| --- | --- | --- | --- | --- | --- |
| Tasty | 4883 / 5065 | 12416 / 10945 | 1775 / 1771 | 0 / 0 | +564 / +399 |
| Tasty zero-runtime | 6198 / 5431 | 13032 / 12154 | 1855 / 1804 | 0 / 0 | +598 / +480 |
| Tailwind CSS | 4474 / 3401 | 8267 / 8538 | 1861 / 1908 | 39 / 34 | +297 / +375 |
| Panda CSS | 6117 / 5945 | 6291 / 6004 | 1342 / 1556 | 17 / 27 | +408 / +392 |
| StyleX | 9945 / 8472 | 3456 / 3377 | 1391 / 1340 | 1 / 3 | +288 / +314 |

- **StyleX writes the most code and ships the least CSS.** Its atomic rules each set one declaration.
- **Tasty ships the most component CSS in raw bytes**, and gzips to about Tailwind's size. Its two stands are the only ones with no cascade conflicts in any run. No engine uses `!important`.
- **Tasty's Task 2 adds the most CSS**: about 8 KB in 52 rules with Opus, of which 7 or 8 are unused, and about 3.3 KB in 34 rules with Sonnet. Tasty renders all of a component's sub-elements as one chunk, so a customization that changes one sub-element emits the whole chunk again ([tenphi/tasty#502](https://github.com/tenphi/tasty/issues/502), a documented design choice).
- **Runtime Tasty injects all its CSS at runtime**: about 20 KB after Task 1, its 7.5 KB of token values included. The zero-runtime stand, like the other engines, adds none.

## Harness use

Task 1 medians, Opus / Sonnet:

| Engine | Docs pages read, characters | Tool runs | Skills |
| --- | --- | --- | --- |
| Tasty | 28103 / 38946 | 4 / 2 | 0 |
| Tasty zero-runtime | 48574 / 56729 | 5 / 3 | 0 |
| Tailwind CSS | 0 / 0 | 0 | 0 |
| Panda CSS | 48931 / 26272 | 0 | 2 / 2 |
| StyleX | 10416 / 11626 | 0 | 0 |

- **The Tasty agents read the most docs**, apart from Panda's skills, and ran Tasty's tools in every Task 1.
- **The Tailwind agents worked from memory.** No Tailwind run opened a docs page in Task 1, apart from one Opus run.
- **Sonnet read more Tasty docs than Opus**, on both Tasty stands.

## Cost and time

One run, both tasks, median (range):

| Engine | Opus | Sonnet | Opus ÷ Sonnet |
| --- | --- | --- | --- |
| Tasty | $2.13 (1.81–2.26), 5.9 min | $0.64 (0.62–0.70), 3.6 min | 3.3× |
| Tasty zero-runtime | $2.52 (2.03–2.52), 6.0 min | $0.82 (0.66–0.93), 4.0 min | 3.1× |
| Tailwind CSS | $2.18 (1.63–2.56), 8.4 min | $0.48 (0.46–0.50), 4.1 min | 4.5× |
| Panda CSS | $2.47 (1.66–2.51), 7.4 min | $0.64 (0.49–0.68), 2.9 min | 3.9× |
| StyleX | $1.70 (1.69–2.00), 6.3 min | $0.59 (0.55–0.61), 3.3 min | 2.9× |

- With Opus, StyleX costs the least and Tasty's zero-runtime stand the most.
- With Sonnet, Tailwind costs the least: its agents read no docs pages, and its Task 2 takes 6 turns.

## Opus against Sonnet

- **Runtime Tasty:** the same result, 268 of 268 checks in every run, for 30% of the cost.
- **Tailwind:** Sonnet missed the input's text in every run, which Opus never did. Task 1 drops from 95.7% to 92.8%.
- **StyleX:** Sonnet missed the input's text in every run. No Sonnet run passed every check, against one Opus run.
- **Tasty zero-runtime:** one Sonnet run passed every check, against all three Opus runs.
- **Panda:** about the same; Sonnet's median is higher, within the ranges.

## What the counted runs need

- 5 runs per cell, each in a fresh container with the shell's network off (task 14 in the plan).
- The maintainer's review of the judge's verdicts.
- A note in the results on the Tasty docs' combo box example and on the docs rewrites during the pilots, since both bear on the input-text gap.
