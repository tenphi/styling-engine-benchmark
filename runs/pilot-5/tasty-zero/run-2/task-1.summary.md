I styled the ComboBox in `src/ComboBox.tsx` with `tastyStatic()`, so all of its CSS is generated at build time. `pnpm build`, `typecheck`, `lint` and `screenshot` all pass.

**Checks:** I measured the built page in a browser against the spec, in both sizes:
- sizes, corner radii, spacing, fonts and colors;
- the hover, focus, invalid and disabled field states;
- the popover's position, its flip above the field near the page bottom, and the scrolling list;
- the option states.

All matched. To prove the customization works from another file, I temporarily changed `CustomizedDemo.tsx` to restyle the root, change the field's hover border and override the color tokens. All three took effect, including inside the popover, and the default ComboBoxes stayed the same. I then reverted that file.

**Config changes:** I also edited two config files, and the color tokens are unchanged:
- `tasty-zero.config.ts` now adds two text presets (`t3` at 14/20 and `t4` at 12/16, both 600 when bold), a `@reduced-motion` state, and two duration tokens: `$transition` at 150ms and `$exit-transition` at 100ms. Setting `$transition` globally means any other Tasty style on the page that leaves out a duration now gets 150ms too.
- `tasty.config.ts` lists these new names, and `tasty:config-sync` reports the two files in sync.

## How a user customizes the ComboBox

Each part with its own states has an exported style base:

| Base | Part | Sub-elements inside it |
| --- | --- | --- |
| `comboBoxStyles` | root | `Label`, `Icon`, `Description`, `Error` |
| `comboBoxFieldStyles` | field | |
| `comboBoxInputStyles` | input | `Placeholder` |
| `comboBoxButtonStyles` | button | |
| `comboBoxPopoverStyles` | popover | |
| `comboBoxListBoxStyles` | listbox | |
| `comboBoxOptionStyles` | option | `Check`, `OptionLabel` |

To change a part, extend its base with `tastyStatic(base, {...})` and pass the result to the matching prop: `styles`, `fieldStyles`, `inputStyles`, `buttonStyles`, `popoverStyles`, `listBoxStyles` or `optionStyles`. If a state map has no `''` key, it only adds or overrides those states and keeps the rest. To set color tokens for one ComboBox, pass a `tastyStatic` object of token values as `tokens`. It applies to the root and to the popover, which renders outside the root.

```tsx
const root = tastyStatic(comboBoxStyles, { width: '100%', Label: { color: '#brand' } });
const field = tastyStatic(comboBoxFieldStyles, { border: { hovered: '1bw #brand' } }); // only the hovered border
const brand = tastyStatic({ '#accent': '#brand', '#focus': '#brand-focus' });

<ComboBox styles={root} fieldStyles={field} tokens={brand} … />
```

Define these at module level, because the Babel plugin turns each call into CSS when it builds the file.
