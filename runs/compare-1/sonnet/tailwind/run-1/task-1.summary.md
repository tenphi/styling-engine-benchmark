I styled the ComboBox in `src/ComboBox.tsx` with Tailwind classes. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` ran.

I looked at the page and open-list screenshots and they match the spec. I did not check the hover and pressed states, the popover opening above the field, or the reduced-motion behavior.

I also added a few custom variants and the popover keyframes to `src/index.css`, because the field-state rules and the open/close animation needed them.

**How to customize it**

- **Root and parts:** pass a `className` to `<ComboBox>`. It is merged with `tailwind-merge`, and it can also be a function. The popover renders inside the root, so this one `className` reaches every part. Target a part by its `data-part`:
  - `[&_[data-part=field]]:rounded-none`
  - `[&_[data-part=option-label]]:italic`
  - `[&_[data-part=popover]]:shadow-none`
- **One state of a part:** add the state attribute React Aria sets on that part to the selector:
  - `[&_[data-part=field][data-hovered]]:border-brand`
  - `[&_[data-part=field][data-focus-within]]:outline-brand-focus`
  - `[&_[data-part=option][data-selected]_[data-part=check]]:text-brand`
  - `[&_[data-part=button][data-pressed]]:bg-accent-soft`
- **Color tokens for one ComboBox:** set the theme variables on the root, for example `[--color-border:...]`, `[--color-accent:var(--color-brand)]` or `[--color-field:...]`. Every class refers to the tokens through these variables, so the popover follows too.
- **Why overrides win:** the component's state rules use `:where()`, so a customization written as above beats them. The cost is that overriding a part's default style, such as `[&_[data-part=field]]:border-x`, can also override that part's state styles. Add a state selector to restore the state.

I added no props that switch a look on or off.
