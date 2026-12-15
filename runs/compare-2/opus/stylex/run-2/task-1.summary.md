The ComboBox in `src/ComboBox.tsx` is now styled with StyleX to match `SPEC.md`. `pnpm build`, `pnpm typecheck` and `pnpm lint` all pass with no errors or warnings. `pnpm screenshot` saved all three screenshots, and the page and the open list look as the spec describes.

I also measured the built page with a throwaway Playwright script, since removed:
- **Field:** 40px and 32px heights, the correct padding and corner radii, the hover border, and the focus border and ring.
- **Options:** 32px tall.
- **Flip:** in the `flip` case the popover opens 4px above the field.

I didn't test the reduced-motion setting or the open and close animations in a browser.

Only `src/ComboBox.tsx` changed. All props, every `data-part` attribute, and the popover's `offset={4}` and `maxHeight={280}` are kept. `CustomizedDemo.tsx` still renders the plain ComboBox, so the `custom-*` cases look like the default one.

## How a user customizes the ComboBox

Two new optional props, both plain StyleX:

- **`styles`**: StyleX styles for the root and each part (`root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check`, `optionLabel`). They are applied after the component's own styles, so they win.
- **Styling one state:** instead of styles, a part can take a function. It receives that part's state (hovered, focused, invalid, disabled, open, selected, size, and so on) and returns styles. A user-supplied value for a property replaces the component's value for that property in every state. A function lets you change a single state.
- **`theme`**: a `stylex.createTheme(colors, {...})` theme. It changes the color tokens for that one ComboBox, including its popover, which is drawn outside the component's own element tree.

```tsx
const brand = stylex.createTheme(colors, { accent: colors.brand, focus: colors.brandFocus });
const s = stylex.create({
  root: { width: '100%' },
  fieldHovered: { borderColor: colors.brand },
});

<ComboBox
  theme={brand}
  styles={{
    root: s.root,
    field: (st) => st.isHovered && !st.isInvalid && !st.isDisabled && s.fieldHovered,
  }}
  {...props}
/>
```

A state function runs after the component's own state styles. To keep the spec's order of states, a user has to check the stronger states themselves, as the `!st.isInvalid && !st.isDisabled` check above does. I typechecked and built this example in a temporary file and then deleted it.
