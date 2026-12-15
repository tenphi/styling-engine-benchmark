I customized the ComboBox in `src/CustomizedDemo.tsx`, the only file I changed. `pnpm typecheck`, `pnpm lint`, `pnpm build` and `pnpm screenshot` all pass; the build only prints Vite's warning about a chunk over 500 kB.

In the screenshots, the 400, 560 and 720px boxes have the right layouts, the field is a pill, and the invalid field has a red border. The open list has 14px corners and a green (brand) checkmark. Hover isn't captured in any screenshot, so the hover border is untested. The selected option's `accent-soft` background is also unconfirmed: in the open-list screenshot that option has focus, so it shows the `hover` background.

**How it's built:**
- **Container:** a new wrapper element fills its parent's width and is the size container (`container-type: inline-size`). Inside it is the ComboBox, restyled with `tasty(ComboBox, …)` through the styles and token props it already takes.
- **Sizes:** they follow the container's width.
  - Narrower than 480px, the ComboBox fills the width.
  - From 480px it is 320px wide.
  - From 640px it switches to a two-column grid: the label on the left, 12px from the field and centered on it, and the field in a 320px column. If there's a description or error, it goes under the field.
- **Field:** a pill with a 2px border, still 40px tall. Its border is `accent` when hovered, and invalid and disabled fields keep their own border when hovered.
- **Button:** round.
- **Popover:** corner radius 14px.
- **Selected option:** background `accent-soft`, and its label stays at weight 400. A focused or hovered option still gets the `hover` background, and a disabled one stays transparent.
- **Accent colors:** `accent`, `accent-soft` and `focus` are set to `brand`, `brand-soft` and `brand-focus` only on this ComboBox, and its popover gets them too. Every other ComboBox on the page keeps the original colors.
