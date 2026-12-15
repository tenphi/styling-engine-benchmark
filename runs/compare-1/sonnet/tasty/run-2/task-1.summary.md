The ComboBox is now styled with Tasty to match `SPEC.md`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `tasty:config-sync` all pass, and `pnpm screenshot` saved its images.

I only looked at two of the screenshots, `page.png` and `open.png`, not `open-custom.png`. Those two look right: sizes, invalid and disabled fields, and the open list with the selected checkmark and the rotated chevron. I did not check hover, press, the opening/closing animation, the top placement or reduced motion in a browser.

I also added to the Tasty setup, since the spec's values weren't there: two typography presets (`default`, `caption`), a 150ms `$transition` and a 100ms `$close-transition`, and a `@reduced-motion` state. Both `src/tasty-setup.ts` and `tasty.config.ts` list them. I also removed `className` and `style` from `ComboBoxProps`, because Tasty now owns them; `pnpm typecheck` still passes with the demo and gallery.

## How to customize it

Each part is its own `tasty()` component with a matching `*Styles` prop on `ComboBox`.

- **Props:**
  - `styles` — the root.
  - `labelStyles`, `fieldStyles`, `inputStyles`, `buttonStyles`, `iconStyles`, `descriptionStyles`, `errorStyles` — the parts above the popover.
  - `popoverStyles`, `listboxStyles`, `optionStyles`, `checkStyles`, `optionLabelStyles` — the popover and its list.
- **Wrapping:** `tasty(ComboBox, { fieldStyles: {…}, tokens: {…} })` merges your styles with the defaults.
- **One state:** a state map without a `''` key changes only the states you list. For example, `fieldStyles: { border: { hovered: '1bw solid #brand' } }` changes just the hover border.
- **Tokens:** the `tokens` prop, for example `tokens={{ '#accent': '#brand' }}`, changes the color tokens for that one ComboBox. It is also passed to the popover, which renders in a portal.
