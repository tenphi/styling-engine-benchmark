The ComboBox is styled to match `SPEC.md`. `pnpm build`, `pnpm typecheck` and `pnpm screenshot` pass, and `pnpm lint` reports no warnings.

I checked it in a real browser: sizes, spacing and corner radii for both sizes, every field state and combination (including hovered-invalid and disabled-invalid), the button and option states, the popover sitting 4px below the field or flipping above it, the 280px scrolling list, and the chevron rotating when open. Reduced motion I set up but did not test in a browser.

## How it's built

- **`src/ComboBox.recipe.ts`** is a Panda config slot recipe, `comboBox`. Its slots are the spec's parts (`option-label` is the `optionLabel` slot), and `size` is its variant. It is registered in `panda.config.ts`, together with the popover's open and close keyframes.
- **State order:** Panda orders selectors of equal weight alphabetically, not by where you write them. So each state selector excludes the stronger states (disabled, then invalid, then focused, then hovered). That way the stronger state wins no matter what order the CSS comes out in.
- **The popover renders inside the root** rather than at the end of the page, so color tokens set on one ComboBox also reach its list. This uses React Aria's `UNSTABLE_portalContainer`, which React Aria marks as deprecated. One trade-off: a parent with `overflow: hidden` would now clip the list.
- **Input text styles also sit on the field.** `src/gallery.css` sets `font: inherit; color: inherit` on inputs outside any Panda layer, and that overrides any Panda style set on the input directly. The input now inherits its font and color from the field.

## How a user customizes the ComboBox

No change to `src/ComboBox.tsx` is needed:

- **One ComboBox:** pass classes made with `css()` to `className` (the root) and to `classNames` (one key per slot). These land in Panda's `utilities` layer, which always beats the recipe's `recipes` layer, so they override any state:
  ```tsx
  <ComboBox
    className={css({ width: 'full', '--colors-accent': '{colors.brand}' })}
    classNames={{
      field: css({ '&[data-hovered]': { borderColor: 'brand' } }),
      option: css({ '&[data-focused]': { bg: 'brand-soft' } }),
    }}
  />
  ```
  Setting `--colors-<token>` on the root changes that token for this ComboBox only, popover included.
- **Every ComboBox:** extend the recipe in the app's Panda config with `theme.extend.slotRecipes.comboBox`, to change base or state styles or to add variants.

I tested the one-ComboBox case by temporarily editing `CustomizedDemo.tsx`, then restored it. The token override coloured the popover's checkmark and focused option, and the hover border override applied. `App.tsx`, `CustomizedDemo.tsx` and the other protected files are unchanged.
