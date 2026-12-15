The ComboBox in `src/ComboBox.tsx` is now styled with StyleX to match `SPEC.md`. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass. The screenshots show the field, the popover and the checkmark as the spec describes.

I haven't checked these in a browser or with a test:
- the open and close animations
- the opens-above case, `flip`
- the field's combined hover, invalid, focused and disabled states, and the reduced-motion behavior

The `data-part` attributes, `offset`, `maxHeight` and the existing props are unchanged. I only edited `src/ComboBox.tsx`.

**How a user customizes it**

- **`styles` prop:** an object of StyleX styles (made with `stylex.create`), one key per part, merged after the component's own styles so they win.
  - Part keys: `root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check` and `optionLabel`.
  - One-state keys: `fieldHovered`, `fieldFocused`, `fieldInvalid`, `fieldInvalidFocused`, `fieldDisabled`, `buttonHovered`, `buttonPressed`, `buttonDisabled`, `iconOpen`, `optionFocused`, `optionHovered`, `optionSelected`, `optionDisabled`, `popoverEntering`, `popoverExiting` and a few more, such as `labelDisabled` and `checkSelected`. Each one applies only in that state.
  - A state key beats the weaker states. For example, `fieldHovered: { borderColor: 'red' }` changes the hovered border without touching the invalid or disabled ones.
- **`theme` prop:** pass a theme made with `stylex.createTheme(colors, { accent: ..., ... })` from `tokens.stylex`. The component applies it to both the root and the popover. The popover renders outside the root, so a theme on the root alone wouldn't reach it. This changes the color token values for that one ComboBox.

For example:

```tsx
<ComboBox
  styles={{ field: x.field, fieldHovered: x.fieldHover }}
  theme={brandTheme}
/>
```

The component has no props that switch a look on or off.

**Open decision:** the focus ring's outline style switches between `none` and `solid` at once, so only its color transitions. Animating it from `none` isn't possible, and the alternative was a transparent default ring, which would break "none". Say if you'd rather have the transparent ring.
