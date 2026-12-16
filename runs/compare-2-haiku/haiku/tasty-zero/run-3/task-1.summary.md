The ComboBox is now styled with Tasty and matches the spec in the checks I could run. I haven't tested the token override or the popover animation in a browser, so treat those as unverified.

**What changed**
- `src/ComboBox.tsx`: each part has its own exported `tastyStatic` constant (`comboBoxRoot`, `comboBoxField`, and so on). The component takes a new `styles` prop, a map from part name to a `StaticStyle`. Parts not listed keep their defaults. Props, `offset`, `maxHeight` and every `data-part` are unchanged. I added `data-size` to the field, button, popover and option, since their sizes depend on it.
- `tasty-zero.config.ts`: two presets, `caption` (12/16) and `body` (14/20), both with a 600 bold weight. Two duration tokens, `$combobox-transition` (150ms) and `$combobox-exit-transition` (100ms), both zeroed under `prefers-reduced-motion`.
- `tasty.config.ts`: lists the new tokens and presets. `tasty:config-sync` reports them in sync.
- Not touched: `App.tsx`, `CustomizedDemo.tsx`, `items.ts`, `icons.tsx`, `gallery.css`, the color tokens.

**Checks**
- `pnpm typecheck`, `pnpm build`, `pnpm lint` and `tasty-lint:check` all pass with no warnings.
- `pnpm screenshot` ran. I looked at the page and both open-list shots: the borders, error text, disabled fields, the chevron, the checkmark and the bold selected label all render.
- Not checked: the focus ring, hover states, the popover open/close animation, and the 280px scroll in a browser.

**How a user customizes it**
- **Styles for a part:** extend the default with Tasty's `tastyStatic(base, styles)` and pass it in:
  ```tsx
  import { tastyStatic } from '@tenphi/tasty/static';
  import { ComboBox, comboBoxField } from './ComboBox';

  const brandField = tastyStatic(comboBoxField, {
    border: { hovered: '1bw solid #brand' },
  });
  <ComboBox styles={{ field: brandField }} ... />
  ```
  This works for the root and every part in the spec's table. Any state can be overridden the same way.
- **Token values for one ComboBox:** set the token's custom property on the root, e.g. `'$field-color': '#brand'`. The popover is portaled, so the same override must also go on the `popover` part. I haven't run this in a browser.

**Caveats**
- I checked that extending a part compiles, but not that the extended class reaches the output in a real render. The temporary test file I used is deleted.
- Focus uses `focus-within` on the field, so focusing the button also shows the focused look. The spec says "the input has focus".
- The popover's width is `$trigger-width`, which React Aria sets on the popover.
