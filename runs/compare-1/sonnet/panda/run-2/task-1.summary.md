The ComboBox is styled with Panda CSS in `src/ComboBox.tsx`. `pnpm typecheck`, `pnpm lint` and `pnpm build` pass, and `pnpm screenshot` saved the page and open-list screenshots. I only looked at `page.png` and `open.png`: they show the default, small, selected, invalid and disabled fields and the open list with the checkmark and focused row. I did not look at `open-custom.png` or check the popover animations, the flip-above placement, or the hover and pressed states. The customization props described below have not been exercised either: `CustomizedDemo.tsx` still renders the plain ComboBox.

The styles are one `sva` slot recipe with a slot per `data-part`. It has a `size` variant, `medium` by default, and every `data-part` is on the same element as before. The open and close animations are two keyframes I added to `panda.config.ts`.

**How a user customizes it**

- **A part's styles:** pass `styles` with one `css.raw({...})` object per slot. The slots are `root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check` and `optionLabel`. Panda merges each object over the recipe's styles, so any condition works. For example, to change the field's hovered border:
  ```tsx
  <ComboBox styles={{ field: css.raw({ _hover: { borderColor: 'accent' } }) }} />
  ```
- **Color tokens for one ComboBox:** pass `tokens` with a `css.raw` object of CSS variables:
  ```tsx
  <ComboBox tokens={css.raw({ '--colors-accent': '{colors.brand}' })} />
  ```
  The component applies `tokens` to both the root and the popover, because the popover renders outside the root.
- **Root class:** `className` on the root still works.

Not checked: whether a user's `css.raw` override beats a combined state in the recipe, such as invalid and focused.

Lint reports no warnings. The merge function is wrapped in an `eslint-disable` for `@pandacss/no-dynamic-styling` because it merges the caller's overrides at runtime by design.
