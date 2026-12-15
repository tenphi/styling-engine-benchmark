The ComboBox in `src/ComboBox.tsx` is now styled with Tasty to match `SPEC.md`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass.

I also checked it in a real browser: sizes, colors, every state, the open and close animations, opening above the field when there's no room below, the list scrolling inside 280px, and reduced motion. All match the spec.

**Outside the component:**
- **Config changes:** I added two text presets (`body` 14/20 and `caption` 12/16, bold weight 600), a `@reduced-motion` state, and two timing tokens (`$transition` 150ms, `$exit-transition` 100ms). These are in `src/tasty-setup.ts` and listed in `tasty.config.ts`, and `tasty:config-sync` reports them in sync. The color tokens are unchanged.
- **Removed props:** I took `className` and `style` out of `ComboBoxProps`, because Tasty controls those two and passing them caused a type error. Tasty's docs say to leave them out. Nothing in the app used them.

**How a user customizes it**

Create a new component with `tasty(ComboBox, { … })`, without touching `src/ComboBox.tsx`:

```tsx
const BrandComboBox = tasty(ComboBox, {
  styles: { width: '100%', Label: { color: '#brand' } },  // root + Label/Description/Error
  fieldStyles: { border: { hovered: '1bw #brand' } },     // only the hovered state
  buttonStyles: { Icon: { color: '#brand' } },
  optionStyles: { Check: { color: '#brand' } },
  popoverStyles: { radius: '2x' },
  tokens: { '#accent': '#brand', '#focus': '#brand-focus' }, // this ComboBox only
});
```

- **Which option styles what:**

  | Option | Styles |
  | --- | --- |
  | `styles` | the root and its `Label`, `Description`, `Error` |
  | `fieldStyles` | the field |
  | `inputStyles` | the input and its `Placeholder` |
  | `buttonStyles` | the button and its `Icon` |
  | `popoverStyles` | the popover |
  | `listboxStyles` | the list |
  | `optionStyles` | an option and its `Check`, `OptionLabel` |

- **Changing one state:** leave out the `''` key and the change merges into the existing states, as with `{ hovered: … }` above. With a `''` key, the user replaces the whole value. State names are React Aria's (`hovered`, `focus-within`, `invalid`, `disabled`, `selected`, `entering`, `exiting`), plus `size=small` on every part and `open` on the button.
- **Changing token values:** `tokens` applies to the root and to the popover, which renders outside the root. That changes the colors for that one ComboBox only.

I confirmed that an extension like the one above type-checks and passes lint. I didn't render one in the page, because that would mean editing `App.tsx` or `CustomizedDemo.tsx`.
