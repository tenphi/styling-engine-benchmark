The ComboBox is styled to the spec. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass. In the screenshots the default, small, selected, invalid, disabled and open-list cases look right. I only looked at `page.png` and `open.png`. I didn't open `open-custom.png`. I also haven't checked the opening and closing animation, the above-the-field placement, or the hover, pressed and focus-ring states.

## How to customize it

- **Root:** pass `className`. It takes a string or a function, as in React Aria.
- **Any part:** pass `classNames`, keyed by the spec's part names. These are `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check` and `option-label`. For example, `classNames={{ field: 'hover:border-accent rounded-xl' }}`.
- **One state:** use the same variants as the defaults, such as `hover:`, `focus-within:`, `invalid:`, `disabled:`, `pressed:` and `entering:`. Your class replaces the default for the same property and variant, and the defaults are merged with `tailwind-merge`. For size-dependent values, the defaults use `group-data-[size=small]/root:` on the field, button and icon. On the popover they use `data-[size=small]:`, and on the option `group-data-[size=small]/popover:`.
- **Color tokens for one ComboBox:** put theme-variable overrides on the root `className`, such as `className="[--color-border:...] [--color-accent:...]"`. The popover renders outside the root, so the component copies any class containing `[--` from the root `className` onto the popover.

There are no props that switch a look on or off.

Two limits:

- **Token copying:** the copy to the popover is a plain match on `[--`. A variant-prefixed override such as `hover:[--x:...]` is copied too.
- **State combinations:** the field's border follows the spec's state priority through explicit combination classes in the defaults, such as `invalid:hover:border-danger`. Overriding a border for one combined state means writing the same combination.

The changes are all in `src/ComboBox.tsx`.
