I made all six changes, and only `src/CustomizedDemo.tsx` changed. They go through the ComboBox's existing `styles` and `theme` props. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass, and I measured the customized cases in a browser.

1. **Container:** `CustomizedDemo` now wraps the ComboBox in a `div` that is full width with `container-type: inline-size`. The width rules use container queries:
   - **Under 480px:** full width. In the 400px box it measures 400px.
   - **480–639px:** 320px.
   - **640px and up:** the root becomes a two-column grid, label then a 320px field. The label sits 12px to the left of the field and is centered on it vertically. A description or error message, if there is one, goes under the field. In the 720px box the field starts 77px in: the 65px label plus the 12px gap.
2. **Field:** a pill (radius 9999px), with a 2px border and still 40px tall. On hover the border turns `accent`, except when the field is invalid or disabled. Those keep their red or default border, and normal ComboBoxes still use `border-strong` on hover.
3. **Button:** round (`border-radius: 50%`).
4. **Accent colors:** a theme sets `accent`, `accent-soft` and `focus` to the `brand` values. The ComboBox applies it to both the field and the popover. The focused border and ring and the checkmark come out green, and the other ComboBoxes on the page stay blue.
5. **Popover:** corner radius 14px.
6. **Selected option:** `accent-soft` background and label weight 400. A focused or hovered option still gets the `hover` background, selected or not.

When the list opens, the selected option has focus. So in `open-custom.png` it shows the `hover` background, not `accent-soft`. That is what point 6 asks for. Moving focus to another option with the arrow keys shows the selected one in `accent-soft`.
