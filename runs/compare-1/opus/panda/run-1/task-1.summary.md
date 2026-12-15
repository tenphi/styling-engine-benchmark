The ComboBox is now styled to `SPEC.md` with a Panda **config slot recipe** called `comboBox`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass. I checked the screenshots and measured these in the browser: input text starts 12px after the border, options are 32px tall with labels 32px in, the popover is as wide as the field and flips above it near the bottom of the page.

**What changed**
- **`theme/combo-box.ts`** (new): the recipe has one slot per `data-part`, a `size` variant (`medium` by default, `small`), and the popover keyframes. It ships as a preset, `comboBoxPreset`, so a user's changes merge on top of it.
- **`panda.config.ts`**: adds `comboBoxPreset` to `presets`.
- **`tsconfig.json`**: now also checks `theme/`.
- **`src/ComboBox.tsx`**: puts the recipe's class names on each part and keeps the root's own `className`. The markup, `data-part` attributes, `offset` and `maxHeight` are unchanged. Any recipe variant becomes a typed prop, with nothing added to the component.

Transitions and the popover animation only run when reduced motion is off. While the list is open the button shows the `pressed` background, because React Aria marks the button as pressed for that whole time.

**How a user customizes it** (all in `panda.config.ts`, then `pnpm prepare`). The changes go under `theme.extend.slotRecipes.comboBox` and merge into the recipe, so only what you write changes:

```ts
theme: {
  extend: {
    slotRecipes: {
      comboBox: {
        // a part, or one state of a part (use the same condition key as the recipe)
        base: { root: { width: 'full' }, field: { _hover: { borderColor: 'brand' } } },
        // one size
        variants: {
          size: { small: { option: { height: '8' } } },
          // a new variant: becomes a prop, so it changes only the ComboBoxes that pass it
          tone: {
            brand: {
              // override color tokens for one ComboBox; repeat on `popover`,
              // because the popover is rendered outside the root
              root: { '--colors-accent': '{colors.brand}', '--colors-focus': '{colors.brand-focus}' },
              popover: { '--colors-accent': '{colors.brand}' },
            },
          },
        },
      },
    },
  },
}
```

Then `<ComboBox tone="brand" … />` uses the new look, and the prop is typed. The keys for each state are listed in `theme/combo-box.ts`: `_hover`, `_focusWithin`, `_invalid`, `_disabled` and `_pressed`, plus selectors like `'[data-selected] > &'` for the checkmark and option label. A class passed in the root's `className` also overrides the root styles, because utility styles win over recipe styles.

I tested this with a temporary config extension and a `<ComboBox tone="brand">` file, then removed both. The new prop typechecked, the hover override replaced the default `border-strong`, and the token overrides were in the CSS. `CustomizedDemo.tsx` is unchanged and still renders the default look.
