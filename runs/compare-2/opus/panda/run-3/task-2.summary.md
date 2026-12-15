I only changed `src/CustomizedDemo.tsx`, using the props the ComboBox already has (`css` and the `<slot>Css` props). `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass. I also checked the result in a browser with Playwright, using a throwaway script that I deleted afterwards.

- **Container:** the ComboBox is wrapped in a `div` that is 100% wide and a size container, using Panda's `cq` pattern. The sizes use `@container` queries:
  - **Under 480px:** the ComboBox fills the container (400px in the 400px box).
  - **480px and up:** it is 320px wide.
  - **640px and up:** the root becomes a grid. The label sits on the left, 12px from the field and vertically centered on it, and the field stays 320px. A description or error message would go in the field's column.
- **Field:** pill shape (`9999px` radius), 2px border, still 40px tall. Hovered, the border turns `accent`, but the hover rule skips invalid and disabled fields. Measured: hovered default field is brand green, hovered invalid keeps `danger`, hovered disabled keeps `border`.
- **Button:** round.
- **Accent colors:** `--colors-accent`, `--colors-accent-soft` and `--colors-focus` point to `brand`, `brand-soft` and `brand-focus`. This is set on the root and again on the popover, because the popover is rendered outside the root. The other ComboBoxes on the page keep the original colors.
- **Popover:** 14px corner radius.
- **Selected option:** background `accent-soft` (now brand-soft) and label weight 400. A focused or hovered option still gets `hover`, selected or not. Measured: selected and idle is brand-soft, selected and focused is `hover`.

Everything else still follows `SPEC.md`.
