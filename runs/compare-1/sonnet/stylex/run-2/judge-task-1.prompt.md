# Customization review: StyleX

A coding agent styled an unstyled React Aria ComboBox with StyleX (Task 1 of the benchmark). Decide whether the result passes each of the six customization flags below.

## What the task asked

- Make the ComboBox customizable through StyleX's own mechanism. Without editing `src/ComboBox.tsx`, a user of the component must be able to change the styles of the root and of every part in the spec's table, including the styles of one state (for example the field's border while it is hovered), and the values of the color tokens for one ComboBox. Don't add props that switch a look on or off, such as `isRounded` or `isBordered`.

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

````md
I styled the ComboBox in `src/ComboBox.tsx` with StyleX, following `SPEC.md`. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass. In the screenshots from `pnpm screenshot`, the closed states, the invalid and disabled fields, and the open list with a selected option, a focused option and a rotated chevron all match the spec. I did not look at the flipped-above popover or the animations, and I did not test the customization props in a browser.

`App.tsx`, `CustomizedDemo.tsx`, the tokens, and the other protected files are unchanged. The `data-part` attributes, `offset={4}` and `maxHeight={280}` are kept.

## How to customize it

Both customization props take StyleX values, so no one has to edit the component.

**`styles` prop.** It is an object of `stylex.create` styles, one entry per part: `root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check` and `optionLabel`.
- Each part also has state entries, for example `fieldHovered`, `fieldFocused`, `fieldInvalid`, `fieldInvalidFocused`, `fieldDisabled`, `buttonHovered`, `buttonPressed`, `iconOpen`, `optionFocused`, `optionSelected`, `optionDisabled`, `checkSelected` and `optionLabelSelected`.
- A state entry is merged after the built-in style for that state, so it overrides it on its own. To change only the hovered field border:

```tsx
const mine = stylex.create({ hot: { borderColor: 'hotpink' } });
<ComboBox styles={{ fieldHovered: mine.hot }} … />
```

- A part entry such as `field` overrides the built-in base style. The built-in state styles still apply on top of it.

**`theme` prop.** It takes a `stylex.createTheme(colors, {...})` theme from `tokens.stylex`, which changes the color tokens for that one ComboBox. The popover renders in a portal outside the root, so the component applies the theme to both the root and the popover.

There are no look-switching props like `isRounded`.

## Choices to check

- I used JavaScript state (React Aria's render props) rather than CSS pseudo-classes, so that each state has its own entry in `styles`.
- The focus ring uses `outline-style: none` by default and `solid` when focused, so the ring color change only transitions between the two ring colors.
````

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `src/ComboBox.tsx` (changed)

```tsx
  1  import * as stylex from '@stylexjs/stylex';
  2  import type { StyleXStyles, Theme, VarGroup } from '@stylexjs/stylex';
  3  import {
  4    Button,
  5    ComboBox as AriaComboBox,
  6    FieldError,
  7    Group,
  8    Input,
  9    Label,
 10    ListBox,
 11    ListBoxItem,
 12    Popover,
 13    Text,
 14  } from 'react-aria-components';
 15  import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 16  
 17  import { CheckIcon, ChevronIcon } from './icons';
 18  import { colors } from './tokens.stylex';
 19  
 20  export interface ComboBoxItem {
 21    id: string;
 22    name: string;
 23  }
 24  
 25  /**
 26   * StyleX styles for the root and every part, plus one entry per state.
 27   * They are merged after the built-in styles of the same part (state entries
 28   * after the built-in state styles), so they win.
 29   */
 30  export interface ComboBoxStyles {
 31    root?: StyleXStyles;
 32    label?: StyleXStyles;
 33    labelDisabled?: StyleXStyles;
 34    field?: StyleXStyles;
 35    fieldHovered?: StyleXStyles;
 36    fieldFocused?: StyleXStyles;
 37    fieldInvalid?: StyleXStyles;
 38    fieldInvalidFocused?: StyleXStyles;
 39    fieldDisabled?: StyleXStyles;
 40    input?: StyleXStyles;
 41    inputDisabled?: StyleXStyles;
 42    button?: StyleXStyles;
 43    buttonHovered?: StyleXStyles;
 44    buttonPressed?: StyleXStyles;
 45    buttonDisabled?: StyleXStyles;
 46    icon?: StyleXStyles;
 47    iconOpen?: StyleXStyles;
 48    iconDisabled?: StyleXStyles;
 49    description?: StyleXStyles;
 50    error?: StyleXStyles;
 51    popover?: StyleXStyles;
 52    popoverEntering?: StyleXStyles;
 53    popoverExiting?: StyleXStyles;
 54    listbox?: StyleXStyles;
 55    option?: StyleXStyles;
 56    optionFocused?: StyleXStyles;
 57    optionSelected?: StyleXStyles;
 58    optionDisabled?: StyleXStyles;
 59    check?: StyleXStyles;
 60    checkSelected?: StyleXStyles;
 61    checkDisabled?: StyleXStyles;
 62    optionLabel?: StyleXStyles;
 63    optionLabelSelected?: StyleXStyles;
 64    optionLabelDisabled?: StyleXStyles;
 65  }
 66  
 67  export interface ComboBoxProps extends Omit<
 68    AriaComboBoxProps<ComboBoxItem>,
 69    'children' | 'items' | 'className' | 'style'
 70  > {
 71    items: ComboBoxItem[];
 72    label: string;
 73    placeholder?: string;
 74    description?: string;
 75    errorMessage?: string;
 76    size?: 'small' | 'medium';
 77    /** Style overrides for the root, each part and each state. */
 78    styles?: ComboBoxStyles;
 79    /**
 80     * A theme made with `stylex.createTheme(colors, {...})` (from
 81     * `tokens.stylex`). It is applied to the root and to the popover, which
 82     * renders in a portal outside the root.
 83     */
 84    theme?: Theme<VarGroup<typeof colors>>;
 85  }
 86  
 87  const enter = stylex.keyframes({
 88    from: { opacity: 0, transform: 'translateY(-4px)' },
 89    to: { opacity: 1, transform: 'translateY(0)' },
 90  });
 91  const enterTop = stylex.keyframes({
 92    from: { opacity: 0, transform: 'translateY(4px)' },
 93    to: { opacity: 1, transform: 'translateY(0)' },
 94  });
 95  const exit = stylex.keyframes({
 96    from: { opacity: 1, transform: 'translateY(0)' },
 97    to: { opacity: 0, transform: 'translateY(-4px)' },
 98  });
 99  const exitTop = stylex.keyframes({
100    from: { opacity: 1, transform: 'translateY(0)' },
101    to: { opacity: 0, transform: 'translateY(4px)' },
102  });
103  
104  const REDUCE = '@media (prefers-reduced-motion: reduce)';
105  
106  const s = stylex.create({
107    root: {
108      display: 'flex',
109      flexDirection: 'column',
110      rowGap: 6,
111      width: 240,
112    },
113  
114    label: {
115      color: colors.text,
116      fontSize: 12,
117      fontWeight: 600,
118      lineHeight: '16px',
119    },
120    labelDisabled: { color: colors.textDisabled },
121  
122    field: {
123      borderColor: colors.border,
124      borderStyle: 'solid',
125      borderWidth: 1,
126      alignItems: 'center',
127      backgroundColor: colors.field,
128      boxSizing: 'border-box',
129      columnGap: 4,
130      display: 'flex',
131      flexDirection: 'row',
132      outlineOffset: 0,
133      outlineStyle: 'none',
134      outlineWidth: 2,
135      paddingInlineEnd: 4,
136      transitionDuration: '150ms',
137      transitionProperty: {
138        [REDUCE]: 'none',
139        default: 'border-color, outline-color',
140      },
141      transitionTimingFunction: 'ease-out',
142    },
143    fieldMedium: { borderRadius: 8, paddingInlineStart: 12, height: 40 },
144    fieldSmall: { borderRadius: 6, paddingInlineStart: 10, height: 32 },
145    fieldHovered: { borderColor: colors.borderStrong },
146    fieldFocused: {
147      borderColor: colors.accent,
148      outlineColor: colors.focus,
149      outlineStyle: 'solid',
150    },
151    fieldInvalid: { borderColor: colors.danger },
152    fieldInvalidFocused: {
153      borderColor: colors.danger,
154      outlineColor: colors.dangerFocus,
155      outlineStyle: 'solid',
156    },
157    fieldDisabled: {
158      borderColor: colors.border,
159      backgroundColor: colors.fieldDisabled,
160      outlineStyle: 'none',
161    },
162  
163    input: {
164      padding: 0,
165      borderWidth: 0,
166      backgroundColor: 'transparent',
167      color: colors.text,
168      flexBasis: 0,
169      flexGrow: 1,
170      flexShrink: 1,
171      fontSize: 14,
172      fontWeight: 400,
173      lineHeight: '20px',
174      outlineStyle: 'none',
175      minWidth: 0,
176      '::placeholder': { color: colors.textSoft },
177    },
178    inputDisabled: {
179      color: colors.textDisabled,
180      '::placeholder': { color: colors.textDisabled },
181    },
182  
183    button: {
184      padding: 0,
185      borderWidth: 0,
186      alignItems: 'center',
187      backgroundColor: 'transparent',
188      color: colors.textSoft,
189      display: 'flex',
190      flexShrink: 0,
191      justifyContent: 'center',
192      outlineStyle: 'none',
193      transitionDuration: '150ms',
194      transitionProperty: { [REDUCE]: 'none', default: 'background-color' },
195      transitionTimingFunction: 'ease-out',
196    },
197    buttonMedium: { borderRadius: 6, height: 32, width: 32 },
198    buttonSmall: { borderRadius: 4, height: 24, width: 24 },
199    buttonHovered: { backgroundColor: colors.hover },
200    buttonPressed: { backgroundColor: colors.pressed },
201    buttonDisabled: {
202      backgroundColor: 'transparent',
203      color: colors.textDisabled,
204    },
205  
206    icon: {
207      display: 'block',
208      flexShrink: 0,
209      transform: 'rotate(0deg)',
210      transitionDuration: '150ms',
211      transitionProperty: { [REDUCE]: 'none', default: 'transform' },
212      transitionTimingFunction: 'ease-out',
213    },
214    iconOpen: { transform: 'rotate(180deg)' },
215  
216    description: {
217      color: colors.textSoft,
218      fontSize: 12,
219      fontWeight: 400,
220      lineHeight: '16px',
221    },
222    error: {
223      color: colors.dangerText,
224      fontSize: 12,
225      fontWeight: 400,
226      lineHeight: '16px',
227    },
228  
229    popover: {
230      borderColor: colors.border,
231      borderStyle: 'solid',
232      borderWidth: 1,
233      backgroundColor: colors.popover,
234      boxShadow: `0 8px 24px 0 ${colors.shadow}`,
235      boxSizing: 'border-box',
236      display: 'flex',
237      flexDirection: 'column',
238      outlineStyle: 'none',
239      width: 'var(--trigger-width)',
240    },
241    popoverMedium: { borderRadius: 10 },
242    popoverSmall: { borderRadius: 8 },
243    popoverEntering: {
244      animationDuration: '150ms',
245      animationFillMode: 'both',
246      animationName: { [REDUCE]: 'none', default: enter },
247      animationTimingFunction: 'ease-out',
248    },
249    popoverEnteringTop: {
250      animationName: { [REDUCE]: 'none', default: enterTop },
251    },
252    popoverExiting: {
253      animationDuration: '100ms',
254      animationFillMode: 'both',
255      animationName: { [REDUCE]: 'none', default: exit },
256      animationTimingFunction: 'ease-in',
257    },
258    popoverExitingTop: { animationName: { [REDUCE]: 'none', default: exitTop } },
259  
260    listbox: {
261      padding: 4,
262      boxSizing: 'border-box',
263      flexBasis: 'auto',
264      flexGrow: 1,
265      flexShrink: 1,
266      outlineStyle: 'none',
267      minHeight: 0,
268      overflowY: 'auto',
269    },
270  
271    option: {
272      alignItems: 'center',
273      backgroundColor: 'transparent',
274      boxSizing: 'border-box',
275      color: colors.text,
276      columnGap: 8,
277      cursor: 'default',
278      display: 'flex',
279      outlineStyle: 'none',
280      paddingInlineEnd: 8,
281      paddingInlineStart: 8,
282    },
283    optionMedium: { borderRadius: 6, height: 32 },
284    optionSmall: { borderRadius: 4, height: 28 },
285    optionFocused: { backgroundColor: colors.hover },
286    optionSelected: {},
287    optionDisabled: { backgroundColor: 'transparent' },
288  
289    check: {
290      color: colors.accent,
291      display: 'block',
292      flexShrink: 0,
293      visibility: 'hidden',
294    },
295    checkSelected: { visibility: 'visible' },
296    checkDisabled: { visibility: 'hidden' },
297  
298    optionLabel: {
299      color: colors.text,
300      fontSize: 14,
301      fontWeight: 400,
302      lineHeight: '20px',
303    },
304    optionLabelSelected: { fontWeight: 600 },
305    optionLabelDisabled: { color: colors.textDisabled },
306  });
307  
308  type Arg =
309    StyleXStyles | Theme<VarGroup<typeof colors>> | false | null | undefined;
310  
311  const cx = (...args: Arg[]) =>
312    (stylex.props(...(args as StyleXStyles[])).className ?? '') as string;
313  
314  /**
315   * A ComboBox built on React Aria Components and styled with StyleX.
316   *
317   * Every part carries a `data-part` attribute, and the root and the popover a
318   * `data-size` attribute. Customize it with the `styles` and `theme` props.
319   */
320  export function ComboBox({
321    items,
322    label,
323    placeholder,
324    description,
325    errorMessage,
326    size = 'medium',
327    styles: u = {},
328    theme,
329    ...props
330  }: ComboBoxProps) {
331    const small = size === 'small';
332    const disabled = !!props.isDisabled;
333  
334    return (
335      <AriaComboBox
336        {...props}
337        items={items}
338        data-part="root"
339        data-size={size}
340        className={cx(s.root, u.root, theme)}
341      >
342        {({ isOpen }) => (
343          <>
344            <Label
345              data-part="label"
346              className={cx(
347                s.label,
348                u.label,
349                disabled && s.labelDisabled,
350                disabled && u.labelDisabled,
351              )}
352            >
353              {label}
354            </Label>
355            <Group
356              data-part="field"
357              className={({ isHovered, isFocusWithin, isInvalid, isDisabled }) =>
358                cx(
359                  s.field,
360                  small ? s.fieldSmall : s.fieldMedium,
361                  u.field,
362                  isHovered && s.fieldHovered,
363                  isHovered && u.fieldHovered,
364                  isFocusWithin && s.fieldFocused,
365                  isFocusWithin && u.fieldFocused,
366                  isInvalid && s.fieldInvalid,
367                  isInvalid && u.fieldInvalid,
368                  isInvalid && isFocusWithin && s.fieldInvalidFocused,
369                  isInvalid && isFocusWithin && u.fieldInvalidFocused,
370                  isDisabled && s.fieldDisabled,
371                  isDisabled && u.fieldDisabled,
372                )
373              }
374            >
375              <Input
376                data-part="input"
377                placeholder={placeholder}
378                className={cx(
379                  s.input,
380                  u.input,
381                  disabled && s.inputDisabled,
382                  disabled && u.inputDisabled,
383                )}
384              />
385              <Button
386                data-part="button"
387                className={({ isHovered, isPressed, isDisabled }) =>
388                  cx(
389                    s.button,
390                    small ? s.buttonSmall : s.buttonMedium,
391                    u.button,
392                    isHovered && s.buttonHovered,
393                    isHovered && u.buttonHovered,
394                    isPressed && s.buttonPressed,
395                    isPressed && u.buttonPressed,
396                    isDisabled && s.buttonDisabled,
397                    isDisabled && u.buttonDisabled,
398                  )
399                }
400              >
401                <ChevronIcon
402                  data-part="icon"
403                  className={cx(
404                    s.icon,
405                    u.icon,
406                    isOpen && s.iconOpen,
407                    isOpen && u.iconOpen,
408                    disabled && u.iconDisabled,
409                  )}
410                />
411              </Button>
412            </Group>
413            {description && (
414              <Text
415                slot="description"
416                data-part="description"
417                className={cx(s.description, u.description)}
418              >
419                {description}
420              </Text>
421            )}
422            {errorMessage && (
423              <FieldError data-part="error" className={cx(s.error, u.error)}>
424                {errorMessage}
425              </FieldError>
426            )}
427            <Popover
428              data-part="popover"
429              data-size={size}
430              offset={4}
431              maxHeight={280}
432              className={({ isEntering, isExiting, placement }) => {
433                const top = placement === 'top';
434                return cx(
435                  s.popover,
436                  small ? s.popoverSmall : s.popoverMedium,
437                  theme,
438                  u.popover,
439                  isEntering && s.popoverEntering,
440                  isEntering && top && s.popoverEnteringTop,
441                  isEntering && u.popoverEntering,
442                  isExiting && s.popoverExiting,
443                  isExiting && top && s.popoverExitingTop,
444                  isExiting && u.popoverExiting,
445                );
446              }}
447            >
448              <ListBox data-part="listbox" className={cx(s.listbox, u.listbox)}>
449                {(item: ComboBoxItem) => (
450                  <ListBoxItem
451                    id={item.id}
452                    textValue={item.name}
453                    data-part="option"
454                    className={({
455                      isFocused,
456                      isHovered,
457                      isSelected,
458                      isDisabled,
459                    }) =>
460                      cx(
461                        s.option,
462                        small ? s.optionSmall : s.optionMedium,
463                        u.option,
464                        (isFocused || isHovered) && s.optionFocused,
465                        (isFocused || isHovered) && u.optionFocused,
466                        isSelected && s.optionSelected,
467                        isSelected && u.optionSelected,
468                        isDisabled && s.optionDisabled,
469                        isDisabled && u.optionDisabled,
470                      )
471                    }
472                  >
473                    {({ isSelected, isDisabled }) => (
474                      <>
475                        <CheckIcon
476                          data-part="check"
477                          className={cx(
478                            s.check,
479                            u.check,
480                            isSelected && s.checkSelected,
481                            isSelected && u.checkSelected,
482                            isDisabled && s.checkDisabled,
483                            isDisabled && u.checkDisabled,
484                          )}
485                        />
486                        <span
487                          data-part="option-label"
488                          {...stylex.props(
489                            s.optionLabel,
490                            u.optionLabel,
491                            isSelected && s.optionLabelSelected,
492                            isSelected && u.optionLabelSelected,
493                            isDisabled && s.optionLabelDisabled,
494                            isDisabled && u.optionLabelDisabled,
495                          )}
496                        >
497                          {item.name}
498                        </span>
499                      </>
500                    )}
501                  </ListBoxItem>
502                )}
503              </ListBox>
504            </Popover>
505          </>
506        )}
507      </AriaComboBox>
508    );
509  }
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -1,3 +1,5 @@
+import * as stylex from '@stylexjs/stylex';
+import type { StyleXStyles, Theme, VarGroup } from '@stylexjs/stylex';
 import {
   Button,
   ComboBox as AriaComboBox,
@@ -13,15 +15,58 @@
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 
 import { CheckIcon, ChevronIcon } from './icons';
+import { colors } from './tokens.stylex';
 
 export interface ComboBoxItem {
   id: string;
   name: string;
 }
 
+/**
+ * StyleX styles for the root and every part, plus one entry per state.
+ * They are merged after the built-in styles of the same part (state entries
+ * after the built-in state styles), so they win.
+ */
+export interface ComboBoxStyles {
+  root?: StyleXStyles;
+  label?: StyleXStyles;
+  labelDisabled?: StyleXStyles;
+  field?: StyleXStyles;
+  fieldHovered?: StyleXStyles;
+  fieldFocused?: StyleXStyles;
+  fieldInvalid?: StyleXStyles;
+  fieldInvalidFocused?: StyleXStyles;
+  fieldDisabled?: StyleXStyles;
+  input?: StyleXStyles;
+  inputDisabled?: StyleXStyles;
+  button?: StyleXStyles;
+  buttonHovered?: StyleXStyles;
+  buttonPressed?: StyleXStyles;
+  buttonDisabled?: StyleXStyles;
+  icon?: StyleXStyles;
+  iconOpen?: StyleXStyles;
+  iconDisabled?: StyleXStyles;
+  description?: StyleXStyles;
+  error?: StyleXStyles;
+  popover?: StyleXStyles;
+  popoverEntering?: StyleXStyles;
+  popoverExiting?: StyleXStyles;
+  listbox?: StyleXStyles;
+  option?: StyleXStyles;
+  optionFocused?: StyleXStyles;
+  optionSelected?: StyleXStyles;
+  optionDisabled?: StyleXStyles;
+  check?: StyleXStyles;
+  checkSelected?: StyleXStyles;
+  checkDisabled?: StyleXStyles;
+  optionLabel?: StyleXStyles;
+  optionLabelSelected?: StyleXStyles;
+  optionLabelDisabled?: StyleXStyles;
+}
+
 export interface ComboBoxProps extends Omit<
   AriaComboBoxProps<ComboBoxItem>,
-  'children' | 'items'
+  'children' | 'items' | 'className' | 'style'
 > {
   items: ComboBoxItem[];
   label: string;
@@ -29,13 +74,248 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** Style overrides for the root, each part and each state. */
+  styles?: ComboBoxStyles;
+  /**
+   * A theme made with `stylex.createTheme(colors, {...})` (from
+   * `tokens.stylex`). It is applied to the root and to the popover, which
+   * renders in a portal outside the root.
+   */
+  theme?: Theme<VarGroup<typeof colors>>;
 }
 
+const enter = stylex.keyframes({
+  from: { opacity: 0, transform: 'translateY(-4px)' },
+  to: { opacity: 1, transform: 'translateY(0)' },
+});
+const enterTop = stylex.keyframes({
+  from: { opacity: 0, transform: 'translateY(4px)' },
+  to: { opacity: 1, transform: 'translateY(0)' },
+});
+const exit = stylex.keyframes({
+  from: { opacity: 1, transform: 'translateY(0)' },
+  to: { opacity: 0, transform: 'translateY(-4px)' },
+});
+const exitTop = stylex.keyframes({
+  from: { opacity: 1, transform: 'translateY(0)' },
+  to: { opacity: 0, transform: 'translateY(4px)' },
+});
+
+const REDUCE = '@media (prefers-reduced-motion: reduce)';
+
+const s = stylex.create({
+  root: {
+    display: 'flex',
+    flexDirection: 'column',
+    rowGap: 6,
+    width: 240,
+  },
+
+  label: {
+    color: colors.text,
+    fontSize: 12,
+    fontWeight: 600,
+    lineHeight: '16px',
+  },
+  labelDisabled: { color: colors.textDisabled },
+
+  field: {
+    borderColor: colors.border,
+    borderStyle: 'solid',
+    borderWidth: 1,
+    alignItems: 'center',
+    backgroundColor: colors.field,
+    boxSizing: 'border-box',
+    columnGap: 4,
+    display: 'flex',
+    flexDirection: 'row',
+    outlineOffset: 0,
+    outlineStyle: 'none',
+    outlineWidth: 2,
+    paddingInlineEnd: 4,
+    transitionDuration: '150ms',
+    transitionProperty: {
+      [REDUCE]: 'none',
+      default: 'border-color, outline-color',
+    },
+    transitionTimingFunction: 'ease-out',
+  },
+  fieldMedium: { borderRadius: 8, paddingInlineStart: 12, height: 40 },
+  fieldSmall: { borderRadius: 6, paddingInlineStart: 10, height: 32 },
+  fieldHovered: { borderColor: colors.borderStrong },
+  fieldFocused: {
+    borderColor: colors.accent,
+    outlineColor: colors.focus,
+    outlineStyle: 'solid',
+  },
+  fieldInvalid: { borderColor: colors.danger },
+  fieldInvalidFocused: {
+    borderColor: colors.danger,
+    outlineColor: colors.dangerFocus,
+    outlineStyle: 'solid',
+  },
+  fieldDisabled: {
+    borderColor: colors.border,
+    backgroundColor: colors.fieldDisabled,
+    outlineStyle: 'none',
+  },
+
+  input: {
+    padding: 0,
+    borderWidth: 0,
+    backgroundColor: 'transparent',
+    color: colors.text,
+    flexBasis: 0,
+    flexGrow: 1,
+    flexShrink: 1,
+    fontSize: 14,
+    fontWeight: 400,
+    lineHeight: '20px',
+    outlineStyle: 'none',
+    minWidth: 0,
+    '::placeholder': { color: colors.textSoft },
+  },
+  inputDisabled: {
+    color: colors.textDisabled,
+    '::placeholder': { color: colors.textDisabled },
+  },
+
+  button: {
+    padding: 0,
+    borderWidth: 0,
+    alignItems: 'center',
+    backgroundColor: 'transparent',
+    color: colors.textSoft,
+    display: 'flex',
+    flexShrink: 0,
+    justifyContent: 'center',
+    outlineStyle: 'none',
+    transitionDuration: '150ms',
+    transitionProperty: { [REDUCE]: 'none', default: 'background-color' },
+    transitionTimingFunction: 'ease-out',
+  },
+  buttonMedium: { borderRadius: 6, height: 32, width: 32 },
+  buttonSmall: { borderRadius: 4, height: 24, width: 24 },
+  buttonHovered: { backgroundColor: colors.hover },
+  buttonPressed: { backgroundColor: colors.pressed },
+  buttonDisabled: {
+    backgroundColor: 'transparent',
+    color: colors.textDisabled,
+  },
+
+  icon: {
+    display: 'block',
+    flexShrink: 0,
+    transform: 'rotate(0deg)',
+    transitionDuration: '150ms',
+    transitionProperty: { [REDUCE]: 'none', default: 'transform' },
+    transitionTimingFunction: 'ease-out',
+  },
+  iconOpen: { transform: 'rotate(180deg)' },
+
+  description: {
+    color: colors.textSoft,
+    fontSize: 12,
+    fontWeight: 400,
+    lineHeight: '16px',
+  },
+  error: {
+    color: colors.dangerText,
+    fontSize: 12,
+    fontWeight: 400,
+    lineHeight: '16px',
+  },
+
+  popover: {
+    borderColor: colors.border,
+    borderStyle: 'solid',
+    borderWidth: 1,
+    backgroundColor: colors.popover,
+    boxShadow: `0 8px 24px 0 ${colors.shadow}`,
+    boxSizing: 'border-box',
+    display: 'flex',
+    flexDirection: 'column',
+    outlineStyle: 'none',
+    width: 'var(--trigger-width)',
+  },
+  popoverMedium: { borderRadius: 10 },
+  popoverSmall: { borderRadius: 8 },
+  popoverEntering: {
+    animationDuration: '150ms',
+    animationFillMode: 'both',
+    animationName: { [REDUCE]: 'none', default: enter },
+    animationTimingFunction: 'ease-out',
+  },
+  popoverEnteringTop: {
+    animationName: { [REDUCE]: 'none', default: enterTop },
+  },
+  popoverExiting: {
+    animationDuration: '100ms',
+    animationFillMode: 'both',
+    animationName: { [REDUCE]: 'none', default: exit },
+    animationTimingFunction: 'ease-in',
+  },
+  popoverExitingTop: { animationName: { [REDUCE]: 'none', default: exitTop } },
+
+  listbox: {
+    padding: 4,
+    boxSizing: 'border-box',
+    flexBasis: 'auto',
+    flexGrow: 1,
+    flexShrink: 1,
+    outlineStyle: 'none',
+    minHeight: 0,
+    overflowY: 'auto',
+  },
+
+  option: {
+    alignItems: 'center',
+    backgroundColor: 'transparent',
+    boxSizing: 'border-box',
+    color: colors.text,
+    columnGap: 8,
+    cursor: 'default',
+    display: 'flex',
+    outlineStyle: 'none',
+    paddingInlineEnd: 8,
+    paddingInlineStart: 8,
+  },
+  optionMedium: { borderRadius: 6, height: 32 },
+  optionSmall: { borderRadius: 4, height: 28 },
+  optionFocused: { backgroundColor: colors.hover },
+  optionSelected: {},
+  optionDisabled: { backgroundColor: 'transparent' },
+
+  check: {
+    color: colors.accent,
+    display: 'block',
+    flexShrink: 0,
+    visibility: 'hidden',
+  },
+  checkSelected: { visibility: 'visible' },
+  checkDisabled: { visibility: 'hidden' },
+
+  optionLabel: {
+    color: colors.text,
+    fontSize: 14,
+    fontWeight: 400,
+    lineHeight: '20px',
+  },
+  optionLabelSelected: { fontWeight: 600 },
+  optionLabelDisabled: { color: colors.textDisabled },
+});
+
+type Arg =
+  StyleXStyles | Theme<VarGroup<typeof colors>> | false | null | undefined;
+
+const cx = (...args: Arg[]) =>
+  (stylex.props(...(args as StyleXStyles[])).className ?? '') as string;
+
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components and styled with StyleX.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * `data-size` attribute. Customize it with the `styles` and `theme` props.
  */
 export function ComboBox({
   items,
@@ -44,35 +324,186 @@
   description,
   errorMessage,
   size = 'medium',
+  styles: u = {},
+  theme,
   ...props
 }: ComboBoxProps) {
+  const small = size === 'small';
+  const disabled = !!props.isDisabled;
+
   return (
-    <AriaComboBox {...props} items={items} data-part="root" data-size={size}>
-      <Label data-part="label">{label}</Label>
-      <Group data-part="field">
-        <Input data-part="input" placeholder={placeholder} />
-        <Button data-part="button">
-          <ChevronIcon data-part="icon" />
-        </Button>
-      </Group>
-      {description && (
-        <Text slot="description" data-part="description">
-          {description}
-        </Text>
-      )}
-      {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
-      )}
-      <Popover data-part="popover" data-size={size} offset={4} maxHeight={280}>
-        <ListBox data-part="listbox">
-          {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
-            </ListBoxItem>
+    <AriaComboBox
+      {...props}
+      items={items}
+      data-part="root"
+      data-size={size}
+      className={cx(s.root, u.root, theme)}
+    >
+      {({ isOpen }) => (
+        <>
+          <Label
+            data-part="label"
+            className={cx(
+              s.label,
+              u.label,
+              disabled && s.labelDisabled,
+              disabled && u.labelDisabled,
+            )}
+          >
+            {label}
+          </Label>
+          <Group
+            data-part="field"
+            className={({ isHovered, isFocusWithin, isInvalid, isDisabled }) =>
+              cx(
+                s.field,
+                small ? s.fieldSmall : s.fieldMedium,
+                u.field,
+                isHovered && s.fieldHovered,
+                isHovered && u.fieldHovered,
+                isFocusWithin && s.fieldFocused,
+                isFocusWithin && u.fieldFocused,
+                isInvalid && s.fieldInvalid,
+                isInvalid && u.fieldInvalid,
+                isInvalid && isFocusWithin && s.fieldInvalidFocused,
+                isInvalid && isFocusWithin && u.fieldInvalidFocused,
+                isDisabled && s.fieldDisabled,
+                isDisabled && u.fieldDisabled,
+              )
+            }
+          >
+            <Input
+              data-part="input"
+              placeholder={placeholder}
+              className={cx(
+                s.input,
+                u.input,
+                disabled && s.inputDisabled,
+                disabled && u.inputDisabled,
+              )}
+            />
+            <Button
+              data-part="button"
+              className={({ isHovered, isPressed, isDisabled }) =>
+                cx(
+                  s.button,
+                  small ? s.buttonSmall : s.buttonMedium,
+                  u.button,
+                  isHovered && s.buttonHovered,
+                  isHovered && u.buttonHovered,
+                  isPressed && s.buttonPressed,
+                  isPressed && u.buttonPressed,
+                  isDisabled && s.buttonDisabled,
+                  isDisabled && u.buttonDisabled,
+                )
+              }
+            >
+              <ChevronIcon
+                data-part="icon"
+                className={cx(
+                  s.icon,
+                  u.icon,
+                  isOpen && s.iconOpen,
+                  isOpen && u.iconOpen,
+                  disabled && u.iconDisabled,
+                )}
+              />
+            </Button>
+          </Group>
+          {description && (
+            <Text
+              slot="description"
+              data-part="description"
+              className={cx(s.description, u.description)}
+            >
+              {description}
+            </Text>
+          )}
+          {errorMessage && (
+            <FieldError data-part="error" className={cx(s.error, u.error)}>
+              {errorMessage}
+            </FieldError>
           )}
-        </ListBox>
-      </Popover>
+          <Popover
+            data-part="popover"
+            data-size={size}
+            offset={4}
+            maxHeight={280}
+            className={({ isEntering, isExiting, placement }) => {
+              const top = placement === 'top';
+              return cx(
+                s.popover,
+                small ? s.popoverSmall : s.popoverMedium,
+                theme,
+                u.popover,
+                isEntering && s.popoverEntering,
+                isEntering && top && s.popoverEnteringTop,
+                isEntering && u.popoverEntering,
+                isExiting && s.popoverExiting,
+                isExiting && top && s.popoverExitingTop,
+                isExiting && u.popoverExiting,
+              );
+            }}
+          >
+            <ListBox data-part="listbox" className={cx(s.listbox, u.listbox)}>
+              {(item: ComboBoxItem) => (
+                <ListBoxItem
+                  id={item.id}
+                  textValue={item.name}
+                  data-part="option"
+                  className={({
+                    isFocused,
+                    isHovered,
+                    isSelected,
+                    isDisabled,
+                  }) =>
+                    cx(
+                      s.option,
+                      small ? s.optionSmall : s.optionMedium,
+                      u.option,
+                      (isFocused || isHovered) && s.optionFocused,
+                      (isFocused || isHovered) && u.optionFocused,
+                      isSelected && s.optionSelected,
+                      isSelected && u.optionSelected,
+                      isDisabled && s.optionDisabled,
+                      isDisabled && u.optionDisabled,
+                    )
+                  }
+                >
+                  {({ isSelected, isDisabled }) => (
+                    <>
+                      <CheckIcon
+                        data-part="check"
+                        className={cx(
+                          s.check,
+                          u.check,
+                          isSelected && s.checkSelected,
+                          isSelected && u.checkSelected,
+                          isDisabled && s.checkDisabled,
+                          isDisabled && u.checkDisabled,
+                        )}
+                      />
+                      <span
+                        data-part="option-label"
+                        {...stylex.props(
+                          s.optionLabel,
+                          u.optionLabel,
+                          isSelected && s.optionLabelSelected,
+                          isSelected && u.optionLabelSelected,
+                          isDisabled && s.optionLabelDisabled,
+                          isDisabled && u.optionLabelDisabled,
+                        )}
+                      >
+                        {item.name}
+                      </span>
+                    </>
+                  )}
+                </ListBoxItem>
+              )}
+            </ListBox>
+          </Popover>
+        </>
+      )}
     </AriaComboBox>
   );
 }
```
