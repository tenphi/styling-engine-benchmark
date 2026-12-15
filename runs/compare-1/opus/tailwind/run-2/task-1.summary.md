The ComboBox in `src/ComboBox.tsx` is now styled to match `SPEC.md`. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` ran. I also measured the page in a browser:
- **Matches the spec:** both sizes, every field state and every combination of states, the popover's position and opening above the field, the option layout, and the selected and disabled options.
- **Not measured:** the opening and closing animations and reduced motion. I only checked those in the generated CSS.

**How a user customizes it** (all without editing `ComboBox.tsx`):

- **Root:** pass Tailwind classes in the existing `className` prop.
- **Every other part:** pass classes in a new `classNames` prop, keyed by the part's `data-part` name, e.g. `classNames={{ field: '…', popover: '…', 'option-label': '…' }}`. Your classes are merged over the defaults with `tailwind-merge`, so a class replaces the default for the same utility and the same variant: `h-12` replaces `h-10`, and `hover:border-brand` replaces `hover:border-border-strong`.
- **One state:** use the same variant the default uses:
  - Field states: `hover:`, `has-focus:` (the input has focus), `has-data-invalid:`, `data-disabled:`. They're unusual, but Tailwind sorts them in the spec's order of strength (hovered, then focused, then invalid, then disabled). So each state is one class, the stronger state still wins, and the variants you'd expect (`focus-within:`, `invalid:`) would sort the other way round.
  - Button: `hover:` and `pressed:`.
  - Option: `hover:`, `focus:`, `disabled:`.
  - Parts inside an option: `group-selected/option:` and `group-disabled/option:`.
  - Parts that follow the whole ComboBox: `group-disabled/combobox:` and `group-open/combobox:`.
- **Color tokens for one ComboBox:** set them on the root, e.g. `className="[--color-accent:var(--color-brand)] [--color-focus:var(--color-brand-focus)]"`. This also reaches the list, because the popover now renders inside the root element instead of at the end of the page. I checked that an accent set on the root colors the checkmark in the open list.

**Things to know:**
- **Input text:** its font and color are set on the field, and the input inherits them. The page's `gallery.css` resets `input { font: inherit; color: inherit }` outside Tailwind's layers, and that would override classes put on the input. So to change the input text, put the classes on `field`. The placeholder color is still on `input`.
- **Chevron color:** it is set on the icon rather than the button, for the same reason.
- **Disabled option's checkmark:** it is hidden with `opacity-0`, because a selected option's `visible` class would otherwise win.
- **Pressed button while open:** React Aria marks the button as pressed while the list is open. So in that state it shows the `pressed` fill, as in the screenshot.
