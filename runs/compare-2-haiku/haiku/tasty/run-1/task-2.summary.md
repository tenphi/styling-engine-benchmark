The customized ComboBox is done. `pnpm typecheck`, `pnpm lint`, `pnpm build` and `pnpm screenshot` all pass. I checked the screenshots by eye; I did not measure the pixel sizes.

**What changed**

- **`src/CustomizedDemo.tsx`**: renders a wrapper `div` around the ComboBox and passes the customization through its existing props:
  - **Container:** a wrapper that fills its parent's width.
  - **Root:** full width below 480px, 320px from 480px. From 640px it becomes a grid: label on the left with a 12px gap, vertically centered on the field, and description and error under the field.
  - **Field:** a 2px border with a 5x (40px) radius, which is a pill. Hovered is `accent`. Invalid and disabled keep their borders when hovered.
  - **Button:** a 4x (32px) radius, which is round.
  - **Accent colors:** `accent`, `accent-soft` and `focus` map to `brand`, `brand-soft` and `brand-focus` through the `tokens` prop, so they apply to the field and the popover only.
  - **Popover:** a 1.75x (14px) radius.
  - **Selected option:** `accent-soft` background, and the label stays at weight 400. Focused or hovered options still use `hover`, selected or not.
- **`src/customized-demo.css`** (new): sets `container-type: inline-size` on the wrapper. Tasty has no `container-type` style, so this is the one place CSS is used.

**Choices I made**

- Caller props still work. Each style object I set is merged with the matching prop via `mergeStyles`, and the caller's values win.
- The 640px layout uses a grid, so the description and error stay under the field.
- The field and button radii are larger than needed on purpose. The browser clamps them, so they give a pill and a circle at both sizes, and the `small` size is covered too.
- The popover radius is 14px at both sizes, as the spec says, rather than only `medium`.

I did not change `src/ComboBox.tsx`, `src/App.tsx` or any other existing file.
