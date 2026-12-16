The ComboBox is now styled with Tasty to the spec. Typecheck, lint, `tasty:config-sync`, `pnpm build` and `pnpm screenshot` all pass.

**What changed**
- **`src/ComboBox.tsx`**: every visible part is styled. Root, field, input, button, popover, list and option are `tasty()` components. Label, description, error, chevron, checkmark and option label are sub-elements of their owners. All `data-part` attributes are kept, and `offset` and `maxHeight` are unchanged.
- **`src/tasty-setup.ts`**: adds two text presets (`body` 14/20/400, `caption` 12/16/400, both with a 600 bold weight) and seven duration tokens. Each duration is 150ms, or 100ms for the popover's close, and becomes 0s under `prefers-reduced-motion`.
- **`tasty.config.ts`**: lists the new token names so `tasty:config-sync` passes.
- The props type now omits `className` and `style`, since Tasty owns them. Nothing else in the props changed.

**How a user customizes it**
- **Root and its sub-elements:** `styles={{ width: '40x', Label: { color: '#accent' } }}`. `Label`, `Description` and `Error` are reached through `styles`.
- **Parts with their own states:** `fieldStyles`, `inputStyles`, `buttonStyles`, `popoverStyles`, `listboxStyles`, `optionStyles`. The chevron is `buttonStyles={{ Icon: {...} }}`. The checkmark and option label are `optionStyles={{ Check: {...}, OptionLabel: {...} }}`. The placeholder is `fieldStyles={{ Input: {...} }}`.
- **One state:** a map without `''` adds to the part's states, e.g. `fieldStyles={{ border: { hovered: '1bw solid #accent' } }}`.
- **Color tokens for one ComboBox:** `tokens={{ '#accent': '#danger' }}`. The popover gets the same tokens.
- **Whole-class override:** `tasty(ComboBox, { fieldStyles: {...} })` also works, since every `*Styles` prop is merged.

**Verified and not verified**
- Verified by screenshot: the default, invalid, disabled and open-list states look right, and the checkmark and selected label show.
- Not verified visually: hover, focus ring and the 180° chevron turn. These are written from the spec and the Tasty docs but I didn't capture them.
- I hit one real bug: `border: false` emits no CSS, so the browser's default input and button borders showed. I changed those to `border: '0'`, and the screenshot confirms the fix.
