I customized the ComboBox in `src/CustomizedDemo.tsx` only, using the `css` and `*Css` props the ComboBox already has. No other file changed. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` saved all three screenshots. The page screenshot shows the full-width field at 400, the 320px field at 560, the label to the left at 720, and the invalid and disabled pills. Hover was not tested in a browser; I only checked that the generated CSS has the hover rule.

1. **Container.** `CustomizedDemo` now renders a wrapper `div` built with Panda's `cq` pattern: full width, `container-type: inline-size`. The ComboBox inside follows the container's width:
   - Narrower than 480px: as wide as the container.
   - 480px and wider: 320px.
   - 640px and wider: the root becomes a two-column grid. The label is on the left, 12px from the field and vertically centered on it. The field stays 320px, and any description or error sits under the field.
2. **Field.** A pill with a 2px border, still 40px tall in total. Hovered, the border turns `accent`. Invalid and disabled fields are left out of that hover rule, so they keep their `danger` and `border` colors.
3. **Button.** Round.
4. **Accent colors.** I point `--colors-accent`, `--colors-accent-soft` and `--colors-focus` at the `brand`, `brand-soft` and `brand-focus` tokens. This is set on the ComboBox root and on the popover, because the popover renders in a portal outside the root. The other ComboBoxes on the page keep the original colors.
5. **Popover.** Corner radius 14px.
6. **Selected option.** Background `accent-soft` and label weight 400. The `accent-soft` background only applies when the option is not hovered, focused or disabled, so a focused or hovered option still shows `hover`. In the open-list screenshot, the selected option has the green checkmark at weight 400 and the field has the green focus ring.
