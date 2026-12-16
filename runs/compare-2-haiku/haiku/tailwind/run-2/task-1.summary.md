The ComboBox is styled with Tailwind, and the only changed file is `src/ComboBox.tsx`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass. I also measured computed styles in a browser against the spec for the medium, small, selected, invalid, disabled and disabled-invalid cases and the open list. The one thing I did not measure is the opening and closing animation and reduced motion.

**Customizing the ComboBox** (no edits to the component):

- **Root styles:** pass a `className`. It is merged with the defaults using tailwind-merge, so `className="w-80"` overrides the 240px width.
- **Part styles:** from the root's `className`, use an arbitrary descendant variant, for example `[&_[data-part=field]]:border-red-500`. For a state, add `!`, for example `[&_[data-part=field]:hover]:!border-red-500`. The component's state rules are more specific than a plain class, so the `!` is needed.
- **Plain CSS:** `[data-part=field]:hover { border-color: … }` in your own stylesheet also overrides the state, with no `!`.
- **Color tokens for one ComboBox:** set them on the root, for example `[--color-border:rgb(255_0_0)]`. The popover reads the same values.

**What changed and why:**

- The popover renders inside the root (`UNSTABLE_portalContainer`). Without that, a token set on the root would not reach the popover. This prop is marked deprecated in React Aria 1.23, but the replacement `UNSAFE_PortalProvider` is not exported by that version.
- The root is no longer `position: relative`. With it, React Aria offset the popover by 12px.
- The input's font and color are set on the field. `gallery.css` has an unlayered `input { font: inherit }` reset that overrides utilities on the input itself. I did not edit `gallery.css`.
- State precedence (disabled, then invalid, then focused, then hovered) is done with `not-*` variants.

**Not fully verified:**

- The popover's open and close transitions and the reduced-motion behavior are written but I did not measure them in a browser.
- The rule that hides the checkmark on a disabled, selected option compiles, but I did not test it in a browser.
- Focus styling uses `focus-within`, so it also applies when the button has focus. React Aria keeps the button out of the tab order, so this should be rare.

The temporary verification page I used is removed. Nothing is committed.
