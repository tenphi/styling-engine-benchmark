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

```md
The ComboBox is now styled with StyleX in `src/ComboBox.tsx`. `pnpm typecheck`, `pnpm lint` and `pnpm build` pass with no warnings, and `pnpm screenshot` saved `page.png`, `open.png` and `open-custom.png`. The open lists in both screenshots look as the spec describes. Only `src/ComboBox.tsx` changed.

**How a user customizes it**

- **Styles for any part:** pass `styles`, an object keyed by part name (`root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check`, `optionLabel`). Each value is a StyleX style, applied after the built-in one, so it wins the properties it sets.
- **One state:** use the pseudo-class keys inside the property, e.g. `styles={{ field: stylex.create({ f: { borderColor: { default: colors.border, ':hover': colors.accent } } }).f }}`. StyleX replaces a whole property, so the user must give the full value for that property, including the states they want kept.
- **Color tokens for one ComboBox:** `stylex.createTheme(colors, {...})`, passed to both `styles.root` and `styles.popover`. The popover is rendered outside the root, so it needs the theme too.

**Design choices**

- Hover uses CSS `:hover` in the base style, so a user's `:hover` key works. Focus, invalid, disabled, pressed, selected, open, and popover placement/animation come from React Aria render props, and each element gets one `stylex.props()` call so the spec's precedence holds.
- No look-switch props were added. `isRounded`-style flags were not needed.

**Limits to know about**

- I checked the states visually only in the screenshots. I did not test hover, focus, invalid, or custom-theme behavior interactively, and I did not test the animations.
- The root's `className` prop from the caller is now overwritten by the component's own class. Use `styles.root` instead.
- Nothing is committed.
```

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `src/ComboBox.tsx` (changed)

```tsx
  1  import { useContext } from 'react';
  2  import * as stylex from '@stylexjs/stylex';
  3  import type { StyleXStyles } from '@stylexjs/stylex';
  4  import {
  5    Button,
  6    ComboBox as AriaComboBox,
  7    ComboBoxStateContext,
  8    FieldError,
  9    Group,
 10    Input,
 11    Label,
 12    ListBox,
 13    ListBoxItem,
 14    Popover,
 15    Text,
 16  } from 'react-aria-components';
 17  import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 18  
 19  import { CheckIcon, ChevronIcon } from './icons';
 20  import { colors } from './tokens.stylex';
 21  
 22  export interface ComboBoxItem {
 23    id: string;
 24    name: string;
 25  }
 26  
 27  /** The parts of the ComboBox that take styles, named as in `SPEC.md`. */
 28  export type ComboBoxPart =
 29    | 'root'
 30    | 'label'
 31    | 'field'
 32    | 'input'
 33    | 'button'
 34    | 'icon'
 35    | 'description'
 36    | 'error'
 37    | 'popover'
 38    | 'listbox'
 39    | 'option'
 40    | 'check'
 41    | 'optionLabel';
 42  
 43  /**
 44   * StyleX styles for each part, by part name (`optionLabel` is the option's
 45   * `option-label`). Each one is applied after the ComboBox's own styles, so it
 46   * wins the properties it sets. A color token can be changed for one ComboBox
 47   * with `stylex.createTheme(colors, {...})`, passed to both `root` and `popover`
 48   * because the popover is rendered outside the root.
 49   */
 50  export type ComboBoxStyles = Partial<Record<ComboBoxPart, StyleXStyles>>;
 51  
 52  export interface ComboBoxProps extends Omit<
 53    AriaComboBoxProps<ComboBoxItem>,
 54    'children' | 'items'
 55  > {
 56    items: ComboBoxItem[];
 57    label: string;
 58    placeholder?: string;
 59    description?: string;
 60    errorMessage?: string;
 61    size?: 'small' | 'medium';
 62    styles?: ComboBoxStyles;
 63  }
 64  
 65  const popoverFadeInDown = stylex.keyframes({
 66    from: { opacity: 0, transform: 'translateY(-4px)' },
 67    to: { opacity: 1, transform: 'translateY(0)' },
 68  });
 69  
 70  const popoverFadeInUp = stylex.keyframes({
 71    from: { opacity: 0, transform: 'translateY(4px)' },
 72    to: { opacity: 1, transform: 'translateY(0)' },
 73  });
 74  
 75  const popoverFadeOutUp = stylex.keyframes({
 76    from: { opacity: 1, transform: 'translateY(0)' },
 77    to: { opacity: 0, transform: 'translateY(-4px)' },
 78  });
 79  
 80  const popoverFadeOutDown = stylex.keyframes({
 81    from: { opacity: 1, transform: 'translateY(0)' },
 82    to: { opacity: 0, transform: 'translateY(4px)' },
 83  });
 84  
 85  const styles = stylex.create({
 86    root: {
 87      gap: 6,
 88      display: 'flex',
 89      flexDirection: 'column',
 90      width: 240,
 91    },
 92    label: {
 93      color: colors.text,
 94      fontSize: 12,
 95      fontWeight: 600,
 96      lineHeight: '16px',
 97    },
 98    labelDisabled: {
 99      color: colors.textDisabled,
100    },
101    field: {
102      borderColor: {
103        default: colors.border,
104        ':hover': colors.borderStrong,
105      },
106      borderStyle: 'solid',
107      borderWidth: 1,
108      gap: 4,
109      alignItems: 'center',
110      backgroundColor: colors.field,
111      boxSizing: 'border-box',
112      display: 'flex',
113      outlineStyle: 'none',
114      transitionDuration: '150ms',
115      transitionProperty: {
116        default: 'border-color, outline-color',
117        '@media (prefers-reduced-motion: reduce)': 'none',
118      },
119      transitionTimingFunction: 'ease-out',
120      paddingRight: 4,
121      width: '100%',
122    },
123    // Focused, invalid and disabled replace the hover border of the field.
124    fieldFocused: {
125      borderColor: colors.accent,
126      outlineColor: colors.focus,
127      outlineOffset: 0,
128      outlineStyle: 'solid',
129      outlineWidth: 2,
130    },
131    fieldInvalid: {
132      borderColor: colors.danger,
133    },
134    fieldInvalidFocused: {
135      borderColor: colors.danger,
136      outlineColor: colors.dangerFocus,
137      outlineOffset: 0,
138      outlineStyle: 'solid',
139      outlineWidth: 2,
140    },
141    fieldDisabled: {
142      borderColor: colors.border,
143      backgroundColor: colors.fieldDisabled,
144      outlineStyle: 'none',
145    },
146    input: {
147      margin: 0,
148      padding: 0,
149      borderStyle: 'none',
150      backgroundColor: 'transparent',
151      color: colors.text,
152      flexGrow: 1,
153      fontSize: 14,
154      fontWeight: 400,
155      lineHeight: '20px',
156      outlineStyle: 'none',
157      minWidth: 0,
158      '::placeholder': {
159        color: colors.textSoft,
160      },
161    },
162    inputDisabled: {
163      color: colors.textDisabled,
164      '::placeholder': {
165        color: colors.textDisabled,
166      },
167    },
168    button: {
169      padding: 0,
170      borderStyle: 'none',
171      alignItems: 'center',
172      backgroundColor: {
173        default: 'transparent',
174        ':hover': colors.hover,
175      },
176      display: 'flex',
177      flexShrink: 0,
178      justifyContent: 'center',
179      transitionDuration: '150ms',
180      transitionProperty: {
181        default: 'background-color',
182        '@media (prefers-reduced-motion: reduce)': 'none',
183      },
184      transitionTimingFunction: 'ease-out',
185    },
186    buttonPressed: {
187      backgroundColor: colors.pressed,
188    },
189    buttonDisabled: {
190      backgroundColor: 'transparent',
191    },
192    icon: {
193      color: colors.textSoft,
194      flexShrink: 0,
195      transitionDuration: '150ms',
196      transitionProperty: {
197        default: 'transform',
198        '@media (prefers-reduced-motion: reduce)': 'none',
199      },
200      transitionTimingFunction: 'ease-out',
201    },
202    iconOpen: {
203      transform: 'rotate(180deg)',
204    },
205    iconDisabled: {
206      color: colors.textDisabled,
207    },
208    description: {
209      color: colors.textSoft,
210      fontSize: 12,
211      fontWeight: 400,
212      lineHeight: '16px',
213    },
214    error: {
215      color: colors.dangerText,
216      fontSize: 12,
217      fontWeight: 400,
218      lineHeight: '16px',
219    },
220    popover: {
221      padding: 4,
222      borderColor: colors.border,
223      borderStyle: 'solid',
224      borderWidth: 1,
225      backgroundColor: colors.popover,
226      boxShadow: `0px 8px 24px 0px ${colors.shadow}`,
227      boxSizing: 'border-box',
228      overflowY: 'auto',
229      width: 'var(--trigger-width)',
230    },
231    popoverEnterDown: {
232      animationDuration: '150ms',
233      animationName: {
234        default: popoverFadeInDown,
235        '@media (prefers-reduced-motion: reduce)': null,
236      },
237      animationTimingFunction: 'ease-out',
238    },
239    popoverEnterUp: {
240      animationDuration: '150ms',
241      animationName: {
242        default: popoverFadeInUp,
243        '@media (prefers-reduced-motion: reduce)': null,
244      },
245      animationTimingFunction: 'ease-out',
246    },
247    popoverExitUp: {
248      animationDuration: '100ms',
249      animationName: {
250        default: popoverFadeOutUp,
251        '@media (prefers-reduced-motion: reduce)': null,
252      },
253      animationTimingFunction: 'ease-in',
254    },
255    popoverExitDown: {
256      animationDuration: '100ms',
257      animationName: {
258        default: popoverFadeOutDown,
259        '@media (prefers-reduced-motion: reduce)': null,
260      },
261      animationTimingFunction: 'ease-in',
262    },
263    listbox: {
264      outlineStyle: 'none',
265    },
266    option: {
267      gap: 8,
268      alignItems: 'center',
269      backgroundColor: {
270        default: 'transparent',
271        ':hover': colors.hover,
272      },
273      display: 'flex',
274      paddingLeft: 8,
275      width: '100%',
276    },
277    optionFocused: {
278      backgroundColor: colors.hover,
279    },
280    optionDisabled: {
281      backgroundColor: 'transparent',
282    },
283    check: {
284      color: colors.textSoft,
285      flexShrink: 0,
286    },
287    checkSelected: {
288      color: colors.accent,
289    },
290    checkHidden: {
291      visibility: 'hidden',
292    },
293    optionLabel: {
294      color: colors.text,
295      flexGrow: 1,
296      fontSize: 14,
297      fontWeight: 400,
298      lineHeight: '20px',
299      minWidth: 0,
300    },
301    optionLabelSelected: {
302      fontWeight: 600,
303    },
304    optionLabelDisabled: {
305      color: colors.textDisabled,
306    },
307    // The sizes: `medium` is the default, `small` the other.
308    fieldMedium: {
309      borderRadius: 8,
310      height: 40,
311      paddingLeft: 12,
312    },
313    fieldSmall: {
314      borderRadius: 6,
315      height: 32,
316      paddingLeft: 10,
317    },
318    buttonMedium: {
319      borderRadius: 6,
320      height: 32,
321      width: 32,
322    },
323    buttonSmall: {
324      borderRadius: 4,
325      height: 24,
326      width: 24,
327    },
328    popoverMedium: {
329      borderRadius: 10,
330    },
331    popoverSmall: {
332      borderRadius: 8,
333    },
334    optionMedium: {
335      borderRadius: 6,
336      height: 32,
337    },
338    optionSmall: {
339      borderRadius: 4,
340      height: 28,
341    },
342  });
343  
344  function cx(...list: Array<StyleXStyles | false | null | undefined>): string {
345    return stylex.props(...list).className ?? '';
346  }
347  
348  function fieldState(
349    isDisabled: boolean,
350    isInvalid: boolean,
351    isFocused: boolean,
352  ): StyleXStyles | null {
353    if (isDisabled) return styles.fieldDisabled;
354    if (isInvalid && isFocused) return styles.fieldInvalidFocused;
355    if (isInvalid) return styles.fieldInvalid;
356    if (isFocused) return styles.fieldFocused;
357    return null;
358  }
359  
360  function popoverMotion(
361    placement: string | null,
362    isEntering: boolean,
363    isExiting: boolean,
364  ): StyleXStyles | null {
365    const top = placement === 'top';
366    if (isExiting) {
367      return top ? styles.popoverExitDown : styles.popoverExitUp;
368    }
369    if (isEntering) {
370      return top ? styles.popoverEnterUp : styles.popoverEnterDown;
371    }
372    return null;
373  }
374  
375  /** The chevron: turned while the list is open, muted when disabled. */
376  function ChevronButtonIcon({
377    isDisabled,
378    icon,
379  }: {
380    isDisabled: boolean;
381    icon?: StyleXStyles;
382  }) {
383    const state = useContext(ComboBoxStateContext);
384    return (
385      <ChevronIcon
386        data-part="icon"
387        {...stylex.props(
388          styles.icon,
389          state?.isOpen && styles.iconOpen,
390          isDisabled && styles.iconDisabled,
391          icon,
392        )}
393      />
394    );
395  }
396  
397  /**
398   * A ComboBox built on React Aria Components and styled with StyleX.
399   *
400   * Every part carries a `data-part` attribute, and the root and the popover a
401   * `data-size` attribute. Keep the `data-part` attributes on the same elements.
402   */
403  export function ComboBox({
404    items,
405    label,
406    placeholder,
407    description,
408    errorMessage,
409    size = 'medium',
410    styles: customStyles,
411    ...props
412  }: ComboBoxProps) {
413    const isSmall = size === 'small';
414    const isDisabled = props.isDisabled ?? false;
415    return (
416      <AriaComboBox
417        {...props}
418        items={items}
419        data-part="root"
420        data-size={size}
421        className={cx(styles.root, customStyles?.root)}
422      >
423        <Label
424          data-part="label"
425          className={cx(
426            styles.label,
427            isDisabled && styles.labelDisabled,
428            customStyles?.label,
429          )}
430        >
431          {label}
432        </Label>
433        <Group
434          data-part="field"
435          className={({ isDisabled, isInvalid, isFocusWithin }) =>
436            cx(
437              styles.field,
438              isSmall ? styles.fieldSmall : styles.fieldMedium,
439              fieldState(isDisabled, isInvalid, isFocusWithin),
440              customStyles?.field,
441            )
442          }
443        >
444          <Input
445            data-part="input"
446            placeholder={placeholder}
447            className={({ isDisabled }) =>
448              cx(
449                styles.input,
450                isDisabled && styles.inputDisabled,
451                customStyles?.input,
452              )
453            }
454          />
455          <Button
456            data-part="button"
457            className={({ isDisabled, isPressed }) =>
458              cx(
459                styles.button,
460                isSmall ? styles.buttonSmall : styles.buttonMedium,
461                isDisabled
462                  ? styles.buttonDisabled
463                  : isPressed && styles.buttonPressed,
464                customStyles?.button,
465              )
466            }
467          >
468            {({ isDisabled }) => (
469              <ChevronButtonIcon
470                isDisabled={isDisabled}
471                icon={customStyles?.icon}
472              />
473            )}
474          </Button>
475        </Group>
476        {description && (
477          <Text
478            slot="description"
479            data-part="description"
480            className={cx(styles.description, customStyles?.description)}
481          >
482            {description}
483          </Text>
484        )}
485        {errorMessage && (
486          <FieldError
487            data-part="error"
488            className={cx(styles.error, customStyles?.error)}
489          >
490            {errorMessage}
491          </FieldError>
492        )}
493        <Popover
494          data-part="popover"
495          data-size={size}
496          offset={4}
497          maxHeight={280}
498          className={({ placement, isEntering, isExiting }) =>
499            cx(
500              styles.popover,
501              isSmall ? styles.popoverSmall : styles.popoverMedium,
502              popoverMotion(placement, isEntering, isExiting),
503              customStyles?.popover,
504            )
505          }
506        >
507          <ListBox
508            data-part="listbox"
509            className={cx(styles.listbox, customStyles?.listbox)}
510          >
511            {(item: ComboBoxItem) => (
512              <ListBoxItem
513                id={item.id}
514                textValue={item.name}
515                data-part="option"
516                className={({ isFocused, isDisabled }) =>
517                  cx(
518                    styles.option,
519                    isSmall ? styles.optionSmall : styles.optionMedium,
520                    isFocused && styles.optionFocused,
521                    isDisabled && styles.optionDisabled,
522                    customStyles?.option,
523                  )
524                }
525              >
526                {({ isSelected, isDisabled }) => (
527                  <>
528                    <CheckIcon
529                      data-part="check"
530                      className={cx(
531                        styles.check,
532                        isSelected && !isDisabled
533                          ? styles.checkSelected
534                          : styles.checkHidden,
535                        customStyles?.check,
536                      )}
537                    />
538                    <span
539                      data-part="option-label"
540                      className={cx(
541                        styles.optionLabel,
542                        isSelected && styles.optionLabelSelected,
543                        isDisabled && styles.optionLabelDisabled,
544                        customStyles?.optionLabel,
545                      )}
546                    >
547                      {item.name}
548                    </span>
549                  </>
550                )}
551              </ListBoxItem>
552            )}
553          </ListBox>
554        </Popover>
555      </AriaComboBox>
556    );
557  }
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -1,6 +1,10 @@
+import { useContext } from 'react';
+import * as stylex from '@stylexjs/stylex';
+import type { StyleXStyles } from '@stylexjs/stylex';
 import {
   Button,
   ComboBox as AriaComboBox,
+  ComboBoxStateContext,
   FieldError,
   Group,
   Input,
@@ -13,12 +17,38 @@
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 
 import { CheckIcon, ChevronIcon } from './icons';
+import { colors } from './tokens.stylex';
 
 export interface ComboBoxItem {
   id: string;
   name: string;
 }
 
+/** The parts of the ComboBox that take styles, named as in `SPEC.md`. */
+export type ComboBoxPart =
+  | 'root'
+  | 'label'
+  | 'field'
+  | 'input'
+  | 'button'
+  | 'icon'
+  | 'description'
+  | 'error'
+  | 'popover'
+  | 'listbox'
+  | 'option'
+  | 'check'
+  | 'optionLabel';
+
+/**
+ * StyleX styles for each part, by part name (`optionLabel` is the option's
+ * `option-label`). Each one is applied after the ComboBox's own styles, so it
+ * wins the properties it sets. A color token can be changed for one ComboBox
+ * with `stylex.createTheme(colors, {...})`, passed to both `root` and `popover`
+ * because the popover is rendered outside the root.
+ */
+export type ComboBoxStyles = Partial<Record<ComboBoxPart, StyleXStyles>>;
+
 export interface ComboBoxProps extends Omit<
   AriaComboBoxProps<ComboBoxItem>,
   'children' | 'items'
@@ -29,10 +59,343 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  styles?: ComboBoxStyles;
+}
+
+const popoverFadeInDown = stylex.keyframes({
+  from: { opacity: 0, transform: 'translateY(-4px)' },
+  to: { opacity: 1, transform: 'translateY(0)' },
+});
+
+const popoverFadeInUp = stylex.keyframes({
+  from: { opacity: 0, transform: 'translateY(4px)' },
+  to: { opacity: 1, transform: 'translateY(0)' },
+});
+
+const popoverFadeOutUp = stylex.keyframes({
+  from: { opacity: 1, transform: 'translateY(0)' },
+  to: { opacity: 0, transform: 'translateY(-4px)' },
+});
+
+const popoverFadeOutDown = stylex.keyframes({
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
+  label: {
+    color: colors.text,
+    fontSize: 12,
+    fontWeight: 600,
+    lineHeight: '16px',
+  },
+  labelDisabled: {
+    color: colors.textDisabled,
+  },
+  field: {
+    borderColor: {
+      default: colors.border,
+      ':hover': colors.borderStrong,
+    },
+    borderStyle: 'solid',
+    borderWidth: 1,
+    gap: 4,
+    alignItems: 'center',
+    backgroundColor: colors.field,
+    boxSizing: 'border-box',
+    display: 'flex',
+    outlineStyle: 'none',
+    transitionDuration: '150ms',
+    transitionProperty: {
+      default: 'border-color, outline-color',
+      '@media (prefers-reduced-motion: reduce)': 'none',
+    },
+    transitionTimingFunction: 'ease-out',
+    paddingRight: 4,
+    width: '100%',
+  },
+  // Focused, invalid and disabled replace the hover border of the field.
+  fieldFocused: {
+    borderColor: colors.accent,
+    outlineColor: colors.focus,
+    outlineOffset: 0,
+    outlineStyle: 'solid',
+    outlineWidth: 2,
+  },
+  fieldInvalid: {
+    borderColor: colors.danger,
+  },
+  fieldInvalidFocused: {
+    borderColor: colors.danger,
+    outlineColor: colors.dangerFocus,
+    outlineOffset: 0,
+    outlineStyle: 'solid',
+    outlineWidth: 2,
+  },
+  fieldDisabled: {
+    borderColor: colors.border,
+    backgroundColor: colors.fieldDisabled,
+    outlineStyle: 'none',
+  },
+  input: {
+    margin: 0,
+    padding: 0,
+    borderStyle: 'none',
+    backgroundColor: 'transparent',
+    color: colors.text,
+    flexGrow: 1,
+    fontSize: 14,
+    fontWeight: 400,
+    lineHeight: '20px',
+    outlineStyle: 'none',
+    minWidth: 0,
+    '::placeholder': {
+      color: colors.textSoft,
+    },
+  },
+  inputDisabled: {
+    color: colors.textDisabled,
+    '::placeholder': {
+      color: colors.textDisabled,
+    },
+  },
+  button: {
+    padding: 0,
+    borderStyle: 'none',
+    alignItems: 'center',
+    backgroundColor: {
+      default: 'transparent',
+      ':hover': colors.hover,
+    },
+    display: 'flex',
+    flexShrink: 0,
+    justifyContent: 'center',
+    transitionDuration: '150ms',
+    transitionProperty: {
+      default: 'background-color',
+      '@media (prefers-reduced-motion: reduce)': 'none',
+    },
+    transitionTimingFunction: 'ease-out',
+  },
+  buttonPressed: {
+    backgroundColor: colors.pressed,
+  },
+  buttonDisabled: {
+    backgroundColor: 'transparent',
+  },
+  icon: {
+    color: colors.textSoft,
+    flexShrink: 0,
+    transitionDuration: '150ms',
+    transitionProperty: {
+      default: 'transform',
+      '@media (prefers-reduced-motion: reduce)': 'none',
+    },
+    transitionTimingFunction: 'ease-out',
+  },
+  iconOpen: {
+    transform: 'rotate(180deg)',
+  },
+  iconDisabled: {
+    color: colors.textDisabled,
+  },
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
+  popover: {
+    padding: 4,
+    borderColor: colors.border,
+    borderStyle: 'solid',
+    borderWidth: 1,
+    backgroundColor: colors.popover,
+    boxShadow: `0px 8px 24px 0px ${colors.shadow}`,
+    boxSizing: 'border-box',
+    overflowY: 'auto',
+    width: 'var(--trigger-width)',
+  },
+  popoverEnterDown: {
+    animationDuration: '150ms',
+    animationName: {
+      default: popoverFadeInDown,
+      '@media (prefers-reduced-motion: reduce)': null,
+    },
+    animationTimingFunction: 'ease-out',
+  },
+  popoverEnterUp: {
+    animationDuration: '150ms',
+    animationName: {
+      default: popoverFadeInUp,
+      '@media (prefers-reduced-motion: reduce)': null,
+    },
+    animationTimingFunction: 'ease-out',
+  },
+  popoverExitUp: {
+    animationDuration: '100ms',
+    animationName: {
+      default: popoverFadeOutUp,
+      '@media (prefers-reduced-motion: reduce)': null,
+    },
+    animationTimingFunction: 'ease-in',
+  },
+  popoverExitDown: {
+    animationDuration: '100ms',
+    animationName: {
+      default: popoverFadeOutDown,
+      '@media (prefers-reduced-motion: reduce)': null,
+    },
+    animationTimingFunction: 'ease-in',
+  },
+  listbox: {
+    outlineStyle: 'none',
+  },
+  option: {
+    gap: 8,
+    alignItems: 'center',
+    backgroundColor: {
+      default: 'transparent',
+      ':hover': colors.hover,
+    },
+    display: 'flex',
+    paddingLeft: 8,
+    width: '100%',
+  },
+  optionFocused: {
+    backgroundColor: colors.hover,
+  },
+  optionDisabled: {
+    backgroundColor: 'transparent',
+  },
+  check: {
+    color: colors.textSoft,
+    flexShrink: 0,
+  },
+  checkSelected: {
+    color: colors.accent,
+  },
+  checkHidden: {
+    visibility: 'hidden',
+  },
+  optionLabel: {
+    color: colors.text,
+    flexGrow: 1,
+    fontSize: 14,
+    fontWeight: 400,
+    lineHeight: '20px',
+    minWidth: 0,
+  },
+  optionLabelSelected: {
+    fontWeight: 600,
+  },
+  optionLabelDisabled: {
+    color: colors.textDisabled,
+  },
+  // The sizes: `medium` is the default, `small` the other.
+  fieldMedium: {
+    borderRadius: 8,
+    height: 40,
+    paddingLeft: 12,
+  },
+  fieldSmall: {
+    borderRadius: 6,
+    height: 32,
+    paddingLeft: 10,
+  },
+  buttonMedium: {
+    borderRadius: 6,
+    height: 32,
+    width: 32,
+  },
+  buttonSmall: {
+    borderRadius: 4,
+    height: 24,
+    width: 24,
+  },
+  popoverMedium: {
+    borderRadius: 10,
+  },
+  popoverSmall: {
+    borderRadius: 8,
+  },
+  optionMedium: {
+    borderRadius: 6,
+    height: 32,
+  },
+  optionSmall: {
+    borderRadius: 4,
+    height: 28,
+  },
+});
+
+function cx(...list: Array<StyleXStyles | false | null | undefined>): string {
+  return stylex.props(...list).className ?? '';
+}
+
+function fieldState(
+  isDisabled: boolean,
+  isInvalid: boolean,
+  isFocused: boolean,
+): StyleXStyles | null {
+  if (isDisabled) return styles.fieldDisabled;
+  if (isInvalid && isFocused) return styles.fieldInvalidFocused;
+  if (isInvalid) return styles.fieldInvalid;
+  if (isFocused) return styles.fieldFocused;
+  return null;
+}
+
+function popoverMotion(
+  placement: string | null,
+  isEntering: boolean,
+  isExiting: boolean,
+): StyleXStyles | null {
+  const top = placement === 'top';
+  if (isExiting) {
+    return top ? styles.popoverExitDown : styles.popoverExitUp;
+  }
+  if (isEntering) {
+    return top ? styles.popoverEnterUp : styles.popoverEnterDown;
+  }
+  return null;
+}
+
+/** The chevron: turned while the list is open, muted when disabled. */
+function ChevronButtonIcon({
+  isDisabled,
+  icon,
+}: {
+  isDisabled: boolean;
+  icon?: StyleXStyles;
+}) {
+  const state = useContext(ComboBoxStateContext);
+  return (
+    <ChevronIcon
+      data-part="icon"
+      {...stylex.props(
+        styles.icon,
+        state?.isOpen && styles.iconOpen,
+        isDisabled && styles.iconDisabled,
+        icon,
+      )}
+    />
+  );
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components and styled with StyleX.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
  * `data-size` attribute. Keep the `data-part` attributes on the same elements.
@@ -44,31 +407,147 @@
   description,
   errorMessage,
   size = 'medium',
+  styles: customStyles,
   ...props
 }: ComboBoxProps) {
+  const isSmall = size === 'small';
+  const isDisabled = props.isDisabled ?? false;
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
+      data-part="root"
+      data-size={size}
+      className={cx(styles.root, customStyles?.root)}
+    >
+      <Label
+        data-part="label"
+        className={cx(
+          styles.label,
+          isDisabled && styles.labelDisabled,
+          customStyles?.label,
+        )}
+      >
+        {label}
+      </Label>
+      <Group
+        data-part="field"
+        className={({ isDisabled, isInvalid, isFocusWithin }) =>
+          cx(
+            styles.field,
+            isSmall ? styles.fieldSmall : styles.fieldMedium,
+            fieldState(isDisabled, isInvalid, isFocusWithin),
+            customStyles?.field,
+          )
+        }
+      >
+        <Input
+          data-part="input"
+          placeholder={placeholder}
+          className={({ isDisabled }) =>
+            cx(
+              styles.input,
+              isDisabled && styles.inputDisabled,
+              customStyles?.input,
+            )
+          }
+        />
+        <Button
+          data-part="button"
+          className={({ isDisabled, isPressed }) =>
+            cx(
+              styles.button,
+              isSmall ? styles.buttonSmall : styles.buttonMedium,
+              isDisabled
+                ? styles.buttonDisabled
+                : isPressed && styles.buttonPressed,
+              customStyles?.button,
+            )
+          }
+        >
+          {({ isDisabled }) => (
+            <ChevronButtonIcon
+              isDisabled={isDisabled}
+              icon={customStyles?.icon}
+            />
+          )}
         </Button>
       </Group>
       {description && (
-        <Text slot="description" data-part="description">
+        <Text
+          slot="description"
+          data-part="description"
+          className={cx(styles.description, customStyles?.description)}
+        >
           {description}
         </Text>
       )}
       {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
+        <FieldError
+          data-part="error"
+          className={cx(styles.error, customStyles?.error)}
+        >
+          {errorMessage}
+        </FieldError>
       )}
-      <Popover data-part="popover" data-size={size} offset={4} maxHeight={280}>
-        <ListBox data-part="listbox">
+      <Popover
+        data-part="popover"
+        data-size={size}
+        offset={4}
+        maxHeight={280}
+        className={({ placement, isEntering, isExiting }) =>
+          cx(
+            styles.popover,
+            isSmall ? styles.popoverSmall : styles.popoverMedium,
+            popoverMotion(placement, isEntering, isExiting),
+            customStyles?.popover,
+          )
+        }
+      >
+        <ListBox
+          data-part="listbox"
+          className={cx(styles.listbox, customStyles?.listbox)}
+        >
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
+            <ListBoxItem
+              id={item.id}
+              textValue={item.name}
+              data-part="option"
+              className={({ isFocused, isDisabled }) =>
+                cx(
+                  styles.option,
+                  isSmall ? styles.optionSmall : styles.optionMedium,
+                  isFocused && styles.optionFocused,
+                  isDisabled && styles.optionDisabled,
+                  customStyles?.option,
+                )
+              }
+            >
+              {({ isSelected, isDisabled }) => (
+                <>
+                  <CheckIcon
+                    data-part="check"
+                    className={cx(
+                      styles.check,
+                      isSelected && !isDisabled
+                        ? styles.checkSelected
+                        : styles.checkHidden,
+                      customStyles?.check,
+                    )}
+                  />
+                  <span
+                    data-part="option-label"
+                    className={cx(
+                      styles.optionLabel,
+                      isSelected && styles.optionLabelSelected,
+                      isDisabled && styles.optionLabelDisabled,
+                      customStyles?.optionLabel,
+                    )}
+                  >
+                    {item.name}
+                  </span>
+                </>
+              )}
             </ListBoxItem>
           )}
         </ListBox>
```
