I customized the ComboBox in `src/CustomizedDemo.tsx`, the only file I changed. I extended the ComboBox's exported base styles with `tastyStatic(base, …)` and passed them through its `*Styles` and `tokens` props.

- **Container:** a wrapper `div` fills its parent's width and has `container-type: inline-size`. The root's sizes follow that container's width:
  - Narrower than 480px: the ComboBox fills the container.
  - 480px and wider: it is 320px wide.
  - 640px and wider: it becomes a two-column grid. The label sits on the left, 12px from the field and vertically centered on it. The field column stays 320px, and the description or error goes under the field.
- **Field:** a pill (`radius: 'round'`) with a 2px border, still 40px tall. Hovered and focused borders are `accent`. Invalid and disabled fields keep their borders when hovered, because those states still win.
- **Button:** round.
- **Popover:** 14px corner radius.
- **Selected option:** `accent-soft` background and a label at weight 400. Focused or hovered options, selected or not, still get the `hover` background, and disabled options stay transparent.
- **Accent colors:** `tokens` maps `#accent`, `#accent-soft` and `#focus` to `#brand`, `#brand-soft` and `#brand-focus`. They apply to the root and to the popover, so every other ComboBox keeps the original colors.

`pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass, and Prettier finds no formatting changes. The page screenshot shows the full width at 400px, 320px at 560px, and the label beside the field at 720px. The open-list screenshot shows the brand-colored border, focus ring and checkmark, and the 14px popover corners. The screenshots don't show the plain `accent-soft` background or the green hovered border, because the selected option in the open list is also focused. I checked both of those in the generated CSS instead.

One limit: the sizes rely on the wrapper being a size container. If the ComboBox rendered without that wrapper, the container queries wouldn't match and those widths and layout rules wouldn't apply. The wrapper is always there in `CustomizedDemo`, so this doesn't affect the gallery.
