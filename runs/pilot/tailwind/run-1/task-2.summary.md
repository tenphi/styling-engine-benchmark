I customized the ComboBox in `src/CustomizedDemo.tsx` only, using the `className` and `classNames` props the ComboBox already has. No other file changed. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` saved new screenshots. I looked at them, and the 400, 560 and 720 boxes, the brand colors and the open list all match the brief. I didn't measure sizes or try hover and keyboard states in a browser; I checked those rules in the built CSS instead.

**One thing to know first:** the base ComboBox has a bug. Its option uses `focused:bg-hover`, but the Tailwind plugin calls that variant `focus:`, so the class produces no CSS. As a result, an option highlighted with the keyboard gets no `hover` background in any ComboBox on the page. I couldn't touch `ComboBox.tsx`, so I used `focus:` in the customized option only. All the other ComboBoxes still have the bug; the fix there is to rename the variant in `ComboBox.tsx`.

What I changed:

1. **Container:** `CustomizedDemo` now wraps the ComboBox in a full-width `@container` div.
   - Under 480px the ComboBox fills the container.
   - From 480px it is 320px wide.
   - From 640px it switches to a two-column grid: the label is on the left, 12px from the field and vertically centered on it. The field stays 320px, and the description or error sits under the field.
2. **Field:** `rounded-full`, `border-2`, still `h-10` tall, and `hover:border-accent`. The invalid and disabled borders still win on hover, because the original component marks them `!important`.
3. **Button:** `rounded-full`.
4. **Accent colors:** the wrapper and the popover set `accent`, `accent-soft` and `focus` to the brand values. The popover needs its own copy because it renders outside the wrapper, at the end of the page. Every other ComboBox keeps the original colors.
5. **Popover:** corner radius 14px.
6. **Selected option:** background `accent-soft` and label weight 400. Focused or hovered options get the `hover` background whether selected or not, and disabled options stay transparent.

If someone passes their own `className` or `classNames` to `CustomizedDemo`, they are merged over these.
