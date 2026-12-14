The ComboBox in `src/ComboBox.tsx` is now styled with Tasty to match `SPEC.md`. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` ran and produced the three screenshots. I measured the gallery in a browser and the field heights, corner radii, gaps, padding, option offsets (checkmark at 8px, label at 32px), the popover's width and its 4px gap below and above (when it flips), and the focus and invalid colors all match. Colors come only from the tokens in `TOKENS.md`.

**How it's built:** the root is a `tasty()` component. Label, Description and Error are its sub-elements. The parts with their own states are their own `tasty()` components: Field, Input, Button, Popover and Option. Icon, Placeholder, ListBox, Check and Label (the option label) are sub-elements of those. Every `data-part` is on an element of the same part, and the popover keeps `offset={4}` and `maxHeight={280}`.

I also changed two config files, since lint expects font sizes as presets and transition durations as tokens:
- **`src/tasty-setup.ts`:** added text presets `t2` (14/20) and `t3` (12/16), both 600 when bold; the timing tokens `$transition: 150ms` and `$exit-transition: 100ms`; and a `@reduced-motion` state that turns off every transition.
- **`tasty.config.ts`:** lists the new names; `tasty:config-sync` reports them in sync.

**One behavior to know:** while the list is open, the button shows the `pressed` fill. React Aria marks the ComboBox button as pressed for as long as the list is open, so this follows the spec's "Pressed" row.

## How a user customizes the ComboBox

They use Tasty's own extension mechanism, `tasty(ComboBox, …)`, or the same props on one instance:

```tsx
const BrandComboBox = tasty(ComboBox, {
  styles: { width: '100%', Label: { color: '#brand' } },          // root + Label/Description/Error
  fieldStyles: { radius: 'round', border: { hovered: '1bw #brand' } }, // only the hover border changes
  inputStyles: { Placeholder: { color: '#text' } },
  buttonStyles: { Icon: { color: '#brand' } },
  popoverStyles: { radius: '2x', ListBox: { padding: '1x' } },
  optionStyles: { fill: { focused: '#brand-soft' }, Check: { color: '#brand' } },
  tokens: { '#accent': '#brand', '#focus': '#brand-focus' },      // this ComboBox and its popover only
});
```

- **To change one state:** write a state map without a `''` key, like `border: { hovered: … }`. It merges into that part's existing states. A map with `''` replaces them all.
- **States a user can target:**
  - Field: `hovered`, `focus-within`, `invalid`, `disabled`
  - Button: `hovered`, `pressed`, `open`
  - Option: `hovered`, `focused`, `selected`, `disabled`
  - Popover: `entering`, `exiting`, `placement=top`
  - All parts: `size=small`
- **Token values:** `tokens` is passed to both the root and the popover. The popover renders outside the root, so it needs its own copy.

I tested that exact `BrandComboBox` in a temporary page, then deleted it. The hover border, focus color, focus ring, popover radius, label and icon all changed as written.
