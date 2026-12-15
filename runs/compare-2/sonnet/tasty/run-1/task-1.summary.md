The ComboBox in `src/ComboBox.tsx` is now styled with Tasty to match `SPEC.md`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `tasty-lint:check` all pass, and `pnpm screenshot` ran.

I looked at the page and open-list screenshots. The sizes, the invalid and disabled looks, the checkmark, the rotated chevron and the popover all look right. I didn't open the `many-items`, flip-above or reduced-motion cases, so I haven't checked list scrolling, the opening and closing animation, or the placement-top slide.

I also edited `src/tasty-setup.ts` and `tasty.config.ts`. They now define:
- the `body` and `caption` text presets
- a `@reduced-motion` state
- the `$transition` (150ms) and `$exit-transition` (100ms) tokens, both set to 0s under reduced motion

`tasty:config-sync` reports them in sync.

**How to customize it**

Every customization goes through Tasty's own props, with no edits to `src/ComboBox.tsx`. Each `*Styles` prop is a Tasty `Styles` object, and a state map without a `''` key merges into the default states instead of replacing them.

- **Root:** `styles`. It includes the `Label`, `Description` and `Error` sub-elements, for example `styles={{ width: '40x', Label: { color: '#brand' } }}`.
- **Parts that are their own components:** `fieldStyles`, `inputStyles`, `buttonStyles`, `popoverStyles`, `listboxStyles` and `optionStyles`.
- **Sub-elements of those parts:**
  - `Placeholder` in `inputStyles`
  - `Icon` in `buttonStyles`
  - `Check` and `OptionLabel` in `optionStyles`
- **One state of a part:** for example `fieldStyles={{ border: { hovered: '1bw #brand' } }}` changes only the hovered border.
- **Color tokens for one ComboBox:** `tokens={{ '#field': '#brand-soft' }}`. The popover gets the same tokens, so they reach it even though it renders in a portal.

Sizing and states are driven by `size`, React Aria's `data-*` states and the root's `data-open`, so no on/off look props were added. All `data-part` attributes are on the same elements as before. I also added `data-element` next to them so the sub-element keys match.

I removed `className` and `style` from `ComboBoxProps`, because Tasty owns them on its components.
