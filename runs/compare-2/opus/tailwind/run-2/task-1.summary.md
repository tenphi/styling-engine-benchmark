I've styled the ComboBox in `src/ComboBox.tsx` to match `SPEC.md`. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass and Prettier reports no changes. I looked at the screenshots: every gallery state renders as the spec describes, and the open list (`open.png`) has the right check, weight, hover fill and shadow. I didn't screenshot hover, the open/close animation, the list opening above the field, or custom classes in a running page. I only checked the class merging itself, in Node.

**How a user customizes it** (without touching `ComboBox.tsx`):

- **Root:** pass Tailwind classes in `className`, e.g. `className="w-full"`.
- **Each part:** pass `classNames`, one key per `data-part` (`option-label` is `optionLabel`):
  ```tsx
  <ComboBox
    className="w-full"
    classNames={{
      field: 'rounded-full hover:border-brand',
      option: 'focus:bg-brand-soft',
      optionLabel: 'group-selected/option:font-bold',
    }}
  />
  ```
  User classes are merged after the defaults with `tailwind-merge`. A class replaces the default that has the same utility and the same variant, so `hover:border-brand` replaces only the hovered border. States use the React Aria plugin's variants (`hover:`, `focus:`, `focus-within:`, `pressed:`, `invalid:`, `disabled:`, `entering:`, `exiting:`, `placement-top:`). Parts inside the root can use `group-open/combobox:` and `group-disabled/combobox:`, and parts inside an option can use `group-selected/option:` and `group-disabled/option:`.
- **Color tokens for one ComboBox:** override a theme variable with an arbitrary property, e.g. `[--color-accent:var(--color-brand)] [--color-focus:var(--color-brand-focus)]`. The popover renders outside the root (in a portal), so it doesn't inherit these. Put the same classes in `classNames.popover` as well as `className` if the list should change too.

**Things you might trip over:**

- **Mixed states:** the spec's state priority is built from stacked variants such as `focus-within:hover:` and `invalid:hover:`. If you change a single state on the field, say `focus-within:border-brand`, the default stacked class still applies when that state is mixed with hover or invalid. Override those stacked variants too.
- **Size:** the classes for `small` and `medium` are chosen in code from the `size` prop, so a plain `h-12` or `rounded-full` replaces them for either size.
- **Input text styles:** `gallery.css` sets `font: inherit` and `color: inherit` on inputs outside any CSS layer, which beats Tailwind's classes. So the field also sets the text size and color, and the input inherits them from there. To change the input text, putting the classes on `field` is the most reliable.
- **Button while open:** React Aria marks the chevron button as pressed while the list is open, so it shows the `pressed` background then.
