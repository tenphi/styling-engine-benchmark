I changed only `src/CustomizedDemo.tsx`. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` ran. I also measured the rendered page in a browser, and the results match what you asked for.

**What I changed:**
- **Container:** `CustomizedDemo` now wraps the ComboBox in a `<div className="@container w-full">`. All sizes use container queries, so they follow the box's width, not the viewport's:
  - **Under 480px:** full width (400px in the 400 box).
  - **480px and up:** 320px wide.
  - **640px and up:** the root becomes a two-column grid. The label is on the left, 12px from the field and vertically centered on it. The field stays 320px, and the description or error message sits under the field.
- **Field:** `rounded-full border-2`, still 40px tall in total. Hovered, the border is `accent`. Invalid and disabled fields keep their border on hover because the component's stronger state rules still win.
- **Button:** `rounded-full`.
- **Accent colors:** the field and the popover set `--color-accent`, `--color-accent-soft` and `--color-focus` to the brand tokens. The popover needs its own setting because it is rendered outside the ComboBox. The other ComboBoxes on the page keep the original colors, and the brand colors still follow dark mode and high contrast.
- **Popover:** `rounded-[14px]`.
- **Selected option:** background `accent-soft`, label weight 400. A focused or hovered option still gets the `hover` background, selected or not.

`CustomizedDemo` still accepts a caller's `className` and `classNames`. Each one is merged after the customization with `tailwind-merge`, so a caller's class wins where they conflict.

**What I checked in the browser:**
- **Widths:** 400 / 320 / 320 in the 400, 560 and 720 boxes.
- **Label at 720:** 12px from the field and centered on it.
- **Field:** 2px border; hover gives the brand color, or keeps the danger and disabled borders.
- **Focus:** brand border and ring.
- **Popover:** 14px corners, 320px wide.
- **Options:** the selected one has the brand-soft background, the focused one the `hover` fill, and labels are weight 400.
