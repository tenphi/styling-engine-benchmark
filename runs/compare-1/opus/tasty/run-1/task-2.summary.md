I changed only `src/CustomizedDemo.tsx`. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass with no errors; the build prints only Vite's usual large-chunk warning. I checked the screenshots, but they only show the resting states and one open list, so hover and focus are untested.

**How it's built:** a `Container` element wraps a restyled ComboBox, made with `tasty(ComboBox, { styles, fieldStyles, buttonStyles, popoverStyles, optionStyles, tokens })`.

1. **Container:** `Container` fills its parent's width and is a size container (`container-type: inline-size`). The ComboBox's sizes use container queries on it, not the viewport:
   - Narrower than 480px: as wide as the container.
   - 480px and wider: 320px.
   - 640px and wider: a two-column grid with the label on the left, 12px from the field and vertically centered on it. The field stays 320px, and the description and error sit under the field.
2. **Field:** a pill (fully rounded corners) with a 2px border in every state, still 40px tall. Hovered, the border is `accent`. Invalid and disabled come after hover in the state order, so they keep their own border when hovered.
3. **Button:** round.
4. **Accent colors:** the `tokens` prop maps `accent`, `accent-soft` and `focus` to `brand`, `brand-soft` and `brand-focus`. The ComboBox passes those tokens to both the field and the popover, so only this instance changes; the other ComboBoxes on the page keep the original colors.
5. **Popover:** corner radius 14px.
6. **Selected option:** background `accent-soft` and a label of weight 400. A focused or hovered option still gets `hover`, selected or not, and a disabled option stays transparent.

In the screenshots: the 400px box shows a full-width field, the 560px box a 320px field, and the 720px box the label beside the field. The open list has a green checkmark on Svelte, a regular-weight label and the 14px corners. The open screenshot also shows a focused (green) border and ring, but I didn't confirm it's the field's focus state rather than the open state. The `custom-invalid` case in `App.tsx` passes no error message, so the screenshots don't show the error row under the field in the label-left layout.
