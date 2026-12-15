The ComboBox is now styled with Tasty to match `SPEC.md`. `pnpm build`, `pnpm typecheck` and `pnpm lint` all pass, and the Tasty-only lint reports no problems. `pnpm screenshot` saved the three screenshots, and they look right.

I also measured the page in the browser. The field, button, popover and option sizes, corner radii, spacing and shadow match the spec at both sizes, and the popover opens above the field when there is no room below. Hover, focus rings, motion and reduced motion were not tested in a browser, so those still need a look.

**What changed**
- **`src/ComboBox.tsx`:** the label, description and error are styled from the root. The field, input, button, popover and option are each their own Tasty component. The list, icon, checkmark and option label are styled from their parent part. Every `data-part` attribute, `offset={4}` and `maxHeight={280}` is kept.
- **`src/tasty-setup.ts` and `tasty.config.ts`:** Tasty's rules say not to set raw font sizes or durations, so I added two text styles to the config (14/20 and 12/16, both 600 when bold). I also added a 150ms default transition, a 100ms one for closing, and a reduced-motion setting that sets both to 0s. Both files list the same names (the check `tasty:config-sync` confirms this).
- I did not edit the color tokens or the files you listed.

**How a user customizes it**

A user wraps it with `tasty(ComboBox, …)`, without editing `src/ComboBox.tsx`:

```tsx
const BrandComboBox = tasty(ComboBox, {
  styles: { width: '100%', Label: { color: '#brand' } },       // root + Label, Description, Error
  fieldStyles: { border: { hovered: '1bw #brand' } },          // field; one state only
  inputStyles: { Placeholder: { color: '#text' } },            // input + its placeholder
  buttonStyles: { Icon: { color: '#brand' } },                 // button + Icon
  popoverStyles: { radius: '2x', ListBox: { gap: '2px' } },    // popover + the list
  optionStyles: { Check: { color: '#brand' } },                // option + Check, Label
  tokens: { '#accent': '#brand', '#focus': '#brand-focus' },   // colors for this ComboBox only
});
```

- **One state only:** a style for a state that leaves out the `''` key keeps the built-in states and changes just that one, like the hover border above. Including `''` replaces all of them.
- **Colors for one instance:** `tokens` applies to that ComboBox and to its popover, even though the popover renders outside it.
- **Per instance:** the same props (`styles`, `fieldStyles`, `inputStyles`, `buttonStyles`, `popoverStyles`, `optionStyles`, `tokens`) can also be passed directly.

There are no on/off look props. I confirmed that an extension like the one above type-checks.

`CustomizedDemo.tsx` is unchanged, so the `custom-*` cases still show the default look.
