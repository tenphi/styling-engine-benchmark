I changed only `src/CustomizedDemo.tsx`. Five of the six requirements are in place and checked in a browser. The selected-option background (item 6) is not, and the ComboBox's current `xstyles` can't reach it.

**What changed**

1. **Container:** a wrapper div with `container-type: inline-size` and `width: 100%`. Below 480px the ComboBox is the container's width. From 480px it is 320px. From 640px the label sits to the left of the field, 12px away and vertically centred, with the field still 320px. Measured at 400, 560 and 720px: 400, 320 and 397px (label 65 + 12 + 320).
2. **Field:** a 2px border, radius 9999px, still 40px tall. Hover and focus borders are `accent`. Invalid and disabled fields keep their border on hover, and disabled keeps it when focused too.
3. **Button:** `border-radius: 50%`.
4. **Accent colours:** a `createTheme` maps `accent`, `accent-soft` and `focus` to `brand`, `brand-soft` and `brand-focus`. It sits on the wrapper for the field and on the popover itself. The gallery's other ComboBoxes still show the original blue (for example, `medium` focused is `rgb(105,148,227)`).
5. **Popover:** radius 14px. Measured as 14px.
6. **Option label:** weight 400 for selected options too.

**Not done: the selected-option background**

A selected option should have an `accent-soft` background. The ComboBox passes `xstyles.option` the same way for every option, and it does not tell the option whether it is selected. StyleX can't select an element by its own `data-selected` attribute either: the compiler accepts only whitelisted pseudo-classes. I left it out rather than fake it with a pseudo-element or a sibling trick.

The fix is small, but it's in `ComboBox.tsx`, which you ruled out. `optionProps` would need to receive `isSelected` and apply a `styles.optionSelected` class.

**Choices I made**

- Field, invalid and disabled colours are picked from the `isInvalid` and `isDisabled` props, since a StyleX style can't see those states. Validation-only invalid state from RAC would not switch the field. The gallery doesn't use that path.
- The popover takes a cast (`as unknown as StyleXStyles`) to merge the theme and the radius. The ComboBox types a part as either a theme or styles, not both. The theme goes on the wrapper, which covers the root and the field.
- The grid layout for the label is applied through `xstyles`, so the ComboBox's own markup is untouched.

**Checks**

`pnpm typecheck`, `pnpm lint`, `pnpm build` and `pnpm screenshot` all pass. I also measured the layout, field states and popover in Chromium at each width. The open-list screenshot is in `screenshots/open-custom.png`.
