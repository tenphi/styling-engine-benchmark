I styled the ComboBox in `src/ComboBox.tsx` to match `SPEC.md`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass. Beyond the screenshots, I measured the result in the browser and it matched the spec:
- **Sizes:** field heights, corner radii and the input text offset are right for both sizes.
- **Field states:** focused, hovered-invalid, focused-invalid, disabled and disabled-invalid each show the right border and focus ring.
- **Popover:** it sits 4px below the field, or 4px above it in the `flip` case. The shadow is right, and the many-items list stops at 280px and scrolls.
- **Options:** the option text starts 32px from the option's edge, and the chevron turns when the list is open.

I did not visually check the opening and closing animations or the reduced-motion case. I added the popover's opening and closing animations to `src/index.css` as `animate-popover-*` utilities.

**How a user customizes the ComboBox.** It's all done with Tailwind classes, without editing `src/ComboBox.tsx`:

- **Root:** pass `className`.
- **Other parts:** pass `classNames`, with one key per part: `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check`, `optionLabel`.
- **Overrides:** your classes are merged over the defaults with `tailwind-merge`, so a class replaces the default it conflicts with. Size-specific defaults are chosen in code, so a plain `h-12` or `rounded-none` overrides both sizes.
- **One state:** use the same state variant the default uses, and only that state changes. For example, `classNames={{ field: 'hover:border-brand' }}` changes only the hovered border. When a stronger state also applies, it still wins (disabled, then invalid, then focused, then hovered). Use `focus-within:`, `invalid:`, `disabled:` for the field, `hover:`/`pressed:` for the button, and `hover:`/`focus:`/`selected:`/`disabled:` for an option. Parts that follow the root's or an option's state use `group-*/root:` or `group-*/option:`, e.g. `group-selected/option:font-bold` on `optionLabel`.
- **Color tokens for one ComboBox:** override the CSS variables with arbitrary properties, e.g. `className="[--color-accent:var(--color-brand)] [--color-focus:var(--color-brand-focus)]"`. **Watch out:** the popover is rendered in a portal outside the root, so it doesn't inherit those variables. To recolor the list too, put the same classes in `classNames.popover`.
