I styled the ComboBox in `src/ComboBox.tsx` with Tasty, following `SPEC.md`. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` saved its images. I looked at `page.png` and `open.png` and they look right. I did not measure pixel sizes in the browser, and I did not run the hover, pressed, popover-opens-above, animation or reduced-motion states.

I read two spec lines this way:
- The 12px (small: 10px) gap from the field's border to the input text is measured from the border's inner edge.
- The popover's 150ms/100ms open and close timing and its 4px slide sit in the popover's styles. The `exiting` transition uses a new `$exit-duration` token.

To support the styles I also edited `src/tasty-setup.ts` and `tasty.config.ts`. They add two presets (`default`, `caption`), a `@reduced-motion` state, and the `$transition` (150ms) and `$exit-duration` (100ms) tokens.

## How to customize it

Each part is a Tasty component, so every part has a style prop on `ComboBox`.

- **Parts:**
  - `styles` styles the root.
  - `labelStyles`, `fieldStyles`, `inputStyles`, `buttonStyles` and `iconStyles` style the label, field, input, button and icon.
  - `descriptionStyles`, `errorStyles`, `popoverStyles`, `listboxStyles`, `optionStyles`, `checkStyles` and `optionLabelStyles` style the rest.
- **One state:** a state map without `''` merges into the part's existing states. For example, `fieldStyles={{ border: { hovered: '1bw solid #accent' } }}` changes only the hovered border.
- **Wrapping:** `tasty(ComboBox, { fieldStyles: … })` works too.
- **Color tokens:** the `tokens` prop sets them for one ComboBox, for example `tokens={{ '#field': '#white', '#accent': '#brand' }}`. It is applied to the root and to the popover, because the popover renders in a portal.
- **Size and state:** the `size` prop reaches the sized parts as `size=small` in their state maps. The icon, check and option label read the state of the part that contains them, for example `@parent(open)` or `@parent(selected)`.
