I customized the ComboBox in `src/CustomizedDemo.tsx`, the only file I changed. Everything goes through the ComboBox's existing `*Styles` and `tokens` props: each part's default style is extended with `tastyStatic(base, …)`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass, and I measured the custom cases in the browser to confirm the sizes below.

1. **Container:** `CustomizedDemo` now wraps the ComboBox in a `div` that is 100% wide and a size container named `combobox-demo` (`container-type: inline-size`). The ComboBox fills it below 480px (400px in the 400 box) and is 320px wide from 480px. From 640px it becomes a grid with the label on the left, 12px from the field and centered on it, and the field stays 320px.
   - Without a fix, the root's `flow: column` would have made the grid fill column by column. I set it to `row` at 640px and up.
   - A description or error message would land under the label at that width, so I put them in the field's column.
2. **Field:** a pill with a 2px border, still 40px tall. Hovered, its border is the accent. An invalid field still shows `danger` when hovered, and a disabled field doesn't change.
3. **Button:** round.
4. **Accent colors:** this ComboBox's `tokens` prop maps `accent`, `accent-soft` and `focus` to `brand`, `brand-soft` and `brand-focus`. That reaches the field and the portaled popover, and the other ComboBoxes on the page keep the original colors.
5. **Popover:** 14px corner radius.
6. **Selected option:** `accent-soft` background and a weight-400 label. A focused or hovered option, selected or not, still gets the `hover` background.
