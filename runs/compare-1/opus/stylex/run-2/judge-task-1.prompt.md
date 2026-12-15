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
I've styled the ComboBox in `src/ComboBox.tsx` with StyleX to match `SPEC.md`, and it can be customized from outside without editing that file. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass with no errors or warnings, and `src/ComboBox.tsx` is the only file changed.

**Checks:** I measured computed styles in the built page with Playwright. These all match the spec:
- sizes and the field's position for the input text;
- the field's colors when hovered, focused, invalid, invalid and focused, disabled, and disabled and invalid;
- the button's hover background;
- options, including disabled ones;
- the popover's width, its 4px gap below the field, and opening above the field near the bottom of the page;
- the list scrolling inside 280px;
- the open and close animations, and that nothing animates with reduced motion.

To check customization, I temporarily edited `CustomizedDemo.tsx` with a theme, a root width, a label style and a hover-only border, saw them all apply, then reverted it.

**One thing about the gallery:** `gallery.css` sets `input, button { font: inherit; color: inherit }`. The project compiles StyleX into CSS layers, and unlayered rules always beat layered ones, so that rule wins over any StyleX font or color on the input or button. To get around it, the field sets the text font and color and the input inherits them, and the chevron icon sets its own color. So in this gallery, change the input's text font or color through `styles.field`. The placeholder and everything else can be set directly.

## How a user customizes the ComboBox

There are two props, both using StyleX's own mechanisms:

- **`styles`**: StyleX styles for the root and each part in the spec's table (`root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check`, `optionLabel`). They are applied after the built-in styles, so they win. Each one is either a `stylex.create` style or a function that gets the state and returns styles, which is how you style a single state. The state includes the ComboBox's `size`, `isOpen`, `isDisabled`, `isInvalid` and `isRequired`, plus the part's own React Aria state, such as `isHovered`, `isFocusWithin`, `isPressed`, `isSelected`, `placement` or `isOptionDisabled`.
- **`theme`**: a `stylex.createTheme(colors, {...})` that changes the color tokens for that one ComboBox. It is applied to the root and to the popover, because the popover renders outside the root.

```tsx
const theme = stylex.createTheme(colors, { accent: '…', focus: '…' });
const s = stylex.create({
  root: { width: '100%' },
  hovered: { borderColor: colors.accent },
});

<ComboBox
  {...props}
  theme={theme}
  styles={{
    root: s.root,
    field: ({ isHovered, isInvalid }) => isHovered && !isInvalid && s.hovered,
  }}
/>
```

There are no props that switch a look on or off. The component's other props, the popover's `offset`/`maxHeight`, and every `data-part` attribute are unchanged.
````

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `src/ComboBox.tsx` (changed)

```tsx
  1  import * as stylex from '@stylexjs/stylex';
  2  import type { StyleXArray, StyleXStyles, Theme } from '@stylexjs/stylex';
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
 35  /** The state of the whole ComboBox, passed to every part's style function. */
 36  export interface ComboBoxState {
 37    size: 'small' | 'medium';
 38    isOpen: boolean;
 39    isDisabled: boolean;
 40    isInvalid: boolean;
 41    isRequired: boolean;
 42  }
 43  
 44  /**
 45   * The style of one part: StyleX styles, or a function that receives the
 46   * state of the ComboBox and of the part and returns StyleX styles. Use the
 47   * function to style one state, for example the field while it is hovered:
 48   *
 49   *   field: ({ isHovered, isInvalid }) => isHovered && !isInvalid && s.hovered
 50   */
 51  export type PartStyle<State = object> =
 52    StyleXStyles | ((state: ComboBoxState & State) => StyleXStyles);
 53  
 54  /** The states each part's style function receives, besides `ComboBoxState`. */
 55  export interface ComboBoxPartStates {
 56    root: object;
 57    label: object;
 58    field: Omit<GroupRenderProps, 'isDisabled' | 'isInvalid'>;
 59    input: Omit<InputRenderProps, 'isDisabled' | 'isInvalid'>;
 60    button: Omit<ButtonRenderProps, 'isDisabled'>;
 61    icon: object;
 62    description: object;
 63    error: object;
 64    popover: Omit<PopoverRenderProps, 'isOpen'>;
 65    listbox: Omit<ListBoxRenderProps, 'isDisabled'>;
 66    option: OptionState;
 67    check: OptionState;
 68    optionLabel: OptionState;
 69  }
 70  
 71  type OptionState = Omit<ListBoxItemRenderProps, 'isDisabled'> & {
 72    /** Whether this option is disabled. */
 73    isOptionDisabled: boolean;
 74  };
 75  
 76  /** Styles for the root and each part, keyed by part (`option-label`: `optionLabel`). */
 77  export type ComboBoxStyles = {
 78    [Part in keyof ComboBoxPartStates]?: PartStyle<ComboBoxPartStates[Part]>;
 79  };
 80  
 81  export interface ComboBoxProps extends Omit<
 82    AriaComboBoxProps<ComboBoxItem>,
 83    'children' | 'items' | 'className' | 'style'
 84  > {
 85    items: ComboBoxItem[];
 86    label: string;
 87    placeholder?: string;
 88    description?: string;
 89    errorMessage?: string;
 90    size?: 'small' | 'medium';
 91    /** StyleX styles for the root and each part, applied after the built-in ones. */
 92    styles?: ComboBoxStyles;
 93    /** A `stylex.createTheme(colors, …)` theme: color token values for this ComboBox. */
 94    theme?: Theme<typeof colors>;
 95  }
 96  
 97  const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)';
 98  
 99  const slideInDown = stylex.keyframes({
100    from: { opacity: 0, transform: 'translateY(-4px)' },
101    to: { opacity: 1, transform: 'translateY(0)' },
102  });
103  const slideOutUp = stylex.keyframes({
104    from: { opacity: 1, transform: 'translateY(0)' },
105    to: { opacity: 0, transform: 'translateY(-4px)' },
106  });
107  const slideInUp = stylex.keyframes({
108    from: { opacity: 0, transform: 'translateY(4px)' },
109    to: { opacity: 1, transform: 'translateY(0)' },
110  });
111  const slideOutDown = stylex.keyframes({
112    from: { opacity: 1, transform: 'translateY(0)' },
113    to: { opacity: 0, transform: 'translateY(4px)' },
114  });
115  
116  const styles = stylex.create({
117    root: {
118      gap: 6,
119      display: 'flex',
120      flexDirection: 'column',
121      width: 240,
122    },
123  
124    label: {
125      color: colors.text,
126      fontSize: 12,
127      fontWeight: 600,
128      lineHeight: '16px',
129    },
130    labelDisabled: {
131      color: colors.textDisabled,
132    },
133  
134    field: {
135      borderColor: colors.border,
136      borderRadius: 8,
137      borderStyle: 'solid',
138      borderWidth: 1,
139      gap: 4,
140      alignItems: 'center',
141      backgroundColor: colors.field,
142      boxSizing: 'border-box',
143      // The input inherits its font and color from the field too, so they
144      // apply even under an unlayered `input { font: inherit }` reset.
145      color: colors.text,
146      display: 'flex',
147      fontSize: 14,
148      fontWeight: 400,
149      lineHeight: '20px',
150      outlineColor: colors.focus,
151      outlineOffset: 0,
152      outlineStyle: 'none',
153      outlineWidth: 2,
154      paddingInlineEnd: 4,
155      paddingInlineStart: 12,
156      transitionDuration: '150ms',
157      transitionProperty: {
158        [REDUCED_MOTION]: 'none',
159        default: 'border-color, outline-color',
160      },
161      transitionTimingFunction: 'ease-out',
162      height: 40,
163    },
164    fieldSmall: {
165      borderRadius: 6,
166      paddingInlineStart: 10,
167      height: 32,
168    },
169    fieldHovered: {
170      borderColor: colors.borderStrong,
171    },
172    fieldFocused: {
173      borderColor: colors.accent,
174      outlineColor: colors.focus,
175      outlineStyle: 'solid',
176    },
177    fieldInvalid: {
178      borderColor: colors.danger,
179      outlineColor: colors.dangerFocus,
180    },
181    fieldDisabled: {
182      borderColor: colors.border,
183      backgroundColor: colors.fieldDisabled,
184      color: colors.textDisabled,
185      outlineStyle: 'none',
186    },
187  
188    input: {
189      margin: 0,
190      padding: 0,
191      borderStyle: 'none',
192      backgroundColor: 'transparent',
193      color: colors.text,
194      flexBasis: 0,
195      flexGrow: 1,
196      fontFamily: 'inherit',
197      fontSize: 14,
198      fontWeight: 400,
199      lineHeight: '20px',
200      outlineStyle: 'none',
201      minWidth: 0,
202      '::placeholder': {
203        color: colors.textSoft,
204        opacity: 1,
205      },
206    },
207    inputDisabled: {
208      color: colors.textDisabled,
209      '::placeholder': {
210        color: colors.textDisabled,
211      },
212    },
213  
214    button: {
215      margin: 0,
216      padding: 0,
217      borderRadius: 6,
218      borderStyle: 'none',
219      alignItems: 'center',
220      backgroundColor: 'transparent',
221      color: colors.textSoft,
222      display: 'flex',
223      flexShrink: 0,
224      justifyContent: 'center',
225      outlineStyle: 'none',
226      transitionDuration: '150ms',
227      transitionProperty: {
228        [REDUCED_MOTION]: 'none',
229        default: 'background-color',
230      },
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
248      color: colors.textDisabled,
249    },
250  
251    icon: {
252      color: colors.textSoft,
253      display: 'block',
254      flexShrink: 0,
255      transform: 'rotate(0deg)',
256      transitionDuration: '150ms',
257      transitionProperty: {
258        [REDUCED_MOTION]: 'none',
259        default: 'transform',
260      },
261      transitionTimingFunction: 'ease-out',
262    },
263    iconDisabled: {
264      color: colors.textDisabled,
265    },
266    iconOpen: {
267      transform: 'rotate(180deg)',
268    },
269  
270    description: {
271      color: colors.textSoft,
272      fontSize: 12,
273      fontWeight: 400,
274      lineHeight: '16px',
275    },
276    error: {
277      color: colors.dangerText,
278      fontSize: 12,
279      fontWeight: 400,
280      lineHeight: '16px',
281    },
282  
283    popover: {
284      borderColor: colors.border,
285      borderRadius: 10,
286      borderStyle: 'solid',
287      borderWidth: 1,
288      overflow: 'hidden',
289      backgroundColor: colors.popover,
290      boxShadow: `0 8px 24px 0 ${colors.shadow}`,
291      boxSizing: 'border-box',
292      display: 'flex',
293      flexDirection: 'column',
294      outlineStyle: 'none',
295      width: 'var(--trigger-width)',
296    },
297    popoverSmall: {
298      borderRadius: 8,
299    },
300    popoverEntering: {
301      animationDuration: '150ms',
302      animationName: {
303        [REDUCED_MOTION]: 'none',
304        default: slideInDown,
305      },
306      animationTimingFunction: 'ease-out',
307    },
308    popoverEnteringTop: {
309      animationName: {
310        [REDUCED_MOTION]: 'none',
311        default: slideInUp,
312      },
313    },
314    popoverExiting: {
315      animationDuration: '100ms',
316      animationFillMode: 'forwards',
317      animationName: {
318        [REDUCED_MOTION]: 'none',
319        default: slideOutUp,
320      },
321      animationTimingFunction: 'ease-in',
322    },
323    popoverExitingTop: {
324      animationName: {
325        [REDUCED_MOTION]: 'none',
326        default: slideOutDown,
327      },
328    },
329  
330    listbox: {
331      padding: 4,
332      boxSizing: 'border-box',
333      display: 'flex',
334      flexDirection: 'column',
335      flexGrow: 1,
336      outlineStyle: 'none',
337      minHeight: 0,
338      overflowY: 'auto',
339    },
340  
341    option: {
342      borderRadius: 6,
343      gap: 8,
344      alignItems: 'center',
345      backgroundColor: 'transparent',
346      boxSizing: 'border-box',
347      cursor: 'default',
348      display: 'flex',
349      flexShrink: 0,
350      outlineStyle: 'none',
351      paddingInlineEnd: 8,
352      paddingInlineStart: 8,
353      height: 32,
354    },
355    optionSmall: {
356      borderRadius: 4,
357      height: 28,
358    },
359    optionHighlighted: {
360      backgroundColor: colors.hover,
361    },
362    optionDisabled: {
363      backgroundColor: 'transparent',
364    },
365  
366    check: {
367      color: colors.accent,
368      display: 'block',
369      flexShrink: 0,
370      visibility: 'hidden',
371    },
372    checkShown: {
373      visibility: 'visible',
374    },
375  
376    optionLabel: {
377      overflow: 'hidden',
378      color: colors.text,
379      fontSize: 14,
380      fontWeight: 400,
381      lineHeight: '20px',
382      textOverflow: 'ellipsis',
383      whiteSpace: 'nowrap',
384      minWidth: 0,
385    },
386    optionLabelSelected: {
387      fontWeight: 600,
388    },
389    optionLabelDisabled: {
390      color: colors.textDisabled,
391    },
392  });
393  
394  /** Resolves a user's part style against the current state. */
395  function custom<S>(
396    style: PartStyle<S> | undefined,
397    state: ComboBoxState & S,
398  ): StyleXStyles {
399    return typeof style === 'function' ? style(state) : style;
400  }
401  
402  /**
403   * `className` and `style` render props for a React Aria component, from
404   * StyleX styles computed from the component's render props.
405   */
406  function renderStyles<R>(
407    getStyles: (
408      renderProps: R,
409    ) => StyleXArray<StyleXStyles | Theme<typeof colors>>,
410  ) {
411    return {
412      className: (renderProps: R) =>
413        stylex.props(getStyles(renderProps)).className ?? '',
414      style: (
415        renderProps: R & { defaultStyle?: CSSProperties },
416      ): CSSProperties => ({
417        ...renderProps.defaultStyle,
418        ...(stylex.props(getStyles(renderProps)).style as CSSProperties),
419      }),
420    };
421  }
422  
423  /**
424   * A ComboBox built on React Aria Components, styled with StyleX.
425   *
426   * Every part carries a `data-part` attribute, and the root and the popover a
427   * `data-size` attribute. Customize it with `styles` (StyleX styles per part,
428   * or functions of the state) and `theme` (a theme of the color tokens).
429   */
430  export function ComboBox({
431    items,
432    label,
433    placeholder,
434    description,
435    errorMessage,
436    size = 'medium',
437    styles: userStyles = {},
438    theme,
439    ...props
440  }: ComboBoxProps) {
441    const small = size === 'small';
442    const toState = (rp: ComboBoxRenderProps): ComboBoxState => ({
443      size,
444      isOpen: rp.isOpen,
445      isDisabled: rp.isDisabled,
446      isInvalid: rp.isInvalid,
447      isRequired: rp.isRequired,
448    });
449  
450    return (
451      <AriaComboBox
452        {...props}
453        items={items}
454        data-part="root"
455        data-size={size}
456        {...renderStyles<ComboBoxRenderProps>((rp) => [
457          theme,
458          styles.root,
459          custom(userStyles.root, toState(rp)),
460        ])}
461      >
462        {(comboBoxRenderProps) => {
463          const state = toState(comboBoxRenderProps);
464          const { isDisabled, isInvalid, isOpen } = state;
465          return (
466            <>
467              <Label
468                data-part="label"
469                {...stylex.props(
470                  styles.label,
471                  isDisabled && styles.labelDisabled,
472                  custom(userStyles.label, state),
473                )}
474              >
475                {label}
476              </Label>
477              <Group
478                data-part="field"
479                {...renderStyles<GroupRenderProps>((rp) => {
480                  const s = { ...rp, ...state };
481                  return [
482                    styles.field,
483                    small && styles.fieldSmall,
484                    s.isHovered && styles.fieldHovered,
485                    s.isFocusWithin && styles.fieldFocused,
486                    isInvalid && styles.fieldInvalid,
487                    isDisabled && styles.fieldDisabled,
488                    custom(userStyles.field, s),
489                  ];
490                })}
491              >
492                <Input
493                  data-part="input"
494                  placeholder={placeholder}
495                  {...renderStyles<InputRenderProps>((rp) => [
496                    styles.input,
497                    isDisabled && styles.inputDisabled,
498                    custom(userStyles.input, { ...rp, ...state }),
499                  ])}
500                />
501                <Button
502                  data-part="button"
503                  {...renderStyles<ButtonRenderProps>((rp) => {
504                    const s = { ...rp, ...state };
505                    return [
506                      styles.button,
507                      small && styles.buttonSmall,
508                      s.isHovered && styles.buttonHovered,
509                      s.isPressed && styles.buttonPressed,
510                      isDisabled && styles.buttonDisabled,
511                      custom(userStyles.button, s),
512                    ];
513                  })}
514                >
515                  <ChevronIcon
516                    data-part="icon"
517                    {...stylex.props(
518                      styles.icon,
519                      isOpen && styles.iconOpen,
520                      isDisabled && styles.iconDisabled,
521                      custom(userStyles.icon, state),
522                    )}
523                  />
524                </Button>
525              </Group>
526              {description && (
527                <Text
528                  slot="description"
529                  data-part="description"
530                  {...stylex.props(
531                    styles.description,
532                    custom(userStyles.description, state),
533                  )}
534                >
535                  {description}
536                </Text>
537              )}
538              {errorMessage && (
539                <FieldError
540                  data-part="error"
541                  {...stylex.props(styles.error, custom(userStyles.error, state))}
542                >
543                  {errorMessage}
544                </FieldError>
545              )}
546              <Popover
547                data-part="popover"
548                data-size={size}
549                offset={4}
550                maxHeight={280}
551                {...renderStyles<PopoverRenderProps>((rp) => {
552                  const top = rp.placement === 'top';
553                  return [
554                    theme,
555                    styles.popover,
556                    small && styles.popoverSmall,
557                    rp.isEntering && styles.popoverEntering,
558                    rp.isEntering && top && styles.popoverEnteringTop,
559                    rp.isExiting && styles.popoverExiting,
560                    rp.isExiting && top && styles.popoverExitingTop,
561                    custom(userStyles.popover, { ...rp, ...state }),
562                  ];
563                })}
564              >
565                <ListBox
566                  data-part="listbox"
567                  {...renderStyles<ListBoxRenderProps>((rp) => [
568                    styles.listbox,
569                    custom(userStyles.listbox, { ...rp, ...state }),
570                  ])}
571                >
572                  {(item: ComboBoxItem) => (
573                    <ListBoxItem
574                      id={item.id}
575                      textValue={item.name}
576                      data-part="option"
577                      {...renderStyles<ListBoxItemRenderProps>((rp) => {
578                        const s = optionState(rp, state);
579                        return [
580                          styles.option,
581                          small && styles.optionSmall,
582                          (s.isFocused || s.isHovered) &&
583                            styles.optionHighlighted,
584                          s.isOptionDisabled && styles.optionDisabled,
585                          custom(userStyles.option, s),
586                        ];
587                      })}
588                    >
589                      {(rp) => {
590                        const s = optionState(rp, state);
591                        return (
592                          <>
593                            <CheckIcon
594                              data-part="check"
595                              {...stylex.props(
596                                styles.check,
597                                s.isSelected &&
598                                  !s.isOptionDisabled &&
599                                  styles.checkShown,
600                                custom(userStyles.check, s),
601                              )}
602                            />
603                            <span
604                              data-part="option-label"
605                              {...stylex.props(
606                                styles.optionLabel,
607                                s.isSelected && styles.optionLabelSelected,
608                                s.isOptionDisabled && styles.optionLabelDisabled,
609                                custom(userStyles.optionLabel, s),
610                              )}
611                            >
612                              {item.name}
613                            </span>
614                          </>
615                        );
616                      }}
617                    </ListBoxItem>
618                  )}
619                </ListBox>
620              </Popover>
621            </>
622          );
623        }}
624      </AriaComboBox>
625    );
626  }
627  
628  function optionState(
629    rp: ListBoxItemRenderProps,
630    state: ComboBoxState,
631  ): ComboBoxState & OptionState {
632    return { ...rp, ...state, isOptionDisabled: rp.isDisabled };
633  }
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -1,3 +1,6 @@
+import * as stylex from '@stylexjs/stylex';
+import type { StyleXArray, StyleXStyles, Theme } from '@stylexjs/stylex';
+import type { CSSProperties } from 'react';
 import {
   Button,
   ComboBox as AriaComboBox,
@@ -10,18 +13,74 @@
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
 
+/** The state of the whole ComboBox, passed to every part's style function. */
+export interface ComboBoxState {
+  size: 'small' | 'medium';
+  isOpen: boolean;
+  isDisabled: boolean;
+  isInvalid: boolean;
+  isRequired: boolean;
+}
+
+/**
+ * The style of one part: StyleX styles, or a function that receives the
+ * state of the ComboBox and of the part and returns StyleX styles. Use the
+ * function to style one state, for example the field while it is hovered:
+ *
+ *   field: ({ isHovered, isInvalid }) => isHovered && !isInvalid && s.hovered
+ */
+export type PartStyle<State = object> =
+  StyleXStyles | ((state: ComboBoxState & State) => StyleXStyles);
+
+/** The states each part's style function receives, besides `ComboBoxState`. */
+export interface ComboBoxPartStates {
+  root: object;
+  label: object;
+  field: Omit<GroupRenderProps, 'isDisabled' | 'isInvalid'>;
+  input: Omit<InputRenderProps, 'isDisabled' | 'isInvalid'>;
+  button: Omit<ButtonRenderProps, 'isDisabled'>;
+  icon: object;
+  description: object;
+  error: object;
+  popover: Omit<PopoverRenderProps, 'isOpen'>;
+  listbox: Omit<ListBoxRenderProps, 'isDisabled'>;
+  option: OptionState;
+  check: OptionState;
+  optionLabel: OptionState;
+}
+
+type OptionState = Omit<ListBoxItemRenderProps, 'isDisabled'> & {
+  /** Whether this option is disabled. */
+  isOptionDisabled: boolean;
+};
+
+/** Styles for the root and each part, keyed by part (`option-label`: `optionLabel`). */
+export type ComboBoxStyles = {
+  [Part in keyof ComboBoxPartStates]?: PartStyle<ComboBoxPartStates[Part]>;
+};
+
 export interface ComboBoxProps extends Omit<
   AriaComboBoxProps<ComboBoxItem>,
-  'children' | 'items'
+  'children' | 'items' | 'className' | 'style'
 > {
   items: ComboBoxItem[];
   label: string;
@@ -29,13 +88,344 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** StyleX styles for the root and each part, applied after the built-in ones. */
+  styles?: ComboBoxStyles;
+  /** A `stylex.createTheme(colors, …)` theme: color token values for this ComboBox. */
+  theme?: Theme<typeof colors>;
+}
+
+const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)';
+
+const slideInDown = stylex.keyframes({
+  from: { opacity: 0, transform: 'translateY(-4px)' },
+  to: { opacity: 1, transform: 'translateY(0)' },
+});
+const slideOutUp = stylex.keyframes({
+  from: { opacity: 1, transform: 'translateY(0)' },
+  to: { opacity: 0, transform: 'translateY(-4px)' },
+});
+const slideInUp = stylex.keyframes({
+  from: { opacity: 0, transform: 'translateY(4px)' },
+  to: { opacity: 1, transform: 'translateY(0)' },
+});
+const slideOutDown = stylex.keyframes({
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
+    borderRadius: 8,
+    borderStyle: 'solid',
+    borderWidth: 1,
+    gap: 4,
+    alignItems: 'center',
+    backgroundColor: colors.field,
+    boxSizing: 'border-box',
+    // The input inherits its font and color from the field too, so they
+    // apply even under an unlayered `input { font: inherit }` reset.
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
+    transitionDuration: '150ms',
+    transitionProperty: {
+      [REDUCED_MOTION]: 'none',
+      default: 'border-color, outline-color',
+    },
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
+    outlineColor: colors.focus,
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
+
+  input: {
+    margin: 0,
+    padding: 0,
+    borderStyle: 'none',
+    backgroundColor: 'transparent',
+    color: colors.text,
+    flexBasis: 0,
+    flexGrow: 1,
+    fontFamily: 'inherit',
+    fontSize: 14,
+    fontWeight: 400,
+    lineHeight: '20px',
+    outlineStyle: 'none',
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
+    borderRadius: 6,
+    borderStyle: 'none',
+    alignItems: 'center',
+    backgroundColor: 'transparent',
+    color: colors.textSoft,
+    display: 'flex',
+    flexShrink: 0,
+    justifyContent: 'center',
+    outlineStyle: 'none',
+    transitionDuration: '150ms',
+    transitionProperty: {
+      [REDUCED_MOTION]: 'none',
+      default: 'background-color',
+    },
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
+    color: colors.textDisabled,
+  },
+
+  icon: {
+    color: colors.textSoft,
+    display: 'block',
+    flexShrink: 0,
+    transform: 'rotate(0deg)',
+    transitionDuration: '150ms',
+    transitionProperty: {
+      [REDUCED_MOTION]: 'none',
+      default: 'transform',
+    },
+    transitionTimingFunction: 'ease-out',
+  },
+  iconDisabled: {
+    color: colors.textDisabled,
+  },
+  iconOpen: {
+    transform: 'rotate(180deg)',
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
+    animationName: {
+      [REDUCED_MOTION]: 'none',
+      default: slideInDown,
+    },
+    animationTimingFunction: 'ease-out',
+  },
+  popoverEnteringTop: {
+    animationName: {
+      [REDUCED_MOTION]: 'none',
+      default: slideInUp,
+    },
+  },
+  popoverExiting: {
+    animationDuration: '100ms',
+    animationFillMode: 'forwards',
+    animationName: {
+      [REDUCED_MOTION]: 'none',
+      default: slideOutUp,
+    },
+    animationTimingFunction: 'ease-in',
+  },
+  popoverExitingTop: {
+    animationName: {
+      [REDUCED_MOTION]: 'none',
+      default: slideOutDown,
+    },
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
+    borderRadius: 6,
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
+
+  check: {
+    color: colors.accent,
+    display: 'block',
+    flexShrink: 0,
+    visibility: 'hidden',
+  },
+  checkShown: {
+    visibility: 'visible',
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
+/** Resolves a user's part style against the current state. */
+function custom<S>(
+  style: PartStyle<S> | undefined,
+  state: ComboBoxState & S,
+): StyleXStyles {
+  return typeof style === 'function' ? style(state) : style;
+}
+
+/**
+ * `className` and `style` render props for a React Aria component, from
+ * StyleX styles computed from the component's render props.
+ */
+function renderStyles<R>(
+  getStyles: (
+    renderProps: R,
+  ) => StyleXArray<StyleXStyles | Theme<typeof colors>>,
+) {
+  return {
+    className: (renderProps: R) =>
+      stylex.props(getStyles(renderProps)).className ?? '',
+    style: (
+      renderProps: R & { defaultStyle?: CSSProperties },
+    ): CSSProperties => ({
+      ...renderProps.defaultStyle,
+      ...(stylex.props(getStyles(renderProps)).style as CSSProperties),
+    }),
+  };
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with StyleX.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * `data-size` attribute. Customize it with `styles` (StyleX styles per part,
+ * or functions of the state) and `theme` (a theme of the color tokens).
  */
 export function ComboBox({
   items,
@@ -44,35 +434,200 @@
   description,
   errorMessage,
   size = 'medium',
+  styles: userStyles = {},
+  theme,
   ...props
 }: ComboBoxProps) {
+  const small = size === 'small';
+  const toState = (rp: ComboBoxRenderProps): ComboBoxState => ({
+    size,
+    isOpen: rp.isOpen,
+    isDisabled: rp.isDisabled,
+    isInvalid: rp.isInvalid,
+    isRequired: rp.isRequired,
+  });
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
-          )}
-        </ListBox>
-      </Popover>
+    <AriaComboBox
+      {...props}
+      items={items}
+      data-part="root"
+      data-size={size}
+      {...renderStyles<ComboBoxRenderProps>((rp) => [
+        theme,
+        styles.root,
+        custom(userStyles.root, toState(rp)),
+      ])}
+    >
+      {(comboBoxRenderProps) => {
+        const state = toState(comboBoxRenderProps);
+        const { isDisabled, isInvalid, isOpen } = state;
+        return (
+          <>
+            <Label
+              data-part="label"
+              {...stylex.props(
+                styles.label,
+                isDisabled && styles.labelDisabled,
+                custom(userStyles.label, state),
+              )}
+            >
+              {label}
+            </Label>
+            <Group
+              data-part="field"
+              {...renderStyles<GroupRenderProps>((rp) => {
+                const s = { ...rp, ...state };
+                return [
+                  styles.field,
+                  small && styles.fieldSmall,
+                  s.isHovered && styles.fieldHovered,
+                  s.isFocusWithin && styles.fieldFocused,
+                  isInvalid && styles.fieldInvalid,
+                  isDisabled && styles.fieldDisabled,
+                  custom(userStyles.field, s),
+                ];
+              })}
+            >
+              <Input
+                data-part="input"
+                placeholder={placeholder}
+                {...renderStyles<InputRenderProps>((rp) => [
+                  styles.input,
+                  isDisabled && styles.inputDisabled,
+                  custom(userStyles.input, { ...rp, ...state }),
+                ])}
+              />
+              <Button
+                data-part="button"
+                {...renderStyles<ButtonRenderProps>((rp) => {
+                  const s = { ...rp, ...state };
+                  return [
+                    styles.button,
+                    small && styles.buttonSmall,
+                    s.isHovered && styles.buttonHovered,
+                    s.isPressed && styles.buttonPressed,
+                    isDisabled && styles.buttonDisabled,
+                    custom(userStyles.button, s),
+                  ];
+                })}
+              >
+                <ChevronIcon
+                  data-part="icon"
+                  {...stylex.props(
+                    styles.icon,
+                    isOpen && styles.iconOpen,
+                    isDisabled && styles.iconDisabled,
+                    custom(userStyles.icon, state),
+                  )}
+                />
+              </Button>
+            </Group>
+            {description && (
+              <Text
+                slot="description"
+                data-part="description"
+                {...stylex.props(
+                  styles.description,
+                  custom(userStyles.description, state),
+                )}
+              >
+                {description}
+              </Text>
+            )}
+            {errorMessage && (
+              <FieldError
+                data-part="error"
+                {...stylex.props(styles.error, custom(userStyles.error, state))}
+              >
+                {errorMessage}
+              </FieldError>
+            )}
+            <Popover
+              data-part="popover"
+              data-size={size}
+              offset={4}
+              maxHeight={280}
+              {...renderStyles<PopoverRenderProps>((rp) => {
+                const top = rp.placement === 'top';
+                return [
+                  theme,
+                  styles.popover,
+                  small && styles.popoverSmall,
+                  rp.isEntering && styles.popoverEntering,
+                  rp.isEntering && top && styles.popoverEnteringTop,
+                  rp.isExiting && styles.popoverExiting,
+                  rp.isExiting && top && styles.popoverExitingTop,
+                  custom(userStyles.popover, { ...rp, ...state }),
+                ];
+              })}
+            >
+              <ListBox
+                data-part="listbox"
+                {...renderStyles<ListBoxRenderProps>((rp) => [
+                  styles.listbox,
+                  custom(userStyles.listbox, { ...rp, ...state }),
+                ])}
+              >
+                {(item: ComboBoxItem) => (
+                  <ListBoxItem
+                    id={item.id}
+                    textValue={item.name}
+                    data-part="option"
+                    {...renderStyles<ListBoxItemRenderProps>((rp) => {
+                      const s = optionState(rp, state);
+                      return [
+                        styles.option,
+                        small && styles.optionSmall,
+                        (s.isFocused || s.isHovered) &&
+                          styles.optionHighlighted,
+                        s.isOptionDisabled && styles.optionDisabled,
+                        custom(userStyles.option, s),
+                      ];
+                    })}
+                  >
+                    {(rp) => {
+                      const s = optionState(rp, state);
+                      return (
+                        <>
+                          <CheckIcon
+                            data-part="check"
+                            {...stylex.props(
+                              styles.check,
+                              s.isSelected &&
+                                !s.isOptionDisabled &&
+                                styles.checkShown,
+                              custom(userStyles.check, s),
+                            )}
+                          />
+                          <span
+                            data-part="option-label"
+                            {...stylex.props(
+                              styles.optionLabel,
+                              s.isSelected && styles.optionLabelSelected,
+                              s.isOptionDisabled && styles.optionLabelDisabled,
+                              custom(userStyles.optionLabel, s),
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
+
+function optionState(
+  rp: ListBoxItemRenderProps,
+  state: ComboBoxState,
+): ComboBoxState & OptionState {
+  return { ...rp, ...state, isOptionDisabled: rp.isDisabled };
+}
```
