I customized the ComboBox in `src/CustomizedDemo.tsx` only. `pnpm typecheck`, `pnpm lint`, `pnpm build` and `pnpm screenshot` all pass. I looked at the screenshots by eye and did not measure anything in the browser. I did not check the 40px field height, the hovered border or the selected option's label weight.

In the screenshots the 400px box is full width, the 560px box has a 320px ComboBox, and the 720px box has the label on the left of a 320px field. The open list shows the green brand accent and rounded corners.

- **Container:** a new wrapper `div` is the outermost element. It is 100% wide with `container-type: inline-size`. The ComboBox follows its width through container-query state keys:
  - below 480px: full width;
  - from 480px: 320px wide;
  - from 640px: a two-column grid with the label on the left, 12px from the field and vertically centered. The field stays 320px wide, and the description and error go under it.
- **Field:** pill radius (`round`) with a 2px border. Hovered gives an `accent` border, and invalid and disabled keep theirs.
- **Button:** `round` radius.
- **Accent colors:** the `tokens` prop remaps `#accent`, `#accent-soft` and `#focus` to `#brand`, `#brand-soft` and `#brand-focus`. The component passes `tokens` to both the field and the popover, and other ComboBoxes are unaffected.
- **Popover:** 14px corner radius (`1.75x`).
- **Selected option:** `accent-soft` background and weight 400 on the label. A focused or hovered option keeps the `hover` background, and a disabled option stays transparent.

I used only the `styles`, `*Styles` and `tokens` props the ComboBox already offers, so `src/ComboBox.tsx` and every other existing file are unchanged.
