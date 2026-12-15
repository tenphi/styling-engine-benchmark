I changed only `src/CustomizedDemo.tsx`. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass with no problems, and `pnpm screenshot` saved its three images. In the screenshots the custom boxes look right at 400, 560 and 720px, and the open custom list shows the brand green. I didn't check the hover border or a selected option that isn't focused: the screenshots don't capture those states.

**What I added:**
- **Container:** the ComboBox is now wrapped in a `div` that is 100% wide and has `container-type: inline-size`.
- **Root:** I extended `comboBoxStyles` using container queries.
  - Under 480px it fills the container.
  - From 480px it is 320px wide.
  - From 640px it becomes a two-column grid. The label is on the left, vertically centred, with a 12px gap before the 320px field.
  - If there is a description or error message, it sits under the field in the second column. The gallery has no wide case that shows one, so you can't see this in the screenshots.
- **Field:** fully rounded, with a 2px border and still 40px tall. The hovered border is `accent`, and invalid and disabled fields keep their own border when hovered. I wrote out the whole border map so every state uses 2px.
- **Button:** fully rounded.
- **Popover:** 14px corner radius, written as `1.75x` because the lint rule rejects raw `14px`.
- **Option:** a selected option has an `accent-soft` background and its label stays at weight 400. Focused or hovered options still get `hover`, and disabled ones stay transparent.
- **Tokens:** the existing `tokens` prop sets `accent`, `accent-soft` and `focus` to the `brand` values. It applies only to this ComboBox's root and popover, so every other ComboBox keeps the original colours.

**One thing to watch:** my first version used `_` defaults in the root styles. These merged with the base styles instead of replacing them, so under 480px the ComboBox stayed 240px wide. Switching to `''` defaults fixed it, and I confirmed the change in the generated CSS.
