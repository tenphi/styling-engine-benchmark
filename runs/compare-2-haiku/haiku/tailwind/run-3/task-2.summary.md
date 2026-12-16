I changed only `src/CustomizedDemo.tsx`. `pnpm typecheck`, `pnpm lint`, `pnpm build` and `pnpm screenshot` all pass. I checked the layout in the screenshots, but I did not confirm the selected-option background in a browser.

**What changed**

- **Container:** the wrapper is `@container w-full`. The ComboBox root is full width below 480px, 320px from 480px, and switches to a grid from 640px with the label on the left, 12px away, vertically centered on the field. The description and error sit under the field in that layout.
- **Field:** `rounded-full`, `border-2`, and 2px less padding on each side so the text stays 12px and the button 4px from the border's inner edge. Hovered it is `accent`, except when invalid or disabled.
- **Button:** `rounded-full`.
- **Accent colors:** `accent`, `accent-soft` and `focus` are set to the brand values on the root and on the popover, since the popover is portaled. Other ComboBoxes are untouched.
- **Popover:** `rounded-[14px]`.
- **Selected option:** `accent-soft` background, unless the option is focused, hovered or disabled. The selected label is weight 400.

**Choices I made**

- The root is `w-fit` at 640px and wider, because the spec gives the field's width but not the root's, and the label plus the field add up to more than 320px.
- I also gave the `size="small"` case a pill field and button, since the prop still exists on `CustomizedDemo`. The gallery never uses it.
- `CustomizedDemo` merges any `classNames` it receives over its own, so callers can still override parts.

**Not verified**

- The selected option's `accent-soft` background. My browser check never found the options, so the computed values are unconfirmed. The screenshots don't show it either, because the selected option is also keyboard-focused there.
