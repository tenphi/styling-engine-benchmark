The ComboBox is now styled with Tasty build-time styles. `pnpm typecheck`, `pnpm lint`, `pnpm build` and `pnpm screenshot` all pass, and the gallery screenshot shows the field, button and chevron laid out inside the border. I haven't verified hover, focus, pressed or the open/close animation by eye, and I haven't tested a user-side customization end to end.

**How a user customizes the ComboBox** (without editing `src/ComboBox.tsx`):

- **Restyle a part or the root:** each part is exported as a Tasty static style (`comboBoxRoot`, `comboBoxField`, `comboBoxOption`, and so on). Extend one with `tastyStatic(base, styles)` in your own file and pass it through the `styles` prop:
  ```tsx
  import { tastyStatic } from '@tenphi/tasty/static';
  import { ComboBox, comboBoxField } from './ComboBox';

  <ComboBox styles={{ field: tastyStatic(comboBoxField, {
    border: { hovered: '1bw #accent' },   // one state
  }) }} />
  ```
  Only the parts you name change; the rest keep their styles.
- **Change color tokens for one ComboBox:** pass `styles.tokens`, e.g. `tastyStatic(comboBoxTokens, { '#accent': '#brand' })`. It applies to the root and to the popover, because the popover is portaled and wouldn't inherit the root's tokens.

**What changed:**
- `src/ComboBox.tsx`: each part is a `tastyStatic` class with its sizes, states, transitions and reduced-motion handling from SPEC.md. Colors use only TOKENS.md tokens. Added `data-size` to the field, input, button and option so the small size can be styled. The `offset`, `maxHeight`, `data-part` attributes and behavior are unchanged.
- `tasty-zero.config.ts`: added four text presets (`combobox-label`, `combobox-caption`, `combobox-text`, `combobox-text-bold`), because the config had none and the spec's 12/14px type needs them. `tasty:config-sync` reports in sync.
- Not touched: `App.tsx`, `CustomizedDemo.tsx`, `items.ts`, `icons.tsx`, `gallery.css`, and the color tokens.

**Choices to review:**
- The field's focus ring follows the input with `:has(input:focus)`, not `focus-within`, so focusing the button alone doesn't draw the ring.
- Reduced motion sets the transition durations to 0ms, rather than removing the transition declarations.
- The 2px focus ring and the 1px border use `bw` units; the 8px/4px/6px sizes use `x` and `r` units, so no raw px values appear in the styles.
