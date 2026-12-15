I customized the ComboBox only in `src/CustomizedDemo.tsx`, using the ComboBox's `styles` prop. No other file changed. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` ran and saved its screenshots.

I looked only at the full-page screenshot, which shows the 400, 560, 720px, selected, invalid and disabled cases. I did not open `open.png` or `open-custom.png`. So the popover radius, the selected-option styling and the hover and focus backgrounds are set in the CSS but not checked by eye. I also didn't test hovering the field.

- **Container:** `CustomizedDemo` now wraps the ComboBox in a full-width `div` with `container-type: inline-size`. The sizes come from `@container` queries on that wrapper's width. Under 480px the ComboBox fills the container, and from 480px it is 320px wide. From 640px the root becomes a two-column grid: label, 12px gap, then a 320px field. The label is vertically centered on the field, and the description and error text sit under the field.
- **Field:** it is a pill (9999px radius) with a 2px border, still 40px tall. Hovering sets the border to `accent`. The existing hover condition already excludes invalid and disabled fields, so they keep their border.
- **Button and popover:** the button is round and the popover radius is 14px.
- **Accent colors:** `--colors-accent`, `--colors-accent-soft` and `--colors-focus` are set to the `brand`, `brand-soft` and `brand-focus` variables on the root. The ComboBox copies these onto the popover, and no other ComboBox on the page is affected.
- **Selected option:** it gets the `accent-soft` background only when it isn't hovered, focused or disabled, so hover and focus still show the `hover` background. The selected label stays at weight 400.

In the screenshot, the customized boxes render as expected at 400, 560 and 720px. I left the label's grid alignment as is, with no extra tuning.
