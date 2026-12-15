The ComboBox is styled to the spec, and `pnpm build`, `pnpm typecheck` and `pnpm lint` all pass. `pnpm screenshot` ran, and I looked at `page.png` and `open.png`: the sizes, invalid and disabled fields, and the open list with its selected checkmark look right. I did not look at `open-custom.png`. I did not test hover, pressed, the open and close animations, flip-to-top placement or reduced motion in a browser.

**How to customize it**

- **Root:** pass `className`, a string or a render-prop function as before. It is merged after the defaults with `tailwind-merge`, so `className="w-96"` replaces the `w-60` default.
- **Any other part:** pass `classNames`. The keys are `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check` and `optionLabel`. Each value is merged after that part's defaults, so a class for the same property and state replaces the default.
- **One state:** use the state's own variant, for example `classNames={{ field: 'hovered:border-danger' }}`. That replaces the default hovered border. The variants come from `tailwindcss-react-aria-components`: `hovered:`, `focus-within:`, `invalid:`, `disabled:`, `pressed:`, `focused:`, `selected:`, `entering:` and `exiting:`, plus `group-open/root:` and `group-selected/option:` on the parts that use them. Spelling out a default's combined state overrides only that combination, for example `hovered:invalid:border-x`.
- **Color tokens for one ComboBox:** set the theme variables on the root, for example `className="[--color-accent:var(--color-brand)] [--color-focus:var(--color-brand-focus)]"`. The popover is rendered inside the root, so it inherits them.

There are no on/off props. The only added props are `classNames` and the existing `className`.

I rendered the popover inside the root (`UNSTABLE_portalContainer`) so that token overrides reach it. That prop is marked unstable in React Aria. Popover placement, including opening above the field, is only checked in the `open.png` screenshot.

Some field states are spelled out as combined variants, for example `hovered:invalid:border-danger`. Without them, a hovered invalid or focused field would show the weaker state's color, because the variants sort in the generated CSS as invalid, then focused, then hovered, then disabled. The cost is that overriding one combination of states means writing the same combined variant.
