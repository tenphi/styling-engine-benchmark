The ComboBox in `src/ComboBox.tsx` is now styled with StyleX to match `SPEC.md`, and it's the only file I changed. `pnpm build`, `pnpm typecheck` and `pnpm lint` all pass with no warnings, and `pnpm screenshot` saved the page and both open lists.

I measured the built page in a browser. Sizes for both `medium` and `small`, the field colors for the default, invalid, disabled and disabled-invalid states, and the focus rings for focused and invalid-focused all match the spec. The popover lines up with the field's left edge at the same width, 4px below it, and flips to 4px above near the bottom of the page. Options are 32px tall with the label starting 32px in, the disabled option is `text-disabled`, and the popover closes cleanly. I didn't measure hover states, the selected option's look, or the reduced-motion behaviour; those are only checked by eye in the screenshots, or not at all.

**One thing to know:** the page's own CSS in `src/gallery.css` (`button, input { font: inherit; color: inherit }`) overrides StyleX's rules, because StyleX puts its styles in CSS layers in this project. So I also set the input's font and color on the field, and the input inherits them. The input's own font and color styles still apply on pages without that reset. On this page, though, a user who wants a different input text color or font has to set it on `field` instead.

## How a user customizes the ComboBox

There are two props: `styles` and `theme`. Neither one switches a look on or off.

**`styles`: StyleX styles for the root and every part.** The keys match the `data-part` names, except `option-label` is `optionLabel`. Each one takes either:
- styles made with `stylex.create`, or
- a function that gets the part's current state and returns styles. This is how you style one state.

Your styles are applied after the component's own, so they win.

```tsx
const s = stylex.create({
  root: { width: '100%' },
  hoverBorder: { borderColor: colors.brand },
});

<ComboBox
  styles={{
    root: s.root,
    field: ({ isHovered, isDisabled }) => isHovered && !isDisabled && s.hoverBorder,
  }}
/>
```

Each part's state includes React Aria's own values (`isHovered`, `isFocusWithin`, `isPressed`, `isSelected`, `isEntering`, `placement`…) plus `size`. The field and button also get `isOpen`.

**`theme`: color token values for one ComboBox.** Pass the result of `stylex.createTheme(colors, {...})`. It's applied to the root and also to the popover, because the popover is rendered outside the root:

```tsx
const brand = stylex.createTheme(colors, { accent: colors.brand, focus: colors.brandFocus });
<ComboBox theme={brand} />
```
