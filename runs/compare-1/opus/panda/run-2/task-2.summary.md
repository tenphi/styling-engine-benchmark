I changed only `src/CustomizedDemo.tsx`. All of it goes through the ComboBox's existing `classNames` prop, with the classes built in `css()`. `pnpm build`, `typecheck`, `lint` and `screenshot` all pass. I also measured the boxes in the browser and they match the spec. The one change I couldn't measure is the swapped colors in dark mode and high contrast; I only checked the light theme.

- **Container:** `CustomizedDemo` now wraps the ComboBox in a `div` that is 100% wide and a size container (`container-type: inline-size`, using Panda's `cq` pattern). The sizes come from container queries:
  - **400px box:** the ComboBox fills the full 400px.
  - **560px box:** the ComboBox is 320px wide.
  - **720px box:** the root becomes a two-column grid with a 12px gap. The label sits on the left, centered on the field, and the field stays 320px.
  - The 480px rule only applies below 640px, so the two width rules never compete.
- **Field:** a pill (9999px corner radius) with a 2px border, still 40px tall. Hovered, its border is `accent`, except when the field is invalid or disabled.
- **Button:** round.
- **Accent colors:** the root and the popover point `accent`, `accent-soft` and `focus` at `brand`, `brand-soft` and `brand-focus`. The popover needs its own copy because it renders outside the root. Every other ComboBox keeps the original colors.
- **Popover:** 14px corner radius.
- **Selected option:** `accent-soft` background, but only when it isn't focused, hovered or disabled, so the `hover` background still shows. Option labels stay at weight 400.

If a caller passes its own `classNames` to `CustomizedDemo`, they are replaced by these. The gallery never does that.
