I've customized the ComboBox in `src/CustomizedDemo.tsx`, which is the only file I changed. `pnpm build`, `typecheck` and `lint` pass, and `pnpm screenshot` ran. I looked only at the open-list screenshot (`open-custom.png`), where the selected-and-focused option shows the `hover` background, the green checkmark and the pill field. I didn't check the 400, 560 and 720px cases, hover, invalid or disabled by eye. For those I only confirmed in the built CSS that the container rules and the brand token overrides are emitted.

`CustomizedDemo` wraps the ComboBox in a full-width `div` with `container-type: inline-size`. It passes Panda `css()` classes through the ComboBox's `classNames` prop, and it merges any `classNames` the caller passes.

- **Container:**
  - Under 480px, the ComboBox is 100% wide.
  - From 480px, it's 320px wide.
  - From 640px, it becomes a two-column grid with a 12px gap. The label sits left of the field, vertically centered on it, and the field stays 320px. The description and error stay under the field.
- **Field:** Pill shape (`rounded: full`), 2px border, still 40px tall. Hover sets the border to `accent`, but only when the field isn't disabled, invalid or focused, so those keep their borders.
- **Button:** Round.
- **Accent colors:** `--colors-accent`, `--colors-accent-soft` and `--colors-focus` point at the `brand` tokens, on the root and on the popover. The popover renders in a portal outside the root, so it needs its own override. Other ComboBoxes keep the original values.
- **Popover:** Corner radius 14px.
- **Selected option:** `accent-soft` background and a weight-400 label. The `accent-soft` background doesn't apply to focused, hovered or disabled options, so focused and hovered options keep the `hover` background.

At 640px and wider, the root is `fit-content`, so it's wider than 320px because it includes the label. SPEC.md doesn't say whether "320px wide" counts the label, so I kept the field at 320px.
