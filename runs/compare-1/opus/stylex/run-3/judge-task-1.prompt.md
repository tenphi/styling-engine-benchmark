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
I've styled the ComboBox in `src/ComboBox.tsx` with StyleX to match `SPEC.md`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass with no errors or warnings. The screenshots look like the spec, and I measured the open list in the browser:

- **Popover position:** it is as wide as the field, lines up with its left edge, and sits 4px below it. Near the bottom of the page it opens 4px above instead.
- **Options:** each one is 32px tall, and the label text starts 32px from the option's left edge.
- **Field:** the hovered border and the focus ring have the spec's colors, and the chevron turns 180° while the list is open.

I didn't check the opening and closing animations or the reduced-motion behavior in the browser. `src/ComboBox.tsx` is the only file I changed. The behavior, props, `offset`, `maxHeight` and every `data-part` are unchanged. I added two optional props, `styles` and `theme`.

## How a user customizes the ComboBox

**Styles for the root, a part, or one state:** pass styles made with `stylex.create()` in the `styles` prop. They're applied after the component's own styles, so they win.

```tsx
const custom = stylex.create({
  root: { width: '100%' },
  field: { borderRadius: 999 },
  fieldHovered: { borderColor: colors.brand }, // only while hovered
  optionSelected: { backgroundColor: colors.brandSoft },
});

<ComboBox styles={custom} … />
```

- There is a base key for the root and for every part in the spec's table: `root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check`, `optionLabel`.
- Each part that has states also has one key per state, such as `fieldHovered`, `fieldFocused`, `fieldInvalid`, `fieldInvalidFocused`, `fieldDisabled`, `buttonPressed`, `iconOpen`, `popoverEntering`, `optionFocused`, `optionSelected`, `checkSelected` and `optionLabelDisabled`.
- States keep the spec's order of strength: disabled, then invalid, then focused, then hovered. A custom hovered border therefore never replaces the red border of an invalid field, or the look of a disabled one.

**Color tokens for one ComboBox:** pass a theme made with `stylex.createTheme()` in the `theme` prop.

```tsx
const brandTheme = stylex.createTheme(colors, { accent: …, focus: … });

<ComboBox theme={brandTheme} … />
```

The theme is applied to both the root and the popover. That matters because the popover is rendered outside the ComboBox's own page elements, so a theme set on a wrapper around the ComboBox would not reach the list.
````

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `src/ComboBox.tsx` (changed)

```tsx
  1  import * as stylex from '@stylexjs/stylex';
  2  import type { StyleXArray, StyleXStyles, Theme } from '@stylexjs/stylex';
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
 26   * StyleX styles for the root and every part, and for their states.
 27   *
 28   * Each key takes styles from `stylex.create()`. They are merged after the
 29   * component's own styles, so they win. A state key (`fieldHovered`, …) applies
 30   * only in that state, and the states keep the spec's precedence: a stronger
 31   * state (disabled > invalid > focused > hovered) still overrides a weaker
 32   * one, including your styles for the weaker one.
 33   */
 34  export interface ComboBoxStyles {
 35    root?: StyleXStyles;
 36    rootDisabled?: StyleXStyles;
 37    rootInvalid?: StyleXStyles;
 38  
 39    label?: StyleXStyles;
 40    labelDisabled?: StyleXStyles;
 41  
 42    field?: StyleXStyles;
 43    fieldHovered?: StyleXStyles;
 44    fieldFocused?: StyleXStyles;
 45    fieldInvalid?: StyleXStyles;
 46    fieldInvalidFocused?: StyleXStyles;
 47    fieldDisabled?: StyleXStyles;
 48  
 49    input?: StyleXStyles;
 50    inputDisabled?: StyleXStyles;
 51  
 52    button?: StyleXStyles;
 53    buttonHovered?: StyleXStyles;
 54    buttonPressed?: StyleXStyles;
 55    buttonDisabled?: StyleXStyles;
 56  
 57    icon?: StyleXStyles;
 58    iconOpen?: StyleXStyles;
 59    iconDisabled?: StyleXStyles;
 60  
 61    description?: StyleXStyles;
 62    error?: StyleXStyles;
 63  
 64    popover?: StyleXStyles;
 65    popoverEntering?: StyleXStyles;
 66    popoverExiting?: StyleXStyles;
 67  
 68    listbox?: StyleXStyles;
 69  
 70    option?: StyleXStyles;
 71    optionFocused?: StyleXStyles;
 72    optionSelected?: StyleXStyles;
 73    optionDisabled?: StyleXStyles;
 74  
 75    check?: StyleXStyles;
 76    checkSelected?: StyleXStyles;
 77    checkDisabled?: StyleXStyles;
 78  
 79    optionLabel?: StyleXStyles;
 80    optionLabelSelected?: StyleXStyles;
 81    optionLabelDisabled?: StyleXStyles;
 82  }
 83  
 84  export interface ComboBoxProps extends Omit<
 85    AriaComboBoxProps<ComboBoxItem>,
 86    'children' | 'items'
 87  > {
 88    items: ComboBoxItem[];
 89    label: string;
 90    placeholder?: string;
 91    description?: string;
 92    errorMessage?: string;
 93    size?: 'small' | 'medium';
 94    /** StyleX styles for the root, the parts and their states. */
 95    styles?: ComboBoxStyles;
 96    /**
 97     * A `stylex.createTheme(colors, {...})` theme that overrides color tokens
 98     * for this ComboBox only, its popover included.
 99     */
100    theme?: Theme<typeof colors>;
101  }
102  
103  type StyleArg = StyleXArray<
104    StyleXStyles | Theme<typeof colors> | boolean | null | undefined
105  >;
106  
107  /** `className` and `style` render props for a React Aria component. */
108  function sx<T>(get: (state: T) => StyleArg) {
109    return {
110      className: (state: T) => stylex.props(get(state)).className ?? '',
111      style: (state: T) => stylex.props(get(state)).style,
112    };
113  }
114  
115  const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)';
116  
117  const enterFromAbove = stylex.keyframes({
118    from: { opacity: 0, transform: 'translateY(-4px)' },
119    to: { opacity: 1, transform: 'translateY(0)' },
120  });
121  const enterFromBelow = stylex.keyframes({
122    from: { opacity: 0, transform: 'translateY(4px)' },
123    to: { opacity: 1, transform: 'translateY(0)' },
124  });
125  const exitUp = stylex.keyframes({
126    from: { opacity: 1, transform: 'translateY(0)' },
127    to: { opacity: 0, transform: 'translateY(-4px)' },
128  });
129  const exitDown = stylex.keyframes({
130    from: { opacity: 1, transform: 'translateY(0)' },
131    to: { opacity: 0, transform: 'translateY(4px)' },
132  });
133  
134  const styles = stylex.create({
135    root: {
136      gap: 6,
137      display: 'flex',
138      flexDirection: 'column',
139      width: 240,
140    },
141  
142    label: {
143      color: colors.text,
144      fontSize: 12,
145      fontWeight: 600,
146      lineHeight: '16px',
147    },
148    labelDisabled: {
149      color: colors.textDisabled,
150    },
151  
152    field: {
153      borderColor: colors.border,
154      borderStyle: 'solid',
155      borderWidth: 1,
156      gap: 4,
157      alignItems: 'center',
158      backgroundColor: colors.field,
159      boxSizing: 'border-box',
160      display: 'flex',
161      outlineColor: 'transparent',
162      outlineOffset: 0,
163      outlineStyle: 'none',
164      outlineWidth: 2,
165      paddingInlineEnd: 4,
166      transitionDuration: { [REDUCED_MOTION]: '0s', default: '150ms' },
167      transitionProperty: 'border-color, outline-color',
168      transitionTimingFunction: 'ease-out',
169    },
170    fieldHovered: {
171      borderColor: colors.borderStrong,
172    },
173    fieldFocused: {
174      borderColor: colors.accent,
175      outlineColor: colors.focus,
176      outlineStyle: 'solid',
177    },
178    fieldInvalid: {
179      borderColor: colors.danger,
180    },
181    fieldInvalidFocused: {
182      outlineColor: colors.dangerFocus,
183    },
184    fieldDisabled: {
185      borderColor: colors.border,
186      backgroundColor: colors.fieldDisabled,
187      outlineColor: 'transparent',
188      outlineStyle: 'none',
189    },
190  
191    input: {
192      margin: 0,
193      borderStyle: 'none',
194      paddingBlock: 0,
195      alignSelf: 'stretch',
196      backgroundColor: 'transparent',
197      color: colors.text,
198      flexGrow: 1,
199      flexShrink: 1,
200      fontFamily: 'inherit',
201      fontSize: 14,
202      fontWeight: 400,
203      lineHeight: '20px',
204      outlineStyle: 'none',
205      paddingInlineEnd: 0,
206      minWidth: 0,
207      '::placeholder': {
208        color: colors.textSoft,
209        opacity: 1,
210      },
211    },
212    inputDisabled: {
213      color: colors.textDisabled,
214      '::placeholder': {
215        color: colors.textDisabled,
216      },
217    },
218  
219    button: {
220      margin: 0,
221      padding: 0,
222      borderStyle: 'none',
223      alignItems: 'center',
224      backgroundColor: 'transparent',
225      boxSizing: 'border-box',
226      display: 'flex',
227      flexShrink: 0,
228      justifyContent: 'center',
229      outlineStyle: 'none',
230      transitionDuration: { [REDUCED_MOTION]: '0s', default: '150ms' },
231      transitionProperty: 'background-color',
232      transitionTimingFunction: 'ease-out',
233    },
234    buttonHovered: {
235      backgroundColor: colors.hover,
236    },
237    buttonPressed: {
238      backgroundColor: colors.pressed,
239    },
240    buttonDisabled: {
241      backgroundColor: 'transparent',
242    },
243  
244    icon: {
245      color: colors.textSoft,
246      display: 'block',
247      flexShrink: 0,
248      transform: 'rotate(0deg)',
249      transitionDuration: { [REDUCED_MOTION]: '0s', default: '150ms' },
250      transitionProperty: 'transform',
251      transitionTimingFunction: 'ease-out',
252    },
253    iconOpen: {
254      transform: 'rotate(180deg)',
255    },
256    iconDisabled: {
257      color: colors.textDisabled,
258    },
259  
260    description: {
261      color: colors.textSoft,
262      fontSize: 12,
263      fontWeight: 400,
264      lineHeight: '16px',
265    },
266    error: {
267      color: colors.dangerText,
268      fontSize: 12,
269      fontWeight: 400,
270      lineHeight: '16px',
271    },
272  
273    popover: {
274      borderColor: colors.border,
275      borderStyle: 'solid',
276      borderWidth: 1,
277      overflow: 'hidden',
278      backgroundColor: colors.popover,
279      boxShadow: `0 8px 24px 0 ${colors.shadow}`,
280      boxSizing: 'border-box',
281      display: 'flex',
282      flexDirection: 'column',
283      width: 'var(--trigger-width)',
284    },
285    popoverEntering: {
286      animationDuration: '150ms',
287      animationName: { [REDUCED_MOTION]: 'none', default: enterFromAbove },
288      animationTimingFunction: 'ease-out',
289    },
290    popoverEnteringTop: {
291      animationName: { [REDUCED_MOTION]: 'none', default: enterFromBelow },
292    },
293    popoverExiting: {
294      animationDuration: '100ms',
295      animationFillMode: 'forwards',
296      animationName: { [REDUCED_MOTION]: 'none', default: exitUp },
297      animationTimingFunction: 'ease-in',
298    },
299    popoverExitingTop: {
300      animationName: { [REDUCED_MOTION]: 'none', default: exitDown },
301    },
302  
303    listbox: {
304      padding: 4,
305      boxSizing: 'border-box',
306      display: 'flex',
307      flexDirection: 'column',
308      flexGrow: 1,
309      outlineStyle: 'none',
310      minHeight: 0,
311      overflowY: 'auto',
312    },
313  
314    option: {
315      gap: 8,
316      alignItems: 'center',
317      backgroundColor: 'transparent',
318      boxSizing: 'border-box',
319      cursor: 'default',
320      display: 'flex',
321      flexShrink: 0,
322      outlineStyle: 'none',
323      paddingInlineEnd: 8,
324      paddingInlineStart: 8,
325    },
326    optionFocused: {
327      backgroundColor: colors.hover,
328    },
329    optionDisabled: {
330      backgroundColor: 'transparent',
331    },
332  
333    check: {
334      color: colors.accent,
335      display: 'block',
336      flexShrink: 0,
337      visibility: 'hidden',
338    },
339    checkSelected: {
340      visibility: 'visible',
341    },
342    checkDisabled: {
343      visibility: 'hidden',
344    },
345  
346    optionLabel: {
347      overflow: 'hidden',
348      color: colors.text,
349      fontSize: 14,
350      fontWeight: 400,
351      lineHeight: '20px',
352      textOverflow: 'ellipsis',
353      whiteSpace: 'nowrap',
354      minWidth: 0,
355    },
356    optionLabelSelected: {
357      fontWeight: 600,
358    },
359    optionLabelDisabled: {
360      color: colors.textDisabled,
361    },
362  });
363  
364  const fieldSizes = stylex.create({
365    medium: { borderRadius: 8, height: 40 },
366    small: { borderRadius: 6, height: 32 },
367  });
368  const inputSizes = stylex.create({
369    medium: { paddingInlineStart: 12 },
370    small: { paddingInlineStart: 10 },
371  });
372  const buttonSizes = stylex.create({
373    medium: { borderRadius: 6, height: 32, width: 32 },
374    small: { borderRadius: 4, height: 24, width: 24 },
375  });
376  const popoverSizes = stylex.create({
377    medium: { borderRadius: 10 },
378    small: { borderRadius: 8 },
379  });
380  const optionSizes = stylex.create({
381    medium: { borderRadius: 6, height: 32 },
382    small: { borderRadius: 4, height: 28 },
383  });
384  
385  /**
386   * A ComboBox built on React Aria Components, styled with StyleX.
387   *
388   * Customize it with `styles` (StyleX styles per part and state) and `theme`
389   * (a `stylex.createTheme()` of the color tokens).
390   */
391  export function ComboBox({
392    items,
393    label,
394    placeholder,
395    description,
396    errorMessage,
397    size = 'medium',
398    styles: custom = {},
399    theme,
400    ...props
401  }: ComboBoxProps) {
402    return (
403      <AriaComboBox
404        {...props}
405        items={items}
406        data-part="root"
407        data-size={size}
408        {...sx<{ isDisabled: boolean; isInvalid: boolean }>(
409          ({ isDisabled, isInvalid }) => [
410            theme,
411            styles.root,
412            custom.root,
413            isInvalid && custom.rootInvalid,
414            isDisabled && custom.rootDisabled,
415          ],
416        )}
417      >
418        {({ isOpen, isDisabled, isInvalid }) => (
419          <>
420            <Label
421              data-part="label"
422              {...stylex.props(
423                styles.label,
424                custom.label,
425                isDisabled && [styles.labelDisabled, custom.labelDisabled],
426              )}
427            >
428              {label}
429            </Label>
430            <Group
431              data-part="field"
432              {...sx<{ isHovered: boolean; isFocusWithin: boolean }>(
433                ({ isHovered, isFocusWithin }) => [
434                  styles.field,
435                  fieldSizes[size],
436                  custom.field,
437                  isHovered && [styles.fieldHovered, custom.fieldHovered],
438                  isFocusWithin && [styles.fieldFocused, custom.fieldFocused],
439                  isInvalid && [styles.fieldInvalid, custom.fieldInvalid],
440                  isInvalid &&
441                    isFocusWithin && [
442                      styles.fieldInvalidFocused,
443                      custom.fieldInvalidFocused,
444                    ],
445                  isDisabled && [styles.fieldDisabled, custom.fieldDisabled],
446                ],
447              )}
448            >
449              <Input
450                data-part="input"
451                placeholder={placeholder}
452                {...stylex.props(
453                  styles.input,
454                  inputSizes[size],
455                  custom.input,
456                  isDisabled && [styles.inputDisabled, custom.inputDisabled],
457                )}
458              />
459              <Button
460                data-part="button"
461                {...sx<{ isHovered: boolean; isPressed: boolean }>(
462                  ({ isHovered, isPressed }) => [
463                    styles.button,
464                    buttonSizes[size],
465                    custom.button,
466                    isHovered && [styles.buttonHovered, custom.buttonHovered],
467                    isPressed && [styles.buttonPressed, custom.buttonPressed],
468                    isDisabled && [styles.buttonDisabled, custom.buttonDisabled],
469                  ],
470                )}
471              >
472                <ChevronIcon
473                  data-part="icon"
474                  {...stylex.props(
475                    styles.icon,
476                    custom.icon,
477                    isOpen && [styles.iconOpen, custom.iconOpen],
478                    isDisabled && [styles.iconDisabled, custom.iconDisabled],
479                  )}
480                />
481              </Button>
482            </Group>
483            {description && (
484              <Text
485                slot="description"
486                data-part="description"
487                {...stylex.props(styles.description, custom.description)}
488              >
489                {description}
490              </Text>
491            )}
492            {errorMessage && (
493              <FieldError
494                data-part="error"
495                {...stylex.props(styles.error, custom.error)}
496              >
497                {errorMessage}
498              </FieldError>
499            )}
500            <Popover
501              data-part="popover"
502              data-size={size}
503              offset={4}
504              maxHeight={280}
505              {...sx<{
506                placement: string | null;
507                isEntering: boolean;
508                isExiting: boolean;
509              }>(({ placement, isEntering, isExiting }) => [
510                theme,
511                styles.popover,
512                popoverSizes[size],
513                custom.popover,
514                isEntering && [
515                  styles.popoverEntering,
516                  placement === 'top' && styles.popoverEnteringTop,
517                  custom.popoverEntering,
518                ],
519                isExiting && [
520                  styles.popoverExiting,
521                  placement === 'top' && styles.popoverExitingTop,
522                  custom.popoverExiting,
523                ],
524              ])}
525            >
526              <ListBox
527                data-part="listbox"
528                {...stylex.props(styles.listbox, custom.listbox)}
529              >
530                {(item: ComboBoxItem) => (
531                  <ListBoxItem
532                    id={item.id}
533                    textValue={item.name}
534                    data-part="option"
535                    {...sx<{
536                      isFocused: boolean;
537                      isHovered: boolean;
538                      isSelected: boolean;
539                      isDisabled: boolean;
540                    }>(({ isFocused, isHovered, isSelected, isDisabled }) => [
541                      styles.option,
542                      optionSizes[size],
543                      custom.option,
544                      (isFocused || isHovered) && [
545                        styles.optionFocused,
546                        custom.optionFocused,
547                      ],
548                      isSelected && custom.optionSelected,
549                      isDisabled && [
550                        styles.optionDisabled,
551                        custom.optionDisabled,
552                      ],
553                    ])}
554                  >
555                    {({ isSelected, isDisabled: isOptionDisabled }) => (
556                      <>
557                        <CheckIcon
558                          data-part="check"
559                          {...stylex.props(
560                            styles.check,
561                            custom.check,
562                            isSelected && [
563                              styles.checkSelected,
564                              custom.checkSelected,
565                            ],
566                            isOptionDisabled && [
567                              styles.checkDisabled,
568                              custom.checkDisabled,
569                            ],
570                          )}
571                        />
572                        <span
573                          data-part="option-label"
574                          {...stylex.props(
575                            styles.optionLabel,
576                            custom.optionLabel,
577                            isSelected && [
578                              styles.optionLabelSelected,
579                              custom.optionLabelSelected,
580                            ],
581                            isOptionDisabled && [
582                              styles.optionLabelDisabled,
583                              custom.optionLabelDisabled,
584                            ],
585                          )}
586                        >
587                          {item.name}
588                        </span>
589                      </>
590                    )}
591                  </ListBoxItem>
592                )}
593              </ListBox>
594            </Popover>
595          </>
596        )}
597      </AriaComboBox>
598    );
599  }
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -1,3 +1,5 @@
+import * as stylex from '@stylexjs/stylex';
+import type { StyleXArray, StyleXStyles, Theme } from '@stylexjs/stylex';
 import {
   Button,
   ComboBox as AriaComboBox,
@@ -13,12 +15,72 @@
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 
 import { CheckIcon, ChevronIcon } from './icons';
+import { colors } from './tokens.stylex';
 
 export interface ComboBoxItem {
   id: string;
   name: string;
 }
 
+/**
+ * StyleX styles for the root and every part, and for their states.
+ *
+ * Each key takes styles from `stylex.create()`. They are merged after the
+ * component's own styles, so they win. A state key (`fieldHovered`, …) applies
+ * only in that state, and the states keep the spec's precedence: a stronger
+ * state (disabled > invalid > focused > hovered) still overrides a weaker
+ * one, including your styles for the weaker one.
+ */
+export interface ComboBoxStyles {
+  root?: StyleXStyles;
+  rootDisabled?: StyleXStyles;
+  rootInvalid?: StyleXStyles;
+
+  label?: StyleXStyles;
+  labelDisabled?: StyleXStyles;
+
+  field?: StyleXStyles;
+  fieldHovered?: StyleXStyles;
+  fieldFocused?: StyleXStyles;
+  fieldInvalid?: StyleXStyles;
+  fieldInvalidFocused?: StyleXStyles;
+  fieldDisabled?: StyleXStyles;
+
+  input?: StyleXStyles;
+  inputDisabled?: StyleXStyles;
+
+  button?: StyleXStyles;
+  buttonHovered?: StyleXStyles;
+  buttonPressed?: StyleXStyles;
+  buttonDisabled?: StyleXStyles;
+
+  icon?: StyleXStyles;
+  iconOpen?: StyleXStyles;
+  iconDisabled?: StyleXStyles;
+
+  description?: StyleXStyles;
+  error?: StyleXStyles;
+
+  popover?: StyleXStyles;
+  popoverEntering?: StyleXStyles;
+  popoverExiting?: StyleXStyles;
+
+  listbox?: StyleXStyles;
+
+  option?: StyleXStyles;
+  optionFocused?: StyleXStyles;
+  optionSelected?: StyleXStyles;
+  optionDisabled?: StyleXStyles;
+
+  check?: StyleXStyles;
+  checkSelected?: StyleXStyles;
+  checkDisabled?: StyleXStyles;
+
+  optionLabel?: StyleXStyles;
+  optionLabelSelected?: StyleXStyles;
+  optionLabelDisabled?: StyleXStyles;
+}
+
 export interface ComboBoxProps extends Omit<
   AriaComboBoxProps<ComboBoxItem>,
   'children' | 'items'
@@ -29,13 +91,302 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** StyleX styles for the root, the parts and their states. */
+  styles?: ComboBoxStyles;
+  /**
+   * A `stylex.createTheme(colors, {...})` theme that overrides color tokens
+   * for this ComboBox only, its popover included.
+   */
+  theme?: Theme<typeof colors>;
+}
+
+type StyleArg = StyleXArray<
+  StyleXStyles | Theme<typeof colors> | boolean | null | undefined
+>;
+
+/** `className` and `style` render props for a React Aria component. */
+function sx<T>(get: (state: T) => StyleArg) {
+  return {
+    className: (state: T) => stylex.props(get(state)).className ?? '',
+    style: (state: T) => stylex.props(get(state)).style,
+  };
 }
 
+const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)';
+
+const enterFromAbove = stylex.keyframes({
+  from: { opacity: 0, transform: 'translateY(-4px)' },
+  to: { opacity: 1, transform: 'translateY(0)' },
+});
+const enterFromBelow = stylex.keyframes({
+  from: { opacity: 0, transform: 'translateY(4px)' },
+  to: { opacity: 1, transform: 'translateY(0)' },
+});
+const exitUp = stylex.keyframes({
+  from: { opacity: 1, transform: 'translateY(0)' },
+  to: { opacity: 0, transform: 'translateY(-4px)' },
+});
+const exitDown = stylex.keyframes({
+  from: { opacity: 1, transform: 'translateY(0)' },
+  to: { opacity: 0, transform: 'translateY(4px)' },
+});
+
+const styles = stylex.create({
+  root: {
+    gap: 6,
+    display: 'flex',
+    flexDirection: 'column',
+    width: 240,
+  },
+
+  label: {
+    color: colors.text,
+    fontSize: 12,
+    fontWeight: 600,
+    lineHeight: '16px',
+  },
+  labelDisabled: {
+    color: colors.textDisabled,
+  },
+
+  field: {
+    borderColor: colors.border,
+    borderStyle: 'solid',
+    borderWidth: 1,
+    gap: 4,
+    alignItems: 'center',
+    backgroundColor: colors.field,
+    boxSizing: 'border-box',
+    display: 'flex',
+    outlineColor: 'transparent',
+    outlineOffset: 0,
+    outlineStyle: 'none',
+    outlineWidth: 2,
+    paddingInlineEnd: 4,
+    transitionDuration: { [REDUCED_MOTION]: '0s', default: '150ms' },
+    transitionProperty: 'border-color, outline-color',
+    transitionTimingFunction: 'ease-out',
+  },
+  fieldHovered: {
+    borderColor: colors.borderStrong,
+  },
+  fieldFocused: {
+    borderColor: colors.accent,
+    outlineColor: colors.focus,
+    outlineStyle: 'solid',
+  },
+  fieldInvalid: {
+    borderColor: colors.danger,
+  },
+  fieldInvalidFocused: {
+    outlineColor: colors.dangerFocus,
+  },
+  fieldDisabled: {
+    borderColor: colors.border,
+    backgroundColor: colors.fieldDisabled,
+    outlineColor: 'transparent',
+    outlineStyle: 'none',
+  },
+
+  input: {
+    margin: 0,
+    borderStyle: 'none',
+    paddingBlock: 0,
+    alignSelf: 'stretch',
+    backgroundColor: 'transparent',
+    color: colors.text,
+    flexGrow: 1,
+    flexShrink: 1,
+    fontFamily: 'inherit',
+    fontSize: 14,
+    fontWeight: 400,
+    lineHeight: '20px',
+    outlineStyle: 'none',
+    paddingInlineEnd: 0,
+    minWidth: 0,
+    '::placeholder': {
+      color: colors.textSoft,
+      opacity: 1,
+    },
+  },
+  inputDisabled: {
+    color: colors.textDisabled,
+    '::placeholder': {
+      color: colors.textDisabled,
+    },
+  },
+
+  button: {
+    margin: 0,
+    padding: 0,
+    borderStyle: 'none',
+    alignItems: 'center',
+    backgroundColor: 'transparent',
+    boxSizing: 'border-box',
+    display: 'flex',
+    flexShrink: 0,
+    justifyContent: 'center',
+    outlineStyle: 'none',
+    transitionDuration: { [REDUCED_MOTION]: '0s', default: '150ms' },
+    transitionProperty: 'background-color',
+    transitionTimingFunction: 'ease-out',
+  },
+  buttonHovered: {
+    backgroundColor: colors.hover,
+  },
+  buttonPressed: {
+    backgroundColor: colors.pressed,
+  },
+  buttonDisabled: {
+    backgroundColor: 'transparent',
+  },
+
+  icon: {
+    color: colors.textSoft,
+    display: 'block',
+    flexShrink: 0,
+    transform: 'rotate(0deg)',
+    transitionDuration: { [REDUCED_MOTION]: '0s', default: '150ms' },
+    transitionProperty: 'transform',
+    transitionTimingFunction: 'ease-out',
+  },
+  iconOpen: {
+    transform: 'rotate(180deg)',
+  },
+  iconDisabled: {
+    color: colors.textDisabled,
+  },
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
+    overflow: 'hidden',
+    backgroundColor: colors.popover,
+    boxShadow: `0 8px 24px 0 ${colors.shadow}`,
+    boxSizing: 'border-box',
+    display: 'flex',
+    flexDirection: 'column',
+    width: 'var(--trigger-width)',
+  },
+  popoverEntering: {
+    animationDuration: '150ms',
+    animationName: { [REDUCED_MOTION]: 'none', default: enterFromAbove },
+    animationTimingFunction: 'ease-out',
+  },
+  popoverEnteringTop: {
+    animationName: { [REDUCED_MOTION]: 'none', default: enterFromBelow },
+  },
+  popoverExiting: {
+    animationDuration: '100ms',
+    animationFillMode: 'forwards',
+    animationName: { [REDUCED_MOTION]: 'none', default: exitUp },
+    animationTimingFunction: 'ease-in',
+  },
+  popoverExitingTop: {
+    animationName: { [REDUCED_MOTION]: 'none', default: exitDown },
+  },
+
+  listbox: {
+    padding: 4,
+    boxSizing: 'border-box',
+    display: 'flex',
+    flexDirection: 'column',
+    flexGrow: 1,
+    outlineStyle: 'none',
+    minHeight: 0,
+    overflowY: 'auto',
+  },
+
+  option: {
+    gap: 8,
+    alignItems: 'center',
+    backgroundColor: 'transparent',
+    boxSizing: 'border-box',
+    cursor: 'default',
+    display: 'flex',
+    flexShrink: 0,
+    outlineStyle: 'none',
+    paddingInlineEnd: 8,
+    paddingInlineStart: 8,
+  },
+  optionFocused: {
+    backgroundColor: colors.hover,
+  },
+  optionDisabled: {
+    backgroundColor: 'transparent',
+  },
+
+  check: {
+    color: colors.accent,
+    display: 'block',
+    flexShrink: 0,
+    visibility: 'hidden',
+  },
+  checkSelected: {
+    visibility: 'visible',
+  },
+  checkDisabled: {
+    visibility: 'hidden',
+  },
+
+  optionLabel: {
+    overflow: 'hidden',
+    color: colors.text,
+    fontSize: 14,
+    fontWeight: 400,
+    lineHeight: '20px',
+    textOverflow: 'ellipsis',
+    whiteSpace: 'nowrap',
+    minWidth: 0,
+  },
+  optionLabelSelected: {
+    fontWeight: 600,
+  },
+  optionLabelDisabled: {
+    color: colors.textDisabled,
+  },
+});
+
+const fieldSizes = stylex.create({
+  medium: { borderRadius: 8, height: 40 },
+  small: { borderRadius: 6, height: 32 },
+});
+const inputSizes = stylex.create({
+  medium: { paddingInlineStart: 12 },
+  small: { paddingInlineStart: 10 },
+});
+const buttonSizes = stylex.create({
+  medium: { borderRadius: 6, height: 32, width: 32 },
+  small: { borderRadius: 4, height: 24, width: 24 },
+});
+const popoverSizes = stylex.create({
+  medium: { borderRadius: 10 },
+  small: { borderRadius: 8 },
+});
+const optionSizes = stylex.create({
+  medium: { borderRadius: 6, height: 32 },
+  small: { borderRadius: 4, height: 28 },
+});
+
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with StyleX.
  *
- * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * Customize it with `styles` (StyleX styles per part and state) and `theme`
+ * (a `stylex.createTheme()` of the color tokens).
  */
 export function ComboBox({
   items,
@@ -44,35 +395,205 @@
   description,
   errorMessage,
   size = 'medium',
+  styles: custom = {},
+  theme,
   ...props
 }: ComboBoxProps) {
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
+    <AriaComboBox
+      {...props}
+      items={items}
+      data-part="root"
+      data-size={size}
+      {...sx<{ isDisabled: boolean; isInvalid: boolean }>(
+        ({ isDisabled, isInvalid }) => [
+          theme,
+          styles.root,
+          custom.root,
+          isInvalid && custom.rootInvalid,
+          isDisabled && custom.rootDisabled,
+        ],
       )}
-      <Popover data-part="popover" data-size={size} offset={4} maxHeight={280}>
-        <ListBox data-part="listbox">
-          {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
-            </ListBoxItem>
+    >
+      {({ isOpen, isDisabled, isInvalid }) => (
+        <>
+          <Label
+            data-part="label"
+            {...stylex.props(
+              styles.label,
+              custom.label,
+              isDisabled && [styles.labelDisabled, custom.labelDisabled],
+            )}
+          >
+            {label}
+          </Label>
+          <Group
+            data-part="field"
+            {...sx<{ isHovered: boolean; isFocusWithin: boolean }>(
+              ({ isHovered, isFocusWithin }) => [
+                styles.field,
+                fieldSizes[size],
+                custom.field,
+                isHovered && [styles.fieldHovered, custom.fieldHovered],
+                isFocusWithin && [styles.fieldFocused, custom.fieldFocused],
+                isInvalid && [styles.fieldInvalid, custom.fieldInvalid],
+                isInvalid &&
+                  isFocusWithin && [
+                    styles.fieldInvalidFocused,
+                    custom.fieldInvalidFocused,
+                  ],
+                isDisabled && [styles.fieldDisabled, custom.fieldDisabled],
+              ],
+            )}
+          >
+            <Input
+              data-part="input"
+              placeholder={placeholder}
+              {...stylex.props(
+                styles.input,
+                inputSizes[size],
+                custom.input,
+                isDisabled && [styles.inputDisabled, custom.inputDisabled],
+              )}
+            />
+            <Button
+              data-part="button"
+              {...sx<{ isHovered: boolean; isPressed: boolean }>(
+                ({ isHovered, isPressed }) => [
+                  styles.button,
+                  buttonSizes[size],
+                  custom.button,
+                  isHovered && [styles.buttonHovered, custom.buttonHovered],
+                  isPressed && [styles.buttonPressed, custom.buttonPressed],
+                  isDisabled && [styles.buttonDisabled, custom.buttonDisabled],
+                ],
+              )}
+            >
+              <ChevronIcon
+                data-part="icon"
+                {...stylex.props(
+                  styles.icon,
+                  custom.icon,
+                  isOpen && [styles.iconOpen, custom.iconOpen],
+                  isDisabled && [styles.iconDisabled, custom.iconDisabled],
+                )}
+              />
+            </Button>
+          </Group>
+          {description && (
+            <Text
+              slot="description"
+              data-part="description"
+              {...stylex.props(styles.description, custom.description)}
+            >
+              {description}
+            </Text>
           )}
-        </ListBox>
-      </Popover>
+          {errorMessage && (
+            <FieldError
+              data-part="error"
+              {...stylex.props(styles.error, custom.error)}
+            >
+              {errorMessage}
+            </FieldError>
+          )}
+          <Popover
+            data-part="popover"
+            data-size={size}
+            offset={4}
+            maxHeight={280}
+            {...sx<{
+              placement: string | null;
+              isEntering: boolean;
+              isExiting: boolean;
+            }>(({ placement, isEntering, isExiting }) => [
+              theme,
+              styles.popover,
+              popoverSizes[size],
+              custom.popover,
+              isEntering && [
+                styles.popoverEntering,
+                placement === 'top' && styles.popoverEnteringTop,
+                custom.popoverEntering,
+              ],
+              isExiting && [
+                styles.popoverExiting,
+                placement === 'top' && styles.popoverExitingTop,
+                custom.popoverExiting,
+              ],
+            ])}
+          >
+            <ListBox
+              data-part="listbox"
+              {...stylex.props(styles.listbox, custom.listbox)}
+            >
+              {(item: ComboBoxItem) => (
+                <ListBoxItem
+                  id={item.id}
+                  textValue={item.name}
+                  data-part="option"
+                  {...sx<{
+                    isFocused: boolean;
+                    isHovered: boolean;
+                    isSelected: boolean;
+                    isDisabled: boolean;
+                  }>(({ isFocused, isHovered, isSelected, isDisabled }) => [
+                    styles.option,
+                    optionSizes[size],
+                    custom.option,
+                    (isFocused || isHovered) && [
+                      styles.optionFocused,
+                      custom.optionFocused,
+                    ],
+                    isSelected && custom.optionSelected,
+                    isDisabled && [
+                      styles.optionDisabled,
+                      custom.optionDisabled,
+                    ],
+                  ])}
+                >
+                  {({ isSelected, isDisabled: isOptionDisabled }) => (
+                    <>
+                      <CheckIcon
+                        data-part="check"
+                        {...stylex.props(
+                          styles.check,
+                          custom.check,
+                          isSelected && [
+                            styles.checkSelected,
+                            custom.checkSelected,
+                          ],
+                          isOptionDisabled && [
+                            styles.checkDisabled,
+                            custom.checkDisabled,
+                          ],
+                        )}
+                      />
+                      <span
+                        data-part="option-label"
+                        {...stylex.props(
+                          styles.optionLabel,
+                          custom.optionLabel,
+                          isSelected && [
+                            styles.optionLabelSelected,
+                            custom.optionLabelSelected,
+                          ],
+                          isOptionDisabled && [
+                            styles.optionLabelDisabled,
+                            custom.optionLabelDisabled,
+                          ],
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
