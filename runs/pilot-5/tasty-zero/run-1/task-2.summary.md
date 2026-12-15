I customized the ComboBox in `src/CustomizedDemo.tsx` only, using the style and token props the ComboBox already offers. No other file changed. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass with no problems. `pnpm screenshot` saved its three screenshots, and in them the layout at 400, 560 and 720px matches the spec, as do the green border and ring on the open field and the selected option's checkmark.

1. **Container:** `CustomizedDemo` now wraps the ComboBox in a `div` that fills its parent's width and is a size container. All the size rules below follow that container's width:
   - Narrower than 480px: the ComboBox fills the container.
   - 480px and wider: it is 320px wide.
   - 640px and wider: the label sits to the left of the field, 12px from it and vertically centered. The field stays 320px, and the help or error text sits under the field.
2. **Field:** a pill with a 2px border, still 40px tall. Hovered, its border is `accent`. Invalid and disabled fields keep their own border when hovered.
3. **Button:** round.
4. **Accent colors:** `accent`, `accent-soft` and `focus` take the `brand` values in the field and in the popover. The other ComboBoxes on the page keep the original colors.
5. **Popover:** 14px corner radius.
6. **Selected option:** `accent-soft` background and a weight 400 label. Focused or hovered options still get the `hover` background.

Two things are worth knowing:
- **Not visible in the screenshots:** the selected option's `accent-soft` background and the hover border. The open-list screenshot shows the selected option while it has focus, so it has the `hover` background. I confirmed both rules in the generated CSS instead.
- **Small size:** the popover's 14px radius applies to both sizes; the task gave no small-size value.
