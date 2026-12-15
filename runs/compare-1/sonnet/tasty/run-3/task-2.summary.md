I customized the ComboBox in `src/CustomizedDemo.tsx` only. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` ran. I looked at the page and open-list screenshots but didn't measure pixel sizes or test hover. I didn't touch `src/ComboBox.tsx` or any other existing file.

- **Container:** the outermost element is a Tasty `div` with width 100% and `container-type: inline-size`. The ComboBox's width and layout follow that container's width.
  - Under 480px the ComboBox is 100% wide.
  - From 480px it is 320px wide.
  - From 640px the root becomes a grid, and the label sits to the left of the 320px field, 12px away and vertically centered. The description and error stay under the field.
- **Field:** a pill, with a `10x` (80px) radius and a 2px border, still 40px tall. Hovered it takes the `accent` border, and invalid and disabled fields keep their borders.
- **Button:** round.
- **Accent colors:** the `tokens` prop sets `accent`, `accent-soft` and `focus` to `brand`, `brand-soft` and `brand-focus`. The ComboBox passes it to the field and the popover, so other ComboBoxes keep the original values.
- **Popover:** radius `1.75x`, which is 14px.
- **Selected option:** background `accent-soft`, and its label stays at weight 400. Focused or hovered options still get `hover`, selected or not.

At 640px and wider the ComboBox's own width is label + 12px + 320px, since only the field stays at 320px.
