I customized the ComboBox in `src/CustomizedDemo.tsx` only. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` saved its three screenshots. I also measured the rendered result in a browser.

- **Container:** A tasty wrapper with `width: 100%` and `container-type: inline-size` surrounds the ComboBox. Its width drives the layout:
  - Under 480px, the ComboBox is 100% wide (400px in the 400 box).
  - From 480px, it is 320px wide.
  - From 640px, the root becomes a grid with the label on the left, 12px from the field. The label is vertically centered on the field, and the field stays 320px wide. The description and error go in the field's column.
- **Field:** The radius is `round`, and the border is 2px in every state. The field is still 40px tall in total. Hovered, the border is `accent`. Invalid and disabled fields keep their own border color when hovered.
- **Button:** The radius is `round`.
- **Tokens:** I passed `#accent`, `#accent-soft` and `#focus` as `#brand`, `#brand-soft` and `#brand-focus` through the `tokens` prop. This covers the field and the popover, and other ComboBoxes are untouched.
- **Popover:** The radius is 14px.
- **Options:** A selected option has the `accent-soft` background and its label stays at weight 400. The `hover` fill for focused or hovered options comes after the selected fill, so it wins on selected options too.

I measured the fixture boxes in a browser. I did not check the hover border state or the focus ring color in a browser.
