The customized ComboBox now has all six changes. Only `src/CustomizedDemo.tsx` changed. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass, and Prettier is clean.

I checked the layout in a headless browser at each box width and in each state:

- **Container:** the 400px box gives a 400px ComboBox. The 560px box gives 320px. At 720px the label sits 12px left of the field, centered on it, and the field is 320px wide.
- **Field:** a 2px border, 40px tall, `9999px` radius. Hovered, its border is the brand green. A hovered invalid field keeps the `danger` border, and a hovered disabled field keeps its normal border.
- **Button:** a 32px circle.
- **Accent:** `accent`, `accent-soft` and `focus` are set to `brand`, `brand-soft` and `brand-focus` on the customized root and popover. The original ComboBox's hover color is unchanged.
- **Popover:** 14px corner radius.
- **Selected option:** `brand-soft` (the new `accent-soft` value) when not focused, hovered or disabled. Its label is weight 400. A focused or hovered option keeps the `hover` background.

Choices I made where the request left room:

- **Width at 640px and up:** the field is 320px, so the ComboBox grows to fit the label. At 720px the root is 397px wide, not 320px.
- **Description and error text:** at 640px and up they stay under the field, in the field's column, so the label-left layout doesn't push them beside it.
- **Container query ranges:** the 320px rule applies from 480px to 639.98px, and the label-left rule from 640px. I used the 639.98px upper bound to avoid an overlap between the two rules.

One lint warning appeared, because the button rule and the field rule had the same specificity. I nested the button rule under the field, which also matches the markup, and the warning went away.

I haven't committed anything.
