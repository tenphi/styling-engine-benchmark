The ComboBox is styled with Panda CSS as `SPEC.md` describes. `pnpm typecheck`, `pnpm lint` and `pnpm build` pass, and `pnpm screenshot` saved the page and both open lists. I checked the screenshots by eye; I did not measure pixel positions against the spec.

**What changed**
- **`comboBox.recipe.ts` (new):** a Panda slot recipe `comboBox` with a slot for each `data-part` in the spec, and a `size` variant with the medium and small values. It also holds the popover's open and close keyframes.
- **`panda.config.ts`:** registers the recipe and keyframes under `theme.extend`, and adds `staticCss` for every `size`, since the component passes size as a runtime prop.
- **`src/ComboBox.tsx`:** applies the recipe classes to each part. Props, `data-part` and `data-size` attributes, `offset={4}` and `maxHeight={280}` are unchanged. The popover now portals into an empty `display: contents` container inside the root instead of `document.body`, so a token scope on the ComboBox reaches the list. The root also still accepts a `className`.

Untouched, as the task required: `App.tsx`, `CustomizedDemo.tsx`, `items.ts`, `icons.tsx`, `gallery.css`, `tokens.ts`.

**How a user customizes it**
- **Styles of any part or state:** edit the slot in `comboBox.recipe.ts`. For example, the field's hovered border is `field` → `'&:hover:not(...)'` → `borderColor`. This changes every ComboBox, not one instance.
- **Size variants:** the `medium` and `small` blocks in the recipe.
- **Color tokens for one ComboBox:** define a theme in `panda.config.ts` under `themes` with the overridden semantic tokens, add its name to `staticCss.themes`, then wrap the ComboBox in an element with `data-panda-theme="<name>"`. Because the popover now sits inside the ComboBox's DOM, it inherits the theme. I did not test this end to end.

**Choices and caveats**
- State precedence (disabled > invalid > focused > hovered) is written as mutually exclusive selectors with `:not(...)` guards, so it does not depend on CSS order. I checked the states in the gallery screenshots, not exhaustively.
- Animations and transitions sit under Panda's `_motionSafe` condition, so reduced motion turns them all off.
- The field's 12px and 4px spacings are measured inside the 1px border (CSS padding). If the spec means from the outer border edge, the values are 1px off.
- The popover-in-root approach relies on React Aria's `UNSTABLE_portalContainer` prop, which is marked unstable and may change in a future release.
