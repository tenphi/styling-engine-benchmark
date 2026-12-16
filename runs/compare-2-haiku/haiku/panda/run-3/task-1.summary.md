The ComboBox is now styled with a Panda slot recipe, and `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass. I checked the open list and the gallery states in the screenshots. I did not test the token-override path in a browser.

**What changed**
- **`comboBox.recipe.ts`** (new): a `defineSlotRecipe` with one slot per `data-part` in the spec, plus a `size` variant for medium and small. Every colour is one of the tokens in `TOKENS.md`. The states are nested selectors driven by React Aria's data attributes, ordered so disabled > invalid > focused > hovered. The popover's open and close animations are keyframes.
- **`panda.config.ts`**: registers the recipe under `theme.extend.slotRecipes`, adds the keyframes, and sets `staticCss` so both sizes are emitted even though the size is passed at runtime.
- **`src/ComboBox.tsx`**: applies the recipe classes to each part and keeps every `data-part`, `data-size`, `offset={4}` and `maxHeight={280}`. Behaviour and other props are unchanged.

**How a user customizes it**
1. **Styles for every ComboBox (any root or part, any state):** edit the slot's block in `comboBox.recipe.ts`, for example `field['&[data-hovered]'] = { borderColor: ... }`, then run `pnpm prepare`. This is the Panda config route and does not touch the component.
2. **Colour tokens for one ComboBox:** pass a `css()` class as `className`, e.g. `className={css({ '--colors-border': 'red' })}`. The popover is portaled out of the root, so the class is applied to both the root and the popover. Use it only for custom properties, because root layout styles would also land on the popover.

**Things to be aware of**
- `className` is a new prop. It is the only one I added, and it does not switch a look on or off.
- The `className` token override is untested in a browser. The gallery has no case that sets it, and I did not change `App.tsx`.
- The `outline` uses the keyword `transparent` when unfocused, so the focus ring colour can transition. I read the spec's "transparent background" as a keyword and not a colour value.
- The chevron rotation is driven by `aria-expanded` on the button. The screenshots show it rotated when open.
