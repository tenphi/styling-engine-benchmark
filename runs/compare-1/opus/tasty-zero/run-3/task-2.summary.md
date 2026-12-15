I customized the ComboBox in `src/CustomizedDemo.tsx` only, using the `*Styles` and `tokens` props it already has. Build, typecheck and lint pass, and I looked at the screenshots: the 400, 560 and 720px boxes lay out as asked, and the open custom list shows the brand green.

What I changed:

1. **Container:** `CustomizedDemo` now wraps the ComboBox in a `div` that is 100% wide and a size container named `combobox` (`container-type: inline-size`). The root follows that container's width:
   - Narrower than 480px: 100% wide.
   - 480px and wider: 320px wide.
   - 640px and wider: a two-column grid, label then a 320px field, with a 12px gap. The label is centered vertically on the field, and any description or error goes under the field.
2. **Field:** fully rounded corners and a 2px border, still 40px tall. Hovered, the border is `accent`. Because of the order of the border states, an invalid field keeps `danger` and a disabled one keeps `border` when hovered.
3. **Button:** round.
4. **Accent colors:** the `tokens` prop sets `accent`, `accent-soft` and `focus` to `brand`, `brand-soft` and `brand-focus`. The ComboBox applies these to its root and its popover only, so every other ComboBox on the page keeps the original colors.
5. **Popover:** 14px corner radius.
6. **Selected option:** `accent-soft` background and a weight-400 label. A focused or hovered option still gets the `hover` background, selected or not.

At 640px and wider, the base's column direction would have turned into a column-wise grid flow, so I set the flow to `row` there.

The open-list screenshot shows the selected option with focus on it, so it has the `hover` background there, not `accent-soft`. I didn't capture a selected option without focus.
