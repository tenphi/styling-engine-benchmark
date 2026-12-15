I customized the ComboBox, and the only file I changed is `src/CustomizedDemo.tsx`. All styling goes through the `classNames` slots the ComboBox already accepts, using `css()` and the `cq()` pattern. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` ran.

1. **Container:** the ComboBox now sits inside a wrapper that fills its parent's width and is a size container. Below 480px the ComboBox is as wide as the container, and from 480px it's 320px. From 640px it becomes a two-column grid: the label is on the left, 12px from the field and vertically centered on it, and the field stays 320px. The description and error stay under the field in the right-hand column. Panda's built-in container sizes have no 480 or 640 step, so I wrote those two container queries out directly.
2. **Field:** it's a pill with a 2px border and is still 40px tall. Hovered, its border is `accent`. The hover rule leaves out invalid, disabled and focused fields, so invalid and disabled fields keep their border.
3. **Button:** round.
4. **Accent colors:** on the root and on the popover only, `accent`, `accent-soft` and `focus` point to `brand`, `brand-soft` and `brand-focus`. The popover needs its own copy because it's rendered in a portal. Every other ComboBox on the page keeps the original colors.
5. **Popover:** corner radius 14px.
6. **Selected option:** the background is `accent-soft` unless the option is focused, hovered or disabled; focused or hovered options get `hover`. The label stays at weight 400.

In the screenshots, the 400, 560 and 720px cases lay out as described, and the selected, invalid and disabled cases look right. In the open-list screenshot the field's focus ring and the checkmark are green. The selected option shows the `hover` background there because it's also focused. No screenshot shows the `accent-soft` background on a selected option that isn't focused, or the field's hover border, so I checked those only in the generated CSS.
