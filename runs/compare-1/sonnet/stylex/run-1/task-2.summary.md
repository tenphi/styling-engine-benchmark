I customized the ComboBox in `src/CustomizedDemo.tsx` only. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass. I looked at `page.png` and `open-custom.png` from `pnpm screenshot`, but I didn't measure sizes or hover states in a browser.

- **Container:** `CustomizedDemo` wraps the ComboBox in a `div` with `width: 100%` and `container-type: inline-size`. The ComboBox's root is styled through `styles.root` using `@container` queries:
  - **Under 480px:** the ComboBox is 100% wide.
  - **480px and up:** it is 320px wide.
  - **640px and up:** the root becomes a two-column grid, `auto 320px`, with a 12px gap. The label sits in column 1 and is vertically centered on the field, which is in column 2. The description and error text go under the field in column 2.
- **Field:** a pill with a 9999px radius and a 2px border, still 40px tall because the page sets `box-sizing: border-box`. Hovering gives an `accent` border, except when the field is invalid or disabled.
- **Button:** a 9999px radius.
- **Accent colors:** `stylex.createTheme(colors, …)` maps `accent`, `accentSoft` and `focus` to `brand`, `brandSoft` and `brandFocus`. It is passed through the ComboBox's `theme` prop, which applies it to the root and the popover. Other ComboBoxes on the page keep the original values.
- **Popover:** a 14px radius.
- **Selected option:** it gets the `accentSoft` background and a label weight of 400. A focused or hovered option gets the `hover` background instead, selected or not. A disabled option keeps its transparent background.

The ComboBox's own `styles` and `theme` props did all of this, so `ComboBox.tsx` and the other existing files are unchanged.
