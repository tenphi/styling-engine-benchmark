The ComboBox is styled with StyleX per `SPEC.md`. `pnpm build`, `pnpm typecheck` and `pnpm lint` all pass. I opened the page and open-list screenshots to check, and they look right: sizes, invalid and disabled states, and the open list with its checkmark. I did not check hover, the open/close animation or reduced motion in a browser.

**How a user customizes it**

- **`styles` prop.** It takes one StyleX style per part: `root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check`, `optionLabel`. These are merged after the built-in styles, so they win.
  ```tsx
  <ComboBox styles={{ field: styles.myField, option: styles.myOption }} />
  ```
- **One state.** Each part's style can also be a function of that part's state, returning a style. For example, `field: ({ isHovered, isInvalid }) => …`. The state objects are `isOpen`, `isDisabled`, `isInvalid`, `isFocused` (the input has focus) and `size` for every part. Some parts add more: the field adds `isHovered`, the button adds `isHovered` and `isPressed`, the popover adds `placement`, `isEntering` and `isExiting`, and the option parts add `isHovered`, `isFocusedOption`, `isSelected` and `isOptionDisabled`. Plain StyleX conditions such as `{ default, ':hover' }` also work.
- **`theme` prop.** Pass a `stylex.createTheme(colors, {...})` theme to change the color tokens for one ComboBox. It is applied to both the root and the popover, because the popover renders outside the root and would not otherwise inherit the new values.

I removed `className` and `style` from `ComboBoxProps`, because `styles` replaces them. I also made the input-focus state local to the component, since React Aria's ComboBox doesn't expose it.

One choice to be aware of: the focus ring is always a 2px solid outline whose color is transparent when the field isn't focused, so that its color can transition.
