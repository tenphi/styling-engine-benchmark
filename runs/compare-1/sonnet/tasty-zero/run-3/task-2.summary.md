I customized the ComboBox in `src/CustomizedDemo.tsx` only. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` ran. I checked the screenshots by eye; I didn't measure sizes or test hover and invalid states in a browser.

- **Container:** `CustomizedDemo` now wraps the ComboBox in a `div` that is 100% wide with `container-type: inline-size`. I extend `comboBoxStyles` with `tastyStatic(...)` and pass the result through the `className` prop.
- **Widths:** Below 480px the ComboBox fills the container. From 480px it is 320px wide. From 640px the root becomes a grid and the label sits to the left of the field, 12px away, vertically centered. The field stays 320px.
- **Field:** It is now a pill with a 2px border and is still 40px tall. I reduced the padding by 1px per side, so the input text still starts 12px from the outer edge and the button 4px from the right. Hover now sets an `accent` border, and the invalid and disabled borders still win over it.
- **Button and popover:** The button is round, and the popover radius is 14px.
- **Accent colors:** `#accent`, `#accent-soft` and `#focus` are remapped to `#brand`, `#brand-soft` and `#brand-focus` on the customized root. That covers the field and the popover, and other ComboBoxes keep the original values.
- **Selected option:** It gets the `accent-soft` background and keeps weight 400. Hovered or focused options still get the `hover` background, selected or not.

The screenshots show the pill fields, the side label at 720px and the brand-green accents. They also show the open popover with a rounded corner and the selected option highlighted.
