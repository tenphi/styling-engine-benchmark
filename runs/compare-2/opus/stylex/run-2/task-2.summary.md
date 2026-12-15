I customized the ComboBox in `src/CustomizedDemo.tsx` only, using its `styles` and `theme` props. No other file changed. `pnpm build`, `pnpm typecheck` and `pnpm lint` all pass with no warnings, and `pnpm screenshot` ran. The page and the open custom list in the screenshots look right.

- **Container:** `CustomizedDemo` now wraps the ComboBox in a full-width div with `container-type: inline-size`. Under 480px the ComboBox fills the container, and from 480px it is 320px wide. From 640px the root becomes a two-column grid: the label is on the left, 12px from the field and centered on it, and the field stays 320px. A description or error message would go under the field, in the field's column.
- **Field:** a pill with a 2px border, still 40px tall. Hovered, its border is `accent`, except when the field is invalid or disabled.
- **Button:** round.
- **Accent colors:** a theme gives `accent`, `accent-soft` and `focus` the `brand`, `brand-soft` and `brand-focus` values. Only the customized ComboBox and its popover get it, so every other ComboBox on the page is unchanged.
- **Popover:** corner radius 14px.
- **Selected option:** `accent-soft` background and a weight-400 label. A focused or hovered option still gets the `hover` background, selected or not. A disabled option stays transparent.

The 480px rule stops just below 640px so the two width rules never apply at the same time. That way, which one wins doesn't depend on the order of the generated CSS.

The screenshots don't show the 480px rule at work. The 400px box falls under it, and every other box is 560 or 720px wide.
