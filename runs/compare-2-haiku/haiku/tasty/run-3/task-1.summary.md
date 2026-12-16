The ComboBox is now styled with Tasty. `pnpm build`, `pnpm typecheck`, `pnpm lint` and the Tasty lint check all pass, and `pnpm screenshot` saved the three images. I checked the closed states and the open list in the screenshots. I did not check hover, focus, or the transitions in a browser, and I did not test a customized ComboBox.

**Files changed**
- `src/ComboBox.tsx`: rewritten with Tasty. Props, `offset`, `maxHeight` and every `data-part` are kept, and each part also gets a `data-element` key.
- `src/tasty-setup.ts`: adds three text presets (`combobox-label`, `combobox-description`, `combobox-text`) and two duration tokens, `$transition` (150ms) and `$exit-transition` (100ms). Both turn off under `prefers-reduced-motion`.
- `tasty.config.ts`: lists the new tokens and presets, and `tasty:config-sync` reports in sync.

The spec's font sizes and durations needed those config names. The forbidden list doesn't cover them, but they are project-wide definitions, so say if you'd rather keep them elsewhere.

**How a user customizes it**
- `styles`: the root, plus its label, description and error (keys `Label`, `Description`, `Error`).
- `fieldStyles`, `inputStyles`, `buttonStyles`, `popoverStyles`, `listboxStyles`, `optionStyles`: each of those parts. The icon is `buttonStyles.Icon`, and the checkmark and option label are `optionStyles.Check` and `optionStyles.OptionLabel`.
- `tokens`: color token values for this ComboBox only. It goes to the root and the popover, because the popover renders in a portal.
- A state is customized by giving a state map without `''`. For example, the field's hovered border is `fieldStyles={{ border: { hovered: '1bw #danger' } }}`.
- `tasty(ComboBox, { … })` takes the same options and merges them, so no edit to `ComboBox.tsx` is needed.

**Fixes made after the first screenshots**
- `border: false` and `outline: false` emit no CSS, so the browser's default input and button outline stayed. They are now `0`.
- The field's `gap` only worked with `flow: 'row'`, which I added to the field and to the option.
- The input's intrinsic width pushed the button past the field's right border. It now starts at `width: 0` and grows.
