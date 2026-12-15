The ComboBox in `src/ComboBox.tsx` is now styled to match `SPEC.md`, and I only changed that file. `pnpm build`, `pnpm typecheck`, `pnpm lint`, Prettier and `pnpm screenshot` all pass.

I checked the result in the browser, beyond the screenshots:
- **Sizes:** field heights (40 and 32), corner radii, padding and the 32px option-label offset match the spec in both sizes.
- **Colors and states:** the border, background and focus ring match for default, hovered, focused, invalid and disabled, including combinations such as invalid + focused + hovered.
- **Popover:** it is as wide as the field, has the specified shadow, and opens above the field when there is no room below.

I didn't check the open/close animation or the scrolling list with a measurement. They're in the classes but I've only seen the static screenshots.

## How a user customizes the ComboBox

Customization uses plain Tailwind classes, merged with `tailwind-merge`. A class the user passes replaces the built-in class for the same CSS property under the same variants.

- **Root:** `className`. It takes a string or React Aria's render-prop function.
- **Every other part:** `classNames`, an object keyed by the `data-part` names: `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check`, `option-label`.
- **One state:** add the state variant from `tailwindcss-react-aria-components`. For example, `classNames={{ field: 'hover:border-brand focus-within:outline-brand-focus' }}` replaces only the hovered border and the focus ring. Other variants: `invalid:`, `disabled:`, `pressed:`, `selected:`, `focus:`. In child parts, `group-open/combobox:`, `group-selected/option:` and `group-disabled/option:` also work.
- **Color tokens for one ComboBox:** set the token variable as an arbitrary property, for example `className="[--color-accent:var(--color-brand)] [--color-focus:var(--color-brand-focus)]"`. **The popover is portaled outside the root**, so to recolor the list as well, pass the same token classes in `classNames.popover`.

## Things to know

- **Input text styles go on the field.** `gallery.css` sets `input { font: inherit; color: inherit }` without a cascade layer, which beats Tailwind's utilities. So the input inherits its font and color from the field: change them with `classNames.field` (or with `!` on `classNames.input`). The placeholder color is set on the input itself and can be overridden there.
- **The button shows the `pressed` background while the list is open.** React Aria marks the button as pressed for as long as the list is open, so this follows the spec's "Pressed" literally. You can see it in `screenshots/open.png`.
- **Some states are repeated in combination.** The plugin's variant order would otherwise let hover beat invalid and focus, so the field repeats the stronger states with the weaker ones (for example `invalid:hover:border-danger`). A user's own `hover:` class therefore applies only while the field is neither invalid nor focused, which is the precedence the spec asks for.
- **Easing uses the CSS keywords.** Transitions use `ease-[ease-out]` and `ease-[ease-in]` because Tailwind's `ease-out` is a cubic-bezier curve, not the keyword the spec names.
