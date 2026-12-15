# Results

How well do AI coding agents style a real component with each styling engine? Each run gave Claude Code the same unstyled React Aria ComboBox, the same exact spec and the same two prompts, in a project set up the way its engine recommends, with every agent harness the engine ships. Task 1 styles the ComboBox and makes it customizable. Task 2, in a new session, customizes one instance from outside: a size container, a pill field, a round button, brand accent colors and a different selected option, without touching the ComboBox.

These results come from the **compare-2** round, run on 2026-12-15:

- 5 stands: Tasty at runtime, Tasty zero-runtime, Tailwind CSS, Panda CSS and StyleX.
- 2 models: Opus and Sonnet, in Claude Code 2.1.347 ([Running the agent](METHODOLOGY.md#running-the-agent)).
- 3 runs per stand and model, each Task 1 then Task 2: 30 runs in all.
- Versions: Tasty 3.24.2 with eslint-plugin-tasty 1.24.0, Tailwind CSS 4.3.5, Panda CSS 2.7.0, StyleX 0.19.2.
- Each run in its own sandbox, one at a time, with no network from the agent's shell.

Every number below is the median over 3 runs, from [the round's report](runs/compare-2/REPORT.md), which also gives the ranges. Read [what these results can't tell](#what-these-results-cant-tell) before quoting them.

## The comparison

Each cell gives **Opus · Sonnet**. Bold marks the best value in a row, where one is best.

|                                                 | Tasty                   | Tasty zero-runtime  | Tailwind CSS        | Panda CSS           | StyleX              |
| ----------------------------------------------- | ----------------------- | ------------------- | ------------------- | ------------------- | ------------------- |
| **Spec conformance**                            |                         |                     |                     |                     |                     |
| Runs that pass all 268 checks                   | **3 of 3** · **1 of 3** | **3 of 3** · 0 of 3 | 0 of 3 · 0 of 3     | 2 of 3 · 0 of 3     | 1 of 3 · 0 of 3     |
| Task 1: styling (207 checks)                    | **100%** · **99.5%**    | **100%** · 98.1%    | 96.1% · 88.9%       | **100%** · 96.1%    | 96.6% · 95.2%       |
| Task 2: customization (61 checks)               | 100% · 100%             | 100% · 100%         | 100% · 90.2%        | 100% · 100%         | 100% · 100%         |
| Input text styled, both rounds, both models ¹   | **12 of 12**            | **12 of 12**        | 5 of 12             | 3 of 12             | 3 of 12             |
| Builds, typechecks and lints clean              | every run               | every run           | every run           | every run           | every run           |
| **Customization quality**                       |                         |                     |                     |                     |                     |
| Judge's customization flags (of 6)              | 6 · 6                   | 6 · 5               | 6 · 6               | 6 · 6               | 6 · 6               |
| Task 2 runs with state guards written by hand ² | **0 of 6**              | **0 of 6**          | 6 of 6              | 5 of 6              | 1 of 6              |
| Cascade conflicts after Task 1, rule pairs ³    | **0** · **0**           | **0** · **0**       | 42 · 33             | 20 · 23             | 1 · 3               |
| Cascade conflicts after Task 2, rule pairs ³    | **0** · **0**           | **0** · **0** ⁴     | 62 · 40             | 38 · 42             | 6 · 11              |
| Highest specificity after Task 2, any run       | 0,3,0 · 0,3,0           | 0,3,0 · 0,3,1       | 0,4,0 · 0,3,0       | 0,4,0 · 0,4,0       | 0,3,0 · 0,5,0       |
| **Generated CSS**                               |                         |                     |                     |                     |                     |
| Component CSS after Task 1, gzip bytes          | 1857 · 1857             | 1921 · 1763         | 1860 · 1850         | **1282** · **1154** | 1391 · 1373         |
| Component CSS after Task 1, raw bytes           | 13128 · 12642           | 13588 · 12418       | 9282 · 8487         | 5623 · 5075         | **3448** · **3457** |
| All CSS on the page after Task 1, raw bytes ⁵   | 22713 · 22698           | 18190 · 16886       | 18004 · 17188       | 29459 · 28911       | **8156** · **8165** |
| CSS injected at runtime after Task 1, bytes     | 22134 · 22119           | **0**               | **0**               | **0**               | **0**               |
| CSS Task 2 adds, gzip bytes                     | +578 · +545             | +573 · +690         | +335 · +305         | +394 · +400         | **+321** · **+315** |
| Unused rules after Task 2                       | 8 · 8                   | 7 · 9               | 10 · 5              | **0** · **0**       | **0** · **0**       |
| **Effort**                                      |                         |                     |                     |                     |                     |
| Styling code, Task 1, characters                | 5093 · 4902             | 5934 · 5178         | **4094** · **4033** | 7552 · 6044         | 9471 · 8655         |
| Docs pages read, Task 1, characters             | 45745 · 42447           | 38097 · 64952       | **39** · **0**      | 60317 · 26272       | 10416 · 10416       |
| Cost per run, both tasks ⁶                      | $2.20 · $0.63           | $2.31 · $0.81       | $1.75 · **$0.43**   | $2.19 · $0.56       | **$1.61** · $0.52   |
| Time per run, both tasks, minutes ⁶             | 5.7 · 3.3               | 5.4 · 3.3           | 6.8 · **2.5**       | 6.7 · 2.9           | **5.2** · 2.8       |

1. The checks for the input's font size, line height and color, at both sizes and when disabled, over compare-1 and compare-2: 3 runs per model in each round. The spec asks for 14/20 in `text`; a missed input renders at 16px in black.
2. A selector or variant written so that the spec's state priority holds, such as Panda's `'&[data-hovered]:not([data-invalid], [data-disabled])'` or Tailwind's `selected:hover:bg-hover`.
3. For each element the checks read, in each state, two matching component rules that set the same property: one wins only because it beats the other ([Generated CSS](METHODOLOGY.md#3-generated-css)).
4. 0 in two runs; 2 in the third ([why](#1-states-that-cant-collide)).
5. Every stylesheet on the page: the component's CSS, the gallery's, the tokens and the engine's own reset, plus what runtime Tasty injects.
6. The sum of the two tasks' medians.

## What the checks don't show

The checks test what the spec names: each part, each state, and the combinations the spec lists. Most runs of every engine pass most of them. Three things the pass rate can't show separate Tasty from the rest.

### 1. States that can't collide

The spec ranks the field's states: disabled, then invalid, then focused, then hovered. Each engine has to make the stronger one win. Here is the field's border, as each engine's Opus run 1 wrote it:

```tsx
// Tasty: one map per property, from the weakest state to the strongest
border: {
  '': '1bw #border',
  hovered: '1bw #border-strong',
  'focus-within': '1bw #accent',
  invalid: '1bw #danger',
  disabled: '1bw #border',
},
```

```tsx
// Tailwind CSS: the combinations spelled out, so the right class wins
'border border-solid border-border bg-field',
'hover:border-border-strong',
'focus-within:border-accent focus-within:outline-2',
'focus-within:outline-solid',
'focus-within:hover:border-accent',
'invalid:border-danger invalid:outline-danger-focus',
'invalid:focus-within:border-danger',
'invalid:hover:border-danger',
'invalid:focus-within:hover:border-danger',
'disabled:border-border disabled:bg-field-disabled',
```

```tsx
// Panda CSS: the order of the conditions decides
// From the weakest state to the strongest: a later state wins.
_hovered: { borderColor: 'border-strong' },
_focusWithin: { borderColor: 'accent', outlineStyle: 'solid', outlineColor: 'focus' },
_invalid: { borderColor: 'danger', outlineColor: 'danger-focus' },
_disabled: { borderColor: 'border', background: 'field-disabled', outlineStyle: 'none', color: 'text-disabled' },
```

```tsx
// StyleX: a style object per state, chosen in JavaScript
hovered && styles.fieldHovered,
focused && styles.fieldFocused,
isInvalid && styles.fieldInvalid,
isInvalid && focused && styles.fieldInvalidFocused,
isDisabled && styles.fieldDisabled,
```

All four pass the field's checks. What differs is how the priority holds:

- **Tasty compiles each state map into selectors that exclude one another.** In any combination of states, one rule sets the border. Runtime Tasty has **0 cascade conflicts** in every run and task.
- **Tailwind and Panda let several rules match and rely on which one wins:** the order of the rules, and the combinations written out. After Task 1, Tailwind has 33 to 42 pairs of rules that compete, and Panda 20 to 23.
- **StyleX keeps most conflicts out too,** in another way: the component tracks its states in JavaScript and passes StyleX the objects for the states it is in, and the last one wins. It has 1 to 3 pairs after Task 1, from pseudo-classes that remain in CSS. The price is the most code: about 9,000 characters against Tasty's 5,000.

So a combination the checks don't test comes out right in Tasty by construction. In Tailwind and Panda it comes out right only while the order holds. Two runs show the order failing on combinations the checks do test:

- **Tailwind, Sonnet run 2:** a hovered invalid field loses its `danger` border.
- **Panda, Sonnet run 3:** a selected option that is hovered or focused loses its `hover` background.

Tasty has its limits too:

- **Exclusive within one style key, not across two.** The one zero-runtime run with conflicts (Sonnet run 1, Task 2) set `columnGap` over a base that sets `gap`. Both write `column-gap`, so the two classes compete at both container widths: 2 pairs.
- **A wrong map is still wrong.** In compare-1, a Sonnet zero-runtime customization wrote an option's states without a `''` key. Tasty then extends the base's map and keeps its order, and a selected option that was hovered or focused lost its `hover` background.

### 2. Customizing without fighting the base

Task 2 restyles one instance from outside, and keeps the base's priorities: a hovered field gets the accent border, but an invalid or disabled one keeps its own; a focused or hovered option keeps the `hover` background, selected or not.

- **Tasty:** the agents wrote the same kind of state maps, through what the ComboBox offers: `tasty(ComboBox, { fieldStyles, buttonStyles, optionStyles, tokens })` at runtime, `tastyStatic(comboBoxStyles, { … })` zero-runtime. Tasty merges them state by state, so a customization keeps the base's priorities without restating them. The 12 Tasty customizations have **no hand-written guards**, and 11 of 12 add no cascade conflicts.
- **Tailwind, Panda and StyleX:** the customization adds rules that compete with the base's: +20, +18 and +5 pairs with Opus, and +7, +19 and +6 with Sonnet. To keep the base's priorities, the agents guarded their overrides by hand in 12 of the 18 runs: Panda's `'&[data-hovered]:not([data-invalid], [data-disabled])'`, Tailwind's `selected:hover:bg-hover selected:focus:bg-hover` or `data-selected:not-data-disabled:not-focused:not-hovered:bg-accent-soft`. Each guard copies the base's priorities into the customization, and goes stale when the base changes.
- **The cost on Tasty's side:** a map with a `''` key replaces the property's whole map, so an agent restates every state it keeps. The Opus run 1 customization restated all five border states to change two of them.

### 3. Typography that isn't forgotten

Over both rounds, every Tasty run gave the input its typography: 24 of 24, each with a preset. Of the 36 Tailwind, Panda and StyleX runs, 25 left the input at 16px in black, and 12 of those also left the icon's color wrong. The checks catch the miss; what they don't show is why one engine avoids it. In Tasty, typography is a named preset from the config, and each text part takes one, so the input is one more part with a preset. In the other engines the agents set font sizes part by part, and styled the label, the field and the options, but not the input.

## Where Tasty costs more

- **CSS weight.** Tasty's component CSS is the largest in raw bytes (12–14 KB against 3.4–9.3 KB), though about Tailwind's size gzipped. Its customization adds the most: about +550 gzip bytes, against +300 to +400 for the others. The selectors that keep states apart are long, and every state of a customized part gets its own rules. Counting every stylesheet on the page, Panda ships the most CSS, from what its project ships before any component: its reset and token variables.
- **Runtime.** Runtime Tasty injects about 22 KB of CSS in the browser after Task 1, and about 30 KB after Task 2. Zero-runtime Tasty writes the same styles to a CSS file at build time and injects none, with the same results for Opus.
- **Unused rules.** After Task 2, Tasty has 7 to 9 rules that no element matched while the checks walked every state (median), Tailwind 5 to 10, Panda and StyleX none.
- **Docs.** Agents read 38–65 thousand characters of Tasty's docs in Task 1, as much as Panda's, against almost none for Tailwind and about 10 thousand for StyleX.
- **Cost and time.** Tasty is not the cheapest: StyleX costs the least with Opus, and Tailwind with Sonnet.
- **Sonnet slips more on Tasty than Opus.** Opus passed every check in all 6 Tasty runs; Sonnet in 1 of 6. Its misses are small and different each time: `ease` where the spec says `ease-out`, `:active` in place of React Aria's `pressed`, a selected option's weight, insets off by 2px ([analysis](runs/compare-2/analysis/README.md)).

## What these results can't tell

- **They come before the counted runs.** [METHODOLOGY.md](METHODOLOGY.md) planned 5 runs per cell, expert reference ports, maintainer-reviewed judge verdicts and engine maintainers' review of the setups. These results have 3 runs per cell, no expert ports, and unreviewed verdicts ([Changes](METHODOLOGY.md#2026-12-15-the-results-are-published-from-compare-2)). No difference here is claimed to be significant.
- **One component, one agent.** A ComboBox on React Aria, styled by Claude Code. Another component, framework or agent may rank the engines differently.
- **Tasty's author maintains this benchmark.** Tasty's docs and harness changed during the pilots, in response to what the runs showed (Tasty 3.21.0 to 3.24.2). The other engines' setups follow their official guides as published and were not tuned. Every change is logged in [Changes](METHODOLOGY.md#changes), and every run's transcripts are published so anyone can check.
- **The earlier round agrees.** compare-1 (Tasty 3.24.0, one shared container) gave the same picture: [report](runs/compare-1/REPORT.md), [analysis](runs/compare-1/analysis/README.md). What changed between the rounds is in the [compare-2 analysis](runs/compare-2/analysis/README.md).

## Reproduce

Every run's prompts, transcripts, diffs, check results, CSS measurements and screenshots are in `runs/compare-2/<model>/<engine>/run-<n>/`. To run one again:

```bash
env -u NODE_OPTIONS node scripts/run-agent.ts --engine tasty --run 1 --label mine --model opus
```

```bash
env -u NODE_OPTIONS node scripts/measure.ts --engine tasty --run 1 --label mine/opus
```

```bash
env -u NODE_OPTIONS node scripts/report.ts --label mine
```

`runs/compare-2/run.sh` runs the whole round. [AGENTS.md](AGENTS.md) lists every command.
