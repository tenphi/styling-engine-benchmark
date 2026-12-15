I customized the ComboBox, and the only file I changed is `src/CustomizedDemo.tsx`. `pnpm typecheck`, `pnpm lint`, `pnpm build` and `pnpm screenshot` all pass. I also measured the gallery in a browser and looked at the screenshots, and everything matched the brief.

**What's in it**
- **Container:** the outermost element is a full-width box with `container-type: inline-size`. Inside it, the ComboBox is built with `tasty(ComboBox, …)`, using only the props `ComboBox` already offers (`styles`, `fieldStyles`, `buttonStyles`, `popoverStyles`, `optionStyles` and `tokens`).
- **Width and layout:** these follow the container's width, not the viewport's.
  - Below 480px, the ComboBox is as wide as the container.
  - From 480px, it is 320px wide.
  - From 640px, it switches to a two-column grid: the label sits on the left, 12px from the field and centred on it, and the field stays 320px. A description or error message would sit under the field.
- **Field:** a pill with a 2px border, still 40px tall. Hovered, the border is `accent`. Invalid and disabled fields keep their own border when hovered.
- **Button:** round.
- **Popover:** corner radius 14px.
- **Selected option:** `accent-soft` background and a weight 400 label. A focused or hovered option still gets the `hover` background.
- **Accent colours:** `accent`, `accent-soft` and `focus` are set to `brand`, `brand-soft` and `brand-focus` through the `tokens` prop. That prop reaches both the field and the popover, so the popover is green too, and every other ComboBox on the page keeps the original colours.

**Measured**
- At 400px the field is 400×40, and at 560px it's 320×40.
- At 720px the label is 12px from the field and centred on it.
- Hover borders are brand green normally, red when invalid, and stay `border` when disabled.

The field and popover corner radii no longer change with the `small` size. This doesn't affect the gallery, because every customized case uses the medium size.
