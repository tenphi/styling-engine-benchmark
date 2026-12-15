I customized the ComboBox in `src/CustomizedDemo.tsx` only. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass. I viewed the page screenshot, which looks right. In `open-custom.png`, the open list shows the brand checkmark and the `accent-soft` selected row, but I viewed it before the label fix. I didn't look at the other open-list screenshot, and I didn't test hover or focus in a browser.

It extends the ComboBox's exported `comboBoxParts` styles with `tastyStatic` and passes the results in through the `classNames` prop. `src/ComboBox.tsx` and the other existing files are untouched.

- **Container:** A wrapper `div` fills its parent's width and has `container-type: inline-size`.
  - Under 480px, the root is as wide as the container.
  - From 480px, it is 320px wide.
  - From 640px, the root becomes a two-column grid. The label sits left of the field, 12px away and vertically centered on it. The field stays 320px.
- **Field:** It is a pill (`radius: round`) with a 2px border and is still 40px tall. Hover sets the border to `accent`. Invalid and disabled keep their borders when hovered, as the spec says.
- **Button:** It is round.
- **Accent colors:** A `tokens` class maps `accent`, `accent-soft` and `focus` to `brand`, `brand-soft` and `brand-focus`. It goes on the root and the popover, and other ComboBoxes keep the original values.
- **Popover:** The corner radius is 14px at both sizes. I added a lint-disable comment for the raw pixel value.
- **Selected option:** The background is `accent-soft`. Focused or hovered still gets `hover`, and the label stays at weight 400.

I extended the label's original styles because my first version replaced them and lost the caption styling.
