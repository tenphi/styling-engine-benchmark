The ComboBox is styled to `SPEC.md` with a Panda slot recipe. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass. I looked at the open-list and page screenshots, and they match the spec. I did not check the closing animation, the opens-above-the-field animation, or reduced motion in a browser.

**How it is built**
- The `comboBox` slot recipe is in `comboBox.recipe.ts` and is registered in `panda.config.ts`. It has one slot per `data-part` and uses only the tokens from `TOKENS.md`.
- Sizes and states are selectors on the `data-size`, `data-hovered`, `data-focus-within`, `data-invalid`, `data-disabled`, `data-open`, `data-selected` and `data-placement` attributes. The recipe has no variant props.
- The four open/close animations are keyframes in the config.
- `src/ComboBox.tsx` applies the recipe's classes to each part. It keeps all `data-part` attributes, `offset={4}` and `maxHeight={280}`.

**How a user customizes it**
- **Per part, without editing the component:** pass `classNames`, an object keyed by part name (`root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check`, `optionLabel`). Each value is a class string, usually from `css()`. The root also accepts `className`.
- **Why overrides win:** they are Panda utilities, which sit in a later cascade layer than the recipe.
- **One state:** use the state's selector, for example `classNames={{ field: css({ '&[data-hovered]': { borderColor: 'brand' } }) }}`.
- **Color tokens for one ComboBox:** override the CSS variables on the root, for example `classNames={{ root: css({ '--colors-accent': '{colors.brand}' }) }}`.
- **For every ComboBox:** edit the `comboBox` recipe in the config, or override it in a preset.

The spec says the input text starts 12px "after" the field's left border. I read that as 12px of padding inside the border (10px for `small`).
