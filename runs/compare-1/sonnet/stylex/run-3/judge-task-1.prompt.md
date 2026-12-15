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
The ComboBox in `src/ComboBox.tsx` is now styled with StyleX to match `SPEC.md`. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass. The screenshots show the field, the popover and the checkmark as the spec describes.

I haven't checked these in a browser or with a test:
- the open and close animations
- the opens-above case, `flip`
- the field's combined hover, invalid, focused and disabled states, and the reduced-motion behavior

The `data-part` attributes, `offset`, `maxHeight` and the existing props are unchanged. I only edited `src/ComboBox.tsx`.

**How a user customizes it**

- **`styles` prop:** an object of StyleX styles (made with `stylex.create`), one key per part, merged after the component's own styles so they win.
  - Part keys: `root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check` and `optionLabel`.
  - One-state keys: `fieldHovered`, `fieldFocused`, `fieldInvalid`, `fieldInvalidFocused`, `fieldDisabled`, `buttonHovered`, `buttonPressed`, `buttonDisabled`, `iconOpen`, `optionFocused`, `optionHovered`, `optionSelected`, `optionDisabled`, `popoverEntering`, `popoverExiting` and a few more, such as `labelDisabled` and `checkSelected`. Each one applies only in that state.
  - A state key beats the weaker states. For example, `fieldHovered: { borderColor: 'red' }` changes the hovered border without touching the invalid or disabled ones.
- **`theme` prop:** pass a theme made with `stylex.createTheme(colors, { accent: ..., ... })` from `tokens.stylex`. The component applies it to both the root and the popover. The popover renders outside the root, so a theme on the root alone wouldn't reach it. This changes the color token values for that one ComboBox.

For example:

```tsx
<ComboBox
  styles={{ field: x.field, fieldHovered: x.fieldHover }}
  theme={brandTheme}
/>
```

The component has no props that switch a look on or off.

**Open decision:** the focus ring's outline style switches between `none` and `solid` at once, so only its color transitions. Animating it from `none` isn't possible, and the alternative was a transparent default ring, which would break "none". Say if you'd rather have the transparent ring.
````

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
 15  import * as stylex from '@stylexjs/stylex';
 16  import type { StyleXStyles, Theme } from '@stylexjs/stylex';
 17  
 18  import { CheckIcon, ChevronIcon } from './icons';
 19  import { colors } from './tokens.stylex';
 20  
 21  export interface ComboBoxItem {
 22    id: string;
 23    name: string;
 24  }
 25  
 26  /**
 27   * StyleX styles for the root and for every part. They are merged after the
 28   * component's own styles, so they win. The `*Hovered`, `*Focused`, ... keys
 29   * apply only in that state, and win over the states that are weaker.
 30   */
 31  export interface ComboBoxStyles {
 32    root?: StyleXStyles;
 33    label?: StyleXStyles;
 34    labelDisabled?: StyleXStyles;
 35    field?: StyleXStyles;
 36    fieldHovered?: StyleXStyles;
 37    fieldFocused?: StyleXStyles;
 38    fieldInvalid?: StyleXStyles;
 39    fieldInvalidFocused?: StyleXStyles;
 40    fieldDisabled?: StyleXStyles;
 41    input?: StyleXStyles;
 42    inputDisabled?: StyleXStyles;
 43    button?: StyleXStyles;
 44    buttonHovered?: StyleXStyles;
 45    buttonPressed?: StyleXStyles;
 46    buttonDisabled?: StyleXStyles;
 47    icon?: StyleXStyles;
 48    iconOpen?: StyleXStyles;
 49    iconDisabled?: StyleXStyles;
 50    description?: StyleXStyles;
 51    error?: StyleXStyles;
 52    popover?: StyleXStyles;
 53    popoverEntering?: StyleXStyles;
 54    popoverExiting?: StyleXStyles;
 55    listbox?: StyleXStyles;
 56    option?: StyleXStyles;
 57    optionFocused?: StyleXStyles;
 58    optionHovered?: StyleXStyles;
 59    optionSelected?: StyleXStyles;
 60    optionDisabled?: StyleXStyles;
 61    check?: StyleXStyles;
 62    checkSelected?: StyleXStyles;
 63    checkDisabled?: StyleXStyles;
 64    optionLabel?: StyleXStyles;
 65    optionLabelSelected?: StyleXStyles;
 66    optionLabelDisabled?: StyleXStyles;
 67  }
 68  
 69  export interface ComboBoxProps extends Omit<
 70    AriaComboBoxProps<ComboBoxItem>,
 71    'children' | 'items' | 'className' | 'style'
 72  > {
 73    items: ComboBoxItem[];
 74    label: string;
 75    placeholder?: string;
 76    description?: string;
 77    errorMessage?: string;
 78    size?: 'small' | 'medium';
 79    /** Per-part (and per-state) StyleX styles. */
 80    styles?: ComboBoxStyles;
 81    /**
 82     * A theme made with `stylex.createTheme(colors, {...})`. It is applied to the
 83     * root and to the popover (which renders outside the root).
 84     */
 85    theme?: Theme<typeof colors>;
 86  }
 87  
 88  const enterFromTop = stylex.keyframes({
 89    from: { opacity: 0, transform: 'translateY(-4px)' },
 90    to: { opacity: 1, transform: 'translateY(0)' },
 91  });
 92  const enterFromBottom = stylex.keyframes({
 93    from: { opacity: 0, transform: 'translateY(4px)' },
 94    to: { opacity: 1, transform: 'translateY(0)' },
 95  });
 96  const exitToTop = stylex.keyframes({
 97    from: { opacity: 1, transform: 'translateY(0)' },
 98    to: { opacity: 0, transform: 'translateY(-4px)' },
 99  });
100  const exitToBottom = stylex.keyframes({
101    from: { opacity: 1, transform: 'translateY(0)' },
102    to: { opacity: 0, transform: 'translateY(4px)' },
103  });
104  
105  const REDUCED = '@media (prefers-reduced-motion: reduce)';
106  
107  const s = stylex.create({
108    root: {
109      gap: 6,
110      display: 'flex',
111      flexDirection: 'column',
112      width: 240,
113    },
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
126      gap: 4,
127      alignItems: 'center',
128      backgroundColor: colors.field,
129      boxSizing: 'border-box',
130      display: 'flex',
131      outlineColor: colors.focus,
132      outlineOffset: 0,
133      outlineStyle: 'none',
134      outlineWidth: 2,
135      transitionDuration: '150ms',
136      transitionProperty: {
137        [REDUCED]: 'none',
138        default: 'border-color, outline-color',
139      },
140      transitionTimingFunction: 'ease-out',
141      paddingRight: 4,
142    },
143    fieldMedium: { borderRadius: 8, height: 40, paddingLeft: 12 },
144    fieldSmall: { borderRadius: 6, height: 32, paddingLeft: 10 },
145    fieldHovered: { borderColor: colors.borderStrong },
146    fieldFocused: {
147      borderColor: colors.accent,
148      outlineColor: colors.focus,
149      outlineStyle: 'solid',
150    },
151    fieldInvalid: { borderColor: colors.danger },
152    fieldInvalidFocused: {
153      outlineColor: colors.dangerFocus,
154      outlineStyle: 'solid',
155    },
156    fieldDisabled: {
157      borderColor: colors.border,
158      backgroundColor: colors.fieldDisabled,
159      outlineStyle: 'none',
160    },
161  
162    input: {
163      padding: 0,
164      borderWidth: 0,
165      backgroundColor: 'transparent',
166      color: colors.text,
167      flexBasis: 0,
168      flexGrow: 1,
169      fontSize: 14,
170      fontWeight: 400,
171      lineHeight: '20px',
172      outlineStyle: 'none',
173      minWidth: 0,
174      '::placeholder': { color: colors.textSoft },
175    },
176    inputDisabled: {
177      color: colors.textDisabled,
178      '::placeholder': { color: colors.textDisabled },
179    },
180  
181    button: {
182      padding: 0,
183      borderWidth: 0,
184      alignItems: 'center',
185      backgroundColor: 'transparent',
186      color: colors.textSoft,
187      cursor: 'pointer',
188      display: 'flex',
189      flexShrink: 0,
190      justifyContent: 'center',
191      outlineStyle: 'none',
192      transitionDuration: '150ms',
193      transitionProperty: { [REDUCED]: 'none', default: 'background-color' },
194      transitionTimingFunction: 'ease-out',
195    },
196    buttonMedium: { borderRadius: 6, height: 32, width: 32 },
197    buttonSmall: { borderRadius: 4, height: 24, width: 24 },
198    buttonHovered: { backgroundColor: colors.hover },
199    buttonPressed: { backgroundColor: colors.pressed },
200    buttonDisabled: {
201      backgroundColor: 'transparent',
202      color: colors.textDisabled,
203      cursor: 'default',
204    },
205  
206    icon: {
207      display: 'block',
208      transform: 'rotate(0deg)',
209      transitionDuration: '150ms',
210      transitionProperty: { [REDUCED]: 'none', default: 'transform' },
211      transitionTimingFunction: 'ease-out',
212    },
213    iconOpen: { transform: 'rotate(180deg)' },
214  
215    description: {
216      color: colors.textSoft,
217      fontSize: 12,
218      fontWeight: 400,
219      lineHeight: '16px',
220    },
221    error: {
222      color: colors.dangerText,
223      fontSize: 12,
224      fontWeight: 400,
225      lineHeight: '16px',
226    },
227  
228    popover: {
229      padding: 4,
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
243    enterTop: {
244      animationDuration: { [REDUCED]: '0s', default: '150ms' },
245      animationName: { [REDUCED]: 'none', default: enterFromTop },
246      animationTimingFunction: 'ease-out',
247    },
248    enterBottom: {
249      animationDuration: { [REDUCED]: '0s', default: '150ms' },
250      animationName: { [REDUCED]: 'none', default: enterFromBottom },
251      animationTimingFunction: 'ease-out',
252    },
253    exitTop: {
254      animationDuration: { [REDUCED]: '0s', default: '100ms' },
255      animationFillMode: 'forwards',
256      animationName: { [REDUCED]: 'none', default: exitToTop },
257      animationTimingFunction: 'ease-in',
258    },
259    exitBottom: {
260      animationDuration: { [REDUCED]: '0s', default: '100ms' },
261      animationFillMode: 'forwards',
262      animationName: { [REDUCED]: 'none', default: exitToBottom },
263      animationTimingFunction: 'ease-in',
264    },
265  
266    listbox: {
267      boxSizing: 'border-box',
268      display: 'flex',
269      flexDirection: 'column',
270      flexGrow: 0,
271      flexShrink: 1,
272      outlineStyle: 'none',
273      minHeight: 0,
274      overflowY: 'auto',
275    },
276  
277    option: {
278      gap: 8,
279      alignItems: 'center',
280      backgroundColor: 'transparent',
281      boxSizing: 'border-box',
282      cursor: 'pointer',
283      display: 'flex',
284      flexShrink: 0,
285      outlineStyle: 'none',
286      paddingLeft: 8,
287      paddingRight: 8,
288    },
289    optionMedium: { borderRadius: 6, height: 32 },
290    optionSmall: { borderRadius: 4, height: 28 },
291    optionActive: { backgroundColor: colors.hover },
292    optionDisabled: {
293      backgroundColor: 'transparent',
294      cursor: 'default',
295    },
296  
297    check: {
298      color: colors.accent,
299      flexShrink: 0,
300      visibility: 'hidden',
301    },
302    checkSelected: { visibility: 'visible' },
303    checkDisabled: { visibility: 'hidden' },
304  
305    optionLabel: {
306      color: colors.text,
307      fontSize: 14,
308      fontWeight: 400,
309      lineHeight: '20px',
310    },
311    optionLabelSelected: { fontWeight: 600 },
312    optionLabelDisabled: { color: colors.textDisabled },
313  });
314  
315  type StyleArg =
316    | StyleXStyles
317    | Theme<typeof colors>
318    | false
319    | null
320    | undefined
321    | readonly StyleArg[];
322  
323  const cls = (...styles: StyleArg[]): string =>
324    stylex.props(...(styles as StyleXStyles[])).className ?? '';
325  
326  /**
327   * A ComboBox built on React Aria Components, styled with StyleX.
328   *
329   * Every part carries a `data-part` attribute, and the root and the popover a
330   * `data-size` attribute. Customize it with the `styles` and `theme` props.
331   */
332  export function ComboBox({
333    items,
334    label,
335    placeholder,
336    description,
337    errorMessage,
338    size = 'medium',
339    styles = {},
340    theme,
341    ...props
342  }: ComboBoxProps) {
343    const small = size === 'small';
344    return (
345      <AriaComboBox
346        {...props}
347        items={items}
348        data-part="root"
349        data-size={size}
350        className={cls(s.root, theme, styles.root)}
351      >
352        {({ isOpen, isDisabled, isInvalid }) => (
353          <>
354            <Label
355              data-part="label"
356              className={cls(
357                s.label,
358                styles.label,
359                isDisabled && [s.labelDisabled, styles.labelDisabled],
360              )}
361            >
362              {label}
363            </Label>
364            <Group
365              data-part="field"
366              isInvalid={isInvalid}
367              isDisabled={isDisabled}
368              className={({ isHovered, isFocusWithin }) => {
369                const focused = isFocusWithin && !isDisabled;
370                return cls(
371                  s.field,
372                  small ? s.fieldSmall : s.fieldMedium,
373                  styles.field,
374                  isHovered && [s.fieldHovered, styles.fieldHovered],
375                  focused && [s.fieldFocused, styles.fieldFocused],
376                  isInvalid && [s.fieldInvalid, styles.fieldInvalid],
377                  isInvalid &&
378                    focused && [
379                      s.fieldInvalidFocused,
380                      styles.fieldInvalidFocused,
381                    ],
382                  isDisabled && [s.fieldDisabled, styles.fieldDisabled],
383                );
384              }}
385            >
386              <Input
387                data-part="input"
388                placeholder={placeholder}
389                className={cls(
390                  s.input,
391                  styles.input,
392                  isDisabled && [s.inputDisabled, styles.inputDisabled],
393                )}
394              />
395              <Button
396                data-part="button"
397                className={({ isHovered, isPressed }) =>
398                  cls(
399                    s.button,
400                    small ? s.buttonSmall : s.buttonMedium,
401                    styles.button,
402                    isHovered && [s.buttonHovered, styles.buttonHovered],
403                    isPressed && [s.buttonPressed, styles.buttonPressed],
404                    isDisabled && [s.buttonDisabled, styles.buttonDisabled],
405                  )
406                }
407              >
408                <ChevronIcon
409                  data-part="icon"
410                  {...stylex.props(
411                    s.icon,
412                    styles.icon,
413                    isOpen && [s.iconOpen, styles.iconOpen],
414                    isDisabled && styles.iconDisabled,
415                  )}
416                />
417              </Button>
418            </Group>
419            {description && (
420              <Text
421                slot="description"
422                data-part="description"
423                className={cls(s.description, styles.description)}
424              >
425                {description}
426              </Text>
427            )}
428            {errorMessage && (
429              <FieldError
430                data-part="error"
431                className={cls(s.error, styles.error)}
432              >
433                {errorMessage}
434              </FieldError>
435            )}
436            <Popover
437              data-part="popover"
438              data-size={size}
439              offset={4}
440              maxHeight={280}
441              className={({ placement, isEntering, isExiting }) => {
442                const top = placement === 'top';
443                return cls(
444                  s.popover,
445                  small ? s.popoverSmall : s.popoverMedium,
446                  theme,
447                  styles.popover,
448                  isEntering && [
449                    top ? s.enterBottom : s.enterTop,
450                    styles.popoverEntering,
451                  ],
452                  isExiting && [
453                    top ? s.exitBottom : s.exitTop,
454                    styles.popoverExiting,
455                  ],
456                );
457              }}
458            >
459              <ListBox
460                data-part="listbox"
461                className={cls(s.listbox, styles.listbox)}
462              >
463                {(item: ComboBoxItem) => (
464                  <ListBoxItem
465                    id={item.id}
466                    textValue={item.name}
467                    data-part="option"
468                    className={({
469                      isFocused,
470                      isHovered,
471                      isSelected,
472                      isDisabled: optionDisabled,
473                    }) =>
474                      cls(
475                        s.option,
476                        small ? s.optionSmall : s.optionMedium,
477                        styles.option,
478                        !optionDisabled &&
479                          isFocused && [s.optionActive, styles.optionFocused],
480                        !optionDisabled &&
481                          isHovered && [s.optionActive, styles.optionHovered],
482                        isSelected && styles.optionSelected,
483                        optionDisabled && [
484                          s.optionDisabled,
485                          styles.optionDisabled,
486                        ],
487                      )
488                    }
489                  >
490                    {({ isSelected, isDisabled: optionDisabled }) => (
491                      <>
492                        <CheckIcon
493                          data-part="check"
494                          {...stylex.props(
495                            s.check,
496                            styles.check,
497                            isSelected && [s.checkSelected, styles.checkSelected],
498                            optionDisabled && [
499                              s.checkDisabled,
500                              styles.checkDisabled,
501                            ],
502                          )}
503                        />
504                        <span
505                          data-part="option-label"
506                          {...stylex.props(
507                            s.optionLabel,
508                            styles.optionLabel,
509                            isSelected && [
510                              s.optionLabelSelected,
511                              styles.optionLabelSelected,
512                            ],
513                            optionDisabled && [
514                              s.optionLabelDisabled,
515                              styles.optionLabelDisabled,
516                            ],
517                          )}
518                        >
519                          {item.name}
520                        </span>
521                      </>
522                    )}
523                  </ListBoxItem>
524                )}
525              </ListBox>
526            </Popover>
527          </>
528        )}
529      </AriaComboBox>
530    );
531  }
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -12,16 +12,63 @@
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 
+import * as stylex from '@stylexjs/stylex';
+import type { StyleXStyles, Theme } from '@stylexjs/stylex';
+
 import { CheckIcon, ChevronIcon } from './icons';
+import { colors } from './tokens.stylex';
 
 export interface ComboBoxItem {
   id: string;
   name: string;
 }
 
+/**
+ * StyleX styles for the root and for every part. They are merged after the
+ * component's own styles, so they win. The `*Hovered`, `*Focused`, ... keys
+ * apply only in that state, and win over the states that are weaker.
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
+  optionHovered?: StyleXStyles;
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
@@ -29,13 +76,258 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** Per-part (and per-state) StyleX styles. */
+  styles?: ComboBoxStyles;
+  /**
+   * A theme made with `stylex.createTheme(colors, {...})`. It is applied to the
+   * root and to the popover (which renders outside the root).
+   */
+  theme?: Theme<typeof colors>;
 }
 
+const enterFromTop = stylex.keyframes({
+  from: { opacity: 0, transform: 'translateY(-4px)' },
+  to: { opacity: 1, transform: 'translateY(0)' },
+});
+const enterFromBottom = stylex.keyframes({
+  from: { opacity: 0, transform: 'translateY(4px)' },
+  to: { opacity: 1, transform: 'translateY(0)' },
+});
+const exitToTop = stylex.keyframes({
+  from: { opacity: 1, transform: 'translateY(0)' },
+  to: { opacity: 0, transform: 'translateY(-4px)' },
+});
+const exitToBottom = stylex.keyframes({
+  from: { opacity: 1, transform: 'translateY(0)' },
+  to: { opacity: 0, transform: 'translateY(4px)' },
+});
+
+const REDUCED = '@media (prefers-reduced-motion: reduce)';
+
+const s = stylex.create({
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
+  labelDisabled: { color: colors.textDisabled },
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
+    outlineColor: colors.focus,
+    outlineOffset: 0,
+    outlineStyle: 'none',
+    outlineWidth: 2,
+    transitionDuration: '150ms',
+    transitionProperty: {
+      [REDUCED]: 'none',
+      default: 'border-color, outline-color',
+    },
+    transitionTimingFunction: 'ease-out',
+    paddingRight: 4,
+  },
+  fieldMedium: { borderRadius: 8, height: 40, paddingLeft: 12 },
+  fieldSmall: { borderRadius: 6, height: 32, paddingLeft: 10 },
+  fieldHovered: { borderColor: colors.borderStrong },
+  fieldFocused: {
+    borderColor: colors.accent,
+    outlineColor: colors.focus,
+    outlineStyle: 'solid',
+  },
+  fieldInvalid: { borderColor: colors.danger },
+  fieldInvalidFocused: {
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
+    cursor: 'pointer',
+    display: 'flex',
+    flexShrink: 0,
+    justifyContent: 'center',
+    outlineStyle: 'none',
+    transitionDuration: '150ms',
+    transitionProperty: { [REDUCED]: 'none', default: 'background-color' },
+    transitionTimingFunction: 'ease-out',
+  },
+  buttonMedium: { borderRadius: 6, height: 32, width: 32 },
+  buttonSmall: { borderRadius: 4, height: 24, width: 24 },
+  buttonHovered: { backgroundColor: colors.hover },
+  buttonPressed: { backgroundColor: colors.pressed },
+  buttonDisabled: {
+    backgroundColor: 'transparent',
+    color: colors.textDisabled,
+    cursor: 'default',
+  },
+
+  icon: {
+    display: 'block',
+    transform: 'rotate(0deg)',
+    transitionDuration: '150ms',
+    transitionProperty: { [REDUCED]: 'none', default: 'transform' },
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
+    padding: 4,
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
+  enterTop: {
+    animationDuration: { [REDUCED]: '0s', default: '150ms' },
+    animationName: { [REDUCED]: 'none', default: enterFromTop },
+    animationTimingFunction: 'ease-out',
+  },
+  enterBottom: {
+    animationDuration: { [REDUCED]: '0s', default: '150ms' },
+    animationName: { [REDUCED]: 'none', default: enterFromBottom },
+    animationTimingFunction: 'ease-out',
+  },
+  exitTop: {
+    animationDuration: { [REDUCED]: '0s', default: '100ms' },
+    animationFillMode: 'forwards',
+    animationName: { [REDUCED]: 'none', default: exitToTop },
+    animationTimingFunction: 'ease-in',
+  },
+  exitBottom: {
+    animationDuration: { [REDUCED]: '0s', default: '100ms' },
+    animationFillMode: 'forwards',
+    animationName: { [REDUCED]: 'none', default: exitToBottom },
+    animationTimingFunction: 'ease-in',
+  },
+
+  listbox: {
+    boxSizing: 'border-box',
+    display: 'flex',
+    flexDirection: 'column',
+    flexGrow: 0,
+    flexShrink: 1,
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
+    cursor: 'pointer',
+    display: 'flex',
+    flexShrink: 0,
+    outlineStyle: 'none',
+    paddingLeft: 8,
+    paddingRight: 8,
+  },
+  optionMedium: { borderRadius: 6, height: 32 },
+  optionSmall: { borderRadius: 4, height: 28 },
+  optionActive: { backgroundColor: colors.hover },
+  optionDisabled: {
+    backgroundColor: 'transparent',
+    cursor: 'default',
+  },
+
+  check: {
+    color: colors.accent,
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
+type StyleArg =
+  | StyleXStyles
+  | Theme<typeof colors>
+  | false
+  | null
+  | undefined
+  | readonly StyleArg[];
+
+const cls = (...styles: StyleArg[]): string =>
+  stylex.props(...(styles as StyleXStyles[])).className ?? '';
+
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with StyleX.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * `data-size` attribute. Customize it with the `styles` and `theme` props.
  */
 export function ComboBox({
   items,
@@ -44,35 +336,196 @@
   description,
   errorMessage,
   size = 'medium',
+  styles = {},
+  theme,
   ...props
 }: ComboBoxProps) {
+  const small = size === 'small';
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
+      className={cls(s.root, theme, styles.root)}
+    >
+      {({ isOpen, isDisabled, isInvalid }) => (
+        <>
+          <Label
+            data-part="label"
+            className={cls(
+              s.label,
+              styles.label,
+              isDisabled && [s.labelDisabled, styles.labelDisabled],
+            )}
+          >
+            {label}
+          </Label>
+          <Group
+            data-part="field"
+            isInvalid={isInvalid}
+            isDisabled={isDisabled}
+            className={({ isHovered, isFocusWithin }) => {
+              const focused = isFocusWithin && !isDisabled;
+              return cls(
+                s.field,
+                small ? s.fieldSmall : s.fieldMedium,
+                styles.field,
+                isHovered && [s.fieldHovered, styles.fieldHovered],
+                focused && [s.fieldFocused, styles.fieldFocused],
+                isInvalid && [s.fieldInvalid, styles.fieldInvalid],
+                isInvalid &&
+                  focused && [
+                    s.fieldInvalidFocused,
+                    styles.fieldInvalidFocused,
+                  ],
+                isDisabled && [s.fieldDisabled, styles.fieldDisabled],
+              );
+            }}
+          >
+            <Input
+              data-part="input"
+              placeholder={placeholder}
+              className={cls(
+                s.input,
+                styles.input,
+                isDisabled && [s.inputDisabled, styles.inputDisabled],
+              )}
+            />
+            <Button
+              data-part="button"
+              className={({ isHovered, isPressed }) =>
+                cls(
+                  s.button,
+                  small ? s.buttonSmall : s.buttonMedium,
+                  styles.button,
+                  isHovered && [s.buttonHovered, styles.buttonHovered],
+                  isPressed && [s.buttonPressed, styles.buttonPressed],
+                  isDisabled && [s.buttonDisabled, styles.buttonDisabled],
+                )
+              }
+            >
+              <ChevronIcon
+                data-part="icon"
+                {...stylex.props(
+                  s.icon,
+                  styles.icon,
+                  isOpen && [s.iconOpen, styles.iconOpen],
+                  isDisabled && styles.iconDisabled,
+                )}
+              />
+            </Button>
+          </Group>
+          {description && (
+            <Text
+              slot="description"
+              data-part="description"
+              className={cls(s.description, styles.description)}
+            >
+              {description}
+            </Text>
+          )}
+          {errorMessage && (
+            <FieldError
+              data-part="error"
+              className={cls(s.error, styles.error)}
+            >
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
+            className={({ placement, isEntering, isExiting }) => {
+              const top = placement === 'top';
+              return cls(
+                s.popover,
+                small ? s.popoverSmall : s.popoverMedium,
+                theme,
+                styles.popover,
+                isEntering && [
+                  top ? s.enterBottom : s.enterTop,
+                  styles.popoverEntering,
+                ],
+                isExiting && [
+                  top ? s.exitBottom : s.exitTop,
+                  styles.popoverExiting,
+                ],
+              );
+            }}
+          >
+            <ListBox
+              data-part="listbox"
+              className={cls(s.listbox, styles.listbox)}
+            >
+              {(item: ComboBoxItem) => (
+                <ListBoxItem
+                  id={item.id}
+                  textValue={item.name}
+                  data-part="option"
+                  className={({
+                    isFocused,
+                    isHovered,
+                    isSelected,
+                    isDisabled: optionDisabled,
+                  }) =>
+                    cls(
+                      s.option,
+                      small ? s.optionSmall : s.optionMedium,
+                      styles.option,
+                      !optionDisabled &&
+                        isFocused && [s.optionActive, styles.optionFocused],
+                      !optionDisabled &&
+                        isHovered && [s.optionActive, styles.optionHovered],
+                      isSelected && styles.optionSelected,
+                      optionDisabled && [
+                        s.optionDisabled,
+                        styles.optionDisabled,
+                      ],
+                    )
+                  }
+                >
+                  {({ isSelected, isDisabled: optionDisabled }) => (
+                    <>
+                      <CheckIcon
+                        data-part="check"
+                        {...stylex.props(
+                          s.check,
+                          styles.check,
+                          isSelected && [s.checkSelected, styles.checkSelected],
+                          optionDisabled && [
+                            s.checkDisabled,
+                            styles.checkDisabled,
+                          ],
+                        )}
+                      />
+                      <span
+                        data-part="option-label"
+                        {...stylex.props(
+                          s.optionLabel,
+                          styles.optionLabel,
+                          isSelected && [
+                            s.optionLabelSelected,
+                            styles.optionLabelSelected,
+                          ],
+                          optionDisabled && [
+                            s.optionLabelDisabled,
+                            styles.optionLabelDisabled,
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
