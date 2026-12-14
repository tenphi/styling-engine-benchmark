I styled the ComboBox with `tastyStatic()`, which generates its CSS at build time. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass with no warnings, and `pnpm screenshot` saved new screenshots. I also measured the built page in a browser. Field and button sizes, corner radii, padding, border and focus ring colors, popover position (including when it opens above the field), the 280px scroll limit, and option layout and states all match `SPEC.md`.

**Changes beyond `src/ComboBox.tsx`:**
- **Typography presets:** The lint rules reject raw font sizes, so I added two presets, `t2` (14/20) and `t3` (12/16), both with a 600 bold weight. They're in `tasty-zero.config.ts` and listed in `tasty.config.ts`.
- **Font:** These presets set the font family to Tasty's default sans-serif stack, so the ComboBox may render in a slightly different font from the page's `system-ui`.
- **Parts and props:** Each part now also carries a `data-element` attribute, which is how Tasty targets it. All `data-part` attributes, `offset`, `maxHeight` and the existing props are unchanged.

**One behavior to know:** React Aria marks the chevron button as pressed while the list is open, so the button keeps the `pressed` background then. You can see it in `open.png`.

## How a user customizes the ComboBox

The component exports two base styles and accepts two matching props:

- **`comboBoxStyles` → `styles` prop:** the root, plus Label, Field, Input, InputPlaceholder, Button, Icon, Description and Error.
- **`comboBoxPopoverStyles` → `popoverStyles` prop:** the popover, plus ListBox, Option, Check and OptionLabel. These need their own styles because React Aria renders the popover outside the root.

A user extends either one with `tastyStatic(base, { … })` and passes the result in:

```tsx
import { tastyStatic } from '@tenphi/tasty/static';
import { ComboBox, comboBoxStyles, comboBoxPopoverStyles } from './ComboBox';

const styles = tastyStatic(comboBoxStyles, {
  '#accent': '#brand',            // a color token, for this ComboBox only
  width: '100%',                  // the root
  Field: { border: { '@own(hovered)': '1bw solid #brand' } }, // one state of a part
});
const popoverStyles = tastyStatic(comboBoxPopoverStyles, {
  '#accent': '#brand',
  Option: { fill: { '@own(focused) | @own(hovered)': '#brand-soft' } },
});

<ComboBox styles={styles} popoverStyles={popoverStyles} … />
```

- **Changing one state:** A state map without a `''` key changes or adds only the states it names and keeps the rest. A map with `''` replaces the whole property.
- **States available:** On the root: `disabled`, `invalid`, `focused`, `open` and `size=small`. On a part: `@own(...)`, such as `@own(hovered)` on the Field or `@own(pressed)` on the Button. For the checkmark and option label: `@option-selected` and `@option-disabled`.
- **Color tokens:** A key like `'#accent'` changes the token for that one ComboBox. Set it in both style objects if the popover should change too.

I tested this by temporarily putting the example above in `CustomizedDemo.tsx`. The 400px width, round field and brand hover border all applied, and then I restored the file. It worked in `pnpm build`, but I didn't check it under `pnpm dev`. Extending a base from another file is a feature of Tasty's Babel plugin. It only works if `ComboBox.tsx` is processed first, and the user must import the base under its own name (`comboBoxStyles`, not an alias).
