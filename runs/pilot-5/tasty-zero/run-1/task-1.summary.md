The ComboBox in `src/ComboBox.tsx` is now styled to match `SPEC.md`, using `tastyStatic()` at build time. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass, and the screenshots match the spec.

I also measured the built page in a browser. Sizes, colors, state combinations, the popover's position, width and flip, the scrolling list, the chevron turning 180°, the transitions and the option layout all match the spec. To test customization I temporarily edited `src/CustomizedDemo.tsx`, confirmed that per-part restyling, a hover-only border change and token overrides all work, then reverted it. That file and the other fixture files are unchanged.

I also changed two config files:
- **`tasty-zero.config.ts`** now has typography presets (`body` at 14/20 and `caption` at 12/16, bold weight 600) and an `@reduced-motion` state.
- **`tasty.config.ts`** lists those names, and `tasty:config-sync` reports them in sync.
- The presets give the ComboBox text Tasty's default sans font rather than the gallery's `system-ui`. Fonts aren't in the spec.

## How a user customizes the ComboBox

`ComboBox.tsx` exports one base style for each part that has states of its own or renders in a portal. The simpler parts are sub-elements inside one of these bases:

| Base | Prop | Sub-elements |
| --- | --- | --- |
| `comboBoxStyles` (root) | `styles` | `Label`, `Description`, `Error` |
| `comboBoxFieldStyles` | `fieldStyles` | `Input`, `Placeholder` |
| `comboBoxButtonStyles` | `buttonStyles` | `Icon` |
| `comboBoxPopoverStyles` | `popoverStyles` | |
| `comboBoxListBoxStyles` | `listBoxStyles` | |
| `comboBoxOptionStyles` | `optionStyles` | `Check`, `Label` |

To restyle a part, extend its base with `tastyStatic(base, styles)` and pass the result to the matching prop. A state map without a `''` key adds to the base's states instead of replacing them, so you can change a single state. Color tokens for one ComboBox go in the `tokens` prop, which applies them to the root and to the popover (it renders outside the root, in a portal):

```tsx
const field = tastyStatic(comboBoxFieldStyles, { border: { hovered: '1bw #brand' } });
const root = tastyStatic(comboBoxStyles, { width: '100%', Label: { color: '#brand' } });
const tokens = tastyStatic({ '#accent': '#brand', '#focus': '#brand-focus' });

<ComboBox styles={root} fieldStyles={field} tokens={tokens} {...props} />
```

If you pass a style that wasn't built from the base, it replaces the part's styles entirely, so always extend the base. No props switch a look on or off, and the existing props, `offset`, `maxHeight` and `data-part` attributes are all kept. A `className` passed in is still added to the root.
