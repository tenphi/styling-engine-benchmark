I customized the ComboBox in `src/CustomizedDemo.tsx` and changed no other file. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass. I also measured the gallery in Playwright, and the sizes and colors match what you asked for.

**What changed:**
1. **Container:** the outermost element is a full-width `@container` wrapper, and the sizes follow its width:
   - In the 400px box the ComboBox is 400px wide.
   - In the 560px box it is 320px wide.
   - In the 720px box the label sits to the left of the field, 12px from it and vertically centered, and the field stays 320px wide. A description or error message stays under the field. At that width the ComboBox is only as wide as the label and field together, not the whole box.
2. **Field:** a pill (`rounded-full`) with a 2px border, still 40px tall. Hovered, its border is the brand green. An invalid field keeps its red border when hovered, and a disabled field keeps its default border.
3. **Button:** round (`rounded-full`).
4. **Accent colors:** `accent`, `accent-soft` and `focus` are set to `brand`, `brand-soft` and `brand-focus` on the ComboBox and on its popover. The popover needs its own copy because it is rendered outside the ComboBox. The swap only applies inside these two elements, so the other ComboBoxes on the page keep the original colors.
5. **Popover:** corner radius 14px.
6. **Selected option:** the background is `accent-soft` and the label stays at weight 400. A focused or hovered option still gets the `hover` background, selected or not.

One thing to know if you edit this file: Prettier puts a class string written directly in the `className` attribute on one line, and the lint rule then asks for it to be wrapped. To satisfy both, I kept the root's classes in a constant above the component.
