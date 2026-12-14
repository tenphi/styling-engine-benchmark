The ComboBox is now styled with Tasty and matches `SPEC.md`. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` saved its three screenshots.

To check it beyond the screenshots, I ran a browser script against the build that measured every case in the gallery. Sizes, positions, colors and fonts in both sizes all match the spec, as do the field's hovered, focused, invalid, invalid-and-focused and disabled states. The popover is as wide as the field and 4px below it, and it flips to 4px above near the bottom of the page. With many items it stops at 280px and the list scrolls. With reduced motion every transition is 0s. I didn't watch the popover's opening and closing animations play; I only confirmed the CSS that drives them.

## How a user customizes it

They wrap it with `tasty(ComboBox, …)`, without touching `src/ComboBox.tsx`:

```tsx
const BrandComboBox = tasty(ComboBox, {
  styles:        { width: '100%', Label: { color: '#brand' } },  // root + Label, Description, Error
  fieldStyles:   { border: { hovered: '1bw #brand' } },          // field + Input, Placeholder
  buttonStyles:  { Icon: { color: '#brand' } },                  // button + Icon
  popoverStyles: { List: { padding: '1x' } },                    // popover + List
  optionStyles:  { Check: { color: '#brand' } },                 // option + Check, Label
  tokens:        { '#accent': '#brand', '#focus': '#brand-focus' },
});
```

- **Parts:** the field, button, popover and option are each their own Tasty component with their own `…Styles` prop. Every other part in the spec's table is a capitalized key inside one of those props, as shown in the comments above.
- **One state only:** a state map with no `''` key is added to the built-in states, so `border: { hovered: … }` changes only the hovered border and keeps the rest. A map that includes `''` replaces all of that property's states.
- **Colors for one ComboBox:** `tokens` sets the color tokens on that instance and on its popover, which renders outside it.
- The same props can also be passed directly on a single `<ComboBox>`. I checked that the example above type-checks and lints.

## Things you should know

- **`className` and `style` props removed:** Tasty sets both on the root, so `ComboBoxProps` no longer accepts them. Nothing in the app used them.
- **Button looks pressed while the list is open:** React Aria marks the button as pressed whenever the list is open, so it keeps the `pressed` background then. This is React Aria's built-in behavior.
- **Config changes:** I added `src/theme.tasty.ts` with:
  - a `@reduced-motion` state;
  - two text styles, `t2` (14/20) and `t3` (12/16), with bold at 600;
  - two timing tokens, `$transition` (150ms) and `$exit-transition` (100ms), which drop to 0s under reduced motion.

  `src/tasty-setup.ts` registers them and `tasty.config.ts` lists them; Tasty's sync check passes. The `$transition` value applies to any Tasty component in the app.
- **Disabled flag on the root:** Tasty renames `isDisabled` to `disabled` before it reaches React Aria. A small wrapper around the root passes it back, so the disabled state still works.
