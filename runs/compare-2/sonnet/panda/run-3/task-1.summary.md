The ComboBox is styled to the spec. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` ran. I only looked at the page and open-list screenshots, not the hover, pressed or animation states, and I didn't check the per-ComboBox token override in a browser.

**How it's built**
- The styles are a Panda slot recipe, `comboBox`, in the new `comboBox.recipe.ts`, registered in `panda.config.ts`.
- The recipe has one slot per spec part. The `size` variant covers medium and small, and `staticCss` emits both because `size` is only known at runtime.
- The four popover keyframes are in the config. Animations are wrapped in `_motionSafe` and transitions are switched off under `prefers-reduced-motion`.
- `src/ComboBox.tsx` applies each slot's class to its part. Behavior, props, `offset`, `maxHeight` and the `data-part` attributes are unchanged.
- It uses only the tokens from `TOKENS.md`. The one non-token color is `transparent`: the field's outline starts transparent so the focus ring can transition, and the button background is transparent as the spec says.

**How a user customizes it**
- **Root:** pass `className`, for example `className={css({ width: '320px' })}`.
- **Any part:** pass `classNames`, keyed by `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check` and `optionLabel`.
  - Each value is a Panda `css()` class.
  - States are written with Panda conditions. For example, `classNames={{ field: css({ _hover: { borderColor: 'danger' } }) }}` changes the field's border on hover.
  - These classes win over the recipe, because Panda's utilities layer comes after its recipes layer.
- **Color tokens for one ComboBox:** pass `classNames={{ tokens: css({ '--colors-accent': '...' }) }}`. The popover is rendered outside the root, so `tokens` puts the class on both the root and the popover. A class on `className` alone wouldn't reach the list.
- **For every ComboBox:** override or extend the `comboBox` slot recipe in the Panda config (`theme.extend.slotRecipes`).

The `classNames` prop and the string-only `className` type are the only changes to the component's props. Neither switches a look on or off.
