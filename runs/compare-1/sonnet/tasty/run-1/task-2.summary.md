`CustomizedDemo` now renders the customized ComboBox. Only `src/CustomizedDemo.tsx` changed. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all ran clean.

In the screenshot, the 400px box fills its width, 560px gives a 320px field with the label above, and 720px puts the label to the left of a 320px field. I looked at the screenshots for those three boxes and the open selected list, and I did not check hover, focus or the option backgrounds in a browser.

- **Container:** the outermost element is a full-width `div` with `container-type: inline-size`. The ComboBox root's width and layout use container queries on that element, not viewport queries.
  - **Under 480px:** the ComboBox is 100% wide.
  - **480px and up:** it is 320px wide.
  - **640px and up:** the root becomes a two-column grid with a 12px gap. The label sits in the first column and is vertically centered on the field. The field stays 320px, and the description and error message go in the second column.
- **Field:** a pill (`radius: 'round'`) with a 2px border, and it stays 40px tall in total. Hovered and focused borders use `accent`. Invalid and disabled keep their own borders when hovered.
- **Button:** round.
- **Tokens:** `accent`, `accent-soft` and `focus` are set to `brand`, `brand-soft` and `brand-focus` through the `tokens` prop. That covers the field and the popover, and the other ComboBoxes on the page are untouched.
- **Popover:** corner radius is `1.75x` (14px).
- **Options:** a selected option has the `accent-soft` background and a weight-400 label. A focused or hovered option, selected or not, still gets `hover`. A disabled option stays transparent.
