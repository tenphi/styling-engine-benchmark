I customized the ComboBox only in `src/CustomizedDemo.tsx`, through the existing `styles` and `tokens` props. `src/ComboBox.tsx` and the other existing files are untouched. `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` ran clean. I ran `pnpm build` once earlier, before two small lint fixes. It passed then, but I didn't run it separately afterwards. I only looked at `page.png`, not at the open-list screenshots, so the popover and selected-option styling is untested visually.

- **Container:** `CustomizedDemo` now renders a wrapper `div` with `width: 100%` and `container-type: inline-size`, around the ComboBox.
- **Widths:** the root uses `@container` queries on that wrapper.
  - **Below 480px:** the ComboBox fills the container.
  - **From 480px:** it is 320px wide.
  - **From 640px:** the root becomes a grid with columns `auto 320px` and a 12px gap. The label sits left of the field, vertically centered, and the description and error stay under the field.
- **Field:** 2px border, fully rounded (`9999px`), still 40px tall. Its hover border is `accent`. The invalid and disabled hover rules in the base recipe still win.
- **Button:** `9999px` radius.
- **Accent colors:** `tokens` overrides `--colors-accent`, `--colors-accent-soft` and `--colors-focus` with `brand`, `brand-soft` and `brand-focus`. The ComboBox applies them to the root and the popover, so other ComboBoxes keep the originals.
- **Popover:** 14px radius.
- **Selected option:** background `accent-soft` and weight 400. A hovered or focused selected option keeps the `hover` background. A disabled selected option stays transparent, as `SPEC.md` says.

`size="small"` also gets the pill field, round button and 14px popover radius, since the overrides apply to both sizes.
