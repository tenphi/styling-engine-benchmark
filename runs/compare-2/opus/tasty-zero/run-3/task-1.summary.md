I styled the ComboBox to the spec with build-time Tasty (`tastyStatic()`). `pnpm build`, `pnpm typecheck` and `pnpm lint` pass with no problems, and `pnpm screenshot` saved the page and both open lists.

I measured the gallery in the browser and the numbers match the spec:
- **Field:** 40px tall at `medium` and 32px at `small`, with the input text 12px (10px) inside the border.
- **Button:** 32px (24px) wide, sitting 4px from the field's right border.
- **Popover:** same left edge and width as the field, 4px below it. Options are 32px tall. The icon turns 180° when the list opens, and the focused field shows the `focus` ring.

**Changes outside `ComboBox.tsx`:** I added two text presets (`body` for 14/20 text, `caption` for 12/16) and a `@reduced-motion` state to `tasty-zero.config.ts`, and listed them in `tasty.config.ts`. `tasty:config-sync` reports the two files in sync. The task's no-touch files and the color tokens are unchanged.

## How a user customizes the ComboBox

`ComboBox.tsx` exports one default style per part that has its own states or renders in the popover. The simpler parts are sub-elements of one of these:

| Prop            | Default to extend       | Sub-elements                    |
| --------------- | ----------------------- | ------------------------------- |
| `styles` (root) | `comboBoxStyles`        | `Label`, `Description`, `Error` |
| `fieldStyles`   | `comboBoxFieldStyles`   |                                 |
| `inputStyles`   | `comboBoxInputStyles`   | `Placeholder`                   |
| `buttonStyles`  | `comboBoxButtonStyles`  | `Icon`                          |
| `popoverStyles` | `comboBoxPopoverStyles` | `ListBox`                       |
| `optionStyles`  | `comboBoxOptionStyles`  | `Check`, `OptionLabel`          |

A user extends a default with `tastyStatic(base, styles)` in their own file and passes the result to the matching prop:

```tsx
const root = tastyStatic(comboBoxStyles, {
  '#accent': '#brand',
  width: '100%',
  Label: { color: '#brand' },
});
const field = tastyStatic(comboBoxFieldStyles, {
  border: { hovered: '1bw #brand' },
});
const popover = tastyStatic(comboBoxPopoverStyles, { '#accent': '#brand' });

<ComboBox styles={root} fieldStyles={field} popoverStyles={popover} … />;
```

- **One state only:** a state map without a `''` key changes just the states it names. In the example, only the hovered border changes and the field's other states stay as they were.
- **Color tokens for one ComboBox:** set a token key such as `'#accent': '#brand'` in `styles`. The popover is rendered outside the ComboBox, so the same key also has to go in `popoverStyles`. If it's left out there, the open list keeps the default colors.
- **No on/off props:** nothing like `isRounded` or `isBordered` was added. `size` still picks between `medium` and `small`.

To check this, I temporarily wrote the example above into `CustomizedDemo.tsx`. The build emitted the extended styles, and the custom label and accent came out in the brand color. I then put `CustomizedDemo.tsx` back as it was, so the gallery's `custom-*` cases still show the default look.
