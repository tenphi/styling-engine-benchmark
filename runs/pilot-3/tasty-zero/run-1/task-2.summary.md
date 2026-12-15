I customized the ComboBox in `src/CustomizedDemo.tsx`; no other file changed. It uses only the style props and `tokens` prop the ComboBox already offers, each built with `tastyStatic(base, …)` from the exported base styles. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass, and I measured the gallery in the browser to confirm the numbers below.

1. **Container:** `CustomizedDemo` now wraps the ComboBox in a `div` that is 100% wide and a size container (`container-type: inline-size`, named `combobox`). The root's sizes follow that container's width:
   - Narrower than 480px, it fills the container (400px in the 400 box).
   - From 480px, it is 320px wide (`40x`).
   - From 640px, it becomes a two-column grid: the label sits to the left, 12px from the field and centered on it, and the field stays 320px. The description and error stay under the field.
2. **Field:** pill corners (`radius: 'round'`), a 2px border, and still 40px tall. Hovered, its border is `accent` (now the brand green). Invalid and disabled fields keep their own border when hovered.
3. **Button:** round.
4. **Accent colors:** a `tokens` style maps `#accent`, `#accent-soft` and `#focus` to `#brand`, `#brand-soft` and `#brand-focus`. The ComboBox applies it to the root and the popover, so the other ComboBoxes on the page keep the original colors (their hover border is still `border-strong`).
5. **Popover:** corner radius 14px (`1.75x`).
6. **Selected option:** `accent-soft` background and a weight-400 label. A focused or hovered option still gets `hover`, selected or not.

The new radius and accent colors apply to the `small` size too. The gallery doesn't render a small customized ComboBox, so I didn't see that case in a screenshot.
