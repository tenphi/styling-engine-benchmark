The ComboBox in `src/ComboBox.tsx` is now styled to the spec, using build-time Tasty (`tastyStatic()`). `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` saved all three screenshots.

**Checks:**
- **Measured in the browser:** sizes match the spec in both sizes:
  - field height, corners and inner spacing
  - button size, popover width and position
  - option height, and the label starting 32px in
- **Colors and states measured:** the invalid and disabled field colors, the popover opening above the field near the page bottom, and the long list scrolling inside the 280px popover.
- **Checked on screen only, not measured:** hover, focus and pressed colors, the animations, and reduced motion.
- **Customization:** I edited `src/CustomizedDemo.tsx` for one build to try customizing from another file, then restored it, so that file and the other protected files are unchanged.

**Other changes:**
- **`tasty-zero.config.ts`:** added two type styles (`body` 14/20 and `caption` 12/16, both with a 600 bold), and two timing tokens (`$transition` 150ms and `$exit-transition` 100ms). Tasty's lint rules don't allow raw font sizes or raw durations. I also added an `@reduced-motion` state. The color tokens are unchanged.
- **`tasty.config.ts`:** lists the new names; `tasty:config-sync` reports it's in sync.
- **Markup:** parts that change with size now carry `data-size`, and the button gets `data-open` so the chevron can turn. Every `data-part` stays on the same element, and the props and the popover's `offset` and `maxHeight` are unchanged.

## How a user customizes the ComboBox

`src/ComboBox.tsx` exports one base style for each part that has its own states. Simple parts are sub-elements (capitalized keys) inside one of these:

| Prop | Extend | Sub-elements |
| --- | --- | --- |
| `styles` | `comboBoxStyles` (root) | `Label`, `Description`, `Error` |
| `fieldStyles` | `comboBoxFieldStyles` | `Input`, `Placeholder` |
| `buttonStyles` | `comboBoxButtonStyles` | `Icon` |
| `popoverStyles` | `comboBoxPopoverStyles` | `ListBox` |
| `optionStyles` | `comboBoxOptionStyles` | `Check`, `Label` (the option label) |
| `tokens` | (any style) | color token values, applied to the root and to the popover |

You extend a base style with `tastyStatic(base, overrides)` and pass the result in the matching prop:

```tsx
const field = tastyStatic(comboBoxFieldStyles, {
  border: { hovered: '1bw #brand' }, // no '' key: only the hover border changes
});
const tokens = tastyStatic({ '#accent': '#brand', '#focus': '#brand-focus' });

<ComboBox fieldStyles={field} tokens={tokens} {...props} />
```

- **One state:** an override with no `''` key adds to the existing state styles instead of replacing them, so the example changes only the hovered border.
- **Size-specific changes** use `size=small` as the state key.
- **Color tokens** passed in `tokens` apply to that one ComboBox, including its list. The list renders outside the root, which is why `tokens` is a separate prop and isn't set through `styles`.

I added no props that switch a look on or off.
