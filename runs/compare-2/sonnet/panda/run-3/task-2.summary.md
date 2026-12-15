I customized the ComboBox only in `src/CustomizedDemo.tsx`, through the `className` and `classNames` props it already takes. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass with no warnings, and `pnpm screenshot` ran. In the screenshots, the 400, 560 and 720px layouts, the invalid and disabled fields, and the open selected list look right. I didn't screenshot a hovered field or a hovered or focused option, so those rules (hover border, `hover` background) are unchecked.

- **Container:** `CustomizedDemo` wraps the ComboBox in a `div` that is 100% wide with `container-type: inline-size`.
  - Below 480px the ComboBox is 100% wide.
  - From 480px it is 320px wide.
  - From 640px the root becomes a two-column grid (`auto 320px`) with a 12px gap. The label sits in column 1, vertically centered on the field in column 2, and the description and error go under the field.
- **Field:** it has a 2px border and a 9999px radius, so it is a pill, and it stays 40px tall. Hovering sets the border to `accent`, but not on invalid or disabled fields, which keep their borders.
- **Button:** its radius is 9999px, so it is round.
- **Accent colors:** `--colors-accent`, `--colors-accent-soft` and `--colors-focus` are set to the brand variables through `classNames.tokens`. That class goes on both the root and the popover, so other ComboBoxes keep the original values.
- **Popover:** its corner radius is 14px.
- **Selected option:** its background is `accent-soft` and its label stays at weight 400. A focused or hovered option still gets the `hover` background. A disabled selected option stays transparent.
