The ComboBox in `src/ComboBox.tsx` is now styled with StyleX as `SPEC.md` describes. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` saved its images.

I also checked computed styles in a browser. They match the spec for sizes, the field's state combinations (hovered, focused, invalid, disabled), option states and the chevron rotation. Opening and closing animations work above and below the field, and reduced motion turns them off. I did not try the `styles` and `theme` props on a real override; they only compile.

## How to customize it

**Styles per part.** The `styles` prop takes StyleX styles for `root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check` and `optionLabel`. Each entry can be one `stylex.create` style or an array. They are applied after the component's own styles, so they win.

```tsx
const s = stylex.create({
  field: {
    borderRadius: 999,
    // Only this property is replaced, and you give every state you want.
    borderColor: { default: 'rebeccapurple', ':hover': 'indigo' },
  },
  option: { height: 40 },
});

<ComboBox styles={{ field: s.field, option: s.option }} {...rest} />
```

Because StyleX merges property by property, a state is customized by writing that property as a conditional value (`':hover'`, `':focus-within'`, `':is([data-invalid])'` and so on).

Overriding a state-dependent property replaces all of its states. If you override the field's `borderColor`, include the focused, invalid and disabled colors you still want. This is also why the component's own state conditions are written as explicit exclusions. For example, a hovered invalid field keeps the `danger` border.

**Color tokens.** The `theme` prop takes a theme made with `stylex.createTheme(colors, {...})`, using `colors` from `src/tokens.stylex.ts`. It is applied to both the root and the popover, because the popover renders outside the root in a portal. A theme passed only through `styles.root` would not reach it.

```tsx
const brandTheme = stylex.createTheme(colors, { accent: 'hotpink', focus: 'rgb(255 105 180 / 0.4)' });

<ComboBox theme={brandTheme} {...rest} />
```

There are no boolean look props. `size` still picks between `small` and `medium`.

I also removed `className` and `style` from the accepted props, since styling now goes through `styles` and `theme`.
