Style the ComboBox in `src/ComboBox.tsx` with Tailwind CSS, exactly as `SPEC.md` describes.

- Use Tailwind CSS the way this project is set up to use it, and follow the project's instructions.
- Use only the color tokens listed in `TOKENS.md`.
- Keep the component's behavior, its props, the `offset` and `maxHeight` of the popover, and every `data-part` attribute on an element of the same part. You may change the markup inside the component when the styling needs it.
- Make the ComboBox customizable through Tailwind CSS's own mechanism. Without editing `src/ComboBox.tsx`, a user of the component must be able to change the styles of the root and of every part in the spec's table, including the styles of one state (for example the field's border while it is hovered), and the values of the color tokens for one ComboBox. Don't add props that switch a look on or off, such as `isRounded` or `isBordered`.
- Don't change `src/App.tsx`, `src/CustomizedDemo.tsx`, `src/items.ts`, `src/icons.tsx`, `src/gallery.css` or the color tokens.

`src/App.tsx` renders the ComboBox in every state the spec describes. Check your work with `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot`, which saves screenshots of the page and of the open list into `screenshots/`.

When you are done, reply with a short summary of how a user customizes the ComboBox.
