I styled the ComboBox in `src/ComboBox.tsx` to match `SPEC.md`. It uses only the tokens in `src/tokens.stylex.ts`, and it keeps every prop, every `data-part`, `offset={4}` and `maxHeight={280}`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass.

**What I checked:** in the screenshots, every gallery state and the open list look right. I also measured the layout in a browser:
- The field is 40px tall (32px in `small`).
- The input text starts 12px after the border (10px in `small`).
- The button is 32px (24px in `small`) with 4px on each side.
- Option labels start 32px from the option's left edge.
- In the `flip` case, the popover opens 4px above the field.

I didn't measure the hover and pressed colours, the open/close animations or the reduced-motion setting.

**Two things to know:**
- **Button looks pressed while the list is open.** React Aria marks the button as pressed for as long as the list is open, so it keeps the `pressed` background. You can see this in `open.png`.
- **I removed `className` and `style` from the props.** StyleX shouldn't be mixed with raw `className`/`style`, so all styling now goes through the two props below. Everything else from React Aria's ComboBox props is unchanged.

## How a user customizes the ComboBox

There are two props, and neither switches a look on or off:

- **`styles`** takes StyleX styles for the root and each part in the spec's table: `root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check`, `optionLabel`. Each one is either a `stylex.create` style or a function that gets that part's state and returns styles. The state includes React Aria's values (`isHovered`, `isFocusWithin`, `isSelected`, `isDisabled`, `isOpen`, …) plus `size`. The user's styles are applied after the built-in ones, so they win.
- **`theme`** takes a `stylex.createTheme(colors, {...})` and changes the color tokens for that one ComboBox. It's applied to the root and to the popover, because the popover renders outside the root.

```tsx
const brand = stylex.createTheme(colors, { accent: colors.brand, focus: colors.brandFocus });
const s = stylex.create({
  root: { width: '100%' },
  hoverBorder: { borderColor: colors.brand },
});

<ComboBox
  theme={brand}
  styles={{
    root: s.root,
    // Change only the hovered border; other states keep their own look.
    field: ({ isHovered, isDisabled, isInvalid, isFocusWithin }) =>
      isHovered && !isDisabled && !isInvalid && !isFocusWithin && s.hoverBorder,
  }}
  {...props}
/>
```

I confirmed this example typechecks and lints against the component, then deleted the test file.
