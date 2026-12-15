I customized the ComboBox in `src/CustomizedDemo.tsx` only, using the `styles` and `theme` props the ComboBox already has. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass. I looked at the `pnpm screenshot` images for the widths and the open selected list, but not for the invalid, disabled or hovered states.

- **Container:** `CustomizedDemo` now wraps the ComboBox in a full-width div with `container-type: inline-size`. Below 480px the ComboBox is as wide as the container, and from 480px it is 320px. From 640px the root becomes a two-column grid, with the label on the left, 12px from the field and vertically centered on it, and the field staying 320px. The description and error stay under the field.
- **Field:** It is a pill (radius 9999) with a 2px border and is still 40px tall. I reduced the padding by 1px on each side so the input text still starts 12px from the border (8px for `small`). Hover sets the border to `accent`. The invalid and disabled borders still win over it, as `SPEC.md` says.
- **Button:** It is round.
- **Accent colors:** A `stylex.createTheme` maps `accent`, `accent-soft` and `focus` to `brand`, `brand-soft` and `brand-focus`. It is passed as the `theme` prop, so it covers the root and the popover. Other ComboBoxes keep the original values.
- **Popover:** The corner radius is 14px.
- **Selected option:** The background is `accent-soft` and the label stays at weight 400. A hovered or focused selected option takes the `hover` background through `:hover` and `:is([data-focused])` conditions.

Any `styles` a caller passes in override the demo's own.
