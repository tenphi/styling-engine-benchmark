The ComboBox is now styled to `SPEC.md` with build-time `tastyStatic()`, and `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass. `tasty:config-sync` reports the config in sync.

**What I checked:** I measured the built page in the browser:
- Sizes and corner radii for both sizes.
- Field colors when default, hovered, invalid and focused, disabled, and disabled and invalid.
- Popover width, position, shadow and padding.
- Option heights, label position and colors, including the disabled option.
- The list opening above the field near the bottom of the page.

Everything matched. I didn't test the reduced-motion case or the open and close animations in the browser.

**Config changes:** In `tasty-zero.config.ts` I added two text presets (`t2` is 14/20, `t3` is 12/16, both bold at 600), the timing tokens `$transition` (150ms) and `$exit-transition` (100ms), and a `@reduced-motion` state. I registered them in `tasty.config.ts`. The color tokens are unchanged.

**How a user customizes it**

`src/ComboBox.tsx` exports one default style per part. You copy one with your changes using `tastyStatic(base, changes)`, then pass the result in the matching prop:

| Prop | Default style to extend | Parts it covers |
| --- | --- | --- |
| `styles` | `comboBoxStyles` | root, `Label`, `Description`, `Error` |
| `fieldStyles` | `comboBoxFieldStyles` | field |
| `inputStyles` | `comboBoxInputStyles` | input, `Placeholder` |
| `buttonStyles` | `comboBoxButtonStyles` | button, `Icon` |
| `popoverStyles` | `comboBoxPopoverStyles` | popover, `ListBox` |
| `optionStyles` | `comboBoxOptionStyles` | option, `Check`, `OptionLabel` |
| `tokens` | — | color tokens for this one ComboBox |

```tsx
const field = tastyStatic(comboBoxFieldStyles, {
  radius: 'round',
  border: { hovered: '1bw #brand' }, // no '' key: only the hover border changes
});
const root = tastyStatic(comboBoxStyles, { width: '100%', Label: { color: '#brand' } });
const brand = tastyStatic({ '#accent': '#brand', '#focus': '#brand-focus' });

<ComboBox styles={root} fieldStyles={field} tokens={brand} … />
```

- **One state:** leave out the `''` key and only the states you list change; the others are kept.
- **Colors for one ComboBox:** the `tokens` style goes on both the root and the popover, so it also reaches the list, which is rendered outside the component in a portal.

I tried this exact customization in `CustomizedDemo.tsx`: it built, passed lint, and the field and checkmark turned to the brand color. I then put the demo back as it was.
