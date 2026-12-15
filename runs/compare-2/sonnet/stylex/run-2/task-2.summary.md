I customized the ComboBox in `src/CustomizedDemo.tsx`, the only file changed. It went through the existing `styles` and `theme` props. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` ran.

I looked at the page screenshot and the open-list screenshot of the customized ComboBox. I did not measure sizes, or check hover states and dark mode.

- **Container:** `CustomizedDemo` now wraps the ComboBox in a `width: 100%` div with `container-type: inline-size`. Below 480px the ComboBox fills the container, from 480px it is 320px wide, and from 640px the label sits to the left of the field, 12px away and vertically centered. The field stays 320px wide at 640px and up. I used a grid for the root, with the description and error text kept under the field.
- **Field:** it is a pill (radius 9999) with a 2px border, and its height is still 40px. I added `box-sizing: border-box` because the original has no global reset. A hovered field gets an `accent` border, while invalid and disabled fields keep their border as `SPEC.md` says.
- **Button and popover:** the button is round, and the popover radius is 14px.
- **Accent colors:** `createTheme` sets `accent`, `accent-soft` and `focus` to `brand`, `brand-soft` and `brand-focus`. It is applied through the `theme` prop, so it covers the field and the popover. The other ComboBoxes on the page keep their original colors.
- **Selected option:** it has an `accent-soft` background and a weight-400 label. The background switches to `hover` when the option is focused or hovered, which I did with `:hover`, `[data-focused]` and `[data-hovered]` conditions, because `optionSelected` is merged after the component's own highlight.
