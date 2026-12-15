I made all six changes in `src/CustomizedDemo.tsx`, the only file I changed. `pnpm build`, `pnpm typecheck` and `pnpm lint` all pass, and the screenshots from `pnpm screenshot` match the spec. Everything uses the ComboBox's existing customization props (`styles`, `fieldStyles`, `buttonStyles`, `popoverStyles`, `optionStyles` and `tokens`), each extending the original styles with `tastyStatic`.

1. **Container:** `CustomizedDemo` now renders a wrapper `div` that fills its parent's width and has `container-type: inline-size`. The sizes follow that wrapper's width:
   - **Under 480px:** the ComboBox fills the container.
   - **From 480px:** it is 320px wide.
   - **From 640px:** it becomes a two-column grid. The label sits on the left, vertically centered, 12px from a 320px field, and the description or error goes under the field.
2. **Field:** pill-shaped, with a 2px border at every state and still 40px tall. Hovered, the border is `accent`. Invalid and disabled fields keep their own border when hovered.
3. **Button:** round.
4. **Accent colors:** `accent`, `accent-soft` and `focus` take the `brand`, `brand-soft` and `brand-focus` values. This applies on the root and on the popover, so the other ComboBoxes keep the original colors.
5. **Popover:** 14px corner radius.
6. **Selected option:** `accent-soft` background and a regular-weight (400) label. A focused or hovered option still gets the `hover` background, and a disabled one stays transparent.

In the screenshots, the 400px box fills the container, the 560px box is 320px wide, and the 720px box shows the label beside the field. The open list has a green (brand) checkmark and focus ring. The screenshot doesn't show the `accent-soft` background on the selected option on its own, because that option is also focused there, so it shows the `hover` background instead.
