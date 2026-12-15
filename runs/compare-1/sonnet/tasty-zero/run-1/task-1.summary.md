The ComboBox in `src/ComboBox.tsx` is now styled with `tastyStatic()`, following `SPEC.md`. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` ran. I looked at `page.png` and `open.png`. They match the spec: sizes, invalid and disabled fields, the selected option with its checkmark, and the rotated chevron.

I did not test customization, because `CustomizedDemo.tsx` is off limits. Two parts are untested:
- the `tastyStatic(fieldStyles, …)` extension, which the docs say works for a base imported from another file;
- the `tokens` override.

I also didn't check the popover's open/close animation or the hover, focus and press states in a browser.

**How a user customizes the ComboBox**

- **Part styles.** `src/ComboBox.tsx` exports one `tastyStatic` style per part: `rootStyles`, `labelStyles`, `fieldStyles`, `inputStyles`, `buttonStyles`, `iconStyles`, `descriptionStyles`, `errorStyles`, `popoverStyles`, `listboxStyles`, `optionStyles`, `checkStyles` and `optionLabelStyles`. The user extends one with `tastyStatic(base, styles)` and passes the result's `className` in the new `classNames` prop:

  ```tsx
  const myField = tastyStatic(fieldStyles, {
    border: { hovered: '1bw #brand' }, // a state map without '' merges into the existing states
    radius: '2x',
  });

  <ComboBox classNames={{ field: myField.className }} … />
  ```

  A class you pass for a part replaces that part's default class. The keys are `root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check` and `optionLabel`.
- **Token values for one ComboBox.** The new `tokens` prop takes `{ '#accent': '#brand' }`. The value is another token or any CSS color. It sets the custom properties on the root and on the popover, so the popover in its portal gets them too.
- **Props.** I added no look-switching props.

**Config changes**

I changed two files for this:
- `tasty-zero.config.ts` now has a `@reduced-motion` state, `body` and `caption` presets, and `$transition: 150ms`.
- `tasty.config.ts` lists the new state and presets, and `tasty:config-sync` reports it in sync.

I did not touch the color tokens or the files you listed as off limits.

**Markup change**

Parts now carry `data-size` on the field, button and option, and `data-disabled` on the label, so the styles can read them.
