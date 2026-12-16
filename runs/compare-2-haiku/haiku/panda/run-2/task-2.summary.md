The customized ComboBox is done. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm format --check` all pass with no warnings, and `pnpm screenshot` ran. I changed only `src/CustomizedDemo.tsx`.

What changed:

- **Container:** a wrapper `div` fills the parent's width and has `containerType: 'inline-size'`. The root is full width below 480px, 320px from 480px, and from 640px it becomes a two-column grid with the label on the left, 12px from the 320px field.
- **Field:** `borderRadius: 9999px` (a pill), a 2px border, and height left at 40px. Hovered, the border is `accent` unless the field is invalid or disabled.
- **Button:** `borderRadius: 9999px`.
- **Accent tokens:** the customized class sets `--colors-accent`, `--colors-accent-soft` and `--colors-focus` to `token(colors.brand)`, `token(colors.brand-soft)` and `token(colors.brand-focus)`. It goes on the root and the portaled popover, so only this ComboBox changes.
- **Popover:** `borderRadius: 14px`.
- **Selected option:** background `accent-soft`, and the label weight is 400. Focused or hovered options get the `hover` background, selected or not.

Decisions you may want to check:

- At 640px and wider the root width is `max-content` (label + 12px + 320px), so the ComboBox is wider than 320px there. I read "the field stays 320px wide" as the field's width, not the root's.
- The description and error sit under the field, in the second grid column.
- The rules are scoped to `[data-part="root"]` and `[data-part="popover"]` so the shared class doesn't stretch the popover.

Two things I found along the way:

- Panda's lint heuristic flagged overlapping rules. I restructured the styles to clear the warnings, and gave the selected option's background a `:where()` so it doesn't tie with the hover rule.
- The recipe's selected-label rule (weight 600) appeared later in the stylesheet at the same specificity, so my weight-400 rule lost. Raising its specificity fixed it. A computed-style check on the built page now reports weight 400 and a `brand-soft`-coloured background for the selected option.

I checked the screenshots by eye: the 400/560/720 widths, the pill shapes, the side label at 720 and the invalid state all look right. I did not check the hovered border visually.
