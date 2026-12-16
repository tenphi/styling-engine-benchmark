The screenshots show the layout at each width, but the full pass isn't finished. Here's where the work stands.

**Changed:** `src/CustomizedDemo.tsx` only. `ComboBox.tsx`, `SPEC.md`, `TOKENS.md` and the other files are untouched.

**What the change does:**
- **Container:** the outer `div` is `width: 100%` with `container-type: inline-size`. The ComboBox root is full width below 480px, 320px from 480px, and from 640px a grid puts the label to the left, 12px from the field, which stays 320px.
- **Field:** `border-radius: 9999px`, 2px border, height still 40px (border-box). Hover sets the border to `accent`, but not when the field is invalid or disabled.
- **Button:** `border-radius: 9999px`.
- **Accent colors:** the root redefines `--colors-accent`, `--colors-accent-soft` and `--colors-focus` as `var(--colors-brand)`, `brand-soft` and `brand-focus`. The popover is portaled inside the root, so it inherits them. Other ComboBoxes are not affected.
- **Popover:** 14px radius.
- **Selected option:** `accent-soft` background, label at weight 400. Focused or hovered options keep the `hover` background, and disabled options stay transparent.

**Checks:**
- `pnpm typecheck` passes.
- `pnpm build` passes. The generated CSS has the container queries and the scoped variables.
- `pnpm lint` has 0 errors and 5 warnings from `@pandacss/extraction-diagnostics`. They say that `[data-part="label"]` and `[data-part="field"]` (and similar pairs) have equal specificity. These are different elements, so the warnings look like false positives. I did not silence them.
- `pnpm screenshot` ran and saved the three images. In `page.png`, the 400, 560 and 720 boxes match the widths above, and the invalid and disabled cases keep their colors. I checked these by eye only; I did not measure computed styles.

**Choices to review:**
- At 640px and wider, the root grows to label + 12px + 320px, so it is wider than 320px. I read "the field stays 320px" as the binding rule.
- The text inset stays at the recipe's 12px padding, so with the 2px border the text sits 14px from the outer edge.
