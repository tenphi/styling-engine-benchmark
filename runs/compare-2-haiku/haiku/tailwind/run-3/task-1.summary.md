The ComboBox is now styled with Tailwind, and typecheck, lint, build and screenshot all pass. I checked the rendered states in a browser: the field's border, focus ring, sizes, typography and popover values match `SPEC.md`. I did not test the customization path in a browser, only that it compiles.

**What changed**
- `src/ComboBox.tsx`: every part has Tailwind classes. Colors come only from the tokens in `TOKENS.md`. Props, `offset={4}`, `maxHeight={280}` and all `data-part` attributes are unchanged.
- `src/index.css`: adds the popover's open and close animations as theme animations. Nothing else in the file changed.
- `src/App.tsx`, `CustomizedDemo.tsx`, `items.ts`, `icons.tsx`, `gallery.css` and the tokens are untouched.

**Design choices**
- **Field states** are computed from `Group`'s render props, with the stronger state winning (disabled > invalid > focused > hovered). The plugin's variants compile in a fixed order that makes hover beat focus, so I didn't rely on them for this part.
- **Motion** is behind `motion-safe:`, so reduced-motion users get no transitions or animations.

**How a user customizes it** (no edits to `ComboBox.tsx`)
- **Any part's styles:** pass `classNames`, keyed by part name, for example `classNames={{ field: 'rounded-xl', option: 'text-sm' }}`. The classes are merged with tailwind-merge, so yours win over the built-in ones.
- **One state:** use that state's variant on the part. For example `classNames={{ field: 'hover:border-red-500' }}` changes only the hovered border. A combined state, such as hovered while invalid, is still decided by the built-in rules.
- **Tokens for one ComboBox:** set the variables on the root and the popover, since the popover renders in a portal: `className="[--color-border:…]"` and `classNames={{ popover: '[--color-border:…]' }}`.
- **Root:** `className` still works, and so does a function form of it.

**Caveats**
- The state variants are plain Tailwind classes, so restyling a state with the same variant only overrides the built-in rule for that state. Other stronger states keep their own color.
- I didn't add a `data-*` state attribute to the field. I didn't need one.
