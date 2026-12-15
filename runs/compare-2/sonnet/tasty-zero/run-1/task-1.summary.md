I styled the ComboBox with `tastyStatic()` and it matches `SPEC.md` in the screenshots. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` ran. The open list shows the checkmark, the bold selected label, the focus ring and the chevron turned 180° on the selected option.

I only looked at `open.png` and `page.png`. I didn't look at `open-custom.png`, I didn't test the flip-above case in a browser, and I didn't check the animations or hover states by hand.

**How a user customizes it**

The styles are in the new `src/comboBoxStyles.ts`. It exports two bases: `comboBoxStyles` for the root, and `popoverStyles` for the popover and its list. The popover has its own base because it renders in a portal, so it can't see the root's tokens or states.

Parts are capitalized keys. The root's parts are `Label`, `Field`, `Input`, `Placeholder`, `Button`, `Icon`, `Description` and `Error`. The popover's are `Listbox`, `Option`, `Check` and `OptionLabel`. The popover and the root themselves are the top-level keys of their bases.

To customize, extend a base in your own file and pass the result's `className` to the component:

```ts
const mine = tastyStatic(comboBoxStyles, {
  Field: { border: { '@own(hovered)': '1bw #brand' } }, // one state of one part
  Label: { color: '#brand' },
  '#accent': '#brand',                                   // a token, for this ComboBox
});
const minePopover = tastyStatic(popoverStyles, {
  Option: { radius: '1x' },
  '#accent': '#brand',
});

<ComboBox className={mine.className} popoverClassName={minePopover.className} … />
```

- **State maps:** a state map without a `''` key merges into the base's states, so only the state you name changes.
- **Tokens:** set a token in both extensions if it should apply to the popover too, since the popover can't see the root's tokens.
- **New props:** `className` and `popoverClassName` replace the base styles. A plain class string drops them, so always pass the `.className` of an extension of the base.

Other changes:

- **Part markup:** each part now also carries a `data-element` attribute, which Tasty's sub-element selectors read. The `data-part` attributes are unchanged. The checkmark and label spans now set `data-selected` and `data-disabled` from the option's state.
- **Config:** I added two typography presets, `default` and `caption`, to `tasty-zero.config.ts` and listed them in `tasty.config.ts`. The spec's text sizes needed them, and `tasty:config-sync` is in sync.
