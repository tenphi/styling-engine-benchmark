The ComboBox is now styled with StyleX in `src/ComboBox.tsx`. `pnpm typecheck`, `pnpm lint`, `pnpm build` and `pnpm screenshot` all pass. I changed no other file, and `screenshots/` is gitignored.

I checked the page and open-list screenshots by eye. I did not visually check each state, and I did not render a customized ComboBox. The focus-over-hover order is checked in the built CSS.

**How a user customizes it**

The component takes a new `xstyles` prop, an object keyed by part. Each value is a StyleX style, and it is merged last, so it wins over the built-in styles:

```tsx
import * as stylex from '@stylexjs/stylex';
import { colors } from './tokens.stylex';

const theme = stylex.createTheme(colors, { accent: 'rgb(200 0 80)' });
const mine = stylex.create({
  field: { borderColor: { default: 'red', ':hover': 'blue' } },
});

<ComboBox
  label="Framework"
  items={items}
  xstyles={{ root: theme, popover: theme, field: mine.field }}
/>;
```

- **Parts:** the keys are `root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check` and `optionLabel`. `optionLabel` is the camelCase form of `option-label`.
- **One state:** give a property a value keyed by the state, as with `borderColor` above. Because the whole property is replaced, a user who overrides `borderColor` must also list the other states they want kept.
- **Color tokens for one ComboBox:** pass a `stylex.createTheme(colors, {...})` to both `root` and `popover`. The popover renders in a portal, so the root's theme does not reach it.

**Decisions I made**

- **Focus beats hover.** The hover border rule is `:hover:not(:focus-within)`. The compiler put `:focus-within` before `:hover` at equal specificity, so a plain `:hover` would have won.
- **Invalid and disabled are JS overrides.** They replace whole properties, so they beat hover without extra selectors.
- **Focused means the input has focus.** I assumed the button is not focusable under React Aria, so `:focus-within` on the field only fires for the input. I did not verify that in a browser.
- **Existing `className` and `style` on the ComboBox still apply.** The root merges them with the StyleX styles, so existing callers keep working.
- **No new switches.** The API adds only `xstyles`. The `offset`, `maxHeight` and `data-part` attributes are unchanged.
