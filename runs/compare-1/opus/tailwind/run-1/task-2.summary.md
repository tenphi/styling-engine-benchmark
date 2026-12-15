I've customized the ComboBox in `src/CustomizedDemo.tsx`, using only its `className` and `classNames` props. No other file changed. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass. I also measured the gallery's `custom-*` cases in a browser, and the results below are what I saw.

1. **Container.** `CustomizedDemo` now wraps the ComboBox in a full-width `@container` div, so the sizes follow the box, not the viewport:
   - **400px box:** the ComboBox is 400px wide.
   - **560px box:** it is 320px wide.
   - **720px box:** the label sits on the left, 12px from the field and centered on it vertically. The field stays 320px wide. The description and error message go under the field.
2. **Field.** It is now a pill: fully rounded, with a 2px border and still 40px tall.
   - Hovered, the border turns `accent`.
   - Invalid and disabled fields keep their red and default borders when hovered.
   - Focused, the border is green and the ring is the green `focus` color.
3. **Button.** Round.
4. **Accent colors.** `accent`, `accent-soft` and `focus` are set to the brand values on the ComboBox itself. The list opens inside the ComboBox, so it gets them too, and the other ComboBoxes on the page keep the original colors.
5. **Popover.** Corner radius 14px.
6. **Selected option.**
   - **Background:** `accent-soft`, but a focused or hovered option still gets the `hover` background, selected or not.
   - **Label weight:** stays 400; the original ComboBox still uses 600.

`CustomizedDemo` also passes any `className` or `classNames` it receives on to the ComboBox. These are added after the customization, so a conflicting class wins over it.
