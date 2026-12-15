I've styled the ComboBox in `src/ComboBox.tsx` with build-time Tasty (`tastyStatic()`), following `SPEC.md`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass, and the page and open-list screenshots match the spec. I could only check hover, focus, the open/close animation, the upward flip and reduced motion by reading the generated CSS, because the screenshots show static states.

**Config changes.** I added two text presets, `body` (14/20) and `caption` (12/16), both with bold weight 600, and an `@reduced-motion` state to `tasty-zero.config.ts`. I listed the new names in `tasty.config.ts`; `tasty:config-sync` reports them in sync. The color tokens are unchanged.

**Markup changes.** Every part now carries `data-size`, so each style can have a `size=small` case. The label, description, error, icon, checkmark and option label also carry a `data-element` name. All `data-part` attributes, the popover's `offset` and `maxHeight`, and the existing props are unchanged.

## How a user customizes the ComboBox

The component exports one base style per part. A user extends one with `tastyStatic(base, styles)` and passes the result in the matching prop:

| Prop | Extend | Sub-elements inside it |
| --- | --- | --- |
| `styles` | `comboBoxStyles` (root) | `Label`, `Description`, `Error` |
| `fieldStyles` | `comboBoxFieldStyles` | |
| `inputStyles` | `comboBoxInputStyles` | `Placeholder` |
| `buttonStyles` | `comboBoxButtonStyles` | `Icon` |
| `popoverStyles` | `comboBoxPopoverStyles` | |
| `listBoxStyles` | `comboBoxListBoxStyles` | |
| `optionStyles` | `comboBoxOptionStyles` | `Check`, `OptionLabel` |

```tsx
import { tastyStatic } from '@tenphi/tasty/static';
import { ComboBox, comboBoxFieldStyles, comboBoxOptionStyles } from './ComboBox';

// Without '' the map merges into the base: only the hovered border changes.
const field = tastyStatic(comboBoxFieldStyles, { border: { hovered: '1bw solid #brand' } });
const option = tastyStatic(comboBoxOptionStyles, { Check: { color: '#brand' } });
const tokens = tastyStatic({ '#accent': '#brand', '#focus': '#brand-focus' });

<ComboBox fieldStyles={field} optionStyles={option} tokens={tokens} … />
```

- **One state:** a state map without `''` changes only that state and keeps the others. A map with `''` replaces all of them.
- **Color tokens for one ComboBox:** the `tokens` prop goes on the root and on the popover. The popover renders outside the root, so styles on the root alone would not reach it.
- **Base styles:** a passed style replaces the default for that part, so it should be built from the exported base.

I checked this with a temporary file that extended the field and option styles and set tokens. The build produced only the hovered-border rule, the checkmark color and the token override. I then deleted the file and undid the one-line import I had added to `src/main.tsx` for the test.

There are no on/off look props.
