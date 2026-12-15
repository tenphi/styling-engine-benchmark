I customized the ComboBox in `src/CustomizedDemo.tsx` only, and all six points work. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass. I also measured the custom cases in the built page with Playwright, using a throwaway script that I deleted afterwards.

**What changed:** `CustomizedDemo` now renders a container element (marked `data-part="container"`) with a ComboBox inside it. That ComboBox is `tasty(ComboBox, …)`, restyled through the props the ComboBox already has: `styles`, `fieldStyles`, `buttonStyles`, `popoverStyles`, `optionStyles` and `tokens`.

1. **Container:** it fills its parent and is a size container (`container-type: inline-size`). The ComboBox measured 400px wide in the 400px box and 320px in the 560px box. At 720px the root switches to a two-column grid: the label is 12px left of the field and centered on it, and the field stays 320px.
2. **Field:** fully rounded, 2px border, 40px tall. On hover the border turns `accent`; an invalid field keeps `danger` and a disabled one keeps `border`.
3. **Button:** fully round.
4. **Accent colors:** `accent`, `accent-soft` and `focus` take the brand values in this ComboBox and its popover. The other ComboBoxes on the page still have the original `accent`.
5. **Popover:** corner radius 14px.
6. **Selected option:** the label stays at weight 400. Focused or hovered options get the `hover` background, selected or not.

One thing I couldn't see on screen: the `accent-soft` background on a selected option that is neither focused nor hovered. When the list opens, React Aria puts focus on the selected option, so it always showed `hover` in my checks. Instead I checked the CSS the option styles produce: a selected option that isn't focused, hovered or disabled gets `accent-soft`.
