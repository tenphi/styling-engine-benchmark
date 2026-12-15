I rewrote `src/CustomizedDemo.tsx` and changed no other file. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass. I also measured the gallery in a headless browser.

**Container.** `CustomizedDemo` now renders a Tasty `Container` (`width: 100%`, `containerType: 'inline-size'`) around a `CustomComboBox`. That component is made with `tasty(ComboBox, …)` and is styled only through the ComboBox's own `styles`, `fieldStyles`, `buttonStyles`, `popoverStyles`, `optionStyles` and `tokens`.

1. **Width and layout.** These follow the container's width through container queries:
   - Narrower than 480px: 100% wide.
   - 480px and wider: 320px wide.
   - 640px and wider: the root becomes a grid with the label in the first column and the field in a 320px second column, 12px apart. The label is vertically centered on the field. A description or error message goes under the field.
   - Measured: 400 / 320 / 320px wide in the 400 / 560 / 720px boxes. At 720 the label sits beside the field, centered on it.
2. **Field.** It's a pill (`radius: 'round'`) with a 2px border and is still 40px tall. Hovered, the border is `accent`, which is now the brand color. An invalid field keeps its `danger` border on hover, and a disabled field keeps `border`.
3. **Button.** Round.
4. **Accent colors.** The `tokens` prop sets `accent`, `accent-soft` and `focus` to `brand`, `brand-soft` and `brand-focus`. The ComboBox passes these tokens to both the root and the popover, so only this ComboBox changes. The other ComboBoxes on the page keep the original values (the `selected` case is unchanged).
5. **Popover.** Corner radius 14px.
6. **Selected option.** Background `accent-soft` and a weight-400 label. A focused or hovered option still has the `hover` background, and a disabled option stays transparent.
