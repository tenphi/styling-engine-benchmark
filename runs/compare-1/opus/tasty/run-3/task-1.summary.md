The ComboBox is now styled with Tasty to match `SPEC.md`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass.

I also loaded the built page in a browser and measured it. Sizes, gaps, corner radii, popover position and width, the 32px label start in options, scrolling at 280px and opening above the field all match the spec in both sizes. A sample `tasty(ComboBox, …)` extension type-checks and lints cleanly.

**What changed**
- **`src/ComboBox.tsx`:** the root, field, button, popover and option are each their own `tasty()` component. Smaller parts are sub-elements of the component they sit in. All `data-part` attributes, `offset={4}`, `maxHeight={280}` and the props are kept. I removed `className` and `style` from the props type, because Tasty controls those.
- **`src/tasty-setup.ts` and `tasty.config.ts`:** the project had no text presets or duration tokens, and Tasty's lint rules don't allow raw font sizes or raw transition times. So I added:
  - two text presets: `t2` (14/20) and `t3` (12/16), both bold at 600;
  - `$transition: 150ms` and `$exit-transition: 100ms`;
  - an `@reduced-motion` state, which turns off all transitions.

  The color tokens are unchanged, and the config-sync tool reports the config in sync.

**Behaviour worth knowing**
- **Field focus** uses React Aria's `focus-within` on the field box. The ComboBox doesn't report whether the input itself is focused, but the button never takes focus, so in practice this means the input has focus.
- **Button while the list is open:** React Aria marks the button as pressed for as long as the list is open, so it keeps the `pressed` background then. You can see this in `open.png`.

## How a user customizes the ComboBox

Wrap it with `tasty(ComboBox, { … })`, without editing `src/ComboBox.tsx`:

```tsx
const BrandComboBox = tasty(ComboBox, {
  styles:        { width: '100%', Label: { color: '#brand' } },               // root + Label, Description, Error
  fieldStyles:   { radius: 'round', border: { hovered: '1bw #brand' } },      // field + Input, Placeholder
  buttonStyles:  { fill: { hovered: '#brand-soft' }, Icon: { color: '#brand' } }, // button + Icon
  popoverStyles: { shadow: '0 2x 4x #shadow', List: { padding: '1x' } },      // popover + List (listbox)
  optionStyles:  { fill: { selected: '#brand-soft' }, Check: { color: '#brand' }, Label: { preset: 't3' } }, // option + Check, Label
  tokens:        { '#accent': '#brand', '#focus': '#brand-focus' },            // color tokens for this one ComboBox
});
```

- **One state only:** a state map without a `''` key adds to or changes just those states. For example, `border: { hovered: … }` changes only the hover border, and the disabled and invalid states still win over it.
- **Replacing a property:** a map that includes `''` replaces all of that property's states.
- **Color tokens:** `tokens` are applied to the root and to the popover, so new token values reach everything in this ComboBox, even though the list renders in a portal. Other ComboBoxes on the page are not affected.
- **Per instance:** the same props (`styles`, `fieldStyles`, …, `tokens`) can also be passed directly to a single `<ComboBox>`.
