I customized the ComboBox in `src/CustomizedDemo.tsx` only, using the `className` and `classNames` props the ComboBox already has. No other files changed. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass. I also measured the rendered page in a browser to confirm the sizes and colors below.

1. **Container:** `CustomizedDemo` now wraps the ComboBox in a full-width `div` that is a size container. The ComboBox's widths follow that container:
   - In the 400px box the field is 400px wide.
   - From 480px it is 320px wide.
   - From 640px the label sits 12px to the left of the field, vertically centered on it, and the field stays 320px. Any description or error message goes under the field.
2. **Field:** a pill (`borderRadius: 'full'`) with a 2px border, still 40px tall. Hovered, its border turns `accent`, which is the brand green here. Invalid and disabled fields keep their own borders when hovered.
3. **Button:** round.
4. **Accent colors:** `accent`, `accent-soft` and `focus` take the values of `brand`, `brand-soft` and `brand-focus`. They are set only on this ComboBox, and the popover picks them up too. The other ComboBoxes on the page keep their blue.
5. **Popover:** corner radius 14px.
6. **Selected option:** background `accent-soft` and label weight 400. A focused or hovered option still gets the `hover` background, selected or not.

`CustomizedDemo` sets its own `className` and `classNames`, so any a caller passes in are replaced; the gallery doesn't pass any.
