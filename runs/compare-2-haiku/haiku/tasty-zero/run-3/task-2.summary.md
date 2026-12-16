The customized ComboBox is done. Only `src/CustomizedDemo.tsx` changed. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass.

What changed in `src/CustomizedDemo.tsx`:

- **Container:** a wrapper div, 100% wide, with `container-type: inline-size`. The root is as wide as the container below 480px, 320px from 480px, and from 640px it becomes a grid with the label to the left, 12px from the field and vertically centered on it. Description and error sit under the field.
- **Field:** 40px tall with a 2px border, 20px corner radius (`5x`), and a `accent` border on hover. Invalid and disabled keep their borders when hovered, as the spec says.
- **Button:** `border-radius: 50%`.
- **Accent tokens:** `#accent`, `#accent-soft` and `#focus` are set to the brand values on the field and on the popover. The popover is in a portal, so it needs its own. The shared config and `ComboBox.tsx` are untouched, so other ComboBoxes keep the original colors.
- **Popover:** 14px corner radius.
- **Selected option:** `accent-soft` background and weight 400. The `focused | hovered` rule comes after `selected`, so a focused or hovered selected option keeps the `hover` background.

I checked the layout in the browser: the 400px box gives a 400px root, the 560px box gives 320px, and the 720px box puts the label 12px left of a 320px field, centered on it. The hovered border is the accent color, and the selected unfocused option has the accent-soft background at weight 400.

Choices I made where the request left room:
- Field padding is unchanged. The text inset is measured inside the 2px border, so it is about 14px from the outer edge, not 12px.
- At 640px and wider the root uses `max-content` width, so the field stays 320px and the label is not stretched.
- `CustomizedDemo` merges a caller's `styles` prop over its own parts, using a `tasty/no-style-spread` disable comment, since a shallow replacement is intended there.

I did not commit anything.
