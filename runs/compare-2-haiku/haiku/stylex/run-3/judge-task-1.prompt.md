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
The ComboBox is styled with StyleX in `src/ComboBox.tsx`, and it is the only file changed. `pnpm typecheck`, `pnpm lint`, `pnpm build` and `pnpm screenshot` all pass. The screenshots match the spec for the default, small, selected, invalid, disabled and open-list states. I did not test the customization API on a real ComboBox, and I did not check the focus ring, hover, the popover opening above the field, or reduced motion by eye.

**How a user customizes it**

- **Styles per part:** pass `styles` with a `stylex.create` style for any part, keyed by the spec's part names. The keys are `root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check` and `optionLabel`.
- **Styles per state:** each state has its own key, for example `fieldHovered`, `fieldFocused`, `fieldInvalid`, `fieldInvalidFocused`, `fieldDisabled`, `buttonHovered`, `buttonPressed`, `optionFocused`, `optionSelected` and `optionDisabled`. Setting `fieldHovered` changes the field's border only while it is hovered, and the component's stronger states still win over it.
- **Color tokens for one ComboBox:** create a theme with `stylex.createTheme(colors, {...})` and pass it as `theme`. It applies to the root and to the popover, which renders in a portal.
- **Example:**
  ```tsx
  const hoverRed = stylex.create({ x: { borderColor: 'red' } }).x; // StyleX object
  <ComboBox styles={{ fieldHovered: hoverRed }} theme={myTheme} ... />
  ```
- **Layering:** the base slot sets a part's look in every state. The component's state layers override it where they define one, so changing a base border does not change its hover border; use the state slot for that.

**Notes**

- `src/gallery.css` has an unlayered `button, input { font: inherit; color: inherit }` reset. It beats StyleX's layered rules, so the field also sets font and color for the input and button to inherit. I could not change that file.
- The component adds `styles` and `theme` props and keeps every existing prop, `offset`, `maxHeight` and `data-part`.
- I did not commit anything. The screenshots are in `screenshots/`, which is git-ignored.
````

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `src/ComboBox.tsx` (changed)

```tsx
  1  import * as stylex from '@stylexjs/stylex';
  2  import type { StyleXStyles } from '@stylexjs/stylex';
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
 26   * The styleable slots of the ComboBox. A part's slot is its base style. A
 27   * state slot styles the part only in that state, for example `fieldHovered`
 28   * is the field's border while the pointer is over it.
 29   */
 30  export type ComboBoxSlot =
 31    | 'root'
 32    | 'label'
 33    | 'labelDisabled'
 34    | 'field'
 35    | 'fieldHovered'
 36    | 'fieldFocused'
 37    | 'fieldInvalid'
 38    | 'fieldInvalidFocused'
 39    | 'fieldDisabled'
 40    | 'input'
 41    | 'inputDisabled'
 42    | 'button'
 43    | 'buttonHovered'
 44    | 'buttonPressed'
 45    | 'buttonDisabled'
 46    | 'icon'
 47    | 'iconOpen'
 48    | 'iconDisabled'
 49    | 'description'
 50    | 'error'
 51    | 'popover'
 52    | 'listbox'
 53    | 'option'
 54    | 'optionFocused'
 55    | 'optionSelected'
 56    | 'optionDisabled'
 57    | 'check'
 58    | 'checkSelected'
 59    | 'checkDisabled'
 60    | 'optionLabel'
 61    | 'optionLabelSelected'
 62    | 'optionLabelDisabled';
 63  
 64  export type ComboBoxStyles = { [slot in ComboBoxSlot]?: StyleXStyles };
 65  
 66  export interface ComboBoxProps extends Omit<
 67    AriaComboBoxProps<ComboBoxItem>,
 68    'children' | 'items'
 69  > {
 70    items: ComboBoxItem[];
 71    label: string;
 72    placeholder?: string;
 73    description?: string;
 74    errorMessage?: string;
 75    size?: 'small' | 'medium';
 76    /** StyleX styles for the root, each part and each state of a part. */
 77    styles?: ComboBoxStyles;
 78    /**
 79     * A StyleX theme from `stylex.createTheme(colors, {...})` that changes the
 80     * color tokens of this ComboBox. It applies to the root and the popover.
 81     */
 82    theme?: StyleXStyles;
 83  }
 84  
 85  const reduceMotion = '@media (prefers-reduced-motion: reduce)';
 86  
 87  const sized = {
 88    medium: stylex.create({
 89      field: { borderRadius: 8, height: 40, paddingLeft: 12 },
 90      button: { borderRadius: 6, height: 32, width: 32 },
 91      popover: { borderRadius: 10 },
 92      option: { borderRadius: 6, height: 32 },
 93    }),
 94    small: stylex.create({
 95      field: { borderRadius: 6, height: 32, paddingLeft: 10 },
 96      button: { borderRadius: 4, height: 24, width: 24 },
 97      popover: { borderRadius: 8 },
 98      option: { borderRadius: 4, height: 28 },
 99    }),
100  };
101  
102  const enterBelow = stylex.keyframes({
103    from: { opacity: 0, transform: 'translateY(-4px)' },
104    to: { opacity: 1, transform: 'translateY(0)' },
105  });
106  const enterAbove = stylex.keyframes({
107    from: { opacity: 0, transform: 'translateY(4px)' },
108    to: { opacity: 1, transform: 'translateY(0)' },
109  });
110  const exitBelow = stylex.keyframes({
111    from: { opacity: 1, transform: 'translateY(0)' },
112    to: { opacity: 0, transform: 'translateY(-4px)' },
113  });
114  const exitAbove = stylex.keyframes({
115    from: { opacity: 1, transform: 'translateY(0)' },
116    to: { opacity: 0, transform: 'translateY(4px)' },
117  });
118  
119  const css = stylex.create({
120    root: {
121      gap: 6,
122      boxSizing: 'border-box',
123      color: colors.text,
124      display: 'flex',
125      flexDirection: 'column',
126      width: 240,
127    },
128    label: {
129      color: colors.text,
130      display: 'block',
131      fontSize: 12,
132      fontWeight: 600,
133      lineHeight: '16px',
134    },
135    labelDisabled: { color: colors.textDisabled },
136  
137    // The field. Its color is set on the box too, because the input and the
138    // button inherit `color` from it (`gallery.css` resets them to `inherit`).
139    field: {
140      borderColor: colors.border,
141      borderStyle: 'solid',
142      borderWidth: 1,
143      gap: 4,
144      alignItems: 'center',
145      backgroundColor: colors.field,
146      boxSizing: 'border-box',
147      color: colors.text,
148      display: 'flex',
149      fontSize: 14,
150      fontWeight: 400,
151      lineHeight: '20px',
152      outlineColor: 'transparent',
153      outlineOffset: 0,
154      outlineStyle: 'solid',
155      outlineWidth: 2,
156      transitionDuration: { default: '150ms', [reduceMotion]: '0ms' },
157      transitionProperty: {
158        default: 'border-color, outline-color',
159        [reduceMotion]: 'none',
160      },
161      transitionTimingFunction: 'ease-out',
162      paddingRight: 4,
163      width: '100%',
164    },
165    fieldHovered: { borderColor: colors.borderStrong },
166    fieldFocused: { borderColor: colors.accent, outlineColor: colors.focus },
167    fieldInvalid: { borderColor: colors.danger },
168    fieldInvalidFocused: { outlineColor: colors.dangerFocus },
169    fieldDisabled: {
170      borderColor: colors.border,
171      backgroundColor: colors.fieldDisabled,
172      color: colors.textDisabled,
173      outlineColor: 'transparent',
174    },
175  
176    input: {
177      margin: 0,
178      padding: 0,
179      borderStyle: 'none',
180      borderWidth: 0,
181      backgroundColor: 'transparent',
182      color: colors.text,
183      flexBasis: 'auto',
184      flexGrow: 1,
185      flexShrink: 1,
186      fontSize: 14,
187      fontWeight: 400,
188      lineHeight: '20px',
189      outlineStyle: 'none',
190      minWidth: 0,
191      '::placeholder': { color: colors.textSoft, opacity: 1 },
192    },
193    inputDisabled: {
194      color: colors.textDisabled,
195      '::placeholder': { color: colors.textDisabled },
196    },
197  
198    button: {
199      padding: 0,
200      borderStyle: 'none',
201      borderWidth: 0,
202      alignItems: 'center',
203      backgroundColor: 'transparent',
204      boxSizing: 'border-box',
205      display: 'flex',
206      flexBasis: 'auto',
207      flexGrow: 0,
208      flexShrink: 0,
209      justifyContent: 'center',
210      transitionDuration: { default: '150ms', [reduceMotion]: '0ms' },
211      transitionProperty: { default: 'background-color', [reduceMotion]: 'none' },
212      transitionTimingFunction: 'ease-out',
213    },
214    buttonHovered: { backgroundColor: colors.hover },
215    buttonPressed: { backgroundColor: colors.pressed },
216    buttonDisabled: { backgroundColor: 'transparent' },
217  
218    icon: {
219      flex: 'none',
220      color: colors.textSoft,
221      display: 'block',
222      transitionDuration: { default: '150ms', [reduceMotion]: '0ms' },
223      transitionProperty: { default: 'transform', [reduceMotion]: 'none' },
224      transitionTimingFunction: 'ease-out',
225    },
226    iconOpen: { transform: 'rotate(180deg)' },
227    iconDisabled: { color: colors.textDisabled },
228  
229    description: {
230      color: colors.textSoft,
231      display: 'block',
232      fontSize: 12,
233      fontWeight: 400,
234      lineHeight: '16px',
235    },
236    error: {
237      color: colors.dangerText,
238      display: 'block',
239      fontSize: 12,
240      fontWeight: 400,
241      lineHeight: '16px',
242    },
243  
244    popover: {
245      padding: 4,
246      borderColor: colors.border,
247      borderStyle: 'solid',
248      borderWidth: 1,
249      overflow: 'hidden',
250      backgroundColor: colors.popover,
251      boxShadow: `0px 8px 24px 0px ${colors.shadow}`,
252      boxSizing: 'border-box',
253      display: 'flex',
254      flexDirection: 'column',
255      outlineStyle: 'none',
256      width: 'var(--trigger-width)',
257    },
258    enterBelow: {
259      animationDuration: { default: '150ms', [reduceMotion]: '0ms' },
260      animationFillMode: 'both',
261      animationName: { default: enterBelow, [reduceMotion]: null },
262      animationTimingFunction: 'ease-out',
263    },
264    enterAbove: {
265      animationDuration: { default: '150ms', [reduceMotion]: '0ms' },
266      animationFillMode: 'both',
267      animationName: { default: enterAbove, [reduceMotion]: null },
268      animationTimingFunction: 'ease-out',
269    },
270    exitBelow: {
271      animationDuration: { default: '100ms', [reduceMotion]: '0ms' },
272      animationFillMode: 'both',
273      animationName: { default: exitBelow, [reduceMotion]: null },
274      animationTimingFunction: 'ease-in',
275    },
276    exitAbove: {
277      animationDuration: { default: '100ms', [reduceMotion]: '0ms' },
278      animationFillMode: 'both',
279      animationName: { default: exitAbove, [reduceMotion]: null },
280      animationTimingFunction: 'ease-in',
281    },
282  
283    listbox: {
284      boxSizing: 'border-box',
285      display: 'flex',
286      flexBasis: 'auto',
287      flexDirection: 'column',
288      flexGrow: 1,
289      flexShrink: 1,
290      outlineStyle: 'none',
291      minHeight: 0,
292      overflowY: 'auto',
293    },
294    option: {
295      flex: 'none',
296      gap: 8,
297      alignItems: 'center',
298      backgroundColor: 'transparent',
299      boxSizing: 'border-box',
300      cursor: 'default',
301      display: 'flex',
302      outlineStyle: 'none',
303      paddingLeft: 8,
304      paddingRight: 8,
305    },
306    optionFocused: { backgroundColor: colors.hover },
307    optionSelected: {},
308    optionDisabled: { backgroundColor: 'transparent' },
309    check: {
310      flex: 'none',
311      color: colors.accent,
312      display: 'block',
313      visibility: 'hidden',
314      height: 16,
315      width: 16,
316    },
317    checkSelected: { visibility: 'visible' },
318    checkDisabled: { visibility: 'hidden' },
319    optionLabel: {
320      color: colors.text,
321      flexBasis: 'auto',
322      flexGrow: 1,
323      flexShrink: 1,
324      fontSize: 14,
325      fontWeight: 400,
326      lineHeight: '20px',
327      minWidth: 0,
328    },
329    optionLabelSelected: { fontWeight: 600 },
330    optionLabelDisabled: { color: colors.textDisabled },
331  });
332  
333  type Layer = StyleXStyles | false | null | undefined;
334  
335  /** The state layers of a part: the component's style, then the user's. */
336  function inState(
337    on: boolean,
338    own: StyleXStyles,
339    user: StyleXStyles | undefined,
340  ): Layer[] {
341    return on ? [own, user] : [];
342  }
343  
344  /** The class names of styles, as React Aria's class name functions need. */
345  function sx(...styles: Array<Layer | Layer[]>): string {
346    return stylex.props(...styles).className ?? '';
347  }
348  
349  function classes(...names: Array<string | false | undefined | null>) {
350    return names.filter(Boolean).join(' ');
351  }
352  
353  /**
354   * A ComboBox built on React Aria Components, styled with StyleX.
355   *
356   * Every part carries a `data-part` attribute, and the root and the popover a
357   * `data-size` attribute. Keep the `data-part` attributes on the same elements.
358   */
359  export function ComboBox({
360    items,
361    label,
362    placeholder,
363    description,
364    errorMessage,
365    size = 'medium',
366    styles,
367    theme,
368    className,
369    ...props
370  }: ComboBoxProps) {
371    const user = styles ?? {};
372    const sizes = sized[size];
373    const rootClass = sx(theme, css.root, user.root);
374  
375    return (
376      <AriaComboBox
377        {...props}
378        items={items}
379        data-part="root"
380        data-size={size}
381        className={(values) =>
382          classes(
383            rootClass,
384            typeof className === 'function' ? className(values) : className,
385          )
386        }
387      >
388        {({ isDisabled, isInvalid, isOpen }) => (
389          <>
390            <Label
391              data-part="label"
392              className={sx(
393                css.label,
394                user.label,
395                inState(isDisabled, css.labelDisabled, user.labelDisabled),
396              )}
397            >
398              {label}
399            </Label>
400            <Group
401              data-part="field"
402              className={({ isFocusWithin, isHovered }) =>
403                sx(
404                  css.field,
405                  sizes.field,
406                  user.field,
407                  inState(isHovered, css.fieldHovered, user.fieldHovered),
408                  inState(isFocusWithin, css.fieldFocused, user.fieldFocused),
409                  inState(isInvalid, css.fieldInvalid, user.fieldInvalid),
410                  inState(
411                    isInvalid && isFocusWithin,
412                    css.fieldInvalidFocused,
413                    user.fieldInvalidFocused,
414                  ),
415                  inState(isDisabled, css.fieldDisabled, user.fieldDisabled),
416                )
417              }
418            >
419              <Input
420                data-part="input"
421                placeholder={placeholder}
422                className={sx(
423                  css.input,
424                  user.input,
425                  inState(isDisabled, css.inputDisabled, user.inputDisabled),
426                )}
427              />
428              <Button
429                data-part="button"
430                className={({ isHovered, isPressed }) =>
431                  sx(
432                    sizes.button,
433                    css.button,
434                    user.button,
435                    inState(isHovered, css.buttonHovered, user.buttonHovered),
436                    inState(isPressed, css.buttonPressed, user.buttonPressed),
437                    inState(isDisabled, css.buttonDisabled, user.buttonDisabled),
438                  )
439                }
440              >
441                <ChevronIcon
442                  data-part="icon"
443                  className={sx(
444                    css.icon,
445                    user.icon,
446                    inState(isOpen, css.iconOpen, user.iconOpen),
447                    inState(isDisabled, css.iconDisabled, user.iconDisabled),
448                  )}
449                />
450              </Button>
451            </Group>
452            {description && (
453              <Text
454                slot="description"
455                data-part="description"
456                className={sx(css.description, user.description)}
457              >
458                {description}
459              </Text>
460            )}
461            {errorMessage && (
462              <FieldError data-part="error" className={sx(css.error, user.error)}>
463                {errorMessage}
464              </FieldError>
465            )}
466            <Popover
467              data-part="popover"
468              data-size={size}
469              offset={4}
470              maxHeight={280}
471              className={({ isEntering, isExiting, placement }) => {
472                const above = placement === 'top';
473                return sx(
474                  theme,
475                  sizes.popover,
476                  css.popover,
477                  user.popover,
478                  isEntering && (above ? css.enterAbove : css.enterBelow),
479                  isExiting && (above ? css.exitAbove : css.exitBelow),
480                );
481              }}
482            >
483              <ListBox
484                data-part="listbox"
485                className={sx(css.listbox, user.listbox)}
486              >
487                {(item: ComboBoxItem) => (
488                  <ListBoxItem
489                    id={item.id}
490                    textValue={item.name}
491                    data-part="option"
492                    className={({
493                      isDisabled: isOptionDisabled,
494                      isFocused,
495                      isHovered,
496                      isSelected,
497                    }) =>
498                      sx(
499                        sized[size].option,
500                        css.option,
501                        user.option,
502                        inState(
503                          isFocused || isHovered,
504                          css.optionFocused,
505                          user.optionFocused,
506                        ),
507                        inState(
508                          isSelected,
509                          css.optionSelected,
510                          user.optionSelected,
511                        ),
512                        inState(
513                          isOptionDisabled,
514                          css.optionDisabled,
515                          user.optionDisabled,
516                        ),
517                      )
518                    }
519                  >
520                    {({ isDisabled: isOptionDisabled, isSelected }) => (
521                      <>
522                        <CheckIcon
523                          data-part="check"
524                          className={sx(
525                            css.check,
526                            user.check,
527                            inState(
528                              isSelected,
529                              css.checkSelected,
530                              user.checkSelected,
531                            ),
532                            inState(
533                              isOptionDisabled,
534                              css.checkDisabled,
535                              user.checkDisabled,
536                            ),
537                          )}
538                        />
539                        <span
540                          data-part="option-label"
541                          className={sx(
542                            css.optionLabel,
543                            user.optionLabel,
544                            inState(
545                              isSelected,
546                              css.optionLabelSelected,
547                              user.optionLabelSelected,
548                            ),
549                            inState(
550                              isOptionDisabled,
551                              css.optionLabelDisabled,
552                              user.optionLabelDisabled,
553                            ),
554                          )}
555                        >
556                          {item.name}
557                        </span>
558                      </>
559                    )}
560                  </ListBoxItem>
561                )}
562              </ListBox>
563            </Popover>
564          </>
565        )}
566      </AriaComboBox>
567    );
568  }
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -1,3 +1,5 @@
+import * as stylex from '@stylexjs/stylex';
+import type { StyleXStyles } from '@stylexjs/stylex';
 import {
   Button,
   ComboBox as AriaComboBox,
@@ -13,12 +15,54 @@
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 
 import { CheckIcon, ChevronIcon } from './icons';
+import { colors } from './tokens.stylex';
 
 export interface ComboBoxItem {
   id: string;
   name: string;
 }
 
+/**
+ * The styleable slots of the ComboBox. A part's slot is its base style. A
+ * state slot styles the part only in that state, for example `fieldHovered`
+ * is the field's border while the pointer is over it.
+ */
+export type ComboBoxSlot =
+  | 'root'
+  | 'label'
+  | 'labelDisabled'
+  | 'field'
+  | 'fieldHovered'
+  | 'fieldFocused'
+  | 'fieldInvalid'
+  | 'fieldInvalidFocused'
+  | 'fieldDisabled'
+  | 'input'
+  | 'inputDisabled'
+  | 'button'
+  | 'buttonHovered'
+  | 'buttonPressed'
+  | 'buttonDisabled'
+  | 'icon'
+  | 'iconOpen'
+  | 'iconDisabled'
+  | 'description'
+  | 'error'
+  | 'popover'
+  | 'listbox'
+  | 'option'
+  | 'optionFocused'
+  | 'optionSelected'
+  | 'optionDisabled'
+  | 'check'
+  | 'checkSelected'
+  | 'checkDisabled'
+  | 'optionLabel'
+  | 'optionLabelSelected'
+  | 'optionLabelDisabled';
+
+export type ComboBoxStyles = { [slot in ComboBoxSlot]?: StyleXStyles };
+
 export interface ComboBoxProps extends Omit<
   AriaComboBoxProps<ComboBoxItem>,
   'children' | 'items'
@@ -29,10 +73,285 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** StyleX styles for the root, each part and each state of a part. */
+  styles?: ComboBoxStyles;
+  /**
+   * A StyleX theme from `stylex.createTheme(colors, {...})` that changes the
+   * color tokens of this ComboBox. It applies to the root and the popover.
+   */
+  theme?: StyleXStyles;
+}
+
+const reduceMotion = '@media (prefers-reduced-motion: reduce)';
+
+const sized = {
+  medium: stylex.create({
+    field: { borderRadius: 8, height: 40, paddingLeft: 12 },
+    button: { borderRadius: 6, height: 32, width: 32 },
+    popover: { borderRadius: 10 },
+    option: { borderRadius: 6, height: 32 },
+  }),
+  small: stylex.create({
+    field: { borderRadius: 6, height: 32, paddingLeft: 10 },
+    button: { borderRadius: 4, height: 24, width: 24 },
+    popover: { borderRadius: 8 },
+    option: { borderRadius: 4, height: 28 },
+  }),
+};
+
+const enterBelow = stylex.keyframes({
+  from: { opacity: 0, transform: 'translateY(-4px)' },
+  to: { opacity: 1, transform: 'translateY(0)' },
+});
+const enterAbove = stylex.keyframes({
+  from: { opacity: 0, transform: 'translateY(4px)' },
+  to: { opacity: 1, transform: 'translateY(0)' },
+});
+const exitBelow = stylex.keyframes({
+  from: { opacity: 1, transform: 'translateY(0)' },
+  to: { opacity: 0, transform: 'translateY(-4px)' },
+});
+const exitAbove = stylex.keyframes({
+  from: { opacity: 1, transform: 'translateY(0)' },
+  to: { opacity: 0, transform: 'translateY(4px)' },
+});
+
+const css = stylex.create({
+  root: {
+    gap: 6,
+    boxSizing: 'border-box',
+    color: colors.text,
+    display: 'flex',
+    flexDirection: 'column',
+    width: 240,
+  },
+  label: {
+    color: colors.text,
+    display: 'block',
+    fontSize: 12,
+    fontWeight: 600,
+    lineHeight: '16px',
+  },
+  labelDisabled: { color: colors.textDisabled },
+
+  // The field. Its color is set on the box too, because the input and the
+  // button inherit `color` from it (`gallery.css` resets them to `inherit`).
+  field: {
+    borderColor: colors.border,
+    borderStyle: 'solid',
+    borderWidth: 1,
+    gap: 4,
+    alignItems: 'center',
+    backgroundColor: colors.field,
+    boxSizing: 'border-box',
+    color: colors.text,
+    display: 'flex',
+    fontSize: 14,
+    fontWeight: 400,
+    lineHeight: '20px',
+    outlineColor: 'transparent',
+    outlineOffset: 0,
+    outlineStyle: 'solid',
+    outlineWidth: 2,
+    transitionDuration: { default: '150ms', [reduceMotion]: '0ms' },
+    transitionProperty: {
+      default: 'border-color, outline-color',
+      [reduceMotion]: 'none',
+    },
+    transitionTimingFunction: 'ease-out',
+    paddingRight: 4,
+    width: '100%',
+  },
+  fieldHovered: { borderColor: colors.borderStrong },
+  fieldFocused: { borderColor: colors.accent, outlineColor: colors.focus },
+  fieldInvalid: { borderColor: colors.danger },
+  fieldInvalidFocused: { outlineColor: colors.dangerFocus },
+  fieldDisabled: {
+    borderColor: colors.border,
+    backgroundColor: colors.fieldDisabled,
+    color: colors.textDisabled,
+    outlineColor: 'transparent',
+  },
+
+  input: {
+    margin: 0,
+    padding: 0,
+    borderStyle: 'none',
+    borderWidth: 0,
+    backgroundColor: 'transparent',
+    color: colors.text,
+    flexBasis: 'auto',
+    flexGrow: 1,
+    flexShrink: 1,
+    fontSize: 14,
+    fontWeight: 400,
+    lineHeight: '20px',
+    outlineStyle: 'none',
+    minWidth: 0,
+    '::placeholder': { color: colors.textSoft, opacity: 1 },
+  },
+  inputDisabled: {
+    color: colors.textDisabled,
+    '::placeholder': { color: colors.textDisabled },
+  },
+
+  button: {
+    padding: 0,
+    borderStyle: 'none',
+    borderWidth: 0,
+    alignItems: 'center',
+    backgroundColor: 'transparent',
+    boxSizing: 'border-box',
+    display: 'flex',
+    flexBasis: 'auto',
+    flexGrow: 0,
+    flexShrink: 0,
+    justifyContent: 'center',
+    transitionDuration: { default: '150ms', [reduceMotion]: '0ms' },
+    transitionProperty: { default: 'background-color', [reduceMotion]: 'none' },
+    transitionTimingFunction: 'ease-out',
+  },
+  buttonHovered: { backgroundColor: colors.hover },
+  buttonPressed: { backgroundColor: colors.pressed },
+  buttonDisabled: { backgroundColor: 'transparent' },
+
+  icon: {
+    flex: 'none',
+    color: colors.textSoft,
+    display: 'block',
+    transitionDuration: { default: '150ms', [reduceMotion]: '0ms' },
+    transitionProperty: { default: 'transform', [reduceMotion]: 'none' },
+    transitionTimingFunction: 'ease-out',
+  },
+  iconOpen: { transform: 'rotate(180deg)' },
+  iconDisabled: { color: colors.textDisabled },
+
+  description: {
+    color: colors.textSoft,
+    display: 'block',
+    fontSize: 12,
+    fontWeight: 400,
+    lineHeight: '16px',
+  },
+  error: {
+    color: colors.dangerText,
+    display: 'block',
+    fontSize: 12,
+    fontWeight: 400,
+    lineHeight: '16px',
+  },
+
+  popover: {
+    padding: 4,
+    borderColor: colors.border,
+    borderStyle: 'solid',
+    borderWidth: 1,
+    overflow: 'hidden',
+    backgroundColor: colors.popover,
+    boxShadow: `0px 8px 24px 0px ${colors.shadow}`,
+    boxSizing: 'border-box',
+    display: 'flex',
+    flexDirection: 'column',
+    outlineStyle: 'none',
+    width: 'var(--trigger-width)',
+  },
+  enterBelow: {
+    animationDuration: { default: '150ms', [reduceMotion]: '0ms' },
+    animationFillMode: 'both',
+    animationName: { default: enterBelow, [reduceMotion]: null },
+    animationTimingFunction: 'ease-out',
+  },
+  enterAbove: {
+    animationDuration: { default: '150ms', [reduceMotion]: '0ms' },
+    animationFillMode: 'both',
+    animationName: { default: enterAbove, [reduceMotion]: null },
+    animationTimingFunction: 'ease-out',
+  },
+  exitBelow: {
+    animationDuration: { default: '100ms', [reduceMotion]: '0ms' },
+    animationFillMode: 'both',
+    animationName: { default: exitBelow, [reduceMotion]: null },
+    animationTimingFunction: 'ease-in',
+  },
+  exitAbove: {
+    animationDuration: { default: '100ms', [reduceMotion]: '0ms' },
+    animationFillMode: 'both',
+    animationName: { default: exitAbove, [reduceMotion]: null },
+    animationTimingFunction: 'ease-in',
+  },
+
+  listbox: {
+    boxSizing: 'border-box',
+    display: 'flex',
+    flexBasis: 'auto',
+    flexDirection: 'column',
+    flexGrow: 1,
+    flexShrink: 1,
+    outlineStyle: 'none',
+    minHeight: 0,
+    overflowY: 'auto',
+  },
+  option: {
+    flex: 'none',
+    gap: 8,
+    alignItems: 'center',
+    backgroundColor: 'transparent',
+    boxSizing: 'border-box',
+    cursor: 'default',
+    display: 'flex',
+    outlineStyle: 'none',
+    paddingLeft: 8,
+    paddingRight: 8,
+  },
+  optionFocused: { backgroundColor: colors.hover },
+  optionSelected: {},
+  optionDisabled: { backgroundColor: 'transparent' },
+  check: {
+    flex: 'none',
+    color: colors.accent,
+    display: 'block',
+    visibility: 'hidden',
+    height: 16,
+    width: 16,
+  },
+  checkSelected: { visibility: 'visible' },
+  checkDisabled: { visibility: 'hidden' },
+  optionLabel: {
+    color: colors.text,
+    flexBasis: 'auto',
+    flexGrow: 1,
+    flexShrink: 1,
+    fontSize: 14,
+    fontWeight: 400,
+    lineHeight: '20px',
+    minWidth: 0,
+  },
+  optionLabelSelected: { fontWeight: 600 },
+  optionLabelDisabled: { color: colors.textDisabled },
+});
+
+type Layer = StyleXStyles | false | null | undefined;
+
+/** The state layers of a part: the component's style, then the user's. */
+function inState(
+  on: boolean,
+  own: StyleXStyles,
+  user: StyleXStyles | undefined,
+): Layer[] {
+  return on ? [own, user] : [];
+}
+
+/** The class names of styles, as React Aria's class name functions need. */
+function sx(...styles: Array<Layer | Layer[]>): string {
+  return stylex.props(...styles).className ?? '';
+}
+
+function classes(...names: Array<string | false | undefined | null>) {
+  return names.filter(Boolean).join(' ');
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with StyleX.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
  * `data-size` attribute. Keep the `data-part` attributes on the same elements.
@@ -44,35 +363,206 @@
   description,
   errorMessage,
   size = 'medium',
+  styles,
+  theme,
+  className,
   ...props
 }: ComboBoxProps) {
+  const user = styles ?? {};
+  const sizes = sized[size];
+  const rootClass = sx(theme, css.root, user.root);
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
+      className={(values) =>
+        classes(
+          rootClass,
+          typeof className === 'function' ? className(values) : className,
+        )
+      }
+    >
+      {({ isDisabled, isInvalid, isOpen }) => (
+        <>
+          <Label
+            data-part="label"
+            className={sx(
+              css.label,
+              user.label,
+              inState(isDisabled, css.labelDisabled, user.labelDisabled),
+            )}
+          >
+            {label}
+          </Label>
+          <Group
+            data-part="field"
+            className={({ isFocusWithin, isHovered }) =>
+              sx(
+                css.field,
+                sizes.field,
+                user.field,
+                inState(isHovered, css.fieldHovered, user.fieldHovered),
+                inState(isFocusWithin, css.fieldFocused, user.fieldFocused),
+                inState(isInvalid, css.fieldInvalid, user.fieldInvalid),
+                inState(
+                  isInvalid && isFocusWithin,
+                  css.fieldInvalidFocused,
+                  user.fieldInvalidFocused,
+                ),
+                inState(isDisabled, css.fieldDisabled, user.fieldDisabled),
+              )
+            }
+          >
+            <Input
+              data-part="input"
+              placeholder={placeholder}
+              className={sx(
+                css.input,
+                user.input,
+                inState(isDisabled, css.inputDisabled, user.inputDisabled),
+              )}
+            />
+            <Button
+              data-part="button"
+              className={({ isHovered, isPressed }) =>
+                sx(
+                  sizes.button,
+                  css.button,
+                  user.button,
+                  inState(isHovered, css.buttonHovered, user.buttonHovered),
+                  inState(isPressed, css.buttonPressed, user.buttonPressed),
+                  inState(isDisabled, css.buttonDisabled, user.buttonDisabled),
+                )
+              }
+            >
+              <ChevronIcon
+                data-part="icon"
+                className={sx(
+                  css.icon,
+                  user.icon,
+                  inState(isOpen, css.iconOpen, user.iconOpen),
+                  inState(isDisabled, css.iconDisabled, user.iconDisabled),
+                )}
+              />
+            </Button>
+          </Group>
+          {description && (
+            <Text
+              slot="description"
+              data-part="description"
+              className={sx(css.description, user.description)}
+            >
+              {description}
+            </Text>
+          )}
+          {errorMessage && (
+            <FieldError data-part="error" className={sx(css.error, user.error)}>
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
+              const above = placement === 'top';
+              return sx(
+                theme,
+                sizes.popover,
+                css.popover,
+                user.popover,
+                isEntering && (above ? css.enterAbove : css.enterBelow),
+                isExiting && (above ? css.exitAbove : css.exitBelow),
+              );
+            }}
+          >
+            <ListBox
+              data-part="listbox"
+              className={sx(css.listbox, user.listbox)}
+            >
+              {(item: ComboBoxItem) => (
+                <ListBoxItem
+                  id={item.id}
+                  textValue={item.name}
+                  data-part="option"
+                  className={({
+                    isDisabled: isOptionDisabled,
+                    isFocused,
+                    isHovered,
+                    isSelected,
+                  }) =>
+                    sx(
+                      sized[size].option,
+                      css.option,
+                      user.option,
+                      inState(
+                        isFocused || isHovered,
+                        css.optionFocused,
+                        user.optionFocused,
+                      ),
+                      inState(
+                        isSelected,
+                        css.optionSelected,
+                        user.optionSelected,
+                      ),
+                      inState(
+                        isOptionDisabled,
+                        css.optionDisabled,
+                        user.optionDisabled,
+                      ),
+                    )
+                  }
+                >
+                  {({ isDisabled: isOptionDisabled, isSelected }) => (
+                    <>
+                      <CheckIcon
+                        data-part="check"
+                        className={sx(
+                          css.check,
+                          user.check,
+                          inState(
+                            isSelected,
+                            css.checkSelected,
+                            user.checkSelected,
+                          ),
+                          inState(
+                            isOptionDisabled,
+                            css.checkDisabled,
+                            user.checkDisabled,
+                          ),
+                        )}
+                      />
+                      <span
+                        data-part="option-label"
+                        className={sx(
+                          css.optionLabel,
+                          user.optionLabel,
+                          inState(
+                            isSelected,
+                            css.optionLabelSelected,
+                            user.optionLabelSelected,
+                          ),
+                          inState(
+                            isOptionDisabled,
+                            css.optionLabelDisabled,
+                            user.optionLabelDisabled,
+                          ),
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
