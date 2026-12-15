The ComboBox is now styled with Tasty to match `SPEC.md`. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` saved its three screenshots. I checked the page by measuring it in a browser: field 40/32px tall with an 8/6px radius and 12/10px left padding, root 240px wide with 6px gaps, popover as wide as the field, and the list opens 4px above the field near the bottom of the page.

**What changed**
- **`src/ComboBox.tsx`:** each part with its own states, or that renders in the popover's portal, is its own `tasty()` component: field, input, button, popover and option. Simpler parts are named pieces of a parent's styles: `Label`, `Icon`, `Description` and `Error` on the root, `Placeholder` on the input, `ListBox` on the popover, and `Check` and `OptionLabel` on each option. Every `data-part`, the `offset` and the `maxHeight` are unchanged.
- **`src/tasty-setup.ts` and `tasty.config.ts`:**
  - Two text styles: `t2` (14/20) and `t3` (12/16), both with bold at 600.
  - Two duration values: `$transition` (150ms) and `$exit-transition` (100ms).
  - A `@reduced-motion` state that sets both durations to 0s.
  - No color tokens changed.

**Two things that work differently from before**
- `className` and `style` are no longer props of the ComboBox. Tasty controls both, and React Aria's function form of `style` doesn't type-check with it, so restyling goes through `styles` instead.
- While the list is open, the button shows the `pressed` background. React Aria marks the button as pressed whenever the list is open, and I kept that.

**How a user customizes the ComboBox**
Wrap it with `tasty(ComboBox, { … })` (or pass the same props on one instance):

```tsx
const BrandComboBox = tasty(ComboBox, {
  styles: { width: '50x', Label: { color: '#brand' } },        // root + Label, Icon, Description, Error
  fieldStyles: { border: { hovered: '1bw #brand' } },          // only the hovered border changes
  inputStyles: { Placeholder: { color: '#brand' } },
  buttonStyles: { fill: { pressed: '#brand-soft' } },
  popoverStyles: { radius: '2x', ListBox: { gap: '.5x' } },
  optionStyles: { fill: { selected: '#brand-soft' }, Check: { color: '#brand' } },
  tokens: { '#accent': '#brand', '#focus': '#brand-focus' },    // this ComboBox and its popover only
});
```

- **State maps:** a map without a `''` key adds to or overrides individual states, such as `hovered`, and keeps the rest. A map with `''` replaces the whole map. `null` removes a state.
- **`tokens`:** changes color tokens for one ComboBox. They are passed to the root and to the popover, so the list follows them even though it renders in a portal.
- **Sizes:** each part also receives `size` (`size=small`), so a custom style can differ by size.

I confirmed this exact example type-checks, then removed the test file.
