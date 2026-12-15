The ComboBox in `src/ComboBox.tsx` is now styled with Tasty to match `SPEC.md`. `pnpm build`, `pnpm typecheck`, `pnpm lint`, `tasty-lint:check` and `tasty:config-sync` all pass. I looked at the page and open-list screenshots and they match the spec, but I did not measure sizes or check the open/close animation.

Besides `src/ComboBox.tsx`, I edited `src/tasty-setup.ts` and `tasty.config.ts`:
- **`@reduced-motion` alias:** a new state alias for `prefers-reduced-motion: reduce`.
- **Presets:** two text presets, `default` (14/20) and `caption` (12/16).
- **`$transition` token:** set to 150ms, and 0s under reduced motion.

**How to customize it**
- **Root styles:** the `styles` prop takes Tasty styles for the root.
- **Part styles:** each part has its own prop: `labelStyles`, `fieldStyles`, `inputStyles`, `buttonStyles`, `iconStyles`, `descriptionStyles`, `errorStyles`, `popoverStyles`, `listboxStyles`, `optionStyles`, `checkStyles` and `optionLabelStyles`.
- **Single states:** a state map without a `''` key merges into the default one. For example, `fieldStyles={{ border: { hovered: '1bw #brand' } }}` changes only the hovered field border.
- **Color tokens:** the `tokens` prop sets values for one ComboBox, e.g. `tokens={{ '#accent': '#brand' }}`. It is applied to the root and to the popover, which renders in a portal.
- **Reusable variants:** `tasty(ComboBox, { fieldStyles, popoverStyles, tokens, … })` merges the same options into a new component.

I removed `className` and `style` from the props type, because Tasty owns both on its components. `src/App.tsx` doesn't pass either, and typecheck passes.
