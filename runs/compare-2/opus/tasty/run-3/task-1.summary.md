I styled the ComboBox in `src/ComboBox.tsx` with Tasty, following `SPEC.md` and using only the color tokens in `TOKENS.md`. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` produced all three screenshots, which look right.

I also measured the built page in a browser, and the numbers match the spec:
- **Field:** 240px wide, 40px high in `medium` and 32px in `small`; input text starts 12px / 10px after the border; 4px gaps around the button.
- **Popover:** as wide as the field. In the near-the-bottom case it opens above the field and slides the other way.
- **Option:** 32px / 28px high, label text starting 32px from the left edge.
- **Motion:** the popover closes over 100ms `ease-in`, and the field's transitions run at 150ms `ease-out`.

**Changes outside the component:** Tasty's rules ask for named text presets instead of raw font sizes, so I added two presets, `body` (14/20) and `caption` (12/16), plus an `@reduced-motion` state, to `src/tasty-setup.ts`. I listed them in `tasty.config.ts`, and Tasty's config-sync check says it's in sync. The color tokens are unchanged.

**One thing you'll notice:** while the list is open, the button keeps its `pressed` background. React Aria marks the button as pressed whenever the list is open, and the spec's "Pressed: `pressed`" rule follows that.

## How a user customizes the ComboBox

Restyle it with `tasty(ComboBox, { … })`, or pass the same props to one instance:

```tsx
const BrandComboBox = tasty(ComboBox, {
  styles: { width: '100%', Label: { color: { disabled: '#text-soft' } } },
  fieldStyles: { border: { hovered: '1bw #brand' } },   // only the hovered border
  buttonStyles: { Icon: { color: '#brand' } },
  popoverStyles: { ListBox: { padding: '1x' } },
  optionStyles: { fill: { 'focused | hovered': '#brand-soft' } },
  tokens: { '#accent': '#brand', '#focus': '#brand-focus' },
});
```

Each part from the spec's table is reached through one of these props:

| Prop | Styles | Its inner parts (capitalized keys) |
| --- | --- | --- |
| `styles` | root | `Label`, `Description`, `Error` |
| `fieldStyles` | field | — |
| `inputStyles` | input | `Placeholder` |
| `buttonStyles` | button | `Icon` |
| `popoverStyles` | popover | `ListBox` |
| `optionStyles` | option | `Check`, `Label` (the option label) |

- **One state:** a state map without a `''` key changes only the states it names and keeps the others. So `fieldStyles: { border: { hovered: … } }` changes only the hovered border. A map that includes `''` replaces the whole map.
- **Color tokens for one ComboBox:** the `tokens` prop changes token values (such as `#accent` or `#focus`) for that ComboBox only. It also applies to its popover, which renders outside the component.
- **Durations:** the transition and animation times are tokens too (`$transition`, `$popover-enter-duration`, `$popover-exit-duration`), so they can be changed the same way.

A quick test file using the example above type-checked and passed lint; I deleted it afterwards. I didn't check in a browser that these custom styles actually show up. `src/CustomizedDemo.tsx` still renders the plain ComboBox, since you asked me not to change it.
