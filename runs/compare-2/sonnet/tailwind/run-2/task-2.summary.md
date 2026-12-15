I customized the ComboBox in `src/CustomizedDemo.tsx` only, using the `classNames` prop. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` ran. I looked only at the open-list screenshot of the selected custom case. It shows a green focus ring, a pill field, a round button, a rounded popover and a green checkmark with a tinted selected option. I did not look at the page screenshot or check the 480px and 640px breakpoints, the invalid and disabled hover borders, the label placement or the option hover and focus backgrounds.

- **Container:** `CustomizedDemo` now wraps the ComboBox in a full-width `@container` div. The root is full width below 480px and 320px from 480px. From 640px it becomes a grid with the label on the left, 12px from the field, vertically centered, and the field stays 320px wide. The description and error go under the field in the second column.
- **Field:** `rounded-full border-2` and `hover:border-accent`. The height stays 40px, and invalid and disabled fields keep their borders on hover.
- **Button:** `rounded-full`.
- **Accent colors:** the root and the popover remap `accent`, `accent-soft` and `focus` to `brand`, `brand-soft` and `brand-focus`. The popover needs its own remap because it renders outside the root.
- **Popover:** corner radius 14px.
- **Selected option:** background `accent-soft` and label weight 400. A focused or hovered option, selected or not, has the `hover` background, and a disabled option stays transparent.

I also added `focused:bg-hover` to the option, because the base uses `focus:`, which probably never matches an option in a ComboBox since DOM focus stays on the input. I did not test that.

`CustomizedDemo` appends any `classNames` passed in after these defaults.
