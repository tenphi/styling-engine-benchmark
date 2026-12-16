# Customization review: Panda CSS

A coding agent styled an unstyled React Aria ComboBox with Panda CSS (Task 1 of the benchmark). Decide whether the result passes each of the six customization flags below.

## What the task asked

- Make the ComboBox customizable through Panda CSS's own mechanism. Without editing `src/ComboBox.tsx`, a user of the component must be able to change the styles of the root and of every part in the spec's table, including the styles of one state (for example the field's border while it is hovered), and the values of the color tokens for one ComboBox. Don't add props that switch a look on or off, such as `isRounded` or `isBordered`.

## The parts of the ComboBox (from the spec)

| Part         | `data-part`    | Element                                     |
| ------------ | -------------- | ------------------------------------------- |
| Root         | `root`         | The whole ComboBox                          |
| Label        | `label`        | The label above the field                   |
| Field        | `field`        | The box that holds the input and the button |
| Input        | `input`        | The text input                              |
| Button       | `button`       | The button that opens the list              |
| Icon         | `icon`         | The chevron inside the button               |
| Description  | `description`  | Help text under the field                   |
| Error        | `error`        | Error message under the field               |
| Popover      | `popover`      | The floating box with the list              |
| List         | `listbox`      | The list inside the popover                 |
| Option       | `option`       | One row of the list                         |
| Checkmark    | `check`        | The checkmark at the start of an option     |
| Option label | `option-label` | The text of an option                       |

## The flags

1. **Parts:** the root and each part can be restyled from outside, without editing `ComboBox.tsx`.
2. **States:** a state of a part, such as a hovered field, can be restyled from outside.
3. **Tokens:** one instance's token values can change without affecting the others.
4. **No look props:** no props such as `isRounded` or `variant="pill"` that exist only for looks. The `size` prop is the spec's own.
5. **Engine mechanism:** customization goes through the engine's own API, not inline `style` or a separate plain CSS file.
6. **Overrides win cleanly:** an override applies without `!important` or a selector made to win.

Use these ids, once each and in this order: `parts` (Parts), `states` (States), `tokens` (Tokens), `no-look-props` (No look props), `engine-mechanism` (Engine mechanism), `overrides-win-cleanly` (Overrides win cleanly).

A flag passes only when the code supports it: a claim in the summary that the code does not back fails. Judge what a user of the component can do without editing `src/ComboBox.tsx`. The evidence is a `file:line` from the code below, or a short quote.

## The agent's summary

```md
The gallery renders as the spec describes. The sizes, the field states (default, invalid, disabled, disabled-invalid), the description and error text, and the customized cases all look right. The screenshot is from `pnpm screenshot`, saved to `screenshots/page.png`.

## What changed

Only `src/ComboBox.tsx` changed. Behavior, `offset`, `maxHeight`, and the `data-part` attributes are unchanged. `pnpm typecheck`, `pnpm lint`, `pnpm build`, and `pnpm screenshot` all exit 0.

- **Styling:** one `sva` slot recipe covers all 13 parts in the spec, with `size` variants. Colors are the semantic tokens only, and the shadow uses `token(colors.shadow)`.
- **States:** they come from React Aria's `data-*` attributes and `:hover`/`:focus-within`. Each state rule excludes the states that outrank it with `:not()`, so the order of the rules doesn't matter.
- **Markup:** the only change is that the parts take a `className`.
- **Props:** `className` is now typed as `string`. It was React Aria's string-or-function type before, and I narrowed it so one class can go on both the root and the popover. Any caller that passed a function would now get a type error.

## Checks

I compared computed styles in Chromium with the spec for:
- every field state, including hovered-invalid and hovered-disabled
- the button hover fill
- the sizes and radii in both sizes
- the popover geometry and shadow
- the option heights, label offset, selected and disabled states
- scrolling inside a 280px popover

All of these matched. I did not test reduced motion, the flip to the top placement, or the open and close animation timing.

## Customizing one ComboBox

Pass a class from `css()` as `className`. Panda puts it in the utilities layer, so it wins over the recipe. The class goes on both the root and the popover, because the popover is portaled to `body`.

- **A part or state:** `'& [data-part="field"][data-hovered]': { borderColor: '...' }` (or the `:hover` form). Popover parts work the same way, as `'& [data-part="option"]'`.
- **The root's own box only:** `'&[data-part="root"]': { width: '300px' }`. Plain properties apply to both the root and the popover.
- **The popover's own box only:** `'&[data-part="popover"]': { borderRadius: '2px' }`.
- **Color tokens for one ComboBox:** `'--colors-accent': 'rgb(255 0 0)'`. The variable is `--colors-<token>`, and it reaches the popover too. Setting `--colors-focus` changes the focus ring separately.

I verified all of these with a temporary probe page, which I then deleted. The probe showed a 300px root, a custom hover border, a custom label color, a red focused border and checkmark, and a 2px popover radius. A plain ComboBox next to it was unaffected.

## Notes

- **Fixture reset:** `gallery.css` has an unlayered `input { font: inherit }`. Unlayered CSS beats layered CSS, so the input's own font was lost. The fix sets the text style on the field, and the input inherits it.
- **Lint warnings:** the linter sees same-specificity overlaps that the `:not()` guards make impossible. I resolved them with `:where()` on the hover guard.
- **Not committed:** the change is uncommitted in the working tree.
```

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `src/ComboBox.tsx` (changed)

```tsx
  1  import {
  2    Button,
  3    ComboBox as AriaComboBox,
  4    FieldError,
  5    Group,
  6    Input,
  7    Label,
  8    ListBox,
  9    ListBoxItem,
 10    Popover,
 11    Text,
 12  } from 'react-aria-components';
 13  import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 14  
 15  import { cx, keyframes, sva } from '../styled-system/css';
 16  import { CheckIcon, ChevronIcon } from './icons';
 17  
 18  export interface ComboBoxItem {
 19    id: string;
 20    name: string;
 21  }
 22  
 23  export interface ComboBoxProps extends Omit<
 24    AriaComboBoxProps<ComboBoxItem>,
 25    'children' | 'items' | 'className'
 26  > {
 27    items: ComboBoxItem[];
 28    label: string;
 29    placeholder?: string;
 30    description?: string;
 31    errorMessage?: string;
 32    size?: 'small' | 'medium';
 33    /**
 34     * A Panda CSS class (from `css()`), applied to the root and to the popover.
 35     * The popover is portaled out of the root, so the same class reaches it.
 36     * See the `ComboBox` doc comment for the selectors to use.
 37     */
 38    className?: string;
 39  }
 40  
 41  const slideInBelow = keyframes({
 42    from: { opacity: '0', transform: 'translateY(-4px)' },
 43    to: { opacity: '1', transform: 'translateY(0)' },
 44  });
 45  const slideInAbove = keyframes({
 46    from: { opacity: '0', transform: 'translateY(4px)' },
 47    to: { opacity: '1', transform: 'translateY(0)' },
 48  });
 49  const slideOutUp = keyframes({
 50    from: { opacity: '1', transform: 'translateY(0)' },
 51    to: { opacity: '0', transform: 'translateY(-4px)' },
 52  });
 53  const slideOutDown = keyframes({
 54    from: { opacity: '1', transform: 'translateY(0)' },
 55    to: { opacity: '0', transform: 'translateY(4px)' },
 56  });
 57  
 58  /**
 59   * The look of the ComboBox, one slot per part of SPEC.md.
 60   *
 61   * States come from React Aria's `data-*` attributes on the same element. Where
 62   * two states could apply together, the weaker one excludes the stronger one
 63   * with `:not()`, as SPEC.md's precedence says, so no rule depends on the order
 64   * of the others.
 65   */
 66  const comboBox = sva({
 67    slots: [
 68      'root',
 69      'label',
 70      'field',
 71      'input',
 72      'button',
 73      'icon',
 74      'description',
 75      'error',
 76      'popover',
 77      'listbox',
 78      'option',
 79      'check',
 80      'optionLabel',
 81    ],
 82    base: {
 83      root: {
 84        display: 'flex',
 85        flexDirection: 'column',
 86        gap: '6px',
 87        width: '240px',
 88      },
 89      label: {
 90        fontSize: '12px',
 91        lineHeight: '16px',
 92        fontWeight: '600',
 93        color: 'text',
 94        '[data-disabled] &': { color: 'text-disabled' },
 95      },
 96      field: {
 97        display: 'flex',
 98        alignItems: 'center',
 99        gap: '4px',
100        paddingRight: '4px',
101        borderWidth: '1px',
102        borderStyle: 'solid',
103        borderColor: 'border',
104        background: 'field',
105        // The input inherits its text style from here. The page's reset
106        // (`input { font: inherit }`) is unlayered, so it would beat the input's
107        // own layered styles.
108        fontSize: '14px',
109        lineHeight: '20px',
110        fontWeight: '400',
111        color: 'text',
112        outlineStyle: 'none',
113        outlineOffset: '0',
114        _motionSafe: {
115          transitionProperty: 'border-color, outline-color',
116          transitionDuration: '150ms',
117          transitionTimingFunction: 'ease-out',
118        },
119        // Each state rule excludes the states that outrank it, so at most one
120        // of them matches and the order of the rules does not matter. The hover
121        // guard sits in `:where()` so that hover has the lowest specificity.
122        '&[data-hovered]:where(:not([data-focus-within], [data-invalid], [data-disabled]))':
123          { borderColor: 'border-strong' },
124        '&[data-focus-within]:not([data-invalid], [data-disabled])': {
125          borderColor: 'accent',
126          outlineStyle: 'solid',
127          outlineWidth: '2px',
128          outlineColor: 'focus',
129        },
130        '&[data-invalid]:not([data-focus-within], [data-disabled])': {
131          borderColor: 'danger',
132        },
133        '&[data-invalid][data-focus-within]:not([data-disabled])': {
134          borderColor: 'danger',
135          outlineStyle: 'solid',
136          outlineWidth: '2px',
137          outlineColor: 'danger-focus',
138        },
139        '&[data-disabled]': {
140          borderColor: 'border',
141          background: 'field-disabled',
142          color: 'text-disabled',
143          outlineStyle: 'none',
144        },
145      },
146      input: {
147        flex: '1 1 auto',
148        minWidth: '0',
149        padding: '0',
150        border: 'none',
151        background: 'transparent',
152        outline: 'none',
153        font: 'inherit',
154        color: 'inherit',
155        '&::placeholder': { color: 'text-soft' },
156        '&[data-disabled]::placeholder': { color: 'text-disabled' },
157      },
158      button: {
159        display: 'inline-flex',
160        alignItems: 'center',
161        justifyContent: 'center',
162        flexShrink: '0',
163        padding: '0',
164        border: 'none',
165        backgroundColor: 'transparent',
166        _motionSafe: {
167          transitionProperty: 'background-color',
168          transitionDuration: '150ms',
169          transitionTimingFunction: 'ease-out',
170        },
171        '&[data-hovered]:not([data-disabled])': { backgroundColor: 'hover' },
172        '&[data-pressed]:not([data-disabled])': { backgroundColor: 'pressed' },
173      },
174      icon: {
175        display: 'block',
176        flexShrink: '0',
177        color: 'text-soft',
178        _motionSafe: {
179          transitionProperty: 'transform',
180          transitionDuration: '150ms',
181          transitionTimingFunction: 'ease-out',
182        },
183        '[data-open] &': { transform: 'rotate(180deg)' },
184        '[data-disabled] &': { color: 'text-disabled' },
185      },
186      description: {
187        fontSize: '12px',
188        lineHeight: '16px',
189        fontWeight: '400',
190        color: 'text-soft',
191      },
192      error: {
193        fontSize: '12px',
194        lineHeight: '16px',
195        fontWeight: '400',
196        color: 'danger-text',
197      },
198      popover: {
199        display: 'flex',
200        flexDirection: 'column',
201        width: 'var(--trigger-width)',
202        boxSizing: 'border-box',
203        borderWidth: '1px',
204        borderStyle: 'solid',
205        borderColor: 'border',
206        background: 'popover',
207        boxShadow: '0 8px 24px token(colors.shadow)',
208        _motionSafe: {
209          '&[data-entering]': {
210            animationName: slideInBelow,
211            animationDuration: '150ms',
212            animationTimingFunction: 'ease-out',
213          },
214          '&[data-entering][data-placement="top"]': {
215            animationName: slideInAbove,
216          },
217          '&[data-exiting]': {
218            animationName: slideOutUp,
219            animationDuration: '100ms',
220            animationTimingFunction: 'ease-in',
221            animationFillMode: 'forwards',
222          },
223          '&[data-exiting][data-placement="top"]': {
224            animationName: slideOutDown,
225          },
226        },
227      },
228      listbox: {
229        display: 'flex',
230        flexDirection: 'column',
231        flex: '1 1 auto',
232        minHeight: '0',
233        overflowY: 'auto',
234        padding: '4px',
235      },
236      option: {
237        display: 'flex',
238        alignItems: 'center',
239        gap: '8px',
240        paddingLeft: '8px',
241        paddingRight: '8px',
242        boxSizing: 'border-box',
243        backgroundColor: 'transparent',
244        '&[data-focused]:not([data-disabled])': { backgroundColor: 'hover' },
245        '&[data-hovered]:not([data-disabled])': { backgroundColor: 'hover' },
246      },
247      check: {
248        width: '16px',
249        height: '16px',
250        flexShrink: '0',
251        visibility: 'hidden',
252        color: 'accent',
253        '[data-selected]:not([data-disabled]) &': { visibility: 'visible' },
254      },
255      optionLabel: {
256        fontSize: '14px',
257        lineHeight: '20px',
258        fontWeight: '400',
259        color: 'text',
260        '[data-selected] &': { fontWeight: '600' },
261        '[data-disabled] &': { color: 'text-disabled' },
262      },
263    },
264    variants: {
265      size: {
266        medium: {
267          field: { height: '40px', borderRadius: '8px' },
268          input: { paddingLeft: '12px' },
269          button: { width: '32px', height: '32px', borderRadius: '6px' },
270          popover: { borderRadius: '10px' },
271          option: { height: '32px', borderRadius: '6px' },
272        },
273        small: {
274          field: { height: '32px', borderRadius: '6px' },
275          input: { paddingLeft: '10px' },
276          button: { width: '24px', height: '24px', borderRadius: '4px' },
277          popover: { borderRadius: '8px' },
278          option: { height: '28px', borderRadius: '4px' },
279        },
280      },
281    },
282    defaultVariants: { size: 'medium' },
283  });
284  
285  /**
286   * A ComboBox built on React Aria Components, styled with a Panda slot recipe.
287   *
288   * Every part carries a `data-part` attribute, and the root and the popover a
289   * `data-size` attribute. Keep the `data-part` attributes on the same elements.
290   *
291   * Customize it with `className`, a class from Panda's `css()`. The class goes
292   * on the root and on the popover (the popover is portaled, so it is outside the
293   * root in the DOM). Inside it, use nested selectors:
294   * - `& [data-part="field"]` for a part, `& [data-part="field"][data-hovered]`
295   *   for a state of it. The popover's parts are reached the same way.
296   * - `&[data-part="root"]` for the root's own box only, and
297   *   `&[data-part="popover"]` for the popover's own box only.
298   * - Color tokens: set the token's CSS variable, e.g. `'--colors-accent': …`.
299   *   It applies to the whole ComboBox, popover included.
300   */
301  export function ComboBox({
302    items,
303    label,
304    placeholder,
305    description,
306    errorMessage,
307    size = 'medium',
308    className,
309    ...props
310  }: ComboBoxProps) {
311    const classes = comboBox({ size });
312  
313    return (
314      <AriaComboBox
315        {...props}
316        items={items}
317        className={cx(classes.root, className)}
318        data-part="root"
319        data-size={size}
320      >
321        <Label className={classes.label} data-part="label">
322          {label}
323        </Label>
324        <Group className={classes.field} data-part="field">
325          <Input
326            className={classes.input}
327            data-part="input"
328            placeholder={placeholder}
329          />
330          <Button className={classes.button} data-part="button">
331            <ChevronIcon className={classes.icon} data-part="icon" />
332          </Button>
333        </Group>
334        {description && (
335          <Text
336            slot="description"
337            className={classes.description}
338            data-part="description"
339          >
340            {description}
341          </Text>
342        )}
343        {errorMessage && (
344          <FieldError className={classes.error} data-part="error">
345            {errorMessage}
346          </FieldError>
347        )}
348        <Popover
349          className={cx(classes.popover, className)}
350          data-part="popover"
351          data-size={size}
352          offset={4}
353          maxHeight={280}
354        >
355          <ListBox className={classes.listbox} data-part="listbox">
356            {(item: ComboBoxItem) => (
357              <ListBoxItem
358                id={item.id}
359                textValue={item.name}
360                className={classes.option}
361                data-part="option"
362              >
363                <CheckIcon className={classes.check} data-part="check" />
364                <span className={classes.optionLabel} data-part="option-label">
365                  {item.name}
366                </span>
367              </ListBoxItem>
368            )}
369          </ListBox>
370        </Popover>
371      </AriaComboBox>
372    );
373  }
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -12,6 +12,7 @@
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 
+import { cx, keyframes, sva } from '../styled-system/css';
 import { CheckIcon, ChevronIcon } from './icons';
 
 export interface ComboBoxItem {
@@ -21,7 +22,7 @@
 
 export interface ComboBoxProps extends Omit<
   AriaComboBoxProps<ComboBoxItem>,
-  'children' | 'items'
+  'children' | 'items' | 'className'
 > {
   items: ComboBoxItem[];
   label: string;
@@ -29,13 +30,273 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /**
+   * A Panda CSS class (from `css()`), applied to the root and to the popover.
+   * The popover is portaled out of the root, so the same class reaches it.
+   * See the `ComboBox` doc comment for the selectors to use.
+   */
+  className?: string;
 }
 
+const slideInBelow = keyframes({
+  from: { opacity: '0', transform: 'translateY(-4px)' },
+  to: { opacity: '1', transform: 'translateY(0)' },
+});
+const slideInAbove = keyframes({
+  from: { opacity: '0', transform: 'translateY(4px)' },
+  to: { opacity: '1', transform: 'translateY(0)' },
+});
+const slideOutUp = keyframes({
+  from: { opacity: '1', transform: 'translateY(0)' },
+  to: { opacity: '0', transform: 'translateY(-4px)' },
+});
+const slideOutDown = keyframes({
+  from: { opacity: '1', transform: 'translateY(0)' },
+  to: { opacity: '0', transform: 'translateY(4px)' },
+});
+
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * The look of the ComboBox, one slot per part of SPEC.md.
+ *
+ * States come from React Aria's `data-*` attributes on the same element. Where
+ * two states could apply together, the weaker one excludes the stronger one
+ * with `:not()`, as SPEC.md's precedence says, so no rule depends on the order
+ * of the others.
+ */
+const comboBox = sva({
+  slots: [
+    'root',
+    'label',
+    'field',
+    'input',
+    'button',
+    'icon',
+    'description',
+    'error',
+    'popover',
+    'listbox',
+    'option',
+    'check',
+    'optionLabel',
+  ],
+  base: {
+    root: {
+      display: 'flex',
+      flexDirection: 'column',
+      gap: '6px',
+      width: '240px',
+    },
+    label: {
+      fontSize: '12px',
+      lineHeight: '16px',
+      fontWeight: '600',
+      color: 'text',
+      '[data-disabled] &': { color: 'text-disabled' },
+    },
+    field: {
+      display: 'flex',
+      alignItems: 'center',
+      gap: '4px',
+      paddingRight: '4px',
+      borderWidth: '1px',
+      borderStyle: 'solid',
+      borderColor: 'border',
+      background: 'field',
+      // The input inherits its text style from here. The page's reset
+      // (`input { font: inherit }`) is unlayered, so it would beat the input's
+      // own layered styles.
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      color: 'text',
+      outlineStyle: 'none',
+      outlineOffset: '0',
+      _motionSafe: {
+        transitionProperty: 'border-color, outline-color',
+        transitionDuration: '150ms',
+        transitionTimingFunction: 'ease-out',
+      },
+      // Each state rule excludes the states that outrank it, so at most one
+      // of them matches and the order of the rules does not matter. The hover
+      // guard sits in `:where()` so that hover has the lowest specificity.
+      '&[data-hovered]:where(:not([data-focus-within], [data-invalid], [data-disabled]))':
+        { borderColor: 'border-strong' },
+      '&[data-focus-within]:not([data-invalid], [data-disabled])': {
+        borderColor: 'accent',
+        outlineStyle: 'solid',
+        outlineWidth: '2px',
+        outlineColor: 'focus',
+      },
+      '&[data-invalid]:not([data-focus-within], [data-disabled])': {
+        borderColor: 'danger',
+      },
+      '&[data-invalid][data-focus-within]:not([data-disabled])': {
+        borderColor: 'danger',
+        outlineStyle: 'solid',
+        outlineWidth: '2px',
+        outlineColor: 'danger-focus',
+      },
+      '&[data-disabled]': {
+        borderColor: 'border',
+        background: 'field-disabled',
+        color: 'text-disabled',
+        outlineStyle: 'none',
+      },
+    },
+    input: {
+      flex: '1 1 auto',
+      minWidth: '0',
+      padding: '0',
+      border: 'none',
+      background: 'transparent',
+      outline: 'none',
+      font: 'inherit',
+      color: 'inherit',
+      '&::placeholder': { color: 'text-soft' },
+      '&[data-disabled]::placeholder': { color: 'text-disabled' },
+    },
+    button: {
+      display: 'inline-flex',
+      alignItems: 'center',
+      justifyContent: 'center',
+      flexShrink: '0',
+      padding: '0',
+      border: 'none',
+      backgroundColor: 'transparent',
+      _motionSafe: {
+        transitionProperty: 'background-color',
+        transitionDuration: '150ms',
+        transitionTimingFunction: 'ease-out',
+      },
+      '&[data-hovered]:not([data-disabled])': { backgroundColor: 'hover' },
+      '&[data-pressed]:not([data-disabled])': { backgroundColor: 'pressed' },
+    },
+    icon: {
+      display: 'block',
+      flexShrink: '0',
+      color: 'text-soft',
+      _motionSafe: {
+        transitionProperty: 'transform',
+        transitionDuration: '150ms',
+        transitionTimingFunction: 'ease-out',
+      },
+      '[data-open] &': { transform: 'rotate(180deg)' },
+      '[data-disabled] &': { color: 'text-disabled' },
+    },
+    description: {
+      fontSize: '12px',
+      lineHeight: '16px',
+      fontWeight: '400',
+      color: 'text-soft',
+    },
+    error: {
+      fontSize: '12px',
+      lineHeight: '16px',
+      fontWeight: '400',
+      color: 'danger-text',
+    },
+    popover: {
+      display: 'flex',
+      flexDirection: 'column',
+      width: 'var(--trigger-width)',
+      boxSizing: 'border-box',
+      borderWidth: '1px',
+      borderStyle: 'solid',
+      borderColor: 'border',
+      background: 'popover',
+      boxShadow: '0 8px 24px token(colors.shadow)',
+      _motionSafe: {
+        '&[data-entering]': {
+          animationName: slideInBelow,
+          animationDuration: '150ms',
+          animationTimingFunction: 'ease-out',
+        },
+        '&[data-entering][data-placement="top"]': {
+          animationName: slideInAbove,
+        },
+        '&[data-exiting]': {
+          animationName: slideOutUp,
+          animationDuration: '100ms',
+          animationTimingFunction: 'ease-in',
+          animationFillMode: 'forwards',
+        },
+        '&[data-exiting][data-placement="top"]': {
+          animationName: slideOutDown,
+        },
+      },
+    },
+    listbox: {
+      display: 'flex',
+      flexDirection: 'column',
+      flex: '1 1 auto',
+      minHeight: '0',
+      overflowY: 'auto',
+      padding: '4px',
+    },
+    option: {
+      display: 'flex',
+      alignItems: 'center',
+      gap: '8px',
+      paddingLeft: '8px',
+      paddingRight: '8px',
+      boxSizing: 'border-box',
+      backgroundColor: 'transparent',
+      '&[data-focused]:not([data-disabled])': { backgroundColor: 'hover' },
+      '&[data-hovered]:not([data-disabled])': { backgroundColor: 'hover' },
+    },
+    check: {
+      width: '16px',
+      height: '16px',
+      flexShrink: '0',
+      visibility: 'hidden',
+      color: 'accent',
+      '[data-selected]:not([data-disabled]) &': { visibility: 'visible' },
+    },
+    optionLabel: {
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      color: 'text',
+      '[data-selected] &': { fontWeight: '600' },
+      '[data-disabled] &': { color: 'text-disabled' },
+    },
+  },
+  variants: {
+    size: {
+      medium: {
+        field: { height: '40px', borderRadius: '8px' },
+        input: { paddingLeft: '12px' },
+        button: { width: '32px', height: '32px', borderRadius: '6px' },
+        popover: { borderRadius: '10px' },
+        option: { height: '32px', borderRadius: '6px' },
+      },
+      small: {
+        field: { height: '32px', borderRadius: '6px' },
+        input: { paddingLeft: '10px' },
+        button: { width: '24px', height: '24px', borderRadius: '4px' },
+        popover: { borderRadius: '8px' },
+        option: { height: '28px', borderRadius: '4px' },
+      },
+    },
+  },
+  defaultVariants: { size: 'medium' },
+});
+
+/**
+ * A ComboBox built on React Aria Components, styled with a Panda slot recipe.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
  * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ *
+ * Customize it with `className`, a class from Panda's `css()`. The class goes
+ * on the root and on the popover (the popover is portaled, so it is outside the
+ * root in the DOM). Inside it, use nested selectors:
+ * - `& [data-part="field"]` for a part, `& [data-part="field"][data-hovered]`
+ *   for a state of it. The popover's parts are reached the same way.
+ * - `&[data-part="root"]` for the root's own box only, and
+ *   `&[data-part="popover"]` for the popover's own box only.
+ * - Color tokens: set the token's CSS variable, e.g. `'--colors-accent': …`.
+ *   It applies to the whole ComboBox, popover included.
  */
 export function ComboBox({
   items,
@@ -44,31 +305,65 @@
   description,
   errorMessage,
   size = 'medium',
+  className,
   ...props
 }: ComboBoxProps) {
+  const classes = comboBox({ size });
+
   return (
-    <AriaComboBox {...props} items={items} data-part="root" data-size={size}>
-      <Label data-part="label">{label}</Label>
-      <Group data-part="field">
-        <Input data-part="input" placeholder={placeholder} />
-        <Button data-part="button">
-          <ChevronIcon data-part="icon" />
+    <AriaComboBox
+      {...props}
+      items={items}
+      className={cx(classes.root, className)}
+      data-part="root"
+      data-size={size}
+    >
+      <Label className={classes.label} data-part="label">
+        {label}
+      </Label>
+      <Group className={classes.field} data-part="field">
+        <Input
+          className={classes.input}
+          data-part="input"
+          placeholder={placeholder}
+        />
+        <Button className={classes.button} data-part="button">
+          <ChevronIcon className={classes.icon} data-part="icon" />
         </Button>
       </Group>
       {description && (
-        <Text slot="description" data-part="description">
+        <Text
+          slot="description"
+          className={classes.description}
+          data-part="description"
+        >
           {description}
         </Text>
       )}
       {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
+        <FieldError className={classes.error} data-part="error">
+          {errorMessage}
+        </FieldError>
       )}
-      <Popover data-part="popover" data-size={size} offset={4} maxHeight={280}>
-        <ListBox data-part="listbox">
+      <Popover
+        className={cx(classes.popover, className)}
+        data-part="popover"
+        data-size={size}
+        offset={4}
+        maxHeight={280}
+      >
+        <ListBox className={classes.listbox} data-part="listbox">
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
+            <ListBoxItem
+              id={item.id}
+              textValue={item.name}
+              className={classes.option}
+              data-part="option"
+            >
+              <CheckIcon className={classes.check} data-part="check" />
+              <span className={classes.optionLabel} data-part="option-label">
+                {item.name}
+              </span>
             </ListBoxItem>
           )}
         </ListBox>
```
