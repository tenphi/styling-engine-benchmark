The ComboBox now matches `SPEC.md`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass. I also measured the gallery in a headless browser: sizes for both sizes, the field's colors and focus ring in every state and combination, popover position and the flip above the field, option states and list scrolling all came out as the spec says.

**Changes outside `ComboBox.tsx`:** I added two typography presets, `body` (14/20) and `caption` (12/16, weight 600 when bold), to `src/tasty-setup.ts`, and listed them in `tasty.config.ts`. That's because this project's Tasty rules want font sizes set through `preset`, and no presets existed. `tasty:config-sync` reports the config in sync.

**Lint exceptions:** I silenced four lint warnings on single lines, each with a reason. Three are where `ComboBox` passes a user's styles on to its inner parts, which is the exception the rule's docs describe. The fourth is a false alarm on React Aria's `maxHeight={280}`.

**One untested area:** the opening/closing animations and reduced-motion handling are written to the spec, but I didn't check them frame by frame.

## How a user customizes the ComboBox

They wrap it with `tasty()`, the same way you'd extend any Tasty component:

```tsx
const BrandComboBox = tasty(ComboBox, {
  // Root and the parts inside it: Label, Field, Input (and Input.Placeholder), Button, Icon, Description, Error
  styles: {
    width: '100%',
    Field: { border: { '@own(hovered)': '1bw solid #brand' } }, // one state only; the other states stay
  },
  // The popover and its list
  popoverStyles: { fill: '#brand-soft', Listbox: { padding: '1x' } },
  // Each option and its parts: Check, OptionLabel
  optionStyles: { Check: { color: '#brand' } },
  // Color token values for this ComboBox only, including inside the popover
  tokens: { '#accent': '#brand', '#focus': '#brand-focus' },
});
```

- **Why three style props:** the popover renders outside the root, and each option needs its own selected/disabled states. So styles are grouped by where they apply: `styles`, `popoverStyles` and `optionStyles`.
- **Changing one state:** leave out the `''` key and only that state changes. Including `''` replaces that property's whole state map.
- **States they can target:**
  - On the root: `disabled`, `invalid`, `focused`, `open`, `size=small`.
  - On a part's own state: `@own(hovered)`, `@own(pressed)`.
  - On the popover: `placement=top`.
  - On an option: `focused`, `hovered`, `selected`, `disabled`.
- **Other props:** `tokens` also works as a prop on a single instance. The component's existing props (including React Aria's function forms of `className` and `style`), the popover's `offset`/`maxHeight`, and every `data-part` are unchanged, and there are no look-switching props.

To confirm this works, I temporarily put a wrapper like the one above in `CustomizedDemo.tsx` and measured it in the browser. The width, hover border, popover fill, checkmark color and token values all applied. I then restored the file, so it's unchanged.
