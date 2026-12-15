I styled the ComboBox in `src/ComboBox.tsx` to match `SPEC.md`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass. I also ran a Playwright script against the built page that measured sizes, colors and state combinations, and they match the spec. That includes the hovered invalid, focused invalid, hovered disabled and disabled invalid fields, both sizes, disabled and selected options, the list opening above the field near the bottom of the page, and the list scrolling at 280px. I didn't check the reduced-motion case in the browser; it's covered by `motion-reduce:` classes.

## How a user customizes the ComboBox

Every part has a set of default Tailwind classes. Whatever classes the user passes are merged over them with `tailwind-merge`, so a user class replaces the default class it conflicts with.

- **Root:** use the usual `className` prop. It also accepts React Aria's function form.
- **Parts:** use a new `classNames` prop with one key per `data-part` in the spec's table: `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check`, `option-label`.
- **One state:** use the same variant the component uses, and it replaces the default for that state:
  - Field: `hover:`, `focus-within:`, `invalid:`, `disabled:`
  - Button: `hover:`, `pressed:`
  - Option: `hover:`, `focused:`, `disabled:`
  - Check and option label: `group-selected/option:`, `group-disabled/option:`
  - Label and icon: `group-disabled/combobox:`, and `group-open/combobox:` for the icon's turn
  - Popover: `entering:`, `exiting:`, `placement-top:`
- **Size:** classes that differ by size are added from the `size` prop, so a user class like `h-12` on `field` wins in both sizes.
- **Color tokens for one ComboBox:** set the token's variable with an arbitrary property, such as `className="[--color-accent:var(--color-brand)] [--color-focus:var(--color-brand-focus)]"`. The popover is rendered outside the root (React Aria portals it), so it doesn't inherit these. Put the same classes in `classNames.popover` to recolor the list too.

```tsx
<ComboBox
  className="w-full [--color-accent:var(--color-brand)]"
  classNames={{
    field: 'rounded-full hover:border-brand',
    popover: '[--color-accent:var(--color-brand)]',
    option: 'focused:bg-brand-soft',
  }}
  {...props}
/>
```

## Two things that behave differently

- **Invalid and disabled field styles are `!important`.** With the React Aria variants plugin, Tailwind outputs `invalid:` before `hover:` and `focus-within:`, so the hover and focus borders would otherwise beat the invalid one. Because of this, overriding those two states needs the `!` too, for example `invalid:border-brand!`. The disabled option's hidden checkmark works the same way.
- **The input's font and color are set on the field.** `gallery.css` sets `font` and `color` on every `input` and `button` outside any cascade layer, and that beats Tailwind's classes. So the input's text styles are set on the field, which the input inherits, and the chevron's color is set on the icon. In this gallery, a user who wants to change the input's text color or font should do it on `field`.
