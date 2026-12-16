I changed only `src/CustomizedDemo.tsx`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass, and `pnpm format` reports the file as formatted.

What the customized ComboBox now does:

- **Container:** `CustomizedDemo` renders a `@container w-full` wrapper. The ComboBox is the container's width below 480px, 320px from 480px, and from 640px the label sits 12px to the left of the field, vertically centered on it. The field stays 320px wide, so the root grows to fit the label.
- **Field:** `rounded-full`, a 2px border, still 40px tall. Hovered, its border is `accent`, unless it is focused, invalid or disabled.
- **Button:** `rounded-full`.
- **Accent colors:** the root sets `--color-accent`, `--color-accent-soft` and `--color-focus` to the brand values. The popover is portaled into the root, so it gets them too. Other ComboBoxes are untouched.
- **Popover:** 14px corner radius.
- **Selected option:** `accent-soft` background and weight 400. A focused or hovered option keeps the `hover` background.

I checked the rendered page with a headless browser, not just the build:

- Container widths: 400px → 400px wide; 560px → 320px; 720px → label at 12px from the field, both centered on the same line.
- Hover: the 560px field turns accent green; the invalid field keeps its danger border; the disabled field keeps its border.
- Selected option: when it is not focused it gets the `accent-soft` background and weight 400. When it is focused (the list opens on it) or hovered it gets the `hover` background.

One judgment call: I did not change the `size="small"` styles for the customized case. The gallery only uses the default size there, so the 40px pill applies to the medium size only.
