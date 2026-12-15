I customized the ComboBox in `src/CustomizedDemo.tsx`, the only file I changed, using just the `className` and `classNames` props the ComboBox already offers. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass. I also measured the rendered page in a browser, and every requirement checked out.

1. **Container:** `CustomizedDemo` now wraps the ComboBox in a full-width size container. Below 480px the ComboBox is as wide as the container; from 480px it is 320px wide.
   - From 640px the ComboBox becomes a two-column grid: the label sits on the left, 12px from the field and vertically centered on it. The field stays 320px wide.
   - The description and error message stay under the field.
   - Measured: 400px wide in the 400px box, 320px in the 560px box, and 12px from label to field in the 720px box.
2. **Field:** It's a pill with a 2px border and is still 40px tall. Hovered, its border is `accent`. A hovered invalid field stays `danger` and a hovered disabled field stays `border`.
3. **Button:** Round.
4. **Accent colors:** The root and the popover set `accent`, `accent-soft` and `focus` to the `brand` values. I set them on the popover too because it is rendered outside the root. The other ComboBoxes on the page keep the original values.
5. **Popover:** Corner radius 14px.
6. **Selected option:** Background `accent-soft` and label weight 400. When focused or hovered it has the `hover` background. A disabled selected option stays transparent, as `SPEC.md` says for disabled options.
