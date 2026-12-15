The ComboBox in `src/ComboBox.tsx` is now styled with Tailwind to match `SPEC.md`. `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all run clean. I checked the screenshots by eye, including the disabled-invalid field, which now has the plain border. I didn't hover, press or focus anything, test the flip-above placement, or check the open and close animation. `pnpm build` was not run on its own; `pnpm screenshot` runs `vite build`.

**How to customize it**
- **Root and token colors:** pass `className` on `<ComboBox>`. It is merged with `tailwind-merge`, so your classes win. To change color tokens for one ComboBox, set them there, for example `className="[--color-border:...] [--color-accent:...]"`. The popover is rendered inside the root, so it gets those token values too.
- **Any other part:** pass `classNames`, an object keyed by part name: `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check`, `option-label`. Each value is merged after the defaults and wins.
- **One state of a part:** use that state's variant in the part's string. For example, `classNames={{ field: 'hovered:border-accent' }}` changes only the hovered border, and `classNames={{ option: 'selected:bg-accent-soft' }}` changes selected options.

There are no on/off props.

I made two choices you may want to check:
- **Popover placement:** to make tokens reach the popover, I render it inside the root through React Aria's `UNSTABLE_portalContainer`. That option is marked unstable, so it could change in a future React Aria release.
- **`className` type:** `className` is now a plain string, not React Aria's string-or-function type.

I also confirmed the disabled-invalid border by eye only. I fixed it by making the invalid border skip disabled fields.
