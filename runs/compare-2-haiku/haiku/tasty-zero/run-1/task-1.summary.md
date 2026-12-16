The ComboBox is now styled with Tasty at build time, and `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass. I did not test the customization path end to end: no user-side `tastyStatic(...)` extension is rendered anywhere, so that part is unverified.

**Changed files**
- `src/ComboBox.tsx`: the styles, two new props, and `data-element` attributes on each sub-element.
- `tasty-zero.config.ts`: three typography presets (`combo-label`, `combo-text`, `combo-caption`), needed because the config defined none.
- `tasty.config.ts`: the same three names, so `tasty:config-sync` passes.

Nothing else was touched. `App.tsx`, `CustomizedDemo.tsx`, the icons, the gallery CSS and the color tokens are unchanged.

**How a user customizes the ComboBox**

The component exports two static style objects, `comboBoxStyles` for the root and its parts and `comboBoxPopoverStyles` for the popover. A user extends one with `tastyStatic(base, {...})` from another file and passes the result as a prop:

```tsx
import { tastyStatic } from '@tenphi/tasty/static';
import { ComboBox, comboBoxStyles, comboBoxPopoverStyles } from './ComboBox';

const myRoot = tastyStatic(comboBoxStyles, {
  width: '40x',                                 // the root
  Field: { border: { '@own(hovered)': '1bw solid #accent' } }, // one state of a part
  '#accent': '#brand',                          // token value for this ComboBox
});
const myPopover = tastyStatic(comboBoxPopoverStyles, {
  '#accent': '#brand',                          // the popover is in a portal, so it needs its own tokens
});

<ComboBox rootStyles={myRoot} popoverStyles={myPopover} ... />
```

- **Root and parts:** a key named after a part (`Label`, `Field`, `Input`, `Button`, `Icon`, `Description`, `Error`) overrides that part. The popover parts are `Listbox`, `Option`, `Check` and `OptionLabel`.
- **One state:** use `@own(hovered)`, `@own(focus-within)`, `@own(pressed)` and so on, with the same key the base uses.
- **Tokens:** a `#token` key sets the value. It has to go in both `rootStyles` and `popoverStyles`, because the popover renders outside the root.
- **Props:** `rootStyles` and `popoverStyles` are the only additions. They are not on/off switches, and the existing props are unchanged.

**Choices I made**
- The styles are split into the root and popover objects because the popover renders in a portal and the root's sub-element selectors cannot reach it.
- Each option's checkmark and label carry their own `data-selected` and `data-disabled` attributes, from React Aria's render props. A parent-based selector did not compile to a working rule.
- The root's `className` is replaced by `rootStyles`, and any `className` the user passes is overridden. Tell me if you want the two merged.
- The 150 ms and 100 ms durations, and the reduced-motion override, live in a `$transition` token in each object, not in the global config.

**Checked in the screenshots**
- The selected option shows its checkmark and a bold label.
- The invalid field shows the danger border.
- The disabled field shows the disabled background.

I did not inspect the hover, focus-ring and open/close animation states in a browser, or the `custom-*` cases beyond a glance.
