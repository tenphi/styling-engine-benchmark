I customized the ComboBox in `src/CustomizedDemo.tsx`, which is the only file I changed. Each part's styles extend the ComboBox's own base styles with `tastyStatic(base, …)` and are passed through the existing `styles`, `fieldStyles`, `buttonStyles`, `popoverStyles` and `optionStyles` props. `pnpm build`, `pnpm typecheck` and `pnpm lint` all pass, and the screenshots from `pnpm screenshot` show the expected layouts at 400, 560 and 720px, plus the open custom list.

1. **Container:** `CustomizedDemo` now wraps the ComboBox in a div that fills its parent's width and is a size container (`container-type: inline-size`). The sizes follow that container's width, not the viewport's:
   - Narrower than 480px, the ComboBox is as wide as the container.
   - At 480px and wider, it is 320px wide.
   - At 640px and wider, the label sits to the left of the field, 12px from it and vertically centered on it. The field stays 320px wide. If a description or error is shown, it goes under the field.
2. **Field:** it is now a pill with a 2px border. The total height stays 40px, because the page sets `box-sizing: border-box`. Hovered, the border is `accent`. Invalid and disabled fields keep their own border when hovered.
3. **Button:** round.
4. **Accent colors:** `accent`, `accent-soft` and `focus` take the values of `brand`, `brand-soft` and `brand-focus`. I set them on both the root and the popover, because the popover renders in a portal outside the root. The other ComboBoxes on the page keep the original colors.
5. **Popover:** corner radius 14px.
6. **Selected option:** background `accent-soft`, with the label at weight 400. A focused or hovered option still gets the `hover` background, and disabled options stay transparent.
