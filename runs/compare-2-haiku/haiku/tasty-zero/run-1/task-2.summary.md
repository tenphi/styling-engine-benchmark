I changed only `src/CustomizedDemo.tsx`. `pnpm typecheck`, `pnpm lint`, `pnpm build` and `pnpm screenshot` all pass.

**What the customized ComboBox does now**

- **Container:** `CustomizedDemo` renders a wrapper div with `width: 100%` and `container-type: inline-size`. The root's sizes use container queries on that wrapper.
- **Width:** below 480px the root is 100% of the container. From 480px it is 320px. From 640px it is `max-content`, so the label, the 12px gap and the 320px field fit.
- **Label at 640px and up:** the root switches to a grid. The label goes in column 1, centered on the field. The field and the description or error sit in column 2. Below 640px the layout is the same column as before.
- **Field:** a 2px border, and the corner radius is half the height (2.5x for medium, 2x for small). It stays 40px tall (32px small). Hovered, the border is `accent`. The invalid and disabled borders still win over hover, as before.
- **Button:** `border-radius: 50%`.
- **Accent tokens:** `accent`, `accent-soft` and `focus` are set to `brand`, `brand-soft` and `brand-focus` on the customized root and on its popover. The original ComboBox's classes are untouched.
- **Popover:** 14px corner radius (`1.75x`).
- **Options:** a selected option gets `accent-soft`. The focus/hover `hover` background comes after it, so it wins when both apply. The label keeps weight 400.

**Choices I made**

- The 640px+ width is `max-content` rather than a fixed 320px, so the label is not clipped. The field itself is 320px.
- The popover radius applies at both sizes, since the request did not limit it to medium.
- The field radius and the button radius depend on size, to keep the pill and circle shapes at the small size too.

**Verification**

I looked at the new screenshot of the customized cases. The 400px box stacks the label above the field. The 560px and 720px boxes show the pill field, and at 720px the label sits to the left. The invalid and focused borders look right. In the open list, the checkmark uses the brand green. The selected row in that screenshot shows the focus background, not `accent-soft`. The screenshot cannot show the unfocused selected row, so that part is checked only by the generated CSS, not by eye.

Nothing is committed.
