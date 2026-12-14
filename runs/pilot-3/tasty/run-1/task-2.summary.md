I customized the ComboBox in `src/CustomizedDemo.tsx`, the only file I changed. It uses only the props the ComboBox already offers: `styles`, `fieldStyles`, `buttonStyles`, `popoverStyles`, `optionStyles` and `tokens`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass. I also checked the computed styles in a headless browser, and the numbers below come from that.

1. **Container:** a wrapper fills its parent's width and is the size container (`container-type: inline-size`). The ComboBox measured as wide as the container in the 400px box, 320px wide in the 560px box, and in the 720px box the label sits to the left of the field, 12px away and vertically centered on it, with the field still 320px.
2. **Field:** a pill with a 2px border, still 40px tall. Hovered, the border is the brand color; an invalid field keeps its `danger` border and a disabled field keeps its `border` color.
3. **Button:** round.
4. **Accent colors:** `accent`, `accent-soft` and `focus` take the `brand`, `brand-soft` and `brand-focus` values. They are set only on this ComboBox and its popover, so the other ComboBoxes keep the original accent color.
5. **Popover:** corner radius 14px.
6. **Selected option:** background `accent-soft` (so the brand fill here), with a weight-400 label. A focused or hovered option gets the `hover` background, selected or not.

One choice was mine: the input text still starts 12px inside the 2px border, as `SPEC.md` says, so it sits 14px from the field's outer edge instead of 13px.
