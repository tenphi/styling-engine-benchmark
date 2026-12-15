The ComboBox is styled with `tastyStatic()` as `SPEC.md` describes. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass. I looked at `screenshots/page.png` and `open.png`; they look right, but I did not look at `open-custom.png` or run the hover, focus ring and animation states in a browser.

**How to customize it**

`src/ComboBox.tsx` exports `comboBoxParts`. It holds one Tasty style per part, named like the spec's `data-part` values (the table's thirteen parts: `root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check` and `option-label`).

Extend a part's style with `tastyStatic(base, styles)` and pass the result in the new `classNames` prop:

```tsx
import { tastyStatic } from '@tenphi/tasty/static';
import { ComboBox, comboBoxParts } from './ComboBox';

const field = tastyStatic(comboBoxParts.field, {
  radius: '2x',                    // a style of the part
  border: { hovered: '1bw #brand' } // one state only; the other states are kept
});
<ComboBox classNames={{ field }} … />
```

- **State styles:** a state map without `''` merges into the part's existing states. That is how you change one state without touching the rest.
- **Root:** pass its extended style as `classNames.root`. A plain `className` string still works and is added to it.
- **Color tokens for one ComboBox:** set them through the `style` prop, for example `style={{ '--field-color': '…' }}`. The component also hands that `style` to the popover, which sits outside the root in a portal. You can also set a token in a part's extended style, such as `'#field': …`; I did not test that form.

**Other changes**

- I added presets (`default`, `caption`, `label`) and the `$transition` (150ms) and `$exit-transition` (100ms) tokens to `tasty-zero.config.ts`, with their names in `tasty.config.ts`. Both durations drop to 0s under `prefers-reduced-motion`, so the transitions don't run at all rather than being removed.
- The 2px focus rings carry an `eslint-disable-next-line` for `tasty/consistent-token-usage`, with a reason. No unit equals 2px.

I did not touch `src/App.tsx`, `src/CustomizedDemo.tsx`, `src/items.ts`, `src/icons.tsx`, `src/gallery.css` or the color tokens.
