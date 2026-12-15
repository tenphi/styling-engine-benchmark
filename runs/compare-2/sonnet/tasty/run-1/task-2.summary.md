I customized the ComboBox in `src/CustomizedDemo.tsx` only. `pnpm typecheck`, `pnpm lint`, `pnpm build` and `pnpm screenshot` all ran cleanly. In the screenshots, the 400, 560 and 720 boxes, the invalid and disabled cases, and the open list look right. I did not hover the field to check the accent border, and I did not measure pixel sizes.

- **Container:** `CustomizedDemo` wraps the ComboBox in a `tasty` div that is 100% wide with `containerType: 'inline-size'`. The ComboBox root's width and layout follow that container's width.
  - Under 480px, the root is 100% wide.
  - From 480px, it is 320px wide.
  - From 640px, the root becomes a grid with the label in column 1 and the field in column 2, 12px apart and vertically centered. The description and error go in column 2.
- **Field:** the radius is `5x` (40px, so a full pill) and the border is `2bw`. The state map is replaced in full: hovered and focus-within use `#accent`, and invalid and disabled come last so they keep their own border when hovered.
- **Button:** its radius is `5x`, so it is round.
- **Accent colors:** the `tokens` prop maps `#accent`, `#accent-soft` and `#focus` to `#brand`, `#brand-soft` and `#brand-focus`. The ComboBox passes `tokens` to both the root and the popover, so this covers the field and the popover. Other ComboBoxes keep the original values.
- **Popover:** its radius is `1.75x`, which is 14px.
- **Selected option:** the fill is `#accent-soft`, and the label keeps the `body` preset (weight 400). `hovered | focused` still gives `#hover`, even when selected. Disabled stays transparent.

I did not change `src/ComboBox.tsx` or any other existing file. The popover radius and the pill radius apply to both `size` values, since the spec doesn't ask for size-specific values here.
