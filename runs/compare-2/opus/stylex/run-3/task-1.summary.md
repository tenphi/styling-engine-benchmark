I styled the ComboBox in `src/ComboBox.tsx` to follow `SPEC.md`. `pnpm typecheck`, `pnpm lint` (no warnings) and `pnpm build` all pass, and `pnpm screenshot` saves the screenshots. `src/ComboBox.tsx` is the only file I changed.

I also measured the page in a browser:
- **Sizes:** both sizes match the spec table.
- **Field colors:** hovered, focused, invalid, invalid with hover, invalid with focus, disabled, and disabled invalid all match.
- **Options:** a disabled option stays transparent when hovered and its label is greyed out.
- **Popover:** it is as wide as the field, starts 4px below it, and its shadow matches. With many items the list scrolls inside the 280px limit. Near the bottom of the page it opens above the field.

**The button looks pressed while the list is open.** React Aria marks the ComboBox's button as pressed for as long as the list is open, so it keeps the `pressed` background; you can see it in `open.png`. That comes from React Aria, not from my styles.

**Why the input's font and color are set on the field.** `src/gallery.css` sets `font: inherit; color: inherit` on inputs and buttons outside any CSS layer. That beats StyleX's layered styles, so I set the input's text styles on the field and the input inherits them. Inside the gallery, the same rule will also override a `styles.input` color or font.

## How a user customizes the ComboBox

There are two props, and both take values made with StyleX. You don't need to edit `ComboBox.tsx`.

**`styles`: overrides for each part and each state.** There is one key per part: `root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check` and `optionLabel`. There are also keys for single states, such as:
- `fieldHovered`, `fieldFocused`, `fieldInvalid`, `fieldDisabled`
- `buttonHovered`, `buttonPressed`, `iconOpen`, `popoverTop`
- `optionFocused`, `optionSelected`, `optionDisabled`, `checkSelected`, `optionLabelSelected`
- and the others listed in the `ComboBoxStyles` type

Each value can be anything from `stylex.create`. It is merged right after the component's own style for that part or state, so the user's style wins. A state style only applies while that state is on. States are merged in the spec's order, weakest first, so an override of `fieldHovered` can't beat the invalid or disabled look.

**`theme`: color tokens for one ComboBox.** Pass a `stylex.createTheme(colors, {...})` built on `src/tokens.stylex.ts`. It applies to the root and also to the popover, which renders outside the root.

```tsx
import * as stylex from '@stylexjs/stylex';
import { colors } from './tokens.stylex';

const brandTheme = stylex.createTheme(colors, { accent: '…', focus: '…' });
const s = stylex.create({
  root: { width: '100%' },
  hoverBorder: { borderColor: colors.brand },
  pill: { borderRadius: 999 },
});

<ComboBox
  {...props}
  theme={brandTheme}
  styles={{ root: s.root, field: s.pill, fieldHovered: s.hoverBorder }}
/>
```

There are no on/off props such as `isRounded`. The style and color props from React Aria (`className`, `style`) are removed, so `styles` and `theme` are the only ways to restyle it.
