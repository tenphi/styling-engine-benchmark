I customized the ComboBox only in `src/CustomizedDemo.tsx`. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` ran. I only looked at the `open-custom.png` screenshot, where the selected option shows the green accent and the 14px popover corners. I did not check the container sizes (full width, 320px, label beside the field), the other states or the other screenshots. I also did not check the hover border (`accent`, unchanged when invalid or disabled) or the selected option's `accent-soft` background and weight-400 label.

- **Container:** the demo wraps the ComboBox in a `@container w-full` div.
  - Below 480px the ComboBox is full width, and from 480px it is `w-80`.
  - From 640px the root becomes a grid with the label to the left of the 320px field and a 12px gap. The label is vertically centered on the field, and the description and error text sit under the field.
- **Field:** `rounded-full` with a 2px border. It stays 40px tall because the field uses `box-border`. Hover gives an `accent` border, but only when the field is not invalid or disabled.
- **Button:** `rounded-full`.
- **Accent colors:** `--color-accent`, `--color-accent-soft` and `--color-focus` are set on the root to the `brand` tokens. The popover sits inside the root, so it gets them too, and other ComboBoxes keep the originals.
- **Popover:** corner radius is `rounded-[14px]`.
- **Selected option:** background is `accent-soft` unless the option is focused, hovered or disabled, so the `hover` background still wins. Its label is `font-normal`.

Any `className` or `classNames` passed to `CustomizedDemo` is merged after these defaults, using `clsx`.
