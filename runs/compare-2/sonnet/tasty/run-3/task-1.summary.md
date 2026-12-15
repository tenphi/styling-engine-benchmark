The ComboBox in `src/ComboBox.tsx` is now styled with Tasty to match `SPEC.md`. `pnpm typecheck`, `pnpm lint`, `pnpm build` and `tasty:config-sync` pass, and `pnpm screenshot` ran. I looked at `page.png` and `open.png`, and they match the spec at a glance. I did not measure pixel sizes, check the hover, focus-ring and open/close animations, or view `open-custom.png`.

**Two choices to check**
- **Button pressed state:** React Aria marks the button as pressed whenever the list is open. I used `:active` for the pressed background so an open list doesn't look pressed. This means keyboard presses don't show the pressed fill.
- **`src/tasty-setup.ts` and `tasty.config.ts`:** I changed both. I added the `@reduced-motion` state, the `body` and `caption` text presets, and a `$transition` of 150ms.

**How to customize it**
Every customization works without editing `src/ComboBox.tsx`. Wrap the component with `tasty(ComboBox, {...})`, or pass the props below directly to `<ComboBox>`.

| Prop | What it styles |
| --- | --- |
| `styles` | The root. Its sub-elements are `Label`, `Description` and `Error`. |
| `fieldStyles` | The field. |
| `inputStyles` | The input. |
| `buttonStyles` | The button. Its sub-element is `Icon`. |
| `popoverStyles` | The popover. |
| `listBoxStyles` | The list. |
| `optionStyles` | An option. Its sub-elements are `Check` and `OptionLabel`. |
| `tokens` | Color token values, such as `{ '#field': ... }`, for that one ComboBox and its popover. |

Styles you pass merge into the defaults. A state map without a `''` key changes only the states you list. For example, `fieldStyles={{ border: { hovered: '1bw #accent' } }}` changes only the hovered border.
