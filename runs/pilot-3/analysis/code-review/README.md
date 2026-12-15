# The final code, read engine by engine

A reading of each engine's final code and screenshots, made on 2026-12-14 after the third pilot. It asks what the metrics don't show: does the result look right, how are states and container sizes written, how much of the code is styles, and how maintainable it is.

**Sources.** Tasty and Tasty zero-runtime are the `pilot-3` runs (Tasty 3.22.0). Tailwind, Panda and StyleX are the `pilot` runs. One run each, so a number here is one sample. Nothing was run for this reading.

## How the results look

All five customized ComboBoxes look nearly the same: the green pill field, the round button, the 14px popover and the soft-green selected option. Two have defects:

- **Tailwind (2 failed checks): a keyboard-focused option gets no highlight.** The agent wrote `focused:bg-hover`, but the plugin's variant is `focus:`. Tailwind produced no CSS for it, without a warning: the build has no `data-focused` rule.
- **StyleX (7 failed checks): the input text is 16px and black** instead of 14px in the text color. StyleX puts its CSS in cascade layers, and the page's unlayered reset (`input { font: inherit; color: inherit }`) beats any layered rule. Tasty's CSS is unlayered and uses a doubled class, which outranks the reset.

## State priority

Task 2 asks for a selected option with the `accent-soft` background, while hover and focus still show `hover`.

- **Tasty:** the last matching key wins.

  ```ts
  fill: {
    '': '#clear',
    selected: '#accent-soft',
    'hovered | focused': '#hover',
    disabled: '#clear',
  },
  ```

- **Panda:** the override layer always wins, so the agent spelled out every state it must lose to.

  ```ts
  '&[data-selected]:not([data-focused], [data-hovered], :hover, [data-disabled])': { bg: 'accent-soft' }
  ```

- **StyleX:** the same logic in JavaScript.

  ```ts
  o.isSelected && !o.isFocused && !o.isHovered && !o.isDisabled && styles.optionSelected
  ```

- **Tailwind:** one variant per combination, in the order that makes the cascade come out right.

  ```
  selected:bg-accent-soft selected:hover:bg-hover selected:focus:bg-hover selected:disabled:bg-transparent
  ```

Task 1 shows the same pattern. Tailwind needed 4 `!important` so that invalid and disabled beat hover. Panda's recipe relies on source order ("weakest state first"). Tasty writes combinations as keys, such as `'invalid & focus-within'` or `'placement=top & (entering | exiting)'`. This is why the cascade-conflict counts are 0 for Tasty and 3 to 37 for the others.

## Container queries

| Engine | How it is written | What the CSS does |
| --- | --- | --- |
| Tasty | `width: { '': '100%', '@(w >= 480px)': '40x', '@(w >= 640px)': 'max-content' }` | Tasty generates non-overlapping conditions, so each rule applies in one range |
| StyleX | `const WIDE = '@container (480px <= width < 640px)'`, written by hand | Non-overlapping, because the agent wrote the ranges |
| Tailwind | `w-full @min-[480px]:w-80 @min-[640px]:grid @min-[640px]:w-fit …`, the prefix repeated 9 times | Rules overlap; source order decides |
| Panda | One `@container (min-width: …)` block per size, plus `'& > :not([data-part=label])'` reaching into children | Rules overlap |

Two things to improve in Tasty, both filed:

- The agents repeated the condition on every property: `'@(combobox, w >= 640px)'` 12 times in the zero-runtime run. Tasty has local aliases (`'@wide': '@(w >= 640px)'`), but its rules page for agents didn't mention them.
- Tasty 3.22.0 writes the ranges a rule skips as negations: `(not (width >= 640px)) and (width >= 480px)` rather than `(480px <= width < 640px)`. `width` also writes `min-width: initial; max-width: initial` on every rule, which is documented and stays.

## Code and styles (Task 1)

| | Tailwind | Panda | StyleX | Tasty | Tasty zero |
| --- | --- | --- | --- | --- | --- |
| Lines (component and recipe) | 242 | 418 | 573 | 321 | 340 |
| Render function, characters (unstyled: 847) | 1,462 (+73%) | 1,824 (+115%) | 2,949 (+248%) | 1,247 (+47%) | 1,589 (+88%) |
| Style definitions, characters | 2,389 | 4,196 | 5,034 | 2,733 | 2,874 |
| Raw pixel values outside the tokens | 3 | 20 | 42 | 0 | 0 |
| `!important` / cascade conflicts | 4 / 37 | 0 / 26 | 0 / 3 | 0 / 0 | 0 / 0 |
| Task 2 code, characters | 1,566 | 1,130 | 1,602 | 1,030 | 2,253 |
| JavaScript that applies states or overrides | `tailwind-merge` | none | state functions | runtime CSS | none |

- **Markup.** Tasty's render function grew 47% over the unstyled one: the styles live in `tasty()` definitions, and the JSX adds only `mods` and `data-element`. StyleX's more than tripled with per-state wiring.
- **Tokens.** The Tasty components use only units (`x`, `bw`, `r`, `cr`) and presets; pixels appear only in the app's config. Panda repeats `12px` / `16px` and `14px` / `20px` across slots, and StyleX has 42 raw sizes.
- **Vocabulary.** The Tasty agents defined presets, state aliases and a `$transition` token that drops to `0s` under reduced motion, in one place for every component.
- **Customization.** `tasty(ComboBox, { fieldStyles, tokens, … })` makes a named, branded component, and the `tokens` retheme reaches the popover in its portal.

## Where Tasty is weaker

- **CSS per customization:** 2 to 5 times more bytes than the others, 1.2 to 2.3 times gzipped. This is the cost of rules that never conflict, plus the shared sub-element chunk ([tenphi/tasty#502](https://github.com/tenphi/tasty/issues/502), [`runs/pilot/analysis/tasty-splits`](../../../pilot/analysis/tasty-splits/README.md)).
- **Runtime:** runtime Tasty injects 21 KB of CSS in the browser. Zero-runtime doesn't.
- **React Aria:** in all three runtime Tasty runs, `tasty({ as: AriaComboBox })` turned `isDisabled` into `disabled`, so React Aria never disabled the ComboBox. Each agent wrote a workaround (a wrapper, once a React context); the pilot-3 agent searched Tasty's built `dist` to find out why.
- **Setup:** Tasty needs more files and more docs. Tailwind's agent read no docs at all.

## What should hold beyond one run

- **From how each engine works, likely to hold:** state priority by key order, no conflicts and no `!important`, generated container ranges, robustness to unlayered resets, and the larger Task 2 CSS.
- **Agent choices, for the counted runs to settle:** render-function size, raw values, app vocabulary, code size and cost.

## Follow-ups

- [tenphi/tasty#515](https://github.com/tenphi/tasty/issues/515): pass `isDisabled`, `isHidden` and `isChecked` on to a component `as`.
- [tenphi/tasty#516](https://github.com/tenphi/tasty/issues/516): one range per rule in the CSS, and a rule for agents to give a repeated condition a local alias.
- [tenphi/tasty#517](https://github.com/tenphi/tasty/pull/517) implements both. The pilots keep Tasty 3.22.0; a fixture moves to a release only by a dated entry in [Changes](../../../../METHODOLOGY.md#changes).
