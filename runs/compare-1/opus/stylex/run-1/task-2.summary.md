The customized ComboBox is done, and the only file I changed is `src/CustomizedDemo.tsx`. It uses the ComboBox's existing `styles` and `theme` props. `pnpm build`, `pnpm typecheck` and `pnpm lint` all pass with no errors or warnings, and `pnpm screenshot` runs.

- **Container:** `CustomizedDemo` now wraps the ComboBox in a div that fills its parent's width and has `container-type: inline-size`. The sizes follow that container's width:
  - Narrower than 480px, the ComboBox is as wide as the container.
  - From 480px, it is 320px wide.
  - From 640px, it switches to a grid with the label on the left, 12px from the field and vertically centered on it. The field stays 320px wide. Any description or error message goes under the field, in the same column.
- **Field:** a pill with a 2px border and still 40px tall. Hovered, its border is `accent`. An invalid or disabled field keeps its own border when hovered.
- **Button:** round.
- **Accent colors:** a theme gives `accent`, `accent-soft` and `focus` the values of `brand`, `brand-soft` and `brand-focus`. The ComboBox applies it to both the field and the popover, so every other ComboBox on the page keeps the original colors.
- **Popover:** corner radius 14px.
- **Selected option:** the background is `accent-soft` and the label keeps weight 400. A focused or hovered option still gets the `hover` background, and a disabled option stays transparent.

In the screenshots, the 400, 560 and 720px boxes show the three layouts correctly, and the open list is green with the round button and the larger popover corners. The selected option has keyboard focus in the open-list screenshot, so it shows the `hover` background. That is the expected result, but it means the `accent-soft` background doesn't appear in any screenshot.
