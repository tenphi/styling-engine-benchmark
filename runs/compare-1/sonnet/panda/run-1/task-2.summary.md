I customized the ComboBox in `src/CustomizedDemo.tsx` only. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` runs.

I only looked at the `open-custom.png` screenshot, which shows the 560px selected case with its list open. It shows the green brand accent and the pill field. It also shows the round button, the larger popover radius, and the selected option with the checkmark and its `hover`-colored row (focused). I didn't check the 400 and 720px cases, the invalid and disabled cases, or the hovered border in screenshots. Those are covered by the build and lint only.

I passed Panda `css()` classes through the ComboBox's existing `classNames` prop, so `ComboBox.tsx`, the recipe and the config are untouched.

- **Container:** A wrapper `div` is 100% wide with `container-type: inline-size`. The ComboBox root is 100% wide below 480px and 320px from 480px up. From 640px up the root becomes a grid: the label sits in the left column, centered on the field, with a 12px gap. The field stays 320px wide, and the description and error go under it.
- **Field:** The border is 2px and the radius 9999px, so the field is a pill. Hovering sets the border to `accent`. The rule skips invalid and disabled fields, so they keep their border.
- **Button:** The button's radius is 9999px.
- **Accent colors:** `--colors-accent`, `--colors-accent-soft` and `--colors-focus` are remapped to the brand variables. I set them on the root and on the popover, because the popover is portaled outside the root.
- **Popover:** The corner radius is 14px.
- **Selected option:** A selected option gets the `accent-soft` background, and its label stays at weight 400. The background rule excludes focused, hovered and disabled options, so those keep the `hover` or transparent background.

I set the radius to 9999px on the field, which also covers the `small` size. The 40px height only applies to the default `medium` size, which is all the gallery uses.
