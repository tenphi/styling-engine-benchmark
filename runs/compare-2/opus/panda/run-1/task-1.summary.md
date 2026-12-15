The ComboBox is now styled to match `SPEC.md`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass. I measured every state in a browser: sizes, colors, focus rings, transitions, the open list, the flipped popover, and selected and disabled options. The built CSS uses only colors from `TOKENS.md`.

**What I changed**
- **`src/theme/comboBox.recipe.ts`** (new): a Panda slot recipe called `comboBox`. Its slots are the spec's parts (`root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check`, `optionLabel`), and it has a `size` variant for `medium` and `small`. All animations are skipped when the user prefers reduced motion.
- **`panda.config.ts`**: registers the recipe, adds the popover's open and close animations, and adds named states that follow React Aria's attributes. They include `_hovered`, `_focused`, `_comboBoxDisabled`, `_comboBoxOpen`, `_optionSelected`, `_optionDisabled` and `_placementTop`.
- **`src/ComboBox.tsx`**: same behavior, `data-part` attributes, `offset` and `maxHeight`. It applies the recipe and accepts one style prop per part.

**How a user customizes the ComboBox**
1. **For one ComboBox**, pass Panda style objects through the `css` prop (or `rootCss`) for the root and one `<part>Css` prop for each part: `labelCss`, `fieldCss`, `inputCss`, `buttonCss`, `iconCss`, `descriptionCss`, `errorCss`, `popoverCss`, `listboxCss`, `optionCss`, `checkCss` and `optionLabelCss`. Panda builds the CSS where the component is used, and these styles always override the defaults.
   ```tsx
   <ComboBox
     fieldCss={{ borderRadius: 'full', _hovered: { borderColor: 'brand' } }}
     optionLabelCss={{ _optionSelected: { color: 'brand' } }}
   />
   ```
2. **To change color tokens for one ComboBox**, set the token's variable in those same props, for example `css={{ '--colors-accent': '{colors.brand}', '--colors-focus': '{colors.brand-focus}' }}`. The list is drawn outside the ComboBox in the page, so it doesn't pick up values set on the root. Put the same overrides in `popoverCss` as well to recolor the list.
3. **For every ComboBox**, change the recipe in `panda.config.ts` under `theme.extend.slotRecipes.comboBox`. You can change base styles, states and sizes there.

**Things to know**
- **Input text styles:** `src/gallery.css` sets `input { font: inherit; color: inherit }` without a cascade layer, so it overrides every Panda style. That's why the field sets the input's font and color and the input inherits them. In this gallery, `inputCss` can't change the input's font or text color; use `fieldCss` instead. Its placeholder styles still work.
- **Button while open:** React Aria marks the button as pressed while the list is open, so it keeps the `pressed` background then. You can see this in `screenshots/open.png`.
- **Test edit reverted:** I edited `CustomizedDemo.tsx` temporarily to check that the overrides above produce CSS, then restored it. The emitted rules were correct, and in the browser the token override recolored the checkmark and the hover override changed the field's border.
