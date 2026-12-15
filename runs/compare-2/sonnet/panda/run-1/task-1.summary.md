The ComboBox is now styled to `SPEC.md`. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` ran. I looked at the page and open-list screenshots. They show the sizes, invalid and disabled fields, the checkmark and the hover fill. I did not check the open and close animations, or the hovered and pressed states, in a browser.

**How it's built**
- The styles are a Panda slot recipe, `comboBox`, in `comboBox.recipe.ts`. It is registered in `panda.config.ts` together with the popover keyframes.
- It has one slot per `data-part` in the spec table, and a `size` variant for `medium` and `small`.
- States use React Aria's data attributes, such as `data-hovered`, `data-focus-within`, `data-invalid` and `data-selected`.
- Reduced motion turns off the transitions and the open and close animations.
- `src/ComboBox.tsx` applies each slot's class to its element. The `data-part` attributes, props, `offset` and `maxHeight` are unchanged.

**How a user customizes it**
- **Parts and states:** pass a `classNames` prop with one Panda `css()` class per part. The keys are `root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check` and `optionLabel`. These classes land in Panda's `utilities` layer, so they beat the recipe. State styles work the same way:
  ```tsx
  <ComboBox
    classNames={{
      root: css({ width: '320px' }),
      field: css({ _hover: { borderColor: 'brand' }, borderRadius: '999px' }),
    }}
  />
  ```
  `_hover` matches the real pointer hover. To target React Aria's own state attributes, write `'&[data-focus-within]'`, `'&[data-invalid]'` and so on.
- **Color tokens for one ComboBox:** pass `classNames.theme`, for example `css({ '--colors-accent': 'var(--colors-brand)' })`. It is applied to both the root and the popover, because the popover renders outside the root.
- **Defaults for every ComboBox:** edit the `comboBox` slot recipe in the config. A plain `className` on the root still works as well.

I treated "12px from the border to the input text" as 12px of padding inside the 1px border.
