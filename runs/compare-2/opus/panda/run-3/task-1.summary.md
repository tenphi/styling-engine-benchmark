The ComboBox is now styled to `SPEC.md`. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass clean, and `pnpm screenshot` saved new screenshots. I also checked the computed styles in a browser against the spec, and they matched:
- **Field:** heights, corner radii and padding for both sizes, and the border, background and focus ring in every state, including the combined ones (hovered invalid, focused invalid, disabled invalid).
- **Popover:** 4px below the field and as wide as it, flips above near the bottom of the page, and the long list scrolls inside 280px.
- **Options:** label text starts 32px in; a disabled option is `text-disabled`.

I didn't measure the open/close animations or the reduced-motion behaviour in the browser; they're written to the spec but untested.

**How it's built:** the styles are a Panda config slot recipe, `comboBox`, in `src/combo-box.recipe.ts`. It's registered in `panda.config.ts` along with two keyframes for the popover. It has one slot per `data-part` and a `size` variant. All `data-part` attributes, the `offset` and `maxHeight` are unchanged.

## How a user customizes the ComboBox

**Every ComboBox:** extend the recipe in `panda.config.ts`. Panda merges it into the existing recipe:
```ts
theme: { extend: { slotRecipes: { comboBox: {
  base: { field: { borderRadius: '0' } },
  variants: { size: { small: { option: { height: '24px' } } } },
} } } }
```

**One ComboBox:** pass `css` for the root, or `<slot>Css` for a part: `labelCss`, `fieldCss`, `inputCss`, `buttonCss`, `iconCss`, `descriptionCss`, `errorCss`, `popoverCss`, `listboxCss`, `optionCss`, `checkCss`, `optionLabelCss`. Panda picks these up where the component is used, and they always win over the recipe.
- **One state:** states use React Aria's data attributes, so you key on those: `fieldCss={{ '&[data-hovered]': { borderColor: 'brand' } }}`.
- **Color tokens:** set the token's variable, for example `css={{ '--colors-accent': '{colors.brand}' }}`. The popover is rendered outside the root, so put the same override in `popoverCss` too, or it won't reach the list.

Three things to know:
- **Lint rule turned off in one place:** inside the component, Panda's linter warns about the `css(...)` calls that turn these props into classes. That's the pattern Panda's docs recommend, so I turned the rule off for that block, with a comment explaining why.
- **The gallery's CSS overrides the input's text styles:** `gallery.css` has an unlayered `input { font: inherit; color: inherit }` rule, which beats any Panda style. So the input's font and color are also set on the field, and the input inherits them. On this page, `inputCss` can't change the input's font or text color; use `fieldCss` for those.
- **A state override in `<slot>Css` beats every state in the recipe:** for example, a hover border set this way also shows on a hovered disabled field. To avoid that, guard the selector, e.g. `'&[data-hovered]:not([data-disabled])'`.
