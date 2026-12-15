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
The ComboBox in `src/ComboBox.tsx` is now styled with StyleX to match `SPEC.md`, and it's the only file I changed. `pnpm build`, `pnpm typecheck` and `pnpm lint` all pass with no warnings, and `pnpm screenshot` saved the page and both open lists.

I measured the built page in a browser. Sizes for both `medium` and `small`, the field colors for the default, invalid, disabled and disabled-invalid states, and the focus rings for focused and invalid-focused all match the spec. The popover lines up with the field's left edge at the same width, 4px below it, and flips to 4px above near the bottom of the page. Options are 32px tall with the label starting 32px in, the disabled option is `text-disabled`, and the popover closes cleanly. I didn't measure hover states, the selected option's look, or the reduced-motion behaviour; those are only checked by eye in the screenshots, or not at all.

**One thing to know:** the page's own CSS in `src/gallery.css` (`button, input { font: inherit; color: inherit }`) overrides StyleX's rules, because StyleX puts its styles in CSS layers in this project. So I also set the input's font and color on the field, and the input inherits them. The input's own font and color styles still apply on pages without that reset. On this page, though, a user who wants a different input text color or font has to set it on `field` instead.

## How a user customizes the ComboBox

There are two props: `styles` and `theme`. Neither one switches a look on or off.

**`styles`: StyleX styles for the root and every part.** The keys match the `data-part` names, except `option-label` is `optionLabel`. Each one takes either:
- styles made with `stylex.create`, or
- a function that gets the part's current state and returns styles. This is how you style one state.

Your styles are applied after the component's own, so they win.

```tsx
const s = stylex.create({
  root: { width: '100%' },
  hoverBorder: { borderColor: colors.brand },
});

<ComboBox
  styles={{
    root: s.root,
    field: ({ isHovered, isDisabled }) => isHovered && !isDisabled && s.hoverBorder,
  }}
/>
```

Each part's state includes React Aria's own values (`isHovered`, `isFocusWithin`, `isPressed`, `isSelected`, `isEntering`, `placement`…) plus `size`. The field and button also get `isOpen`.

**`theme`: color token values for one ComboBox.** Pass the result of `stylex.createTheme(colors, {...})`. It's applied to the root and also to the popover, because the popover is rendered outside the root:

```tsx
const brand = stylex.createTheme(colors, { accent: colors.brand, focus: colors.brandFocus });
<ComboBox theme={brand} />
```
````

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `src/ComboBox.tsx` (changed)

```tsx
  1  import * as stylex from '@stylexjs/stylex';
  2  import type { StyleXStyles, Theme } from '@stylexjs/stylex';
  3  import type { CSSProperties } from 'react';
  4  import {
  5    Button,
  6    ComboBox as AriaComboBox,
  7    FieldError,
  8    Group,
  9    Input,
 10    Label,
 11    ListBox,
 12    ListBoxItem,
 13    Popover,
 14    Text,
 15  } from 'react-aria-components';
 16  import type {
 17    ComboBoxProps as AriaComboBoxProps,
 18    ButtonRenderProps,
 19    ComboBoxRenderProps,
 20    GroupRenderProps,
 21    InputRenderProps,
 22    ListBoxItemRenderProps,
 23    ListBoxRenderProps,
 24    PopoverRenderProps,
 25  } from 'react-aria-components';
 26  
 27  import { CheckIcon, ChevronIcon } from './icons';
 28  import { colors } from './tokens.stylex';
 29  
 30  export interface ComboBoxItem {
 31    id: string;
 32    name: string;
 33  }
 34  
 35  export type ComboBoxSize = 'small' | 'medium';
 36  
 37  /** The state of the whole ComboBox, given to the root, label, icon, description and error styles. */
 38  export type ComboBoxState = ComboBoxRenderProps & { size: ComboBoxSize };
 39  /** The state given to the field styles. */
 40  export type ComboBoxFieldState = GroupRenderProps & {
 41    size: ComboBoxSize;
 42    isOpen: boolean;
 43  };
 44  /** The state given to the input styles. */
 45  export type ComboBoxInputState = InputRenderProps & { size: ComboBoxSize };
 46  /** The state given to the button styles. */
 47  export type ComboBoxButtonState = ButtonRenderProps & {
 48    size: ComboBoxSize;
 49    isOpen: boolean;
 50  };
 51  /** The state given to the popover styles. */
 52  export type ComboBoxPopoverState = PopoverRenderProps & { size: ComboBoxSize };
 53  /** The state given to the listbox styles. */
 54  export type ComboBoxListBoxState = ListBoxRenderProps & { size: ComboBoxSize };
 55  /** The state given to the option, checkmark and option label styles. */
 56  export type ComboBoxOptionState = ListBoxItemRenderProps & {
 57    size: ComboBoxSize;
 58  };
 59  
 60  /**
 61   * The styles of one part: StyleX styles, or a function that returns StyleX
 62   * styles for the part's current state.
 63   */
 64  export type ComboBoxStyle<State> =
 65    StyleXStyles | ((state: State) => StyleXStyles);
 66  
 67  /**
 68   * StyleX styles for each part, keyed like the `data-part` attributes
 69   * (`option-label` is `optionLabel`). They are applied after the ComboBox's own
 70   * styles, so they win.
 71   */
 72  export interface ComboBoxStyles {
 73    root?: ComboBoxStyle<ComboBoxState>;
 74    label?: ComboBoxStyle<ComboBoxState>;
 75    field?: ComboBoxStyle<ComboBoxFieldState>;
 76    input?: ComboBoxStyle<ComboBoxInputState>;
 77    button?: ComboBoxStyle<ComboBoxButtonState>;
 78    icon?: ComboBoxStyle<ComboBoxState>;
 79    description?: ComboBoxStyle<ComboBoxState>;
 80    error?: ComboBoxStyle<ComboBoxState>;
 81    popover?: ComboBoxStyle<ComboBoxPopoverState>;
 82    listbox?: ComboBoxStyle<ComboBoxListBoxState>;
 83    option?: ComboBoxStyle<ComboBoxOptionState>;
 84    check?: ComboBoxStyle<ComboBoxOptionState>;
 85    optionLabel?: ComboBoxStyle<ComboBoxOptionState>;
 86  }
 87  
 88  export interface ComboBoxProps extends Omit<
 89    AriaComboBoxProps<ComboBoxItem>,
 90    'children' | 'items' | 'className' | 'style'
 91  > {
 92    items: ComboBoxItem[];
 93    label: string;
 94    placeholder?: string;
 95    description?: string;
 96    errorMessage?: string;
 97    size?: ComboBoxSize;
 98    /** StyleX styles for the root and each part. */
 99    styles?: ComboBoxStyles;
100    /**
101     * A `stylex.createTheme(colors, {...})` theme: new values of the color
102     * tokens for this ComboBox, including its popover.
103     */
104    theme?: Theme<typeof colors>;
105  }
106  
107  const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)';
108  
109  const enterFromAbove = stylex.keyframes({
110    from: { opacity: 0, transform: 'translateY(-4px)' },
111    to: { opacity: 1, transform: 'translateY(0)' },
112  });
113  const enterFromBelow = stylex.keyframes({
114    from: { opacity: 0, transform: 'translateY(4px)' },
115    to: { opacity: 1, transform: 'translateY(0)' },
116  });
117  const exitUp = stylex.keyframes({
118    from: { opacity: 1, transform: 'translateY(0)' },
119    to: { opacity: 0, transform: 'translateY(-4px)' },
120  });
121  const exitDown = stylex.keyframes({
122    from: { opacity: 1, transform: 'translateY(0)' },
123    to: { opacity: 0, transform: 'translateY(4px)' },
124  });
125  
126  const styles = stylex.create({
127    root: {
128      gap: 6,
129      display: 'flex',
130      flexDirection: 'column',
131      width: 240,
132    },
133    label: {
134      color: colors.text,
135      fontSize: 12,
136      fontWeight: 600,
137      lineHeight: '16px',
138    },
139    labelDisabled: {
140      color: colors.textDisabled,
141    },
142    field: {
143      borderColor: colors.border,
144      borderRadius: 8,
145      borderStyle: 'solid',
146      borderWidth: 1,
147      gap: 4,
148      alignItems: 'center',
149      backgroundColor: colors.field,
150      boxSizing: 'border-box',
151      // The input inherits its text styles from the field too, for pages that
152      // reset inputs to `font: inherit; color: inherit`.
153      color: colors.text,
154      display: 'flex',
155      fontSize: 14,
156      fontWeight: 400,
157      lineHeight: '20px',
158      outlineColor: colors.focus,
159      outlineOffset: 0,
160      outlineStyle: 'none',
161      outlineWidth: 2,
162      paddingInlineEnd: 4,
163      paddingInlineStart: 12,
164      transitionDuration: { [REDUCED_MOTION]: '0s', default: '150ms' },
165      transitionProperty: 'border-color, outline-color',
166      transitionTimingFunction: 'ease-out',
167      height: 40,
168    },
169    fieldSmall: {
170      borderRadius: 6,
171      paddingInlineStart: 10,
172      height: 32,
173    },
174    fieldHovered: {
175      borderColor: colors.borderStrong,
176    },
177    fieldFocused: {
178      borderColor: colors.accent,
179      outlineStyle: 'solid',
180    },
181    fieldInvalid: {
182      borderColor: colors.danger,
183      outlineColor: colors.dangerFocus,
184    },
185    fieldDisabled: {
186      borderColor: colors.border,
187      backgroundColor: colors.fieldDisabled,
188      color: colors.textDisabled,
189      outlineStyle: 'none',
190    },
191    input: {
192      margin: 0,
193      padding: 0,
194      borderWidth: 0,
195      backgroundColor: 'transparent',
196      color: {
197        default: colors.text,
198        '::placeholder': colors.textSoft,
199      },
200      flexBasis: 0,
201      flexGrow: 1,
202      flexShrink: 1,
203      fontFamily: 'inherit',
204      fontSize: 14,
205      fontWeight: 400,
206      lineHeight: '20px',
207      outlineStyle: 'none',
208      minWidth: 0,
209    },
210    inputDisabled: {
211      color: {
212        default: colors.textDisabled,
213        '::placeholder': colors.textDisabled,
214      },
215    },
216    button: {
217      margin: 0,
218      padding: 0,
219      borderRadius: 6,
220      borderWidth: 0,
221      alignItems: 'center',
222      backgroundColor: 'transparent',
223      boxSizing: 'border-box',
224      color: colors.textSoft,
225      display: 'flex',
226      flexShrink: 0,
227      justifyContent: 'center',
228      outlineStyle: 'none',
229      transitionDuration: { [REDUCED_MOTION]: '0s', default: '150ms' },
230      transitionProperty: 'background-color',
231      transitionTimingFunction: 'ease-out',
232      height: 32,
233      width: 32,
234    },
235    buttonSmall: {
236      borderRadius: 4,
237      height: 24,
238      width: 24,
239    },
240    buttonHovered: {
241      backgroundColor: colors.hover,
242    },
243    buttonPressed: {
244      backgroundColor: colors.pressed,
245    },
246    buttonDisabled: {
247      backgroundColor: 'transparent',
248    },
249    icon: {
250      color: colors.textSoft,
251      display: 'block',
252      flexShrink: 0,
253      transform: 'rotate(0deg)',
254      transitionDuration: { [REDUCED_MOTION]: '0s', default: '150ms' },
255      transitionProperty: 'transform',
256      transitionTimingFunction: 'ease-out',
257    },
258    iconOpen: {
259      transform: 'rotate(180deg)',
260    },
261    iconDisabled: {
262      color: colors.textDisabled,
263    },
264    helpText: {
265      fontSize: 12,
266      fontWeight: 400,
267      lineHeight: '16px',
268    },
269    description: {
270      color: colors.textSoft,
271    },
272    error: {
273      color: colors.dangerText,
274    },
275    popover: {
276      borderColor: colors.border,
277      borderRadius: 10,
278      borderStyle: 'solid',
279      borderWidth: 1,
280      overflow: 'hidden',
281      backgroundColor: colors.popover,
282      boxShadow: `0 8px 24px 0 ${colors.shadow}`,
283      boxSizing: 'border-box',
284      display: 'flex',
285      flexDirection: 'column',
286      outlineStyle: 'none',
287      width: 'var(--trigger-width)',
288    },
289    popoverSmall: {
290      borderRadius: 8,
291    },
292    popoverEntering: {
293      animationDuration: '150ms',
294      animationName: { [REDUCED_MOTION]: 'none', default: enterFromAbove },
295      animationTimingFunction: 'ease-out',
296    },
297    popoverEnteringTop: {
298      animationName: { [REDUCED_MOTION]: 'none', default: enterFromBelow },
299    },
300    popoverExiting: {
301      animationDuration: '100ms',
302      animationFillMode: 'forwards',
303      animationName: { [REDUCED_MOTION]: 'none', default: exitUp },
304      animationTimingFunction: 'ease-in',
305    },
306    popoverExitingTop: {
307      animationName: { [REDUCED_MOTION]: 'none', default: exitDown },
308    },
309    listbox: {
310      padding: 4,
311      gap: 0,
312      boxSizing: 'border-box',
313      display: 'flex',
314      flexDirection: 'column',
315      flexGrow: 1,
316      flexShrink: 1,
317      outlineStyle: 'none',
318      minHeight: 0,
319      overflowY: 'auto',
320    },
321    option: {
322      borderRadius: 6,
323      gap: 8,
324      paddingInline: 8,
325      alignItems: 'center',
326      backgroundColor: 'transparent',
327      boxSizing: 'border-box',
328      cursor: 'default',
329      display: 'flex',
330      flexShrink: 0,
331      outlineStyle: 'none',
332      height: 32,
333    },
334    optionSmall: {
335      borderRadius: 4,
336      height: 28,
337    },
338    optionHighlighted: {
339      backgroundColor: colors.hover,
340    },
341    optionDisabled: {
342      backgroundColor: 'transparent',
343    },
344    check: {
345      color: colors.accent,
346      display: 'block',
347      flexShrink: 0,
348      visibility: 'hidden',
349    },
350    checkShown: {
351      visibility: 'visible',
352    },
353    optionLabel: {
354      overflow: 'hidden',
355      color: colors.text,
356      fontSize: 14,
357      fontWeight: 400,
358      lineHeight: '20px',
359      textOverflow: 'ellipsis',
360      whiteSpace: 'nowrap',
361      minWidth: 0,
362    },
363    optionLabelSelected: {
364      fontWeight: 600,
365    },
366    optionLabelDisabled: {
367      color: colors.textDisabled,
368    },
369  });
370  
371  /** Resolves a part's user style for the part's state. */
372  function resolve<State>(
373    style: ComboBoxStyle<State> | undefined,
374    state: State,
375  ): StyleXStyles {
376    return typeof style === 'function' ? style(state) : style;
377  }
378  
379  /**
380   * Turns StyleX styles into the `className` and `style` render props of a
381   * React Aria component, keeping the styles React Aria sets itself.
382   */
383  function ariaProps<Values>(
384    get: (values: Values) => StyleXStyles,
385    theme?: Theme<typeof colors>,
386  ) {
387    return {
388      className: (values: Values) =>
389        stylex.props(theme, get(values)).className ?? '',
390      style: (values: Values & { defaultStyle: CSSProperties }) => ({
391        ...values.defaultStyle,
392        ...stylex.props(theme, get(values)).style,
393      }),
394    };
395  }
396  
397  /**
398   * A ComboBox built on React Aria Components, styled with StyleX.
399   *
400   * Customize it with `styles` (StyleX styles for each part, or functions of the
401   * part's state that return them) and `theme` (a `stylex.createTheme` of the
402   * color tokens).
403   */
404  export function ComboBox({
405    items,
406    label,
407    placeholder,
408    description,
409    errorMessage,
410    size = 'medium',
411    styles: custom = {},
412    theme,
413    ...props
414  }: ComboBoxProps) {
415    const small = size === 'small';
416    return (
417      <AriaComboBox
418        {...props}
419        items={items}
420        data-part="root"
421        data-size={size}
422        {...ariaProps(
423          (state: ComboBoxRenderProps) => [
424            styles.root,
425            resolve(custom.root, { ...state, size }),
426          ],
427          theme,
428        )}
429      >
430        {(rootState) => {
431          const state: ComboBoxState = { ...rootState, size };
432          return (
433            <>
434              <Label
435                data-part="label"
436                {...stylex.props(
437                  styles.label,
438                  state.isDisabled && styles.labelDisabled,
439                  resolve(custom.label, state),
440                )}
441              >
442                {label}
443              </Label>
444              <Group
445                data-part="field"
446                {...ariaProps((field: GroupRenderProps) => [
447                  styles.field,
448                  small && styles.fieldSmall,
449                  field.isHovered && styles.fieldHovered,
450                  field.isFocusWithin && styles.fieldFocused,
451                  field.isInvalid && styles.fieldInvalid,
452                  field.isDisabled && styles.fieldDisabled,
453                  resolve(custom.field, {
454                    ...field,
455                    size,
456                    isOpen: state.isOpen,
457                  }),
458                ])}
459              >
460                <Input
461                  data-part="input"
462                  placeholder={placeholder}
463                  {...ariaProps((input: InputRenderProps) => [
464                    styles.input,
465                    input.isDisabled && styles.inputDisabled,
466                    resolve(custom.input, { ...input, size }),
467                  ])}
468                />
469                <Button
470                  data-part="button"
471                  {...ariaProps((button: ButtonRenderProps) => [
472                    styles.button,
473                    small && styles.buttonSmall,
474                    button.isHovered && styles.buttonHovered,
475                    button.isPressed && styles.buttonPressed,
476                    button.isDisabled && styles.buttonDisabled,
477                    resolve(custom.button, {
478                      ...button,
479                      size,
480                      isOpen: state.isOpen,
481                    }),
482                  ])}
483                >
484                  <ChevronIcon
485                    data-part="icon"
486                    {...stylex.props(
487                      styles.icon,
488                      state.isOpen && styles.iconOpen,
489                      state.isDisabled && styles.iconDisabled,
490                      resolve(custom.icon, state),
491                    )}
492                  />
493                </Button>
494              </Group>
495              {description && (
496                <Text
497                  slot="description"
498                  data-part="description"
499                  {...stylex.props(
500                    styles.helpText,
501                    styles.description,
502                    resolve(custom.description, state),
503                  )}
504                >
505                  {description}
506                </Text>
507              )}
508              {errorMessage && (
509                <FieldError
510                  data-part="error"
511                  {...stylex.props(
512                    styles.helpText,
513                    styles.error,
514                    resolve(custom.error, state),
515                  )}
516                >
517                  {errorMessage}
518                </FieldError>
519              )}
520              <Popover
521                data-part="popover"
522                data-size={size}
523                offset={4}
524                maxHeight={280}
525                {...ariaProps((popover: PopoverRenderProps) => {
526                  const top = popover.placement === 'top';
527                  return [
528                    styles.popover,
529                    small && styles.popoverSmall,
530                    popover.isEntering && styles.popoverEntering,
531                    popover.isEntering && top && styles.popoverEnteringTop,
532                    popover.isExiting && styles.popoverExiting,
533                    popover.isExiting && top && styles.popoverExitingTop,
534                    resolve(custom.popover, { ...popover, size }),
535                  ];
536                }, theme)}
537              >
538                <ListBox
539                  data-part="listbox"
540                  {...ariaProps((listbox: ListBoxRenderProps) => [
541                    styles.listbox,
542                    resolve(custom.listbox, { ...listbox, size }),
543                  ])}
544                >
545                  {(item: ComboBoxItem) => (
546                    <ListBoxItem
547                      id={item.id}
548                      textValue={item.name}
549                      data-part="option"
550                      {...ariaProps((option: ListBoxItemRenderProps) => [
551                        styles.option,
552                        small && styles.optionSmall,
553                        (option.isFocused || option.isHovered) &&
554                          styles.optionHighlighted,
555                        option.isDisabled && styles.optionDisabled,
556                        resolve(custom.option, { ...option, size }),
557                      ])}
558                    >
559                      {(optionState) => {
560                        const option: ComboBoxOptionState = {
561                          ...optionState,
562                          size,
563                        };
564                        return (
565                          <>
566                            <CheckIcon
567                              data-part="check"
568                              {...stylex.props(
569                                styles.check,
570                                option.isSelected &&
571                                  !option.isDisabled &&
572                                  styles.checkShown,
573                                resolve(custom.check, option),
574                              )}
575                            />
576                            <span
577                              data-part="option-label"
578                              {...stylex.props(
579                                styles.optionLabel,
580                                option.isSelected && styles.optionLabelSelected,
581                                option.isDisabled && styles.optionLabelDisabled,
582                                resolve(custom.optionLabel, option),
583                              )}
584                            >
585                              {item.name}
586                            </span>
587                          </>
588                        );
589                      }}
590                    </ListBoxItem>
591                  )}
592                </ListBox>
593              </Popover>
594            </>
595          );
596        }}
597      </AriaComboBox>
598    );
599  }
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -1,3 +1,6 @@
+import * as stylex from '@stylexjs/stylex';
+import type { StyleXStyles, Theme } from '@stylexjs/stylex';
+import type { CSSProperties } from 'react';
 import {
   Button,
   ComboBox as AriaComboBox,
@@ -10,32 +13,393 @@
   Popover,
   Text,
 } from 'react-aria-components';
-import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
+import type {
+  ComboBoxProps as AriaComboBoxProps,
+  ButtonRenderProps,
+  ComboBoxRenderProps,
+  GroupRenderProps,
+  InputRenderProps,
+  ListBoxItemRenderProps,
+  ListBoxRenderProps,
+  PopoverRenderProps,
+} from 'react-aria-components';
 
 import { CheckIcon, ChevronIcon } from './icons';
+import { colors } from './tokens.stylex';
 
 export interface ComboBoxItem {
   id: string;
   name: string;
 }
 
+export type ComboBoxSize = 'small' | 'medium';
+
+/** The state of the whole ComboBox, given to the root, label, icon, description and error styles. */
+export type ComboBoxState = ComboBoxRenderProps & { size: ComboBoxSize };
+/** The state given to the field styles. */
+export type ComboBoxFieldState = GroupRenderProps & {
+  size: ComboBoxSize;
+  isOpen: boolean;
+};
+/** The state given to the input styles. */
+export type ComboBoxInputState = InputRenderProps & { size: ComboBoxSize };
+/** The state given to the button styles. */
+export type ComboBoxButtonState = ButtonRenderProps & {
+  size: ComboBoxSize;
+  isOpen: boolean;
+};
+/** The state given to the popover styles. */
+export type ComboBoxPopoverState = PopoverRenderProps & { size: ComboBoxSize };
+/** The state given to the listbox styles. */
+export type ComboBoxListBoxState = ListBoxRenderProps & { size: ComboBoxSize };
+/** The state given to the option, checkmark and option label styles. */
+export type ComboBoxOptionState = ListBoxItemRenderProps & {
+  size: ComboBoxSize;
+};
+
+/**
+ * The styles of one part: StyleX styles, or a function that returns StyleX
+ * styles for the part's current state.
+ */
+export type ComboBoxStyle<State> =
+  StyleXStyles | ((state: State) => StyleXStyles);
+
+/**
+ * StyleX styles for each part, keyed like the `data-part` attributes
+ * (`option-label` is `optionLabel`). They are applied after the ComboBox's own
+ * styles, so they win.
+ */
+export interface ComboBoxStyles {
+  root?: ComboBoxStyle<ComboBoxState>;
+  label?: ComboBoxStyle<ComboBoxState>;
+  field?: ComboBoxStyle<ComboBoxFieldState>;
+  input?: ComboBoxStyle<ComboBoxInputState>;
+  button?: ComboBoxStyle<ComboBoxButtonState>;
+  icon?: ComboBoxStyle<ComboBoxState>;
+  description?: ComboBoxStyle<ComboBoxState>;
+  error?: ComboBoxStyle<ComboBoxState>;
+  popover?: ComboBoxStyle<ComboBoxPopoverState>;
+  listbox?: ComboBoxStyle<ComboBoxListBoxState>;
+  option?: ComboBoxStyle<ComboBoxOptionState>;
+  check?: ComboBoxStyle<ComboBoxOptionState>;
+  optionLabel?: ComboBoxStyle<ComboBoxOptionState>;
+}
+
 export interface ComboBoxProps extends Omit<
   AriaComboBoxProps<ComboBoxItem>,
-  'children' | 'items'
+  'children' | 'items' | 'className' | 'style'
 > {
   items: ComboBoxItem[];
   label: string;
   placeholder?: string;
   description?: string;
   errorMessage?: string;
-  size?: 'small' | 'medium';
+  size?: ComboBoxSize;
+  /** StyleX styles for the root and each part. */
+  styles?: ComboBoxStyles;
+  /**
+   * A `stylex.createTheme(colors, {...})` theme: new values of the color
+   * tokens for this ComboBox, including its popover.
+   */
+  theme?: Theme<typeof colors>;
+}
+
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
+    borderColor: colors.border,
+    borderRadius: 8,
+    borderStyle: 'solid',
+    borderWidth: 1,
+    gap: 4,
+    alignItems: 'center',
+    backgroundColor: colors.field,
+    boxSizing: 'border-box',
+    // The input inherits its text styles from the field too, for pages that
+    // reset inputs to `font: inherit; color: inherit`.
+    color: colors.text,
+    display: 'flex',
+    fontSize: 14,
+    fontWeight: 400,
+    lineHeight: '20px',
+    outlineColor: colors.focus,
+    outlineOffset: 0,
+    outlineStyle: 'none',
+    outlineWidth: 2,
+    paddingInlineEnd: 4,
+    paddingInlineStart: 12,
+    transitionDuration: { [REDUCED_MOTION]: '0s', default: '150ms' },
+    transitionProperty: 'border-color, outline-color',
+    transitionTimingFunction: 'ease-out',
+    height: 40,
+  },
+  fieldSmall: {
+    borderRadius: 6,
+    paddingInlineStart: 10,
+    height: 32,
+  },
+  fieldHovered: {
+    borderColor: colors.borderStrong,
+  },
+  fieldFocused: {
+    borderColor: colors.accent,
+    outlineStyle: 'solid',
+  },
+  fieldInvalid: {
+    borderColor: colors.danger,
+    outlineColor: colors.dangerFocus,
+  },
+  fieldDisabled: {
+    borderColor: colors.border,
+    backgroundColor: colors.fieldDisabled,
+    color: colors.textDisabled,
+    outlineStyle: 'none',
+  },
+  input: {
+    margin: 0,
+    padding: 0,
+    borderWidth: 0,
+    backgroundColor: 'transparent',
+    color: {
+      default: colors.text,
+      '::placeholder': colors.textSoft,
+    },
+    flexBasis: 0,
+    flexGrow: 1,
+    flexShrink: 1,
+    fontFamily: 'inherit',
+    fontSize: 14,
+    fontWeight: 400,
+    lineHeight: '20px',
+    outlineStyle: 'none',
+    minWidth: 0,
+  },
+  inputDisabled: {
+    color: {
+      default: colors.textDisabled,
+      '::placeholder': colors.textDisabled,
+    },
+  },
+  button: {
+    margin: 0,
+    padding: 0,
+    borderRadius: 6,
+    borderWidth: 0,
+    alignItems: 'center',
+    backgroundColor: 'transparent',
+    boxSizing: 'border-box',
+    color: colors.textSoft,
+    display: 'flex',
+    flexShrink: 0,
+    justifyContent: 'center',
+    outlineStyle: 'none',
+    transitionDuration: { [REDUCED_MOTION]: '0s', default: '150ms' },
+    transitionProperty: 'background-color',
+    transitionTimingFunction: 'ease-out',
+    height: 32,
+    width: 32,
+  },
+  buttonSmall: {
+    borderRadius: 4,
+    height: 24,
+    width: 24,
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
+  helpText: {
+    fontSize: 12,
+    fontWeight: 400,
+    lineHeight: '16px',
+  },
+  description: {
+    color: colors.textSoft,
+  },
+  error: {
+    color: colors.dangerText,
+  },
+  popover: {
+    borderColor: colors.border,
+    borderRadius: 10,
+    borderStyle: 'solid',
+    borderWidth: 1,
+    overflow: 'hidden',
+    backgroundColor: colors.popover,
+    boxShadow: `0 8px 24px 0 ${colors.shadow}`,
+    boxSizing: 'border-box',
+    display: 'flex',
+    flexDirection: 'column',
+    outlineStyle: 'none',
+    width: 'var(--trigger-width)',
+  },
+  popoverSmall: {
+    borderRadius: 8,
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
+  listbox: {
+    padding: 4,
+    gap: 0,
+    boxSizing: 'border-box',
+    display: 'flex',
+    flexDirection: 'column',
+    flexGrow: 1,
+    flexShrink: 1,
+    outlineStyle: 'none',
+    minHeight: 0,
+    overflowY: 'auto',
+  },
+  option: {
+    borderRadius: 6,
+    gap: 8,
+    paddingInline: 8,
+    alignItems: 'center',
+    backgroundColor: 'transparent',
+    boxSizing: 'border-box',
+    cursor: 'default',
+    display: 'flex',
+    flexShrink: 0,
+    outlineStyle: 'none',
+    height: 32,
+  },
+  optionSmall: {
+    borderRadius: 4,
+    height: 28,
+  },
+  optionHighlighted: {
+    backgroundColor: colors.hover,
+  },
+  optionDisabled: {
+    backgroundColor: 'transparent',
+  },
+  check: {
+    color: colors.accent,
+    display: 'block',
+    flexShrink: 0,
+    visibility: 'hidden',
+  },
+  checkShown: {
+    visibility: 'visible',
+  },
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
+/** Resolves a part's user style for the part's state. */
+function resolve<State>(
+  style: ComboBoxStyle<State> | undefined,
+  state: State,
+): StyleXStyles {
+  return typeof style === 'function' ? style(state) : style;
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * Turns StyleX styles into the `className` and `style` render props of a
+ * React Aria component, keeping the styles React Aria sets itself.
+ */
+function ariaProps<Values>(
+  get: (values: Values) => StyleXStyles,
+  theme?: Theme<typeof colors>,
+) {
+  return {
+    className: (values: Values) =>
+      stylex.props(theme, get(values)).className ?? '',
+    style: (values: Values & { defaultStyle: CSSProperties }) => ({
+      ...values.defaultStyle,
+      ...stylex.props(theme, get(values)).style,
+    }),
+  };
+}
+
+/**
+ * A ComboBox built on React Aria Components, styled with StyleX.
  *
- * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * Customize it with `styles` (StyleX styles for each part, or functions of the
+ * part's state that return them) and `theme` (a `stylex.createTheme` of the
+ * color tokens).
  */
 export function ComboBox({
   items,
@@ -44,35 +408,192 @@
   description,
   errorMessage,
   size = 'medium',
+  styles: custom = {},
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
+    <AriaComboBox
+      {...props}
+      items={items}
+      data-part="root"
+      data-size={size}
+      {...ariaProps(
+        (state: ComboBoxRenderProps) => [
+          styles.root,
+          resolve(custom.root, { ...state, size }),
+        ],
+        theme,
       )}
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
+    >
+      {(rootState) => {
+        const state: ComboBoxState = { ...rootState, size };
+        return (
+          <>
+            <Label
+              data-part="label"
+              {...stylex.props(
+                styles.label,
+                state.isDisabled && styles.labelDisabled,
+                resolve(custom.label, state),
+              )}
+            >
+              {label}
+            </Label>
+            <Group
+              data-part="field"
+              {...ariaProps((field: GroupRenderProps) => [
+                styles.field,
+                small && styles.fieldSmall,
+                field.isHovered && styles.fieldHovered,
+                field.isFocusWithin && styles.fieldFocused,
+                field.isInvalid && styles.fieldInvalid,
+                field.isDisabled && styles.fieldDisabled,
+                resolve(custom.field, {
+                  ...field,
+                  size,
+                  isOpen: state.isOpen,
+                }),
+              ])}
+            >
+              <Input
+                data-part="input"
+                placeholder={placeholder}
+                {...ariaProps((input: InputRenderProps) => [
+                  styles.input,
+                  input.isDisabled && styles.inputDisabled,
+                  resolve(custom.input, { ...input, size }),
+                ])}
+              />
+              <Button
+                data-part="button"
+                {...ariaProps((button: ButtonRenderProps) => [
+                  styles.button,
+                  small && styles.buttonSmall,
+                  button.isHovered && styles.buttonHovered,
+                  button.isPressed && styles.buttonPressed,
+                  button.isDisabled && styles.buttonDisabled,
+                  resolve(custom.button, {
+                    ...button,
+                    size,
+                    isOpen: state.isOpen,
+                  }),
+                ])}
+              >
+                <ChevronIcon
+                  data-part="icon"
+                  {...stylex.props(
+                    styles.icon,
+                    state.isOpen && styles.iconOpen,
+                    state.isDisabled && styles.iconDisabled,
+                    resolve(custom.icon, state),
+                  )}
+                />
+              </Button>
+            </Group>
+            {description && (
+              <Text
+                slot="description"
+                data-part="description"
+                {...stylex.props(
+                  styles.helpText,
+                  styles.description,
+                  resolve(custom.description, state),
+                )}
+              >
+                {description}
+              </Text>
+            )}
+            {errorMessage && (
+              <FieldError
+                data-part="error"
+                {...stylex.props(
+                  styles.helpText,
+                  styles.error,
+                  resolve(custom.error, state),
+                )}
+              >
+                {errorMessage}
+              </FieldError>
+            )}
+            <Popover
+              data-part="popover"
+              data-size={size}
+              offset={4}
+              maxHeight={280}
+              {...ariaProps((popover: PopoverRenderProps) => {
+                const top = popover.placement === 'top';
+                return [
+                  styles.popover,
+                  small && styles.popoverSmall,
+                  popover.isEntering && styles.popoverEntering,
+                  popover.isEntering && top && styles.popoverEnteringTop,
+                  popover.isExiting && styles.popoverExiting,
+                  popover.isExiting && top && styles.popoverExitingTop,
+                  resolve(custom.popover, { ...popover, size }),
+                ];
+              }, theme)}
+            >
+              <ListBox
+                data-part="listbox"
+                {...ariaProps((listbox: ListBoxRenderProps) => [
+                  styles.listbox,
+                  resolve(custom.listbox, { ...listbox, size }),
+                ])}
+              >
+                {(item: ComboBoxItem) => (
+                  <ListBoxItem
+                    id={item.id}
+                    textValue={item.name}
+                    data-part="option"
+                    {...ariaProps((option: ListBoxItemRenderProps) => [
+                      styles.option,
+                      small && styles.optionSmall,
+                      (option.isFocused || option.isHovered) &&
+                        styles.optionHighlighted,
+                      option.isDisabled && styles.optionDisabled,
+                      resolve(custom.option, { ...option, size }),
+                    ])}
+                  >
+                    {(optionState) => {
+                      const option: ComboBoxOptionState = {
+                        ...optionState,
+                        size,
+                      };
+                      return (
+                        <>
+                          <CheckIcon
+                            data-part="check"
+                            {...stylex.props(
+                              styles.check,
+                              option.isSelected &&
+                                !option.isDisabled &&
+                                styles.checkShown,
+                              resolve(custom.check, option),
+                            )}
+                          />
+                          <span
+                            data-part="option-label"
+                            {...stylex.props(
+                              styles.optionLabel,
+                              option.isSelected && styles.optionLabelSelected,
+                              option.isDisabled && styles.optionLabelDisabled,
+                              resolve(custom.optionLabel, option),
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
