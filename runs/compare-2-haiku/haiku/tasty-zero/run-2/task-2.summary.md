The customized cases in the screenshot match the spec: the 400px box fills its container, the 560px box gives a 320px field, and at 720px the label sits to the left of a 320px field. The field is a pill, the button is round, and the focused selected option shows the hover fill. I haven't measured the 40px total height, so that one is unverified.

## Summary

I changed only `src/CustomizedDemo.tsx`. No other existing file changed. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass.

What it does, using the `styles` prop and `tastyStatic(base, overrides)` on the existing parts:

- **Container:** a wrapper `div` with `width: 100%` and `container-type: inline-size`. The root uses container queries: `100%` below 480px, 320px from 480px, and from 640px a two-column grid with the label left of the field, 12px gap, vertically centered.
- **Field:** `radius: 5x` (40px, clamped to a pill), a 2px border, hovered border `accent`. Invalid and disabled keep their borders when hovered, because their keys come later in the state map.
- **Button:** `radius: 50%`.
- **Accent tokens:** `#accent`, `#accent-soft` and `#focus` are redefined as `#brand`, `#brand-soft` and `#brand-focus` in the `tokens` part, which applies to the root and the popover only.
- **Popover:** `radius: 1.75x` (14px).
- **Selected option:** `accent-soft` fill, and the label stays at weight 400. Hover and focus come after `selected` in the state map, so they still win.

Decisions to check:

- **Width at 640px and up:** I read "the field stays 320px wide" as the field width, so the whole ComboBox grows to label + 12px + 320px there. If you meant the whole ComboBox to stay 320px, the label would have to shrink the field.
- **Sizes:** the 14px popover radius and the pill and round button apply to both sizes. The small field keeps its 32px height; it is still a pill because the radius is clamped.
- **Lint exception:** one `tasty/no-style-spread` disable comment on the `styles` merge in `CustomizedDemo`. The spread is a shallow replacement of whole parts, which is what `ComboBox`'s `styles` prop does by design.
