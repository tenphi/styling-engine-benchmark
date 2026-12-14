I've styled the ComboBox in `src/ComboBox.tsx` with `tastyStatic()` from `@tenphi/tasty/static`, so all of its CSS is generated at build time. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass, and the screenshots match the spec in every gallery case.

I also measured the open list in a real browser:
- **Position:** the popover has the field's width (240px) and left edge, and sits 4px below the field. In the `flip` case it opens 4px above.
- **Scrolling:** with many items the popover stops at 280px and the list scrolls.
- **Options:** they are 32px tall at medium size and 28px at small.
- **Field states:** hovered gives the `border-strong` border; focused gives the `accent` border and a 2px focus ring with no offset.

Besides the component, I changed two config files, and left the color tokens alone:
- **`tasty-zero.config.ts`:** two text styles (`text` is 14/20, `caption` is 12/16, bold 600 in both), durations of 150ms (`$transition`) and 100ms (`$exit-transition`), and a `@reduced-motion` state.
- **`tasty.config.ts`:** lists those new names for the linter. Tasty's config check reports it in sync.

## How a user customizes the ComboBox

The component exports one base style per part, and each has a matching prop:

| Prop | Base to extend | Covers |
| --- | --- | --- |
| `styles` | `comboBoxStyles` | root, plus `Label`, `Description`, `Error` |
| `fieldStyles` | `comboBoxFieldStyles` | field |
| `inputStyles` | `comboBoxInputStyles` | input, plus `Placeholder` |
| `buttonStyles` | `comboBoxButtonStyles` | button, plus `Icon` |
| `popoverStyles` | `comboBoxPopoverStyles` | popover, plus `List` (the listbox) |
| `optionStyles` | `comboBoxOptionStyles` | option, plus `Check` and `Label` (the option's text) |

The user extends a base with `tastyStatic(base, overrides)` and passes the result to the prop. A state map without a `''` key adds to the base's states instead of replacing them, so you can change one state alone:

```tsx
const field = tastyStatic(comboBoxFieldStyles, {
  radius: 'round',
  border: { hovered: '1bw #brand' }, // only the hovered border changes
});
const option = tastyStatic(comboBoxOptionStyles, {
  Check: { color: '#brand' },
});
const brand = tastyStatic({ '#accent': '#brand', '#focus': '#brand-focus' });

<ComboBox fieldStyles={field} optionStyles={option} tokens={brand} … />
```

- **States:** these are React Aria's own `hovered`, `pressed`, `focus-within`, `focused`, `selected`, `invalid` and `disabled`. Every part also has `size=small`, the button has `open` while the list is open, and the popover has `entering`, `exiting` and `placement=top`.
- **Token values:** the `tokens` prop takes a `tastyStatic()` style that only sets tokens. It is applied to the root and to the popover, which renders outside the ComboBox on the page, so the new values reach every part of that one ComboBox.

There are no on/off look props such as `isRounded`.
