The ComboBox in `src/ComboBox.tsx` is now styled with `tastyStatic()`, which compiles the styles into CSS at build time. `pnpm build`, `typecheck` and `lint` all pass, and `pnpm screenshot` ran cleanly. I measured an open list in both sizes in the browser: field height and corner radius, the 12/10px input inset, button size and spacing, popover width, position, corner radius and shadow, and option height and 32px label inset all match the spec. I didn't measure the transitions, the open/close animation or reduced motion; I only checked that the generated CSS has them.

**Project config:** I added three things the styles needed. They're in `tasty-zero.config.ts`, and `tasty.config.ts` lists them (`tasty:config-sync` says the two are in sync):
- text presets (`label`, `t2`, `t3`);
- duration tokens: `$transition` at 150ms and `$exit-transition` at 100ms, both 0s under reduced motion;
- a `@reduced-motion` state.

The color tokens are unchanged.

**Markup:** I added `data-element` attributes next to the existing `data-part` ones, and `data-size` on the field, button and options. One thing to know: while the list is open, the button keeps its `pressed` background, because React Aria marks it pressed for as long as the list is open.

## How a user customizes the ComboBox

Each part's styles are exported as a base. In their own file, the user extends a base with `tastyStatic(base, { … })` and passes the result to the matching prop. Simple parts are capitalized keys inside their owner's styles:

| Prop            | Base to extend          | Part's sub-elements                   |
| --------------- | ----------------------- | ------------------------------------- |
| `styles`        | `comboBoxStyles`        | `Label`, `Description`, `Error`       |
| `fieldStyles`   | `comboBoxFieldStyles`   | `Input`, `Placeholder`                |
| `buttonStyles`  | `comboBoxButtonStyles`  | `Icon`                                |
| `popoverStyles` | `comboBoxPopoverStyles` | `ListBox`                             |
| `optionStyles`  | `comboBoxOptionStyles`  | `Check`, `OptionLabel`                |

```tsx
const field = tastyStatic(comboBoxFieldStyles, {
  border: { hovered: '1bw #brand' }, // a map without '' changes only that state
});
const tokens = tastyStatic({ '#accent': '#brand', '#focus': '#brand-focus' });

<ComboBox fieldStyles={field} tokens={tokens} … />
```

- **One state:** a state map without a `''` key merges into the base's states, so only that state changes. A map with `''` replaces all of them.
- **Color tokens for one ComboBox:** the `tokens` prop sets the values on the root and also on the popover, which renders outside the root.
- A `className` the user passes is still added after Tasty's classes.

To check the mechanism, I briefly changed `CustomizedDemo.tsx` (rounded field, brand hover border, green label, brand tokens) and confirmed it in the screenshots. I then reverted it, so that file and the others you listed are unchanged.
