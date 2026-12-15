The ComboBox is styled to `SPEC.md` with build-time `tastyStatic`, and `pnpm build`, `pnpm typecheck` and `pnpm lint` pass. I looked at `page.png` and `open.png` and they match the spec for the states I checked. The open list shows the checkmark and bold label on the selected option. I did not look at `open-custom.png`.

**Not verified:**
- Hover and pressed states.
- The popover's open and close animation.
- The flip above the field.
- Reduced motion.

I didn't touch `src/App.tsx`, `src/CustomizedDemo.tsx`, `src/items.ts`, `src/icons.tsx`, `src/gallery.css` or the color tokens.

**How a user customizes it**
1. Extend the exported base in `src/comboBoxStyles.ts`:
   ```ts
   const mine = tastyStatic(comboBoxStyles, {
     width: '40x',                                    // the root
     '#field': 'rgb(…)',                              // a color token, for this ComboBox only
     Field: { border: { '@own(hovered)': '1bw #accent' } },  // one state of one part
     Option: { radius: '1x' },
   });
   ```
2. Pass the result to the component: `<ComboBox className={mine.className} … />`. It replaces the default class, because the extension already contains the base.

The keys for parts are `Label`, `Field`, `Input`, `Button`, `Icon`, `Description`, `Error`, `Popover`, `Listbox`, `Option`, `Check` and `OptionLabel`. State maps merge into the base's states, so you only write the state you change. I built a throwaway extension like the one above and confirmed it emitted the new width, the token value and the hovered-field border. I then removed it.

**Changes you might not expect**
- The popover now renders inside the root element. This lets one class style it and lets the root's tokens and states reach it. It uses React Aria's `UNSTABLE_portalContainer`, which could change in a later React Aria release.
- I added a `data-element` attribute next to each `data-part`. Tasty's sub-element selectors need it.
- `ComboBox` now takes a string `className` prop. It defaults to the base styles, and a function value is not supported.
- I added an `@reduced-motion` state and `body` and `caption` text presets to `tasty-zero.config.ts` and `tasty.config.ts`. `tasty:config-sync` reports them in sync.

The options' font and color come from `Option`, and `OptionLabel` inherits them. The checkmark's visibility comes from a `--check-visibility` custom property that `Option` sets. This is because Tasty's `@parent()` state tests the root's ancestors, not the part's.

The styles are in `src/comboBoxStyles.ts`, and the markup changes are in `src/ComboBox.tsx`.
