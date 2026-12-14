The ComboBox is now styled with Tasty to match `SPEC.md`. `pnpm build`, `pnpm typecheck`, `pnpm lint`, `pnpm screenshot` and `tasty:config-sync` all pass. I also measured every state the spec describes in a real browser, and the sizes, colors, transitions and reduced motion match.

**What changed:**
- **`src/ComboBox.tsx`:** The root and each part with its own states are separate Tasty components.
  - Labels, help text and the chevron follow the root's state.
  - The input box, button, popover, list and options each react to their own state.
  - The size is passed to each part, and the popover gets the `tokens` too because it renders outside the root.
  - The `offset={4}`, `maxHeight={280}` and every `data-part` are unchanged.
- **`src/tasty-setup.ts` and `tasty.config.ts`:** I added three text styles (`default`, `t2`, `t3`), the timings (150ms, and 100ms for closing) and a reduced-motion setting that drops all durations to zero. The color tokens are untouched.

**Two things that behave differently from what you might expect:**
- **Disabled state:** Tasty takes `isDisabled` for its own use, so React Aria never saw it and the disabled cases didn't look disabled. The component now passes it to React Aria directly. `isDisabled` still works as a normal prop.
- **`className` and `style`:** These two are no longer in `ComboBoxProps`, because Tasty controls them on its components. Every other prop is kept.

## How a user customizes the ComboBox

Wrap it with `tasty()`, without editing `ComboBox.tsx`:

```tsx
const BrandComboBox = tasty(ComboBox, {
  styles: { width: '100%', Label: { color: '#brand' } },  // root and its parts
  fieldStyles: { radius: '2x', border: { hovered: '1bw #brand' } },  // one state only
  optionStyles: { Check: { color: '#brand' } },
  tokens: { '#accent': '#brand', '#focus': '#brand-focus' },  // this ComboBox only
});
```

- **`styles`:** the root, plus `Label`, `Description`, `Error` and `Icon`.
- **One prop per part:**
  - `fieldStyles`: the field.
  - `inputStyles`: the input, plus `Placeholder`.
  - `buttonStyles`: the button.
  - `popoverStyles`: the popover.
  - `listBoxStyles`: the list.
  - `optionStyles`: each option, plus `Check` and `OptionLabel`.
- **One state only:** leave out the `''` (default) key and the change merges into the existing states. In the example, the hover border changes and the focus, invalid and disabled borders stay as they were. Including `''` replaces all the states for that property.
- **`tokens`:** changes color values for that one ComboBox and its popover.

I tested this example by putting it in `CustomizedDemo` for a while. It worked at runtime, including the brand colors reaching the popover, and I then restored the original file.
