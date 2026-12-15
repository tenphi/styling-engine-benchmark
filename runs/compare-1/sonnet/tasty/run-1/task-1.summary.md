The ComboBox is now styled with Tasty to match `SPEC.md`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `tasty:config-sync` pass, and the screenshots look right. I checked the page and open-list screenshots by eye only. Hover, press, the closing animation and reduced motion were not checked in a browser, and I didn't look at the third screenshot (`screenshots/open-custom.png`).

Most of the field and button sizes, the popover radii and the 6px root gap come out of Tasty units (`x`, `r`, `cr`). I didn't print the generated CSS to confirm the pixel values. The popover width reads React Aria's `--trigger-width`.

Besides `src/ComboBox.tsx`, I edited `src/tasty-setup.ts` and `tasty.config.ts`. They now add:
- A `@reduced-motion` state.
- `caption` and `body` text presets.
- `$motion-in` (150ms) and `$motion-out` (100ms) duration tokens.

**How to customize it**

Every part is its own `tasty()` component and gets its own styles prop on `ComboBox`:
- `styles` for the root.
- `labelStyles`, `fieldStyles`, `inputStyles`, `buttonStyles`, `iconStyles`, `descriptionStyles`, `errorStyles`, `popoverStyles`, `listboxStyles`, `optionStyles`, `checkStyles`, `optionLabelStyles`.
- `tokens` overrides color tokens (for example `{ '#accent': '#brand' }`) for that ComboBox and its popover. The popover renders in a portal, so `ComboBox` passes it the tokens itself.

You can pass these as props, or extend the component once:

```tsx
const BrandComboBox = tasty(ComboBox, {
  fieldStyles: { radius: 'round', border: { hovered: '1bw #brand' } },
  tokens: { '#accent': '#brand' },
});
```

A state map without a `''` key merges into the part's existing states. That example changes only the field's hover border and leaves the other border states alone.

The popover's state-dependent styles (size, placement, entering and exiting) can be changed the same way through `popoverStyles`.
