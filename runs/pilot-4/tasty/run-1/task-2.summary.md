I customized the ComboBox, and only `src/CustomizedDemo.tsx` changed. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass. I also measured the built page in a browser to confirm the values below.

**What I changed:**
- **Container:** `CustomizedDemo` now renders a wrapper that fills its parent's width and is a size container (`container-type: inline-size`). It holds one ComboBox restyled with `tasty(ComboBox, …)`, using the ComboBox's existing `styles`, `fieldStyles`, `buttonStyles`, `popoverStyles`, `optionStyles` and `tokens` options.
- **Sizes follow the container:**
  - Narrower than 480px, the ComboBox fills the container (400px in the 400 box).
  - From 480px it is 320px wide.
  - From 640px it switches to a two-column grid: the label sits left of the field, 12px from it, vertically centered, and the field stays 320px. The description and error stay in the field's column.
- **Field:** fully rounded (pill), with a 2px border and still 40px tall. Hovered, the border is `accent`. Invalid and disabled fields keep their own border when hovered.
- **Button:** round.
- **Accent colors:** the `tokens` option maps `accent`, `accent-soft` and `focus` to `brand`, `brand-soft` and `brand-focus`. The ComboBox passes these to both the root and the popover, so only this ComboBox changes. The other ComboBoxes on the page keep the original blue (checked).
- **Popover:** corner radius 14px.
- **Selected option:** background `accent-soft` and label weight 400. A focused or hovered option, selected or not, still gets the `hover` background.

When the list opens, React Aria focuses the selected option, so in `screenshots/open-custom.png` it shows the `hover` background. Once focus moves to another option, the selected one shows `brand-soft`.
