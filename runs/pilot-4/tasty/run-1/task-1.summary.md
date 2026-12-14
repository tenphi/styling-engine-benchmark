The ComboBox in `src/ComboBox.tsx` is now styled with Tasty to match `SPEC.md`. `pnpm build`, `typecheck` and `lint` pass, the files are Prettier-clean, and `pnpm screenshot` saved its screenshots. In a browser I measured both sizes and the open list, and they match the spec: field height, radii, input inset, the 4px gaps, button size, popover width, offset and shadow, option height, the 32px label start, the bold selected label and checkmark, the turned chevron, the focus ring, and the list opening above the field near the bottom of the page.

**How a user customizes it.** They wrap it with `tasty(ComboBox, …)`; `src/ComboBox.tsx` doesn't change:

```tsx
const BrandComboBox = tasty(ComboBox, {
  styles: { width: '100%', Label: { color: '#brand' } },      // root + Label, Description, Error
  fieldStyles: { radius: 'round', border: { hovered: '1bw #brand' } },
  inputStyles: { Placeholder: { color: '#brand' } },          // input + its placeholder
  buttonStyles: { Icon: { color: '#brand' } },                // button + chevron
  popoverStyles: { ListBox: { gap: '.5x' } },                 // popover + list
  optionStyles: { Check: { color: '#brand' } },               // option + Check, OptionLabel
  tokens: { '#accent': '#brand', '#focus': '#brand-focus' },  // colors for this ComboBox only
});
```

- **Parts:** the field, input, button, popover and option each have their own `*Styles` option. The smaller parts are named keys inside the styles of the part they belong to: `Label`, `Description`, `Error`, `Placeholder`, `Icon`, `ListBox`, `Check` and `OptionLabel`.
- **One state:** a state map without a `''` key, like the `hovered` border above, changes only that state and keeps the others.
- **Color tokens:** `tokens` reaches both the root and the popover, so the open list picks up the new colors too.

I compiled this exact example with `typecheck` and `lint`, then deleted it. I didn't render it in the browser.

**Things that behave differently from what you might expect:**
- **Props:** `className` and `style` are no longer accepted, because Tasty manages those itself. Restyling goes through the options above.
- **Button while open:** React Aria marks the button as pressed while the list is open, so it shows the `pressed` background then.
- **Focus ring:** when the field isn't focused it has a transparent 2px outline rather than none. That lets the ring's color fade in with the 150ms transition; it looks the same as no ring.

**Config changes:** `src/tasty-setup.ts` now defines two text styles (`text` at 14/20 and `caption` at 12/16, both 600 when bold). It also sets the transition durations (150ms, and 100ms for closing) and adds a `@reduced-motion` state, which turns off every transition and the open/close animation. `tasty.config.ts` lists the new names, and Tasty's config check reports it in sync. The color tokens are unchanged.
