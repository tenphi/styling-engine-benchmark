I've styled the ComboBox in `src/ComboBox.tsx` with StyleX to match `SPEC.md`, and it can be customized from outside without editing that file. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass with no errors or warnings, and `src/ComboBox.tsx` is the only file changed.

**Checks:** I measured computed styles in the built page with Playwright. These all match the spec:
- sizes and the field's position for the input text;
- the field's colors when hovered, focused, invalid, invalid and focused, disabled, and disabled and invalid;
- the button's hover background;
- options, including disabled ones;
- the popover's width, its 4px gap below the field, and opening above the field near the bottom of the page;
- the list scrolling inside 280px;
- the open and close animations, and that nothing animates with reduced motion.

To check customization, I temporarily edited `CustomizedDemo.tsx` with a theme, a root width, a label style and a hover-only border, saw them all apply, then reverted it.

**One thing about the gallery:** `gallery.css` sets `input, button { font: inherit; color: inherit }`. The project compiles StyleX into CSS layers, and unlayered rules always beat layered ones, so that rule wins over any StyleX font or color on the input or button. To get around it, the field sets the text font and color and the input inherits them, and the chevron icon sets its own color. So in this gallery, change the input's text font or color through `styles.field`. The placeholder and everything else can be set directly.

## How a user customizes the ComboBox

There are two props, both using StyleX's own mechanisms:

- **`styles`**: StyleX styles for the root and each part in the spec's table (`root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check`, `optionLabel`). They are applied after the built-in styles, so they win. Each one is either a `stylex.create` style or a function that gets the state and returns styles, which is how you style a single state. The state includes the ComboBox's `size`, `isOpen`, `isDisabled`, `isInvalid` and `isRequired`, plus the part's own React Aria state, such as `isHovered`, `isFocusWithin`, `isPressed`, `isSelected`, `placement` or `isOptionDisabled`.
- **`theme`**: a `stylex.createTheme(colors, {...})` that changes the color tokens for that one ComboBox. It is applied to the root and to the popover, because the popover renders outside the root.

```tsx
const theme = stylex.createTheme(colors, { accent: '…', focus: '…' });
const s = stylex.create({
  root: { width: '100%' },
  hovered: { borderColor: colors.accent },
});

<ComboBox
  {...props}
  theme={theme}
  styles={{
    root: s.root,
    field: ({ isHovered, isInvalid }) => isHovered && !isInvalid && s.hovered,
  }}
/>
```

There are no props that switch a look on or off. The component's other props, the popover's `offset`/`maxHeight`, and every `data-part` attribute are unchanged.
