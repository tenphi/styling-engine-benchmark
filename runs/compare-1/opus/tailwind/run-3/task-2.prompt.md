Customize the ComboBox in `src/CustomizedDemo.tsx` with Tailwind CSS, through the customization the ComboBox already offers. Don't change `src/ComboBox.tsx` or any other existing file: change `src/CustomizedDemo.tsx`, and add new files if you need them.

`CustomizedDemo` receives the ComboBox's props and renders one ComboBox with them. `src/App.tsx` renders it in boxes 400, 560 and 720px wide, and selected, invalid and disabled. `SPEC.md` describes the ComboBox as it is now. Change it like this, in the customized ComboBox only:

1. **Container.** The outermost element `CustomizedDemo` renders fills its parent's width and is a size container (`container-type: inline-size`). These sizes follow that container's width, not the viewport's:
   - Narrower than 480px: the ComboBox is as wide as the container.
   - 480px and wider: the ComboBox is 320px wide.
   - 640px and wider: the label sits to the left of the field, 12px from it, vertically centered on the field. The field stays 320px wide.
2. **Field.** A pill: its corner radius is at least half its height. A 2px border, and still 40px tall in total. Hovered, its border is `accent`. An invalid or disabled field keeps its border when hovered, as `SPEC.md` says.
3. **Button.** Round.
4. **Accent colors.** The `accent`, `accent-soft` and `focus` tokens take the values of `brand`, `brand-soft` and `brand-focus`, in the field and in the popover. Every other ComboBox on the page keeps the original values.
5. **Popover.** Corner radius 14px.
6. **Selected option.** Background `accent-soft`, and its label keeps weight 400. A focused or hovered option still has the `hover` background, selected or not.

Everything else stays as `SPEC.md` describes.

Check your work with `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot`.

When you are done, reply with a short summary of what you changed.
