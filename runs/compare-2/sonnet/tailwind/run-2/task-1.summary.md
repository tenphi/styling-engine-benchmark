The ComboBox in `src/ComboBox.tsx` is now styled with Tailwind to match `SPEC.md`. `pnpm typecheck`, `pnpm lint` and `pnpm build` pass, and `pnpm screenshot` ran.

I only looked at two of the screenshots: the page and the open list with a selected option. They look right: the checkmark, bold label, `hover` fill, field states and chevron rotation. I didn't check the flipped-above popover, the open/close animations or the custom open list. I also didn't check the CSS cascade order of the combined states (for example a hovered invalid field).

I also added the popover's open and close keyframes to `src/index.css`.

**How a user customizes it**

- **Root:** pass `className` (a string or a function) and it is merged after the defaults with `tailwind-merge`. For example, `className="w-80"` changes the width.
- **Any part:** pass `classNames={{ field: '…', input: '…', … }}`. The keys are the spec's `data-part` names: `root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check` and `option-label`. Each value is merged after that part's defaults.
- **One state:** use the same variant the default uses. For example, `classNames={{ field: 'hover:border-danger' }}` replaces the hovered border, and `classNames={{ option: 'focus:bg-accent-soft' }}` replaces the focused-option fill. The variants come from `tailwindcss-react-aria-components`: `hover:`, `focus:`, `focus-within:`, `invalid:`, `disabled:`, `pressed:`, `selected:`, `entering:`, `exiting:`, `group-selected/option:`, `group-open/combobox:` and so on.
- **Color tokens for one ComboBox:** set the CSS variables on the root, for example `className="[--color-accent:var(--color-brand)] [--color-focus:var(--color-brand-focus)]"`. Every utility reads the theme variables, so the change applies only to that ComboBox.
