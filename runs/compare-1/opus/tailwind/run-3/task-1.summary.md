I styled the ComboBox in `src/ComboBox.tsx` to match `SPEC.md`. `pnpm build`, `pnpm typecheck` and `pnpm lint` all pass, and `pnpm screenshot` produced the page and open-list screenshots. I also measured the page in a browser: sizes, corner radii, padding, colors for each state, the 32px label offset in options, and the popover's position, width, shadow and flip to above the field all match the spec.

**How a user customizes the ComboBox**

You pass Tailwind classes. They are merged with the built-in classes using `tailwind-merge`, so a class you pass replaces the built-in class it conflicts with, including one under the same state prefix.

- **The root:** use `className`, for example `className="w-full"`.
- **Any other part:** use `classNames`, keyed by the part's `data-part` name: `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check`, `option-label`.
- **One state:** use the same state prefix the component uses:
  - `classNames={{ field: 'data-hovered:border-brand rounded-full' }}` changes only the hovered border.
  - `classNames={{ option: 'data-focused:bg-brand-soft' }}` changes only the focused option.
  - React Aria's other states use the `tailwindcss-react-aria-components` prefixes, such as `pressed:`, `disabled:` and `focus-within:`.
- **Color tokens for one ComboBox:** override the token's CSS variable with an arbitrary-property class, for example `className="[--color-accent:var(--color-brand)] [--color-focus:var(--color-brand-focus)]"`. The list is rendered outside the root, so to recolor it you also add the same classes to `classNames.popover`.
- **Size:** the `size` prop picks the `medium` or `small` sizes, which can also be overridden through `classNames`.

There are no on/off look props.

**Things to know**

- **Invalid border:** it is `invalid:not-disabled:border-danger`. This is so it wins over the hovered and focused borders but not the disabled one. To change it, use that full prefix; a plain `invalid:border-…` won't take effect. This is noted in the props' doc comment.
- **Hover and focus prefixes:** I used `data-hovered:` and `data-focused:` (attributes React Aria sets) instead of the plugin's `hovered:` and `focused:`. The project's linter reports the plugin's versions as unknown classes.
- **Field text styles:** `src/gallery.css` makes inputs inherit their font and color, and it overrides Tailwind's classes. So I also set the input's text size, weight and color on the field, and the input inherits the right values.
- **Behavior and markup:** behavior, props, `offset={4}`, `maxHeight={280}` and every `data-part` attribute are unchanged. The props `className` and `classNames` are new. `className` now takes a string instead of React Aria's function form.
- **Untouched files:** I didn't change any of the files you said not to.
