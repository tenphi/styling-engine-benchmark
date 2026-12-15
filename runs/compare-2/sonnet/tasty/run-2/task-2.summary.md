I customized the ComboBox in `src/CustomizedDemo.tsx` only. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass. In the `pnpm screenshot` page, the custom ComboBox is full width at 400px, 320px at 560px, and has the label to its left at 720px. The open list shows the new popover and selected option. I did not check the hover and focus states in the browser, or the 14px popover corner radius.

- **Container:** I wrapped the ComboBox in a full-width element with `container-type: inline-size`. Container queries on its width set the layout:
  - Under 480px the ComboBox fills the container.
  - From 480px it is 320px wide.
  - From 640px it becomes a two-column grid, with the label on the left 12px from the field and vertically centered on it. The field stays 320px, and the description and error text sit in the field's column.
- **Field:** It is a pill (radius `5x`) with a 2px border and is still 40px tall. Hovered, the border is `accent`; invalid and disabled keep their own borders. I reduced the side padding so the input text and button keep the same distance from the field's outer edge as in `SPEC.md`.
- **Button:** It is round.
- **Accent colors:** The `tokens` prop maps `#accent`, `#accent-soft` and `#focus` to the brand tokens, which covers the field and the popover. Other ComboBoxes keep the original values.
- **Popover:** The corner radius is 14px (`1.75x`).
- **Selected option:** It has the `accent-soft` background and a weight-400 label. A hovered or focused option still gets the `hover` background.

The popover radius and the selected-option background and label weight are the same for the `small` size.
