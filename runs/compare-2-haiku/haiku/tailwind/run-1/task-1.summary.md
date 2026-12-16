The ComboBox is now styled with Tailwind per `SPEC.md`. Typecheck and build pass, and lint has no errors. Lint still reports 8 warnings, all about line wrapping. Those warnings conflict with what Prettier wants for long class strings, so I kept Prettier's output.

**What changed**
- `src/ComboBox.tsx`: every part has Tailwind utility classes that use only the color tokens. States use the plugin's variants, and `data-part` attributes are unchanged. The popover is rendered into the root (`UNSTABLE_portalContainer`), so token overrides reach it. The root's `className` is merged with `tailwind-merge`, so a user's classes still apply.
- `src/index.css`: four popover keyframe animations in `@theme`, for opening and closing, top and bottom placement.

Nothing else was touched.

**Checked in the browser**
- Hovered field border is `border-strong`.
- Focused field has an accent border and a 2px `focus` ring.
- Invalid field is `danger`, and invalid and focused gets the `danger-focus` ring.
- Disabled field has the `field-disabled` background.
- Small size is 32px tall with 6px corners.
- Popover is 240px wide with a 10px radius and the spec's shadow.
- The chevron rotates when the list is open.

**Customizing (no props added, no `ComboBox.tsx` edits)**
- **Root:** pass `className`, which is merged over the defaults with `tailwind-merge`, e.g. `className="w-80"`.
- **Parts and states:** write unlayered CSS on the `data-part` selectors, such as `[data-part='field']:hover { border-color: … }`. Utilities sit in Tailwind's layer, so unlayered rules win without `!important`. The popover is a separate element in the page, so use global selectors for it.
- **Color tokens for one ComboBox:** redefine `--color-*` on the root, e.g. `.my-combo { --color-border-strong: … }`. Utilities read the token where they are used, and the portaled popover inherits it. I did not test this one separately.

**Things to know**
- `gallery.css` has unlayered `input, button { font: inherit; color: inherit }` rules. They beat Tailwind utilities, so the font and text color are set on the field, and the input inherits them.
- Rendering the popover inside the root means an ancestor with `overflow: hidden` can clip it.
- The "flip" case near the bottom of the page was not checked separately.
