I customized the ComboBox in `src/CustomizedDemo.tsx` only, using the `styles` and `theme` props it already has. No other file changed. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass, and I measured the result in the browser to confirm each point below.

1. **Container:** `CustomizedDemo` now renders a wrapper `div` that is `width: 100%` and `container-type: inline-size`. Widths follow that container's width:
   - **Under 480px:** the ComboBox fills the container (400px in the 400 box).
   - **480px and up:** the ComboBox is 320px wide.
   - **640px and up:** the label sits to the left of the field, 12px from it and centered on it. The field stays 320px. A description or error message would line up under the field.
2. **Field:** a pill with a 2px border, still 40px tall. Hovered, its border turns `accent`. Invalid and disabled fields keep their own border when hovered.
3. **Button:** round.
4. **Accent colors:** a theme sets `accent`, `accent-soft` and `focus` to `brand`, `brand-soft` and `brand-focus`. It applies to the field and the popover of the customized ComboBox only; every other ComboBox keeps the original colors.
5. **Popover:** corner radius 14px.
6. **Selected option:** background `accent-soft` and a weight 400 label. A focused or hovered option still gets the `hover` background, selected or not.
