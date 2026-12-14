The ComboBox is now styled as `SPEC.md` describes, and you can customize it without editing `src/ComboBox.tsx`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass with no errors or warnings. I also measured the page in a browser: sizes, spacing, corner radii, the popover's position and its flip above the field match the spec, and so do the state colors.

**What changed**
- **`src/ComboBox.recipe.ts`** (new): a Panda slot recipe called `comboBox`, with one slot per part in the spec's table and a `size` variant (`medium` / `small`). The spec's state order (disabled, then invalid, focused, hovered) comes from the order the states are written in the recipe. All transitions and the popover animations turn off when the user prefers reduced motion.
- **`panda.config.ts`**: registers the recipe and the popover's open and close animations. It also makes Panda generate both sizes, and stops Panda from reading React Aria's `offset` and `maxHeight` props as style props.
- **`src/ComboBox.tsx`**: puts the recipe's classes on each part. The props, the behavior, `offset`, `maxHeight` and every `data-part` are unchanged.

**How a user customizes the ComboBox**

They use Panda's own `css` prop and `*Css` props, one per part:
- **Root:** `css`.
- **Parts:** `labelCss`, `fieldCss`, `inputCss`, `buttonCss`, `iconCss`, `descriptionCss`, `errorCss`, `popoverCss`, `listboxCss`, `optionCss`, `checkCss`, `optionLabelCss`.
- **Styles, including one state:** each prop takes a normal Panda style object, so conditions work, e.g. `fieldCss={{ _hover: { borderColor: 'brand' } }}`. These styles always win over the recipe's.
- **Color tokens for one ComboBox:** override the token's CSS variable on that instance, e.g. `css={{ '--colors-accent': '{colors.brand}', '--colors-focus': '{colors.brand-focus}' }}`. The list is rendered outside the root (React Aria puts it in a portal), so any variables the list uses must be set on `popoverCss` too.
- **Every ComboBox in the app:** extend `theme.extend.slotRecipes.comboBox` in `panda.config.ts`. This uses the same slot names.

I checked a throwaway test file using these props: Panda generated the CSS for hover states, token variables and nested selectors. I then deleted the file.

**Things to know**
- **A user's state override also beats disabled and invalid.** For example, a `_hover` border in `fieldCss` also applies when the field is invalid or disabled. To keep the spec's order, a user writes the override inside that state, like `_hover: { _disabled: … }`.
- **`src/gallery.css` blocks some input styles.** It sets `button, input { font: inherit; color: inherit }` outside Panda's layers, so it beats the input's own Panda styles. I put the input's font and color on the field as well, and the input inherits them. On this page, a user who wants to change the input's font or color should put the override in `fieldCss`; `inputCss` won't take effect for those two properties.
