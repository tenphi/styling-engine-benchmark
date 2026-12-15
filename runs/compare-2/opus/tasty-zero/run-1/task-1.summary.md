I've styled the ComboBox in `src/ComboBox.tsx` with build-time Tasty (`tastyStatic`), following `SPEC.md`. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` saved the three screenshots. I also measured computed styles in Chromium for every gallery case: sizes, radii, spacing, fonts, colors in each state, hover/focus/invalid/disabled combinations, the flipped popover and reduced motion. All of them match the spec.

**Changes besides the component:**
- `tasty-zero.config.ts` now defines text presets (`body`, `caption`), a `@reduced-motion` state, and duration tokens: `$transition` is 150ms and `$exit-transition` is 100ms, both 0s under reduced motion.
- `tasty.config.ts` lists those new names, and `tasty:config-sync` reports it in sync.
- The color tokens and the files you said not to touch are unchanged.

**Markup changes:** each part keeps its `data-part`. I added `data-size` to the field, input, button, list and options, and `data-element` to the parts that are styled through another part's styles.

**One thing you'll see:** while the list is open, the button shows the `pressed` background. React Aria marks the button as pressed for as long as the list is open, so I left it.

## How a user customizes the ComboBox

The component exports one Tasty style per part. The parts in the middle column are styled inside the style next to them, under capitalized keys:

| Export | Part | Also styles |
|---|---|---|
| `comboBoxStyles` | root | `Label`, `Description`, `Error` |
| `comboBoxFieldStyles` | field | |
| `comboBoxInputStyles` | input | `Placeholder` |
| `comboBoxButtonStyles` | button | `Icon` |
| `comboBoxPopoverStyles` | popover | |
| `comboBoxListBoxStyles` | listbox | |
| `comboBoxOptionStyles` | option | `Check`, `Label` (the option label) |

To change a part, extend its style with `tastyStatic(base, overrides)` and pass the result in the matching prop: `styles`, `fieldStyles`, `inputStyles`, `buttonStyles`, `popoverStyles`, `listBoxStyles` or `optionStyles`.

**Changing one state:** a state map with no `''` key is merged into the base, so it changes only the states it names. For example, this changes only the hovered border:

```tsx
const field = tastyStatic(comboBoxFieldStyles, { border: { hovered: '1bw #brand' } });
const root = tastyStatic(comboBoxStyles, { width: '100%', Label: { color: '#brand' } });
<ComboBox styles={root} fieldStyles={field} … />
```

**Changing token values for one ComboBox:** pass them in the `tokens` prop, e.g. `tokens={tastyStatic({ '#accent': '#brand', '#focus': '#brand-focus' })}`. They apply to the root and to the popover, which renders outside the root.

Sizes can be targeted with `size=small` in any state map. I tested this path with a temporary file that extended the styles from outside `ComboBox.tsx`: the build produced the override CSS. I then removed the file.
