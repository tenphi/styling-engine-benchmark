I changed only `src/CustomizedDemo.tsx`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass now. The screenshots match the spec: a full-width ComboBox in the 400px box, 320px in the 560px box, and label to the left in the 720px box. The open list shows green accents and a 14px popover.

**What the customized ComboBox does:**
- **Container:** `CustomizedDemo` wraps the ComboBox in a `div` that is `width: 100%` and `container-type: inline-size`. The root is as wide as that container below 480px and 320px from 480px. From 640px it becomes a grid: the label in the first column, the 320px field in the second, 12px apart, with the label vertically centered.
- **Field:** pill-shaped (`radius: 'round'`), with a 2px border and still 40px tall. Its hover border is `#accent`. Invalid and disabled fields keep their own border when hovered, because those states rank above hover.
- **Button:** round.
- **Accent colors:** `#accent`, `#accent-soft` and `#focus` are set to `#brand`, `#brand-soft` and `#brand-focus` on the root and on the popover. That changes them for this ComboBox only; every other ComboBox keeps the original colors.
- **Popover:** 14px corner radius.
- **Selected option:** background `#accent-soft` and label weight 400. A focused or hovered option still gets `#hover`, and a disabled one stays transparent.

**One departure from how `ComboBox.tsx` suggests customizing it:** it says to extend with `tastyStatic(comboBoxStyles, {…})`. I tried that first, and the build passed only some of the time. On the other runs it failed with "Cannot find base StaticStyle 'comboBoxStyles'". Tasty's Babel plugin only finds a base from another file if it has already processed that file, and the bundler doesn't fix that order. I couldn't fix the order without editing existing files.

So `CustomizedDemo.tsx` holds full copies of the two style objects with the changes folded in, still passed through the `styles` and `popoverStyles` props. After that, five builds in a row passed. The downside is that a later change to the base styles in `ComboBox.tsx` won't reach the customized ComboBox until the copies are updated too. A comment at the top of the file explains why it's written this way.
