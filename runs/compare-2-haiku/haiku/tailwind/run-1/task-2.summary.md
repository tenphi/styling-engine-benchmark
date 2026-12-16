I customized `CustomizedDemo` as specified. `src/ComboBox.tsx` and the other existing files are untouched; I added one new stylesheet, `src/CustomizedDemo.css`.

**What changed**

- **`src/CustomizedDemo.tsx`**
  - The outermost element is a `@container` wrapper, `w-full`, so it is a size container.
  - The wrapper maps `--color-accent`, `--color-accent-soft` and `--color-focus` to the brand values. That reaches the field and the popover, and no other ComboBox.
  - The root's `className` uses Tailwind container variants:
    - Full width of the container below 480px.
    - `w-80` from 480px.
    - From 640px, a grid with the label in an `auto` column, a 12px gap, and the field in a 320px column, with the label vertically centered.
- **`src/CustomizedDemo.css`** (new, imported by the demo): scoped to `.customized-combobox` and unlayered, so it overrides the part utilities.
  - Field: pill (`rounded-full`), 2px border, still 40px tall.
  - Field hovered: border `accent`, unless the field is focused, invalid or disabled.
  - Description and error: placed in the field's column for the label-left layout.
  - Button: round.
  - Popover: 14px radius.
  - Selected option: `accent-soft` background and weight 400. A focused or hovered option gets the `hover` background, selected or not. Disabled options stay transparent.

**Checks**

- `pnpm build`, `pnpm typecheck` and `pnpm screenshot` pass.
- `pnpm lint` reports 8 warnings, all in the unchanged `src/ComboBox.tsx`, the same as before my change.
- In the browser: the customized ComboBox is 400, 320 and 320px wide in the 400, 560 and 720px boxes, and the label sits 12px left of the 320px field at 720px. The field is 40px tall with a 2px border and a fully round radius. The hovered border computes to the brand green.

**Not verified**

- I checked the selected option's background and weight only in the screenshot, not by computed style.
- The description and error placement under the field at 640px+ is in the CSS, but no gallery case shows a description there.
