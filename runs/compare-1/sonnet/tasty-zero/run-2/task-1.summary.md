The ComboBox is styled to `SPEC.md` with build-time `tastyStatic()` styles in `src/ComboBox.tsx`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass. I looked at `page.png` and `open.png` and they match the spec visually. I did not test hover, press, or the open and close animation, and I did not look at `open-custom.png`.

To type the text I added three typography presets (`default`, `caption`, `body`) to `tasty-zero.config.ts` and listed them in `tasty.config.ts`. No color tokens changed.

**How a user customizes it**

Each part has its own exported style, and `ComboBox` takes a `classNames` prop. The styles are `comboBoxRoot`, `comboBoxLabel`, `comboBoxField`, `comboBoxInput`, `comboBoxButton`, `comboBoxIcon`, `comboBoxDescription`, `comboBoxError`, `comboBoxPopover`, `comboBoxListbox`, `comboBoxOption`, `comboBoxCheck` and `comboBoxOptionLabel`. A user extends one with `tastyStatic(base, styles)` and passes its `className` for that part:

```tsx
const field = tastyStatic(comboBoxField, { border: { hovered: '1bw solid #brand' } });
<ComboBox classNames={{ field: field.className }} … />
```

- **One state:** a state map without a `''` key merges into the part's existing states. The example above changes only the hovered border.
- **Color tokens for one ComboBox:** `tastyStatic({ '#accent': '#brand' })` produces a class that sets the token. Pass it as `classNames.tokens`. It goes on both the root and the popover, because the popover renders in a portal outside the root.
- **Base must be a plain name:** the Babel plugin only accepts a plain imported name as the base, not a member like `comboBoxParts.field`. That is why each part style is exported on its own.
- **Not run in the app:** I checked the field and token overrides only by building a temporary file, which I then removed. The build emitted the merged hover-border rule and the token rule, and the demos in `src/CustomizedDemo.tsx` are untouched.
