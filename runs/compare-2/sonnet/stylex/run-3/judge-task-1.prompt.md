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
The ComboBox is styled with StyleX per `SPEC.md`. `pnpm build`, `pnpm typecheck` and `pnpm lint` all pass. I opened the page and open-list screenshots to check, and they look right: sizes, invalid and disabled states, and the open list with its checkmark. I did not check hover, the open/close animation or reduced motion in a browser.

**How a user customizes it**

- **`styles` prop.** It takes one StyleX style per part: `root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check`, `optionLabel`. These are merged after the built-in styles, so they win.
  ```tsx
  <ComboBox styles={{ field: styles.myField, option: styles.myOption }} />
  ```
- **One state.** Each part's style can also be a function of that part's state, returning a style. For example, `field: ({ isHovered, isInvalid }) => …`. The state objects are `isOpen`, `isDisabled`, `isInvalid`, `isFocused` (the input has focus) and `size` for every part. Some parts add more: the field adds `isHovered`, the button adds `isHovered` and `isPressed`, the popover adds `placement`, `isEntering` and `isExiting`, and the option parts add `isHovered`, `isFocusedOption`, `isSelected` and `isOptionDisabled`. Plain StyleX conditions such as `{ default, ':hover' }` also work.
- **`theme` prop.** Pass a `stylex.createTheme(colors, {...})` theme to change the color tokens for one ComboBox. It is applied to both the root and the popover, because the popover renders outside the root and would not otherwise inherit the new values.

I removed `className` and `style` from `ComboBoxProps`, because `styles` replaces them. I also made the input-focus state local to the component, since React Aria's ComboBox doesn't expose it.

One choice to be aware of: the focus ring is always a 2px solid outline whose color is transparent when the field isn't focused, so that its color can transition.
````

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `src/ComboBox.tsx` (changed)

```tsx
  1  import { useState } from 'react';
  2  import {
  3    Button,
  4    ComboBox as AriaComboBox,
  5    FieldError,
  6    Group,
  7    Input,
  8    Label,
  9    ListBox,
 10    ListBoxItem,
 11    Popover,
 12    Text,
 13  } from 'react-aria-components';
 14  import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 15  
 16  import * as stylex from '@stylexjs/stylex';
 17  import type { StyleXStyles, Theme } from '@stylexjs/stylex';
 18  
 19  import { CheckIcon, ChevronIcon } from './icons';
 20  import { colors } from './tokens.stylex';
 21  
 22  export interface ComboBoxItem {
 23    id: string;
 24    name: string;
 25  }
 26  
 27  /** State of the whole ComboBox, passed to style functions. */
 28  export interface ComboBoxState {
 29    isOpen: boolean;
 30    isDisabled: boolean;
 31    isInvalid: boolean;
 32    /** The input has focus. */
 33    isFocused: boolean;
 34    size: 'small' | 'medium';
 35  }
 36  export interface FieldState extends ComboBoxState {
 37    isHovered: boolean;
 38  }
 39  export interface ButtonState extends ComboBoxState {
 40    isHovered: boolean;
 41    isPressed: boolean;
 42  }
 43  export interface PopoverState extends ComboBoxState {
 44    placement: string | null;
 45    isEntering: boolean;
 46    isExiting: boolean;
 47  }
 48  export interface OptionState extends ComboBoxState {
 49    isHovered: boolean;
 50    isFocusedOption: boolean;
 51    isSelected: boolean;
 52    isOptionDisabled: boolean;
 53  }
 54  
 55  /**
 56   * A StyleX style (merged last, so it wins), or a function from the part's
 57   * state to one, to style a single state.
 58   */
 59  export type PartStyle<S = ComboBoxState> =
 60    StyleXStyles | ((state: S) => StyleXStyles);
 61  
 62  export interface ComboBoxStyles {
 63    root?: PartStyle;
 64    label?: PartStyle;
 65    field?: PartStyle<FieldState>;
 66    input?: PartStyle;
 67    button?: PartStyle<ButtonState>;
 68    icon?: PartStyle;
 69    description?: PartStyle;
 70    error?: PartStyle;
 71    popover?: PartStyle<PopoverState>;
 72    listbox?: PartStyle;
 73    option?: PartStyle<OptionState>;
 74    check?: PartStyle<OptionState>;
 75    optionLabel?: PartStyle<OptionState>;
 76  }
 77  
 78  export interface ComboBoxProps extends Omit<
 79    AriaComboBoxProps<ComboBoxItem>,
 80    'children' | 'items' | 'className' | 'style'
 81  > {
 82    items: ComboBoxItem[];
 83    label: string;
 84    placeholder?: string;
 85    description?: string;
 86    errorMessage?: string;
 87    size?: 'small' | 'medium';
 88    /** Extra StyleX styles per part, merged after the built-in ones. */
 89    styles?: ComboBoxStyles;
 90    /**
 91     * A `stylex.createTheme(colors, …)` theme for the color tokens of this
 92     * ComboBox. Applied to the root and to the popover (which is rendered
 93     * outside the root).
 94     */
 95    theme?: Theme<typeof colors>;
 96  }
 97  
 98  const fadeIn = stylex.keyframes({
 99    from: { opacity: 0, transform: 'translateY(-4px)' },
100    to: { opacity: 1, transform: 'translateY(0)' },
101  });
102  const fadeInTop = stylex.keyframes({
103    from: { opacity: 0, transform: 'translateY(4px)' },
104    to: { opacity: 1, transform: 'translateY(0)' },
105  });
106  const fadeOut = stylex.keyframes({
107    from: { opacity: 1, transform: 'translateY(0)' },
108    to: { opacity: 0, transform: 'translateY(-4px)' },
109  });
110  const fadeOutTop = stylex.keyframes({
111    from: { opacity: 1, transform: 'translateY(0)' },
112    to: { opacity: 0, transform: 'translateY(4px)' },
113  });
114  
115  const reduce = '@media (prefers-reduced-motion: reduce)';
116  
117  const s = stylex.create({
118    root: {
119      boxSizing: 'border-box',
120      display: 'flex',
121      flexDirection: 'column',
122      rowGap: 6,
123      width: 240,
124    },
125    label: {
126      color: colors.text,
127      fontSize: 12,
128      fontWeight: 600,
129      lineHeight: '16px',
130    },
131    labelDisabled: { color: colors.textDisabled },
132  
133    field: {
134      borderColor: colors.border,
135      borderStyle: 'solid',
136      borderWidth: 1,
137      alignItems: 'center',
138      backgroundColor: colors.field,
139      boxSizing: 'border-box',
140      columnGap: 4,
141      display: 'flex',
142      outlineColor: 'transparent',
143      outlineOffset: 0,
144      outlineStyle: 'solid',
145      outlineWidth: 2,
146      paddingInlineEnd: 4,
147      transitionDuration: '150ms',
148      transitionProperty: {
149        default: 'border-color, outline-color',
150        [reduce]: 'none',
151      },
152      transitionTimingFunction: 'ease-out',
153    },
154    fieldMedium: { borderRadius: 8, paddingInlineStart: 12, height: 40 },
155    fieldSmall: { borderRadius: 6, paddingInlineStart: 10, height: 32 },
156    fieldHovered: { borderColor: colors.borderStrong },
157    fieldFocused: { borderColor: colors.accent, outlineColor: colors.focus },
158    fieldInvalid: { borderColor: colors.danger },
159    fieldInvalidFocused: { outlineColor: colors.dangerFocus },
160    fieldDisabled: {
161      borderColor: colors.border,
162      backgroundColor: colors.fieldDisabled,
163      outlineColor: 'transparent',
164    },
165  
166    input: {
167      margin: 0,
168      padding: 0,
169      borderStyle: 'none',
170      borderWidth: 0,
171      backgroundColor: 'transparent',
172      boxSizing: 'border-box',
173      color: colors.text,
174      flexBasis: 0,
175      flexGrow: 1,
176      flexShrink: 1,
177      fontFamily: 'inherit',
178      fontSize: 14,
179      fontWeight: 400,
180      lineHeight: '20px',
181      outlineStyle: 'none',
182      minWidth: 0,
183      '::placeholder': { color: colors.textSoft },
184    },
185    inputDisabled: {
186      color: colors.textDisabled,
187      '::placeholder': { color: colors.textDisabled },
188    },
189  
190    button: {
191      margin: 0,
192      padding: 0,
193      borderStyle: 'none',
194      borderWidth: 0,
195      alignItems: 'center',
196      backgroundColor: 'transparent',
197      boxSizing: 'border-box',
198      color: colors.textSoft,
199      cursor: 'pointer',
200      display: 'flex',
201      flexShrink: 0,
202      justifyContent: 'center',
203      transitionDuration: '150ms',
204      transitionProperty: { default: 'background-color', [reduce]: 'none' },
205      transitionTimingFunction: 'ease-out',
206    },
207    buttonMedium: { borderRadius: 6, height: 32, width: 32 },
208    buttonSmall: { borderRadius: 4, height: 24, width: 24 },
209    buttonHovered: { backgroundColor: colors.hover },
210    buttonPressed: { backgroundColor: colors.pressed },
211    buttonDisabled: {
212      backgroundColor: 'transparent',
213      color: colors.textDisabled,
214      cursor: 'default',
215    },
216  
217    icon: {
218      display: 'block',
219      flexShrink: 0,
220      transform: 'rotate(0deg)',
221      transitionDuration: '150ms',
222      transitionProperty: { default: 'transform', [reduce]: 'none' },
223      transitionTimingFunction: 'ease-out',
224    },
225    iconOpen: { transform: 'rotate(180deg)' },
226  
227    help: { margin: 0, fontSize: 12, fontWeight: 400, lineHeight: '16px' },
228    description: { color: colors.textSoft },
229    error: { color: colors.dangerText },
230  
231    popover: {
232      padding: 4,
233      borderColor: colors.border,
234      borderStyle: 'solid',
235      borderWidth: 1,
236      backgroundColor: colors.popover,
237      boxShadow: `0 8px 24px 0 ${colors.shadow}`,
238      boxSizing: 'border-box',
239      display: 'flex',
240      flexDirection: 'column',
241      width: 'var(--trigger-width)',
242    },
243    popoverMedium: { borderRadius: 10 },
244    popoverSmall: { borderRadius: 8 },
245    entering: {
246      animationDuration: '150ms',
247      animationName: { default: fadeIn, [reduce]: 'none' },
248      animationTimingFunction: 'ease-out',
249    },
250    enteringTop: {
251      animationName: { default: fadeInTop, [reduce]: 'none' },
252    },
253    exiting: {
254      animationDuration: '100ms',
255      animationFillMode: 'forwards',
256      animationName: { default: fadeOut, [reduce]: 'none' },
257      animationTimingFunction: 'ease-in',
258    },
259    exitingTop: {
260      animationName: { default: fadeOutTop, [reduce]: 'none' },
261    },
262  
263    listbox: {
264      margin: 0,
265      padding: 0,
266      boxSizing: 'border-box',
267      display: 'flex',
268      flexDirection: 'column',
269      flexGrow: 1,
270      outlineStyle: 'none',
271      minHeight: 0,
272      overflowY: 'auto',
273    },
274  
275    option: {
276      alignItems: 'center',
277      backgroundColor: 'transparent',
278      boxSizing: 'border-box',
279      columnGap: 8,
280      cursor: 'pointer',
281      display: 'flex',
282      flexShrink: 0,
283      outlineStyle: 'none',
284      paddingInlineEnd: 8,
285      paddingInlineStart: 8,
286    },
287    optionMedium: { borderRadius: 6, height: 32 },
288    optionSmall: { borderRadius: 4, height: 28 },
289    optionHighlighted: { backgroundColor: colors.hover },
290    optionDisabled: { backgroundColor: 'transparent', cursor: 'default' },
291  
292    check: {
293      color: colors.accent,
294      display: 'block',
295      flexShrink: 0,
296      visibility: 'hidden',
297    },
298    checkShown: { visibility: 'visible' },
299  
300    optionLabel: {
301      color: colors.text,
302      fontSize: 14,
303      fontWeight: 400,
304      lineHeight: '20px',
305    },
306    optionLabelSelected: { fontWeight: 600 },
307    optionLabelDisabled: { color: colors.textDisabled },
308  });
309  
310  function resolve<S>(style: PartStyle<S> | undefined, state: S) {
311    return typeof style === 'function' ? style(state) : style;
312  }
313  
314  /** Class name from StyleX styles, for React Aria's `className`. */
315  function cls(...styles: unknown[]): string {
316    return (
317      (stylex.props(...(styles as [StyleXStyles])).className as
318        string | undefined) ?? ''
319    );
320  }
321  
322  /**
323   * A ComboBox built on React Aria Components and styled with StyleX.
324   *
325   * Every part carries a `data-part` attribute, and the root and the popover a
326   * `data-size` attribute. Customize it with the `styles` and `theme` props.
327   */
328  export function ComboBox({
329    items,
330    label,
331    placeholder,
332    description,
333    errorMessage,
334    size = 'medium',
335    styles = {},
336    theme,
337    ...props
338  }: ComboBoxProps) {
339    const medium = size === 'medium';
340    const [isFocused, setFocused] = useState(false);
341    return (
342      <AriaComboBox
343        {...props}
344        items={items}
345        data-part="root"
346        data-size={size}
347        className={({ isOpen, isDisabled, isInvalid }) =>
348          cls(
349            s.root,
350            theme,
351            resolve(styles.root, {
352              isOpen,
353              isDisabled,
354              isInvalid,
355              isFocused,
356              size,
357            }),
358          )
359        }
360      >
361        {({ isOpen, isDisabled, isInvalid }) => {
362          const st: ComboBoxState = {
363            isOpen,
364            isDisabled,
365            isInvalid,
366            isFocused,
367            size,
368          };
369          return (
370            <>
371              <Label
372                data-part="label"
373                className={cls(
374                  s.label,
375                  isDisabled && s.labelDisabled,
376                  resolve(styles.label, st),
377                )}
378              >
379                {label}
380              </Label>
381              <Group
382                data-part="field"
383                className={({ isHovered }) =>
384                  cls(
385                    s.field,
386                    medium ? s.fieldMedium : s.fieldSmall,
387                    isHovered && s.fieldHovered,
388                    isFocused && s.fieldFocused,
389                    isInvalid && s.fieldInvalid,
390                    isInvalid && isFocused && s.fieldInvalidFocused,
391                    isDisabled && s.fieldDisabled,
392                    resolve(styles.field, { ...st, isHovered }),
393                  )
394                }
395              >
396                <Input
397                  data-part="input"
398                  onFocus={() => setFocused(true)}
399                  onBlur={() => setFocused(false)}
400                  placeholder={placeholder}
401                  className={cls(
402                    s.input,
403                    isDisabled && s.inputDisabled,
404                    resolve(styles.input, st),
405                  )}
406                />
407                <Button
408                  data-part="button"
409                  className={({ isHovered, isPressed }) =>
410                    cls(
411                      s.button,
412                      medium ? s.buttonMedium : s.buttonSmall,
413                      isHovered && s.buttonHovered,
414                      isPressed && s.buttonPressed,
415                      isDisabled && s.buttonDisabled,
416                      resolve(styles.button, { ...st, isHovered, isPressed }),
417                    )
418                  }
419                >
420                  <ChevronIcon
421                    data-part="icon"
422                    {...stylex.props(
423                      s.icon,
424                      isOpen && s.iconOpen,
425                      resolve(styles.icon, st),
426                    )}
427                  />
428                </Button>
429              </Group>
430              {description && (
431                <Text
432                  slot="description"
433                  data-part="description"
434                  className={cls(
435                    s.help,
436                    s.description,
437                    resolve(styles.description, st),
438                  )}
439                >
440                  {description}
441                </Text>
442              )}
443              {errorMessage && (
444                <FieldError
445                  data-part="error"
446                  className={cls(s.help, s.error, resolve(styles.error, st))}
447                >
448                  {errorMessage}
449                </FieldError>
450              )}
451              <Popover
452                data-part="popover"
453                data-size={size}
454                offset={4}
455                maxHeight={280}
456                className={({ placement, isEntering, isExiting }) => {
457                  const top = placement === 'top';
458                  return cls(
459                    s.popover,
460                    medium ? s.popoverMedium : s.popoverSmall,
461                    isEntering && s.entering,
462                    isEntering && top && s.enteringTop,
463                    isExiting && s.exiting,
464                    isExiting && top && s.exitingTop,
465                    theme,
466                    resolve(styles.popover, {
467                      ...st,
468                      placement: placement ?? null,
469                      isEntering,
470                      isExiting,
471                    }),
472                  );
473                }}
474              >
475                <ListBox
476                  data-part="listbox"
477                  className={cls(s.listbox, resolve(styles.listbox, st))}
478                >
479                  {(item: ComboBoxItem) => (
480                    <ListBoxItem
481                      id={item.id}
482                      textValue={item.name}
483                      data-part="option"
484                      className={({
485                        isHovered,
486                        isFocused: isFocusedOption,
487                        isSelected,
488                        isDisabled: isOptionDisabled,
489                      }) =>
490                        cls(
491                          s.option,
492                          medium ? s.optionMedium : s.optionSmall,
493                          (isHovered || isFocusedOption) && s.optionHighlighted,
494                          isOptionDisabled && s.optionDisabled,
495                          resolve(styles.option, {
496                            ...st,
497                            isHovered,
498                            isFocusedOption,
499                            isSelected,
500                            isOptionDisabled,
501                          }),
502                        )
503                      }
504                    >
505                      {({
506                        isHovered,
507                        isFocused: isFocusedOption,
508                        isSelected,
509                        isDisabled: isOptionDisabled,
510                      }) => {
511                        const os: OptionState = {
512                          ...st,
513                          isHovered,
514                          isFocusedOption,
515                          isSelected,
516                          isOptionDisabled,
517                        };
518                        return (
519                          <>
520                            <CheckIcon
521                              data-part="check"
522                              {...stylex.props(
523                                s.check,
524                                isSelected && !isOptionDisabled && s.checkShown,
525                                resolve(styles.check, os),
526                              )}
527                            />
528                            <span
529                              data-part="option-label"
530                              {...stylex.props(
531                                s.optionLabel,
532                                isSelected && s.optionLabelSelected,
533                                isOptionDisabled && s.optionLabelDisabled,
534                                resolve(styles.optionLabel, os),
535                              )}
536                            >
537                              {item.name}
538                            </span>
539                          </>
540                        );
541                      }}
542                    </ListBoxItem>
543                  )}
544                </ListBox>
545              </Popover>
546            </>
547          );
548        }}
549      </AriaComboBox>
550    );
551  }
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -1,3 +1,4 @@
+import { useState } from 'react';
 import {
   Button,
   ComboBox as AriaComboBox,
@@ -12,16 +13,71 @@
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
 
+/** State of the whole ComboBox, passed to style functions. */
+export interface ComboBoxState {
+  isOpen: boolean;
+  isDisabled: boolean;
+  isInvalid: boolean;
+  /** The input has focus. */
+  isFocused: boolean;
+  size: 'small' | 'medium';
+}
+export interface FieldState extends ComboBoxState {
+  isHovered: boolean;
+}
+export interface ButtonState extends ComboBoxState {
+  isHovered: boolean;
+  isPressed: boolean;
+}
+export interface PopoverState extends ComboBoxState {
+  placement: string | null;
+  isEntering: boolean;
+  isExiting: boolean;
+}
+export interface OptionState extends ComboBoxState {
+  isHovered: boolean;
+  isFocusedOption: boolean;
+  isSelected: boolean;
+  isOptionDisabled: boolean;
+}
+
+/**
+ * A StyleX style (merged last, so it wins), or a function from the part's
+ * state to one, to style a single state.
+ */
+export type PartStyle<S = ComboBoxState> =
+  StyleXStyles | ((state: S) => StyleXStyles);
+
+export interface ComboBoxStyles {
+  root?: PartStyle;
+  label?: PartStyle;
+  field?: PartStyle<FieldState>;
+  input?: PartStyle;
+  button?: PartStyle<ButtonState>;
+  icon?: PartStyle;
+  description?: PartStyle;
+  error?: PartStyle;
+  popover?: PartStyle<PopoverState>;
+  listbox?: PartStyle;
+  option?: PartStyle<OptionState>;
+  check?: PartStyle<OptionState>;
+  optionLabel?: PartStyle<OptionState>;
+}
+
 export interface ComboBoxProps extends Omit<
   AriaComboBoxProps<ComboBoxItem>,
-  'children' | 'items'
+  'children' | 'items' | 'className' | 'style'
 > {
   items: ComboBoxItem[];
   label: string;
@@ -29,13 +85,245 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** Extra StyleX styles per part, merged after the built-in ones. */
+  styles?: ComboBoxStyles;
+  /**
+   * A `stylex.createTheme(colors, …)` theme for the color tokens of this
+   * ComboBox. Applied to the root and to the popover (which is rendered
+   * outside the root).
+   */
+  theme?: Theme<typeof colors>;
+}
+
+const fadeIn = stylex.keyframes({
+  from: { opacity: 0, transform: 'translateY(-4px)' },
+  to: { opacity: 1, transform: 'translateY(0)' },
+});
+const fadeInTop = stylex.keyframes({
+  from: { opacity: 0, transform: 'translateY(4px)' },
+  to: { opacity: 1, transform: 'translateY(0)' },
+});
+const fadeOut = stylex.keyframes({
+  from: { opacity: 1, transform: 'translateY(0)' },
+  to: { opacity: 0, transform: 'translateY(-4px)' },
+});
+const fadeOutTop = stylex.keyframes({
+  from: { opacity: 1, transform: 'translateY(0)' },
+  to: { opacity: 0, transform: 'translateY(4px)' },
+});
+
+const reduce = '@media (prefers-reduced-motion: reduce)';
+
+const s = stylex.create({
+  root: {
+    boxSizing: 'border-box',
+    display: 'flex',
+    flexDirection: 'column',
+    rowGap: 6,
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
+    alignItems: 'center',
+    backgroundColor: colors.field,
+    boxSizing: 'border-box',
+    columnGap: 4,
+    display: 'flex',
+    outlineColor: 'transparent',
+    outlineOffset: 0,
+    outlineStyle: 'solid',
+    outlineWidth: 2,
+    paddingInlineEnd: 4,
+    transitionDuration: '150ms',
+    transitionProperty: {
+      default: 'border-color, outline-color',
+      [reduce]: 'none',
+    },
+    transitionTimingFunction: 'ease-out',
+  },
+  fieldMedium: { borderRadius: 8, paddingInlineStart: 12, height: 40 },
+  fieldSmall: { borderRadius: 6, paddingInlineStart: 10, height: 32 },
+  fieldHovered: { borderColor: colors.borderStrong },
+  fieldFocused: { borderColor: colors.accent, outlineColor: colors.focus },
+  fieldInvalid: { borderColor: colors.danger },
+  fieldInvalidFocused: { outlineColor: colors.dangerFocus },
+  fieldDisabled: {
+    borderColor: colors.border,
+    backgroundColor: colors.fieldDisabled,
+    outlineColor: 'transparent',
+  },
+
+  input: {
+    margin: 0,
+    padding: 0,
+    borderStyle: 'none',
+    borderWidth: 0,
+    backgroundColor: 'transparent',
+    boxSizing: 'border-box',
+    color: colors.text,
+    flexBasis: 0,
+    flexGrow: 1,
+    flexShrink: 1,
+    fontFamily: 'inherit',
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
+    margin: 0,
+    padding: 0,
+    borderStyle: 'none',
+    borderWidth: 0,
+    alignItems: 'center',
+    backgroundColor: 'transparent',
+    boxSizing: 'border-box',
+    color: colors.textSoft,
+    cursor: 'pointer',
+    display: 'flex',
+    flexShrink: 0,
+    justifyContent: 'center',
+    transitionDuration: '150ms',
+    transitionProperty: { default: 'background-color', [reduce]: 'none' },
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
+    flexShrink: 0,
+    transform: 'rotate(0deg)',
+    transitionDuration: '150ms',
+    transitionProperty: { default: 'transform', [reduce]: 'none' },
+    transitionTimingFunction: 'ease-out',
+  },
+  iconOpen: { transform: 'rotate(180deg)' },
+
+  help: { margin: 0, fontSize: 12, fontWeight: 400, lineHeight: '16px' },
+  description: { color: colors.textSoft },
+  error: { color: colors.dangerText },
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
+    width: 'var(--trigger-width)',
+  },
+  popoverMedium: { borderRadius: 10 },
+  popoverSmall: { borderRadius: 8 },
+  entering: {
+    animationDuration: '150ms',
+    animationName: { default: fadeIn, [reduce]: 'none' },
+    animationTimingFunction: 'ease-out',
+  },
+  enteringTop: {
+    animationName: { default: fadeInTop, [reduce]: 'none' },
+  },
+  exiting: {
+    animationDuration: '100ms',
+    animationFillMode: 'forwards',
+    animationName: { default: fadeOut, [reduce]: 'none' },
+    animationTimingFunction: 'ease-in',
+  },
+  exitingTop: {
+    animationName: { default: fadeOutTop, [reduce]: 'none' },
+  },
+
+  listbox: {
+    margin: 0,
+    padding: 0,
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
+    alignItems: 'center',
+    backgroundColor: 'transparent',
+    boxSizing: 'border-box',
+    columnGap: 8,
+    cursor: 'pointer',
+    display: 'flex',
+    flexShrink: 0,
+    outlineStyle: 'none',
+    paddingInlineEnd: 8,
+    paddingInlineStart: 8,
+  },
+  optionMedium: { borderRadius: 6, height: 32 },
+  optionSmall: { borderRadius: 4, height: 28 },
+  optionHighlighted: { backgroundColor: colors.hover },
+  optionDisabled: { backgroundColor: 'transparent', cursor: 'default' },
+
+  check: {
+    color: colors.accent,
+    display: 'block',
+    flexShrink: 0,
+    visibility: 'hidden',
+  },
+  checkShown: { visibility: 'visible' },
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
+function resolve<S>(style: PartStyle<S> | undefined, state: S) {
+  return typeof style === 'function' ? style(state) : style;
+}
+
+/** Class name from StyleX styles, for React Aria's `className`. */
+function cls(...styles: unknown[]): string {
+  return (
+    (stylex.props(...(styles as [StyleXStyles])).className as
+      string | undefined) ?? ''
+  );
 }
 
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
@@ -44,35 +332,220 @@
   description,
   errorMessage,
   size = 'medium',
+  styles = {},
+  theme,
   ...props
 }: ComboBoxProps) {
+  const medium = size === 'medium';
+  const [isFocused, setFocused] = useState(false);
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
-          )}
-        </ListBox>
-      </Popover>
+    <AriaComboBox
+      {...props}
+      items={items}
+      data-part="root"
+      data-size={size}
+      className={({ isOpen, isDisabled, isInvalid }) =>
+        cls(
+          s.root,
+          theme,
+          resolve(styles.root, {
+            isOpen,
+            isDisabled,
+            isInvalid,
+            isFocused,
+            size,
+          }),
+        )
+      }
+    >
+      {({ isOpen, isDisabled, isInvalid }) => {
+        const st: ComboBoxState = {
+          isOpen,
+          isDisabled,
+          isInvalid,
+          isFocused,
+          size,
+        };
+        return (
+          <>
+            <Label
+              data-part="label"
+              className={cls(
+                s.label,
+                isDisabled && s.labelDisabled,
+                resolve(styles.label, st),
+              )}
+            >
+              {label}
+            </Label>
+            <Group
+              data-part="field"
+              className={({ isHovered }) =>
+                cls(
+                  s.field,
+                  medium ? s.fieldMedium : s.fieldSmall,
+                  isHovered && s.fieldHovered,
+                  isFocused && s.fieldFocused,
+                  isInvalid && s.fieldInvalid,
+                  isInvalid && isFocused && s.fieldInvalidFocused,
+                  isDisabled && s.fieldDisabled,
+                  resolve(styles.field, { ...st, isHovered }),
+                )
+              }
+            >
+              <Input
+                data-part="input"
+                onFocus={() => setFocused(true)}
+                onBlur={() => setFocused(false)}
+                placeholder={placeholder}
+                className={cls(
+                  s.input,
+                  isDisabled && s.inputDisabled,
+                  resolve(styles.input, st),
+                )}
+              />
+              <Button
+                data-part="button"
+                className={({ isHovered, isPressed }) =>
+                  cls(
+                    s.button,
+                    medium ? s.buttonMedium : s.buttonSmall,
+                    isHovered && s.buttonHovered,
+                    isPressed && s.buttonPressed,
+                    isDisabled && s.buttonDisabled,
+                    resolve(styles.button, { ...st, isHovered, isPressed }),
+                  )
+                }
+              >
+                <ChevronIcon
+                  data-part="icon"
+                  {...stylex.props(
+                    s.icon,
+                    isOpen && s.iconOpen,
+                    resolve(styles.icon, st),
+                  )}
+                />
+              </Button>
+            </Group>
+            {description && (
+              <Text
+                slot="description"
+                data-part="description"
+                className={cls(
+                  s.help,
+                  s.description,
+                  resolve(styles.description, st),
+                )}
+              >
+                {description}
+              </Text>
+            )}
+            {errorMessage && (
+              <FieldError
+                data-part="error"
+                className={cls(s.help, s.error, resolve(styles.error, st))}
+              >
+                {errorMessage}
+              </FieldError>
+            )}
+            <Popover
+              data-part="popover"
+              data-size={size}
+              offset={4}
+              maxHeight={280}
+              className={({ placement, isEntering, isExiting }) => {
+                const top = placement === 'top';
+                return cls(
+                  s.popover,
+                  medium ? s.popoverMedium : s.popoverSmall,
+                  isEntering && s.entering,
+                  isEntering && top && s.enteringTop,
+                  isExiting && s.exiting,
+                  isExiting && top && s.exitingTop,
+                  theme,
+                  resolve(styles.popover, {
+                    ...st,
+                    placement: placement ?? null,
+                    isEntering,
+                    isExiting,
+                  }),
+                );
+              }}
+            >
+              <ListBox
+                data-part="listbox"
+                className={cls(s.listbox, resolve(styles.listbox, st))}
+              >
+                {(item: ComboBoxItem) => (
+                  <ListBoxItem
+                    id={item.id}
+                    textValue={item.name}
+                    data-part="option"
+                    className={({
+                      isHovered,
+                      isFocused: isFocusedOption,
+                      isSelected,
+                      isDisabled: isOptionDisabled,
+                    }) =>
+                      cls(
+                        s.option,
+                        medium ? s.optionMedium : s.optionSmall,
+                        (isHovered || isFocusedOption) && s.optionHighlighted,
+                        isOptionDisabled && s.optionDisabled,
+                        resolve(styles.option, {
+                          ...st,
+                          isHovered,
+                          isFocusedOption,
+                          isSelected,
+                          isOptionDisabled,
+                        }),
+                      )
+                    }
+                  >
+                    {({
+                      isHovered,
+                      isFocused: isFocusedOption,
+                      isSelected,
+                      isDisabled: isOptionDisabled,
+                    }) => {
+                      const os: OptionState = {
+                        ...st,
+                        isHovered,
+                        isFocusedOption,
+                        isSelected,
+                        isOptionDisabled,
+                      };
+                      return (
+                        <>
+                          <CheckIcon
+                            data-part="check"
+                            {...stylex.props(
+                              s.check,
+                              isSelected && !isOptionDisabled && s.checkShown,
+                              resolve(styles.check, os),
+                            )}
+                          />
+                          <span
+                            data-part="option-label"
+                            {...stylex.props(
+                              s.optionLabel,
+                              isSelected && s.optionLabelSelected,
+                              isOptionDisabled && s.optionLabelDisabled,
+                              resolve(styles.optionLabel, os),
+                            )}
+                          >
+                            {item.name}
+                          </span>
+                        </>
+                      );
+                    }}
+                  </ListBoxItem>
+                )}
+              </ListBox>
+            </Popover>
+          </>
+        );
+      }}
     </AriaComboBox>
   );
 }
```
