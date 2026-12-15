I customized the ComboBox in `src/CustomizedDemo.tsx` only. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` ran. I looked only at `open-custom.png`. It shows the brand-colored focus ring and the 14px popover. The selected option is highlighted because it is focused, so the screenshot doesn't show the `accent-soft` background. I haven't checked the 400, 560 and 720px layouts or the hover, invalid and disabled states by eye.

I used the ComboBox's existing `classNames` prop, with the styles written as Panda `css()` calls. `ComboBox.tsx` and every other existing file are unchanged.

- **Container:** I wrapped the ComboBox in a `div` that is `width: 100%` with `container-type: inline-size`. A container can't query itself, so the ComboBox sits inside this wrapper.
- **Root sizes:** The root is full width below 480px and 320px wide from 480px. From 640px it becomes a two-column grid with the label on the left, a 12px gap and a 320px field, centered vertically. A description or error message goes under the field in the second column.
- **Field:** It is a pill (radius 9999px) with a 2px border, and it stays 40px tall. Hovering sets the border to `accent`. The hover rule excludes invalid and disabled fields, so they keep their borders.
- **Button:** It is round.
- **Accent colors:** The `theme` class remaps `--colors-accent`, `--colors-accent-soft` and `--colors-focus` to the `brand`, `brand-soft` and `brand-focus` variables. The ComboBox applies it to both the root and the popover, so other ComboBoxes keep the original values.
- **Popover:** The corner radius is 14px.
- **Selected option:** It gets the `accent-soft` background and its label stays at weight 400. A focused or hovered option still gets `hover`.

I set the selected background only on options that aren't disabled, so a disabled option stays transparent as `SPEC.md` says.
