The ComboBox in `src/ComboBox.tsx` is now styled with `tastyStatic()` and follows `SPEC.md`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass.

I checked the result in the browser as well as in the screenshots:
- The medium field is 40px tall with an 8px radius, and the input text starts 12px from the border.
- The focus ring is a 2px outline at offset 0, and border and ring colors change over 150ms ease-out.
- The popover is 240px wide, sits 4px under the field and opens above it near the bottom of the page.
- In an option, the label text starts 32px from the left edge.

The props, the popover's `offset` and `maxHeight`, and every `data-part` attribute are unchanged. I added `data-size` to the parts that change with size (field, input, button, option).

**Changes outside the component:**
- In `tasty-zero.config.ts` I added two text presets, `t2` (14/20) and `t3` (12/16), both with a bold weight of 600. I also added a `@reduced-motion` state alias. `tasty.config.ts` lists them, and `tasty:config-sync` reports the two files in sync. The color tokens are unchanged.
- I didn't edit any of the files you listed as off-limits.

**A Tasty bug I worked around:** the build drops the `@starting-style` wrapper, which Tasty's own `tasty:styles` tool keeps. With it, the popover stayed invisible after opening. The popover now uses keyframe animations on React Aria's `entering` and `exiting` states.

**Two things to know:**
- The popover's presets set a font family, so the component's text uses Tasty's default sans-serif fonts rather than the page's font. The spec doesn't specify a font.
- Lint is clean with the project's settings. Tasty's strict preset gives one warning, for `$trigger-width`, a size React Aria sets on the popover at runtime.

## How a user customizes the ComboBox

Every part has a default style exported from `ComboBox.tsx` and a matching prop:

| Part | Default style | Prop |
| --- | --- | --- |
| Root | `comboBoxStyles` | `styles` |
| Label | `comboBoxLabelStyles` | `labelStyles` |
| Field | `comboBoxFieldStyles` | `fieldStyles` |
| Input | `comboBoxInputStyles` | `inputStyles` |
| Button | `comboBoxButtonStyles` | `buttonStyles` |
| Icon | `comboBoxIconStyles` | `iconStyles` |
| Description | `comboBoxDescriptionStyles` | `descriptionStyles` |
| Error | `comboBoxErrorStyles` | `errorStyles` |
| Popover | `comboBoxPopoverStyles` | `popoverStyles` |
| List | `comboBoxListBoxStyles` | `listBoxStyles` |
| Option | `comboBoxOptionStyles` | `optionStyles` |
| Checkmark | `comboBoxCheckStyles` | `checkStyles` |
| Option label | `comboBoxOptionLabelStyles` | `optionLabelStyles` |

To change a part, extend its default with Tasty's `tastyStatic(base, styles)` and pass the result to the prop. For token values, pass a style that sets tokens to the `tokens` prop:

```tsx
const root   = tastyStatic(comboBoxStyles, { width: '100%' });
const field  = tastyStatic(comboBoxFieldStyles, { border: { hovered: '1bw #brand' } });
const tokens = tastyStatic({ '#accent': '#brand', '#focus': '#brand-focus' });

<ComboBox styles={root} fieldStyles={field} tokens={tokens} … />
```

- **One state only:** a state map without a `''` key adds to the part's existing states. The example above changes only the hovered border; the focused, invalid and disabled borders stay as they are.
- **Token values for one ComboBox:** `tokens` is applied to the root and to the popover, so the change reaches the list too, even though it renders elsewhere on the page. Other ComboBoxes keep the default colors.

I tested this exact example in `CustomizedDemo.tsx` with a full build: the hover rule and the token override came out in the CSS as expected. I then restored the file, so it is unchanged.
