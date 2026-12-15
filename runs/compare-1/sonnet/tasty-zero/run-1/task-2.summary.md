`CustomizedDemo` is customized as asked. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass. `pnpm screenshot` ran and I looked at the open-list screenshot of the selected customized case. It shows a pill field, a round button, the green accent and the selected option's fill. I did not look at the 560 and 720px boxes or the invalid and disabled cases. I only read the generated CSS for the container-query and field-border rules.

I changed only `src/CustomizedDemo.tsx`. It uses the ComboBox's `classNames` and `tokens` props, with styles built by extending the exported ComboBox styles in `tastyStatic`.

- **Container:** the outermost `div` is 100% wide with `container-type: inline-size`.
  - **Under 480px:** the ComboBox is 100% wide.
  - **480px and wider:** the ComboBox is 320px wide.
  - **640px and wider:** the root becomes a two-column grid (`auto 320px`) with a 12px column gap. The label sits in the first column, centered vertically on the field, and the field stays 320px wide.
- **Field:** the radius is `10x` (80px), well over half the 40px height. The border is 2px, and the 40px total height is unchanged. Hover gives an `accent` border. Invalid and disabled fields keep their own border colors when hovered.
- **Button:** the radius is `round`.
- **Accent colors:** `accent`, `accent-soft` and `focus` are set to `brand`, `brand-soft` and `brand-focus`, in the field and in the popover. Other ComboBoxes keep the original values.
- **Popover:** the corner radius is 14px, written as `1.75x` because the Tasty rules ask for units rather than `px`.
- **Selected option:** the background is `accent-soft` and the label stays at weight 400. A focused or hovered option still gets the `hover` background, selected or not.
