The ComboBox is now styled to the spec, using build-time `tastyStatic()`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass, and the screenshots match the spec. I also measured every case in a browser: the sizes, the 12px/10px input inset, the popover sitting 4px below the field (and above it in `flip`), the 280px scrolling list, option states and focus rings all came out as specified.

## How a user customizes it

`src/ComboBox.tsx` exports one base style per part that has its own states. The simple parts are sub-elements (capitalized keys) of one of them:

| Prop | Extend this base | Sub-elements |
|---|---|---|
| `styles` | `comboBoxStyles` (root) | `Label`, `Description`, `Error` |
| `fieldStyles` | `comboBoxFieldStyles` | `Input`, `Placeholder` |
| `buttonStyles` | `comboBoxButtonStyles` | `Icon` |
| `popoverStyles` | `comboBoxPopoverStyles` | `ListBox` |
| `optionStyles` | `comboBoxOptionStyles` | `Check`, `OptionLabel` |
| `tokens` | a token-only `tastyStatic({...})` | goes on both the root and the popover |

To customize, extend a base with `tastyStatic(base, styles)` and pass the result in the matching prop:

```tsx
const field = tastyStatic(comboBoxFieldStyles, { border: { hovered: '1bw #brand' } });
const option = tastyStatic(comboBoxOptionStyles, { Check: { color: '#brand' } });
const brand = tastyStatic({ '#accent': '#brand', '#focus': '#brand-focus' });

<ComboBox fieldStyles={field} optionStyles={option} tokens={brand} … />
```

- **One state only:** a state map without `''` merges into the base's states, so the example above changes only the hovered border.
- **Token values:** the `tokens` style is applied to the popover as well as the root, because the popover renders outside the root.
- **Sizes:** the field, button, popover and options carry `data-size`, so custom styles can use `size=small`.

I checked this with a temporary file (since deleted) that extended the bases from outside the component: it built and typechecked, and the CSS showed only the hover border, check color and token values changing.

## Changes outside the component
- **`tasty-zero.config.ts`:** added two text presets (`t2` at 14/20 and `t3` at 12/16, bold weight 600), the duration tokens `$transition: 150ms` and `$exit-transition: 100ms`, and a `@reduced-motion` alias. The presets were needed because the project had none and the lint rules don't allow raw font sizes.
- **`tasty.config.ts`:** lists those new names; `tasty:config-sync` reports it in sync.
- No color tokens were changed, and the files you listed are untouched.

## Spec details to know about
- **Transparent backgrounds** use Tasty's built-in `#clear`, which compiles to `transparent`. It isn't in `TOKENS.md`, but it's how Tasty writes "transparent".
- **Focus ring:** when there's no focus the ring is 0 wide rather than a transparent 2px one, so it doesn't show up in forced-colors mode. As a result its width animates along with its color over the 150ms.
- **Button while open:** React Aria marks the button as pressed while the list is open, so it shows the `pressed` background then.
