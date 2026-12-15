I changed only `src/CustomizedDemo.tsx`. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, `pnpm screenshot` ran, and the file is Prettier-formatted. The screenshots show the 400, 560 and 720px layouts and the open list as intended. I checked the exact pixel sizes by reading the generated CSS rather than measuring them in the browser, and I didn't hover anything, so the hover states are untested.

- **Container:** the demo now wraps the ComboBox in a new element that fills its parent and has `container-type: inline-size`. The sizes follow that container's width:
  - Below 480px, the ComboBox is as wide as the container.
  - From 480px, it is 320px wide.
  - From 640px, the label sits to the left of the field, 12px from it and centered on it. The field stays 320px, and the description and error line up under the field.
- **Field:** a pill with a 2px border, still 40px tall. Hovered, the border is `accent`. Invalid and disabled fields keep their borders when hovered, and the focus border and ring are as before.
- **Button:** round.
- **Accent colors:** `accent`, `accent-soft` and `focus` take the values of `brand`, `brand-soft` and `brand-focus` on the field and the popover only. The screenshot shows the green focus ring and checkmark, and the other ComboBoxes keep the original colors.
- **Popover:** 14px corner radius.
- **Selected option:** `accent-soft` background, and the label stays at weight 400. A focused or hovered option still gets the `hover` background, and disabled options stay transparent. In the open-list screenshot, the selected Svelte has keyboard focus, so it shows `hover` there rather than `accent-soft`.

I used the customization the ComboBox already offers (`tasty(ComboBox, { styles, popoverStyles, optionStyles })`), and the colors are set as Tasty token overrides, so nothing else on the page is affected.
