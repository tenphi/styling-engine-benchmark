I customized the ComboBox in `src/CustomizedDemo.tsx`, the only file I changed. It goes through the options the ComboBox already offers: `tasty(ComboBox, { styles, fieldStyles, buttonStyles, popoverStyles, optionStyles, tokens })`. `pnpm typecheck`, `pnpm lint` and `pnpm build` pass, and the `pnpm screenshot` images look right.

- **Container:** the outer element is a full-width `div` with `container-type: inline-size`. The ComboBox's sizes follow that box's width, not the viewport's:
  - Narrower than 480px, the ComboBox fills the box.
  - From 480px, it is 320px wide.
  - From 640px, it switches to a two-column grid: the label sits left of the field, 12px from it and vertically centered, and the field stays 320px. If there's a description or error message, it goes under the field in the same column.
- **Field:** fully rounded corners and a 2px border, still 40px tall. Hovered, the border is `accent`. Invalid and disabled fields keep their own border when hovered.
- **Button:** round.
- **Accent colors:** `accent`, `accent-soft` and `focus` take the `brand`, `brand-soft` and `brand-focus` values on this ComboBox and its popover only. The other ComboBoxes on the page keep the original colors.
- **Popover:** 14px corner radius.
- **Selected option:** `accent-soft` background and a weight-400 label. A focused or hovered option still gets the `hover` background, selected or not.

In the screenshots, the 400, 560 and 720px boxes show the three layouts, and the open list shows the green brand colors, the selected option's normal-weight label and the round button.
