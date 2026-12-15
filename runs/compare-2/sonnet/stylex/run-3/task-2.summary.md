I customized the ComboBox in `src/CustomizedDemo.tsx` and added `src/customized.stylex.ts`. `pnpm build`, `pnpm typecheck` and `pnpm lint` all pass, and `pnpm screenshot` ran. I looked only at `open-custom.png`, which shows the open list in the selected case. I didn't view the other screenshots, and I didn't measure sizes or run the 480px and 640px breakpoints in a browser. `src/ComboBox.tsx` and the other existing files are unchanged.

- **Container:** `CustomizedDemo` wraps the ComboBox in a full-width `div` with `container-type: inline-size`. The customization uses the ComboBox's `styles` and `theme` props, with `@container` queries.
- **Layout:** Below 480px the ComboBox is 100% wide, and from 480px it is 320px. From 640px the root becomes a grid. The label sits in the left column, centered on the field, with a 12px gap, and the field stays 320px. The description and error text stay under the field.
- **Field:** It has a 9999px radius and a 2px border, and stays 40px tall. When hovered, the border is `accent`, but not if the field is invalid or disabled.
- **Button:** It is round.
- **Colors:** `brandTheme` in `src/customized.stylex.ts` maps `accent`, `accentSoft` and `focus` to `brand`, `brandSoft` and `brandFocus`. It is applied to both the root and the popover, so other ComboBoxes keep the original values.
- **Popover:** Its corner radius is 14px.
- **Selected option:** It gets the `accentSoft` background, and its label stays at weight 400. A focused or hovered option still gets the `hover` background. A disabled selected option stays transparent, because `SPEC.md` says disabled options are transparent. The brief didn't say either way, so say if you want it otherwise.
