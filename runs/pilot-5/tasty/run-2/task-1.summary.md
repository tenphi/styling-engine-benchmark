The ComboBox is now styled with Tasty to match `SPEC.md`, and you can restyle it from outside without editing `src/ComboBox.tsx`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass.

I also measured it in the browser at both sizes: heights, corner radii, padding, borders and focus rings for each field state, popover position, flipping above the field, scrolling, option states and the chevron turning. Everything matched the spec. A throwaway file that customized the root and every part with `tasty(ComboBox, …)` passed the type check; I deleted it afterwards.

## How a user customizes the ComboBox

They wrap it with `tasty(ComboBox, …)` (or pass the same props on one instance):

```tsx
const BrandComboBox = tasty(ComboBox, {
  styles: { width: '100%', Label: { color: '#brand' } },  // root, Label, Description, Error
  fieldStyles: { border: { hovered: '1bw #brand' } },     // only the hovered border changes
  inputStyles: { Placeholder: { color: '#text' } },       // input and its placeholder
  buttonStyles: { Icon: { color: '#brand' } },            // button and chevron
  popoverStyles: { radius: '2x' },
  listBoxStyles: { gap: '.5x' },
  optionStyles: { Check: { color: '#brand' }, Label: { color: '#brand' } },
  tokens: { '#accent': '#brand', '#focus': '#brand-focus' },
});
```

- **Root, label, description, error:** `styles`, with the keys `Label`, `Description` and `Error` for those three parts.
- **Other parts:** each has its own prop — `fieldStyles`, `inputStyles` (plus `Placeholder`), `buttonStyles` (plus `Icon`), `popoverStyles`, `listBoxStyles`, and `optionStyles` (plus `Check` and `Label` for the option text).
- **One state only:** write a state map without a `''` key, like `{ hovered: … }` above. It merges into the part's existing states, so only that state changes.
- **Colors for one ComboBox:** `tokens` is applied to the root and to the popover, which renders outside it. Overriding `#accent` changes that ComboBox and its list only.

## What changed

- **`src/ComboBox.tsx`:** each part is now a Tasty component, and every `data-part`, `offset` and `maxHeight` is unchanged. The props interface now leaves out `className` and `style`, because Tasty manages those on its components.
- **`src/tasty-setup.ts`:** I added two text styles (`t2` for 14/20 text, `t3` for 12/16 text), a `@reduced-motion` state, and two timing values: `$transition` at 150ms and `$exit-transition` at 100ms. Both drop to 0s when the user prefers reduced motion.
  - **Side effect:** `$transition` is Tasty's default timing for every transition, so any other Tasty component in the app would also use 150ms.
- **`tasty.config.ts`:** lists the new names; Tasty's `config-sync` check reports it in sync.

While the list is open, the chevron button keeps the `pressed` background. That's because React Aria marks the button as pressed whenever the list is open.
