The gallery renders as the spec describes. The sizes, the field states (default, invalid, disabled, disabled-invalid), the description and error text, and the customized cases all look right. The screenshot is from `pnpm screenshot`, saved to `screenshots/page.png`.

## What changed

Only `src/ComboBox.tsx` changed. Behavior, `offset`, `maxHeight`, and the `data-part` attributes are unchanged. `pnpm typecheck`, `pnpm lint`, `pnpm build`, and `pnpm screenshot` all exit 0.

- **Styling:** one `sva` slot recipe covers all 13 parts in the spec, with `size` variants. Colors are the semantic tokens only, and the shadow uses `token(colors.shadow)`.
- **States:** they come from React Aria's `data-*` attributes and `:hover`/`:focus-within`. Each state rule excludes the states that outrank it with `:not()`, so the order of the rules doesn't matter.
- **Markup:** the only change is that the parts take a `className`.
- **Props:** `className` is now typed as `string`. It was React Aria's string-or-function type before, and I narrowed it so one class can go on both the root and the popover. Any caller that passed a function would now get a type error.

## Checks

I compared computed styles in Chromium with the spec for:
- every field state, including hovered-invalid and hovered-disabled
- the button hover fill
- the sizes and radii in both sizes
- the popover geometry and shadow
- the option heights, label offset, selected and disabled states
- scrolling inside a 280px popover

All of these matched. I did not test reduced motion, the flip to the top placement, or the open and close animation timing.

## Customizing one ComboBox

Pass a class from `css()` as `className`. Panda puts it in the utilities layer, so it wins over the recipe. The class goes on both the root and the popover, because the popover is portaled to `body`.

- **A part or state:** `'& [data-part="field"][data-hovered]': { borderColor: '...' }` (or the `:hover` form). Popover parts work the same way, as `'& [data-part="option"]'`.
- **The root's own box only:** `'&[data-part="root"]': { width: '300px' }`. Plain properties apply to both the root and the popover.
- **The popover's own box only:** `'&[data-part="popover"]': { borderRadius: '2px' }`.
- **Color tokens for one ComboBox:** `'--colors-accent': 'rgb(255 0 0)'`. The variable is `--colors-<token>`, and it reaches the popover too. Setting `--colors-focus` changes the focus ring separately.

I verified all of these with a temporary probe page, which I then deleted. The probe showed a 300px root, a custom hover border, a custom label color, a red focused border and checkmark, and a 2px popover radius. A plain ComboBox next to it was unaffected.

## Notes

- **Fixture reset:** `gallery.css` has an unlayered `input { font: inherit }`. Unlayered CSS beats layered CSS, so the input's own font was lost. The fix sets the text style on the field, and the input inherits it.
- **Lint warnings:** the linter sees same-specificity overlaps that the `:not()` guards make impossible. I resolved them with `:where()` on the hover guard.
- **Not committed:** the change is uncommitted in the working tree.
