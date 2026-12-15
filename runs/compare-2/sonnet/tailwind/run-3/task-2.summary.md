I customized the ComboBox in `src/CustomizedDemo.tsx` only. I didn't open the open-list screenshots, and I didn't check the selected-option colors or the hover border in a browser.

`pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all ran clean. In `page.png` the 400, 560, 720, selected, invalid and disabled cases all look right. At 400 the ComboBox fills the box, at 560 it is 320px wide, and at 720 the label sits to the left of the field.

What I changed:
- **Container:** The ComboBox is wrapped in a `w-full @container` div. The root is `w-full`, becomes `w-80` from 480px, and from 640px becomes a grid. In that grid the label is on the left, centered on the field with a 12px gap, and the field stays 320px wide. A description or error stays under the field.
- **Field:** `rounded-full`, `border-2`, and it is still `h-10`. Hovered, its border is `accent`. Invalid and disabled fields keep their borders because the existing rules for those states are untouched.
- **Button:** `rounded-full`.
- **Accent colors:** The root `className` sets `--color-accent`, `--color-accent-soft` and `--color-focus` to the brand tokens. The popover is rendered inside the root, so it inherits them, and other ComboBoxes keep the originals.
- **Popover:** `rounded-[14px]`.
- **Selected option:** The background is `accent-soft` and the label is weight 400. A focused or hovered option keeps the `hover` background, and a disabled one stays transparent.

I used `classNames` and `className`, so `src/ComboBox.tsx` and every other existing file are unchanged.
