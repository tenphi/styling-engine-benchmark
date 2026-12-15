I customized the ComboBox in `src/CustomizedDemo.tsx` only. No other existing file changed and I added no new files. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass. I also measured the six `custom-*` cases in the built page, and the sizes, positions and colors match what you asked for.

1. **Container:** `CustomizedDemo` now wraps the ComboBox in a full-width `<div class="@container w-full">`. All size changes follow that container's width:
   - **Below 480px:** the ComboBox fills the container (400px in the 400 box).
   - **480px and up:** it is 320px wide.
   - **640px and up:** it switches to two columns: the label on the left, 12px from the field and centered on it, and the field in a fixed 320px column. The description or error message sits under the field.
2. **Field:** a pill with a 2px border, still 40px tall. Hovered, its border is `accent`. Invalid and disabled fields keep their own border when hovered, because the existing state order still applies.
3. **Button:** round.
4. **Accent colors:** the ComboBox's outer element sets `accent`, `accent-soft` and `focus` to the `brand`, `brand-soft` and `brand-focus` values. The popover renders inside that element, so the list gets the brand colors too. No other ComboBox on the page is affected.
5. **Popover:** 14px corner radius.
6. **Selected option:**
   - **Background:** `accent-soft`.
   - **Focused or hovered:** still the `hover` background, because I added rules for that combination that win over the selected background.
   - **Label:** stays at weight 400.

   In `open-custom.png`, Svelte shows the `hover` background rather than `accent-soft` because the selected option has focus when the list opens, which is what you asked for.

Any `className` or `classNames` passed to `CustomizedDemo` are still applied on top of these styles.
