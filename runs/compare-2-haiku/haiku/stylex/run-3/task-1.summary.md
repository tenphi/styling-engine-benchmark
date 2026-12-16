The ComboBox is styled with StyleX in `src/ComboBox.tsx`, and it is the only file changed. `pnpm typecheck`, `pnpm lint`, `pnpm build` and `pnpm screenshot` all pass. The screenshots match the spec for the default, small, selected, invalid, disabled and open-list states. I did not test the customization API on a real ComboBox, and I did not check the focus ring, hover, the popover opening above the field, or reduced motion by eye.

**How a user customizes it**

- **Styles per part:** pass `styles` with a `stylex.create` style for any part, keyed by the spec's part names. The keys are `root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check` and `optionLabel`.
- **Styles per state:** each state has its own key, for example `fieldHovered`, `fieldFocused`, `fieldInvalid`, `fieldInvalidFocused`, `fieldDisabled`, `buttonHovered`, `buttonPressed`, `optionFocused`, `optionSelected` and `optionDisabled`. Setting `fieldHovered` changes the field's border only while it is hovered, and the component's stronger states still win over it.
- **Color tokens for one ComboBox:** create a theme with `stylex.createTheme(colors, {...})` and pass it as `theme`. It applies to the root and to the popover, which renders in a portal.
- **Example:**
  ```tsx
  const hoverRed = stylex.create({ x: { borderColor: 'red' } }).x; // StyleX object
  <ComboBox styles={{ fieldHovered: hoverRed }} theme={myTheme} ... />
  ```
- **Layering:** the base slot sets a part's look in every state. The component's state layers override it where they define one, so changing a base border does not change its hover border; use the state slot for that.

**Notes**

- `src/gallery.css` has an unlayered `button, input { font: inherit; color: inherit }` reset. It beats StyleX's layered rules, so the field also sets font and color for the input and button to inherit. I could not change that file.
- The component adds `styles` and `theme` props and keeps every existing prop, `offset`, `maxHeight` and `data-part`.
- I did not commit anything. The screenshots are in `screenshots/`, which is git-ignored.
