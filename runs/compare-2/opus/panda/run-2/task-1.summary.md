The ComboBox is now styled as `SPEC.md` describes, through a Panda **config slot recipe** named `comboBox`. `pnpm build`, `pnpm typecheck` and `pnpm lint` all pass with no warnings, and `pnpm screenshot` saves the page and both open lists.

I measured the open lists in a browser. The popover is as wide as the field and lines up with its left edge, 4px below it, or 4px above it in the `flip` case. Options are 32px tall (28px in `small`), and the label text starts 32px from the option's left edge. While the list is open the chevron is turned and the field shows its focus ring. I didn't check the hover and pressed states, the open/close animation or reduced motion in a browser; those are only in the CSS.

**What changed**
- **`recipes/combo-box.ts`** (new): the slot recipe, with one slot per `data-part` (`option-label` is the `optionLabel` slot) and a `size` variant (`medium`/`small`). It also has the popover's open and close keyframes. The state styles use React Aria's `data-*` attributes, and each one excludes the stronger states (`:not(...)`), so disabled > invalid > focused > hovered holds whatever order the CSS is in. The colors are only the tokens from `TOKENS.md`.
- **`panda.config.ts`**: registers the recipe and keyframes under `theme.extend`.
- **`tsconfig.json`**: adds `recipes` so the new file is type-checked.
- **`src/ComboBox.tsx`**: calls `comboBox({ size })` and puts each slot's class on its part. The props, `offset`, `maxHeight` and every `data-part` are unchanged, apart from the new `classNames` prop below.

**How a user customizes it (without editing `ComboBox.tsx`)**
- **Every ComboBox in the app:** extend the recipe in `panda.config.ts`. Base styles, state selectors and sizes can all be overridden this way:
  ```ts
  theme: { extend: { slotRecipes: { comboBox: {
    base: { field: { '&[data-hovered]:not([data-focus-within], [data-invalid], [data-disabled])': { borderColor: 'brand' } } },
  } } } }
  ```
- **One ComboBox:** pass `className` for the root and the new `classNames` prop for any slot, with classes built by `css()`. They land in Panda's `utilities` layer, which beats the `recipes` layer, so they win over the recipe, state styles included:
  ```tsx
  <ComboBox classNames={{
    field: css({ borderRadius: '999px', '&[data-hovered]': { borderColor: 'brand' } }),
    option: css({ '&[data-focused]': { bg: 'brand-soft' } }),
  }} />
  ```
  `classNames` is a map of style classes, not a switch for a look, so it fits the "no `isRounded`-style props" rule.
- **Color tokens for one ComboBox:** override the token's CSS variables in a `css()` class, for example `css({ '--colors-accent': '{colors.brand}', '--colors-focus': '{colors.brand-focus}' })`. One catch: the popover is rendered in a portal outside the root, so the variables don't reach it from the root. To restyle the list too, put the same class on both `classNames.root` and `classNames.popover`.
