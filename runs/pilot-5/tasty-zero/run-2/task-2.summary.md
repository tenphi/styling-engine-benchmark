I customized the ComboBox in `src/CustomizedDemo.tsx` only. It's built from `tastyStatic()` extensions of the ComboBox's exported base styles, passed in through its `styles`, `fieldStyles`, `buttonStyles`, `popoverStyles`, `optionStyles` and `tokens` props. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass. I also measured the gallery cases in a headless browser and they match the request.

1. **Container:** the ComboBox is now wrapped in a `div` that is `width: 100%` and `container-type: inline-size`. Container queries set the root's width:
   - Under 480px it fills the container (measured 400px in the 400px box).
   - From 480px it is 320px wide (measured in the 560px boxes).
   - From 640px the root becomes a two-column grid, so the label sits to the left of the 320px field, 12px away and vertically centered (measured in the 720px box). The description and error message stay in the field's column, under the field.
   - One catch: the base root's column direction turns into a column-filling grid when the root becomes a grid, so I set it back to rows at the wide size.
2. **Field:** a pill with a 2px border, still 40px tall. Hovered, the border is the brand color. An invalid field keeps its `danger` border when hovered, and a disabled one keeps `border`.
3. **Button:** round.
4. **Popover:** corner radius 14px.
5. **Options:** a selected option has an `accent-soft` background and a weight 400 label. A focused or hovered option still gets the `hover` background, selected or not.
6. **Accent colors:** `accent`, `accent-soft` and `focus` are mapped to `brand`, `brand-soft` and `brand-focus` through the `tokens` prop, which covers the field and the popover. The original ComboBoxes on the page keep the original colors.

No other existing file changed.
