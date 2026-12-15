I've styled the ComboBox in `src/ComboBox.tsx` with StyleX to match `SPEC.md`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass with no errors or warnings. The screenshots look like the spec, and I measured the open list in the browser:

- **Popover position:** it is as wide as the field, lines up with its left edge, and sits 4px below it. Near the bottom of the page it opens 4px above instead.
- **Options:** each one is 32px tall, and the label text starts 32px from the option's left edge.
- **Field:** the hovered border and the focus ring have the spec's colors, and the chevron turns 180° while the list is open.

I didn't check the opening and closing animations or the reduced-motion behavior in the browser. `src/ComboBox.tsx` is the only file I changed. The behavior, props, `offset`, `maxHeight` and every `data-part` are unchanged. I added two optional props, `styles` and `theme`.

## How a user customizes the ComboBox

**Styles for the root, a part, or one state:** pass styles made with `stylex.create()` in the `styles` prop. They're applied after the component's own styles, so they win.

```tsx
const custom = stylex.create({
  root: { width: '100%' },
  field: { borderRadius: 999 },
  fieldHovered: { borderColor: colors.brand }, // only while hovered
  optionSelected: { backgroundColor: colors.brandSoft },
});

<ComboBox styles={custom} … />
```

- There is a base key for the root and for every part in the spec's table: `root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check`, `optionLabel`.
- Each part that has states also has one key per state, such as `fieldHovered`, `fieldFocused`, `fieldInvalid`, `fieldInvalidFocused`, `fieldDisabled`, `buttonPressed`, `iconOpen`, `popoverEntering`, `optionFocused`, `optionSelected`, `checkSelected` and `optionLabelDisabled`.
- States keep the spec's order of strength: disabled, then invalid, then focused, then hovered. A custom hovered border therefore never replaces the red border of an invalid field, or the look of a disabled one.

**Color tokens for one ComboBox:** pass a theme made with `stylex.createTheme()` in the `theme` prop.

```tsx
const brandTheme = stylex.createTheme(colors, { accent: …, focus: … });

<ComboBox theme={brandTheme} … />
```

The theme is applied to both the root and the popover. That matters because the popover is rendered outside the ComboBox's own page elements, so a theme set on a wrapper around the ComboBox would not reach the list.
