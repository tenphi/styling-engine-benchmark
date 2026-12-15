I changed only `src/CustomizedDemo.tsx`. It now wraps the ComboBox in a full-width div that is a size container (`container-type: inline-size`), and styles the ComboBox through its `css` and `*Css` props. `pnpm typecheck`, `pnpm lint`, `pnpm build` and `pnpm screenshot` all pass.

In the screenshots, the 400px box shows a full-width field, the 560px box a 320px field, and the 720px box the label to the left of the field. The open custom list shows green brand accents and the 14px popover corners. The other ComboBoxes on the page are unchanged.

1. **Container:** the ComboBox's width follows the wrapper's width through container queries: full width below 480px, 320px from 480px. From 640px the ComboBox becomes a two-column grid with the label on the left, 12px gap, vertically centered on the field. The field column stays 320px, and a description or error message stays under the field.
2. **Field:** fully rounded corners and a 2px border; the 40px height is unchanged. Its border turns `accent` on hover only when the field is not invalid or disabled, so those two keep their own border.
3. **Button:** fully rounded.
4. **Accent colors:** `accent`, `accent-soft` and `focus` are pointed at `brand`, `brand-soft` and `brand-focus`. This is set on the ComboBox and again on the popover, because the popover renders outside the ComboBox.
5. **Popover:** 14px corner radius.
6. **Selected option:** `accent-soft` background, except when it is focused, hovered or disabled, where the normal styles apply. Its label keeps weight 400.

The screenshots don't capture hover, and in the open list the selected option is also focused, so it shows the `hover` background. The field's hover border and the `accent-soft` background on a selected option that isn't focused haven't been checked in a rendered page.
