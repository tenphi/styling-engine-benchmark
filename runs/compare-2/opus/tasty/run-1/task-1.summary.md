I've styled the ComboBox in `src/ComboBox.tsx` with Tasty to match `SPEC.md`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass, and the Tasty lint check reports no problems. I measured the page in a browser and the sizes match the spec: field heights 40/32, input text starting 12/10px after the border, 32/24 buttons, the popover lined up with the field's left edge and width, 32px to the option label, and the colors in each state.

**Other files I changed:** `src/tasty-setup.ts` now defines text presets `t2` (14/20) and `t3` (12/16), with bold set to 600. It also adds a `@reduced-motion` state and two timing tokens, `$transition` (150ms) and `$fast-transition` (100ms), which both drop to `0s` when the user prefers reduced motion. Tasty's rules don't allow raw durations or font sizes in styles, so these had to live in the config. `tasty.config.ts` lists the new names, and the config sync check passes. I didn't touch the color tokens.

**Things you should know:**
- **The button shows the `pressed` background while the list is open.** React Aria marks the button as pressed for as long as the list is open. You can see it in `screenshots/open.png`. If you'd rather it only show during an actual press, tell me and I'll change it.
- **I removed the `className` and `style` props from `ComboBoxProps`.** Tasty manages those on its components, and its docs say to leave them out. Nothing in the gallery used them.

## How a user customizes the ComboBox

You wrap it with `tasty()`, without editing `src/ComboBox.tsx`:

```tsx
const MyComboBox = tasty(ComboBox, {
  styles:        { width: '100%', Label: { color: '#brand' } },   // root + Label, Description, Error
  fieldStyles:   { border: { hovered: '1bw #brand' } },           // field
  inputStyles:   { Placeholder: { color: '#text' } },             // input + its placeholder
  buttonStyles:  { fill: { hovered: '#brand-soft' }, Icon: { color: '#brand' } }, // button + chevron
  popoverStyles: { radius: '2x', ListBox: { gap: '.5x' } },       // popover + list
  optionStyles:  { Check: { color: '#brand' }, Label: { color: '#text' } },        // option + check, label
  tokens:        { '#accent': '#brand', '#focus': '#brand-focus' },                // token values for this ComboBox
});
```

- **One prop per part:** there is a `*Styles` prop for each part that has its own states (field, input, button, popover, option). The smaller parts are named keys inside the styles of the part that holds them: `Label`, `Description` and `Error` in `styles`, `Icon` in `buttonStyles`, `ListBox` in `popoverStyles`, and `Check` and `Label` in `optionStyles`.
- **Changing one state:** if you leave out the `''` (default) key, your map adds to the existing states. In the example above, `fieldStyles: { border: { hovered: … } }` changes only the hovered border and keeps the default, focused, invalid and disabled ones.
- **Replacing a style:** if you include the `''` key, your map replaces that style's states completely.
- **Token values:** `tokens` are set on the root and passed to the popover too, so the new colors also apply inside the open list. They only affect that one ComboBox.
- **States you can target:**
  - Field: `hovered`, `focus-within`, `invalid`, `disabled`
  - Button: `hovered`, `pressed`, `open`
  - Option: `hovered`, `focused`, `selected`, `disabled`
  - Popover: `entering`, `exiting`, `placement=top`
  - Every part: `size=small`

I checked that this example compiles and passes lint, but I didn't add it to the app.
