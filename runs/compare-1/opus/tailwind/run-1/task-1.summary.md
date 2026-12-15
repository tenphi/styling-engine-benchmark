The ComboBox in `src/ComboBox.tsx` is now styled to match `SPEC.md`, using only the color tokens. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass, and the files are Prettier-formatted.

I measured the rendered gallery with Playwright, and these all match the spec:
- **Sizes:** dimensions, spacing and corner radii in both sizes.
- **Field states:** hovered, focused, invalid and disabled, including when they combine.
- **Popover:** it sits 4px below the field, or 4px above in the `flip` case.
- **List:** the options and the scrolling list in `many-items`.

I didn't measure the open/close animations or reduced motion; those are set in the classes but untested.

Things that work differently than you might assume:
- **The popover now renders inside the root element** (through React Aria's `UNSTABLE_portalContainer`), instead of at the end of the page. That's why color tokens set on the root also reach the open list. Note that this React Aria prop is marked unstable.
- **The gallery's CSS reset overrides Tailwind on the input.** `gallery.css` sets `input { font: inherit; color: inherit }` outside any CSS layer, so it beats Tailwind's classes. To work around it, the field sets the font and text color and the input inherits them.
- **I added four field-state variants to `src/index.css`:** `field-hovered`, `field-focused`, `field-invalid` and `field-disabled`. They add no specificity, so a user's own class always wins, and they make the stronger state win in the order the spec gives.

## How a user customizes the ComboBox

There are two new props, both merged with `tailwind-merge`, so a user's class replaces the default it conflicts with:
- **`className`** styles the root.
- **`classNames`** styles every other part, keyed by its `data-part` name.

```tsx
<ComboBox
  {...props}
  className="w-full [--color-accent:var(--color-brand)]"   // root + color tokens
  classNames={{
    field: 'rounded-none hover:border-brand',             // a part, and one state of it
    option: 'focus:bg-brand-soft',
    'option-label': 'group-selected/option:font-bold',
  }}
/>
```

- **States:** use the normal React Aria variants (`hover:`, `focus:`, `pressed:`, `disabled:`, `invalid:`, `focus-within:`, `placement-top:`, `entering:`, `exiting:`). These always beat the defaults. To restyle a state but keep the spec's order (so, for example, an invalid field still shows the `danger` border while hovered), use the matching `field-*` variant instead.
- **Inner parts:** the check and option label react to their option's state through the `group-*/option` variants shown above. The icon uses `group-open/combobox` and `group-disabled/button`.
- **Color tokens for one ComboBox:** set them on the root with arbitrary properties, such as `[--color-accent:var(--color-brand)]`. Because the popover is inside the root, the override reaches the list too.
- **Input text:** in this gallery, set the input's text color and size on `field`, because of the reset above.

I checked a sample of this customization by temporarily editing `CustomizedDemo.tsx`, then reverted it. A hovered field turned `brand` with square corners, and the token override reached the checkmark in the open list. `CustomizedDemo.tsx`, `App.tsx` and the token files are unchanged.
