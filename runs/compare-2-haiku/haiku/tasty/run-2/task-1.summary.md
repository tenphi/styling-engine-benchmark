The gallery screenshot matches what I intended. Each state renders: the default and small fields, the selected value, the red invalid field with its message, the grey disabled fields, and the flipped chevron on the open list. The popover lines up with the field width and shows the bold selected option with its checkmark.

I haven't verified the focus ring, the hover states or the motion by looking at them, and I haven't checked the customization route with a test file. The checks I ran were typecheck, lint, the Tasty lint, config sync and build, all passing.

## What changed

- **`src/tasty-setup.ts`**: added the 150ms/100ms motion tokens (0s under reduced motion), a `ring` unit (2px) for the focus ring, and three presets: `combo-label` (12/16/600), `combo-text` (14/20/400) and `combo-caption` (12/16/400).
- **`tasty.config.ts`**: lists the new tokens, unit and presets so the linter knows them.
- **`src/ComboBox.tsx`**: the component is now styled with Tasty. Every `data-part` is kept, and each part also gets a matching `data-element`. The `offset` and `maxHeight` are unchanged.

## How a user customizes the ComboBox

Without editing `ComboBox.tsx`, through `tasty(ComboBox, …)` or the same props on an instance:

- **`styles`**: the root. Its sub-elements are `Label`, `Input`, `Placeholder` (the input's placeholder), `Description` and `Error`.
- **`fieldStyles`**: the field, including per-state styles such as `border: { hovered: '1bw solid #accent' }`.
- **`buttonStyles`**: the button, with `Icon` for the chevron.
- **`popoverStyles`**: the popover, with `Listbox` for the list inside it.
- **`optionStyles`**: each option, with `Check` and `OptionLabel`.
- **`tokens`**: color token values for one ComboBox. It is also passed to the popover, which renders in a portal.

Example: `const DangerCombo = tasty(ComboBox, { fieldStyles: { border: { hovered: '1bw solid #danger' } }, tokens: { '#accent': '#brand' } })`.

## Not yet checked

- The 2px focus ring and the hover and pressed colors need a look in a browser.
- Dark mode, reduced motion and the opening and closing animations are unverified.
- The customization example above is untested.
- `src/App.tsx`, `CustomizedDemo.tsx`, `items.ts`, `icons.tsx`, `gallery.css` and the color tokens are untouched. I also left the generated `dist/` and `screenshots/` folders in place, and I didn't commit anything.
