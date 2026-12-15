The ComboBox in `src/ComboBox.tsx` is now styled with StyleX as `SPEC.md` describes. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` ran. I checked the page and open-list screenshots: the closed fields, the open list, the selected check and the hover background look right. I did not look at the `open-custom.png` screenshot, and I didn't try a custom theme or style override.

**How a user customizes the ComboBox**

- **`styles` prop:** a `ComboBoxStyles` object of `stylex.create` styles.
  - **Root and parts:** one key for the root and for each part: `root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check` and `optionLabel`.
  - **States:** one key per state, which applies only in that state. Examples are `fieldHovered`, `fieldFocused`, `fieldInvalid`, `fieldDisabled`, `buttonHovered`, `buttonPressed`, `optionFocused`, `optionSelected`, `optionDisabled`, `iconOpen`, `popoverEntering` and `popoverTop`.
  - **Precedence:** these styles are merged after the component's own, so they win. States merge from weakest to strongest, so a stronger state (for example disabled) beats a weaker one.
  - **Example:** `styles={{ fieldHovered: custom.hoveredBorder }}` changes only the hovered field's border.
- **`theme` prop:** a `stylex.createTheme(colors, {...})` result, with `colors` from `tokens.stylex`. It sets new color-token values for that one ComboBox. The component applies it to both the root and the popover, because the popover renders in a portal outside the root.

I added no props that switch a look on or off. The `offset`, `maxHeight`, `data-part` attributes and behavior are unchanged.

I also removed `className` and `style` from the accepted props, since the component now sets them itself.
