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
The ComboBox in `src/ComboBox.tsx` is now styled with StyleX to match `SPEC.md`. `pnpm build`, `pnpm typecheck` and `pnpm lint` all pass with no errors or warnings. `pnpm screenshot` saved all three screenshots, and the page and the open list look as the spec describes.

I also measured the built page with a throwaway Playwright script, since removed:
- **Field:** 40px and 32px heights, the correct padding and corner radii, the hover border, and the focus border and ring.
- **Options:** 32px tall.
- **Flip:** in the `flip` case the popover opens 4px above the field.

I didn't test the reduced-motion setting or the open and close animations in a browser.

Only `src/ComboBox.tsx` changed. All props, every `data-part` attribute, and the popover's `offset={4}` and `maxHeight={280}` are kept. `CustomizedDemo.tsx` still renders the plain ComboBox, so the `custom-*` cases look like the default one.

## How a user customizes the ComboBox

Two new optional props, both plain StyleX:

- **`styles`**: StyleX styles for the root and each part (`root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check`, `optionLabel`). They are applied after the component's own styles, so they win.
- **Styling one state:** instead of styles, a part can take a function. It receives that part's state (hovered, focused, invalid, disabled, open, selected, size, and so on) and returns styles. A user-supplied value for a property replaces the component's value for that property in every state. A function lets you change a single state.
- **`theme`**: a `stylex.createTheme(colors, {...})` theme. It changes the color tokens for that one ComboBox, including its popover, which is drawn outside the component's own element tree.

```tsx
const brand = stylex.createTheme(colors, { accent: colors.brand, focus: colors.brandFocus });
const s = stylex.create({
  root: { width: '100%' },
  fieldHovered: { borderColor: colors.brand },
});

<ComboBox
  theme={brand}
  styles={{
    root: s.root,
    field: (st) => st.isHovered && !st.isInvalid && !st.isDisabled && s.fieldHovered,
  }}
  {...props}
/>
```

A state function runs after the component's own state styles. To keep the spec's order of states, a user has to check the stronger states themselves, as the `!st.isInvalid && !st.isDisabled` check above does. I typechecked and built this example in a temporary file and then deleted it.
````

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `src/ComboBox.tsx` (changed)

```tsx
  1  import * as stylex from '@stylexjs/stylex';
  2  import type { StyleXStyles, Theme } from '@stylexjs/stylex';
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
 15  import type {
 16    ButtonRenderProps,
 17    ComboBoxProps as AriaComboBoxProps,
 18    ComboBoxRenderProps,
 19    GroupRenderProps,
 20    InputRenderProps,
 21    ListBoxItemRenderProps,
 22    ListBoxRenderProps,
 23    PopoverRenderProps,
 24  } from 'react-aria-components';
 25  
 26  import { CheckIcon, ChevronIcon } from './icons';
 27  import { colors } from './tokens.stylex';
 28  
 29  export interface ComboBoxItem {
 30    id: string;
 31    name: string;
 32  }
 33  
 34  /** The state of the whole ComboBox, passed to every style function. */
 35  export interface ComboBoxState extends ComboBoxRenderProps {
 36    size: 'small' | 'medium';
 37  }
 38  
 39  /**
 40   * StyleX styles for one part, or a function that returns them from the
 41   * part's state. Use a function to style a single state, for example
 42   * `(s) => s.isHovered && !s.isInvalid && !s.isDisabled && myStyles.hovered`.
 43   */
 44  export type PartStyle<State> = StyleArg | ((state: State) => StyleArg);
 45  
 46  /** StyleX styles, a theme of the color tokens, or an array of them. */
 47  export type StyleArg =
 48    StyleXStyles | Theme<typeof colors> | ReadonlyArray<StyleArg>;
 49  
 50  /**
 51   * Styles for the root and for every part, keyed like the spec's `data-part`
 52   * names (`option-label` is `optionLabel`). They are merged after the
 53   * component's own styles, so they win.
 54   */
 55  export interface ComboBoxStyles {
 56    root?: PartStyle<ComboBoxState>;
 57    label?: PartStyle<ComboBoxState>;
 58    field?: PartStyle<ComboBoxState & GroupRenderProps>;
 59    input?: PartStyle<ComboBoxState & InputRenderProps>;
 60    button?: PartStyle<ComboBoxState & ButtonRenderProps>;
 61    icon?: PartStyle<ComboBoxState>;
 62    description?: PartStyle<ComboBoxState>;
 63    error?: PartStyle<ComboBoxState>;
 64    popover?: PartStyle<ComboBoxState & PopoverRenderProps>;
 65    listbox?: PartStyle<ComboBoxState & ListBoxRenderProps>;
 66    option?: PartStyle<ComboBoxState & ListBoxItemRenderProps>;
 67    check?: PartStyle<ComboBoxState & ListBoxItemRenderProps>;
 68    optionLabel?: PartStyle<ComboBoxState & ListBoxItemRenderProps>;
 69  }
 70  
 71  export interface ComboBoxProps extends Omit<
 72    AriaComboBoxProps<ComboBoxItem>,
 73    'children' | 'items'
 74  > {
 75    items: ComboBoxItem[];
 76    label: string;
 77    placeholder?: string;
 78    description?: string;
 79    errorMessage?: string;
 80    size?: 'small' | 'medium';
 81    /** StyleX styles for the root and the parts. */
 82    styles?: ComboBoxStyles;
 83    /**
 84     * A `stylex.createTheme(colors, {...})` theme. It sets the color tokens
 85     * for this ComboBox only, its popover included.
 86     */
 87    theme?: Theme<typeof colors>;
 88  }
 89  
 90  const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)';
 91  
 92  const enterFromAbove = stylex.keyframes({
 93    from: { opacity: 0, transform: 'translateY(-4px)' },
 94    to: { opacity: 1, transform: 'translateY(0)' },
 95  });
 96  const exitUpward = stylex.keyframes({
 97    from: { opacity: 1, transform: 'translateY(0)' },
 98    to: { opacity: 0, transform: 'translateY(-4px)' },
 99  });
100  const enterFromBelow = stylex.keyframes({
101    from: { opacity: 0, transform: 'translateY(4px)' },
102    to: { opacity: 1, transform: 'translateY(0)' },
103  });
104  const exitDownward = stylex.keyframes({
105    from: { opacity: 1, transform: 'translateY(0)' },
106    to: { opacity: 0, transform: 'translateY(4px)' },
107  });
108  
109  const styles = stylex.create({
110    root: {
111      gap: 6,
112      display: 'flex',
113      flexDirection: 'column',
114      width: 240,
115    },
116  
117    label: {
118      color: colors.text,
119      fontSize: 12,
120      fontWeight: 600,
121      lineHeight: '16px',
122    },
123    labelDisabled: {
124      color: colors.textDisabled,
125    },
126  
127    field: {
128      borderColor: colors.border,
129      borderRadius: 8,
130      borderStyle: 'solid',
131      borderWidth: 1,
132      gap: 4,
133      alignItems: 'center',
134      backgroundColor: colors.field,
135      boxSizing: 'border-box',
136      display: 'flex',
137      outlineColor: colors.focus,
138      outlineOffset: 0,
139      outlineStyle: 'none',
140      outlineWidth: 2,
141      paddingInlineEnd: 4,
142      paddingInlineStart: 12,
143      transitionDuration: {
144        [REDUCED_MOTION]: '0s',
145        default: '150ms',
146      },
147      transitionProperty: 'border-color, outline-color',
148      transitionTimingFunction: 'ease-out',
149      height: 40,
150    },
151    fieldSmall: {
152      borderRadius: 6,
153      paddingInlineStart: 10,
154      height: 32,
155    },
156    fieldHovered: {
157      borderColor: colors.borderStrong,
158    },
159    fieldFocused: {
160      borderColor: colors.accent,
161      outlineColor: colors.focus,
162      outlineStyle: 'solid',
163    },
164    fieldInvalid: {
165      borderColor: colors.danger,
166      outlineColor: colors.dangerFocus,
167    },
168    fieldDisabled: {
169      borderColor: colors.border,
170      backgroundColor: colors.fieldDisabled,
171      outlineStyle: 'none',
172    },
173  
174    input: {
175      margin: 0,
176      padding: 0,
177      borderStyle: 'none',
178      backgroundColor: 'transparent',
179      color: colors.text,
180      flexBasis: 0,
181      flexGrow: 1,
182      fontFamily: 'inherit',
183      fontSize: 14,
184      fontWeight: 400,
185      lineHeight: '20px',
186      outlineStyle: 'none',
187      minWidth: 0,
188      '::placeholder': {
189        color: colors.textSoft,
190      },
191    },
192    inputDisabled: {
193      color: colors.textDisabled,
194      '::placeholder': {
195        color: colors.textDisabled,
196      },
197    },
198  
199    button: {
200      margin: 0,
201      padding: 0,
202      borderRadius: 6,
203      borderStyle: 'none',
204      alignItems: 'center',
205      backgroundColor: 'transparent',
206      boxSizing: 'border-box',
207      display: 'flex',
208      flexShrink: 0,
209      justifyContent: 'center',
210      transitionDuration: {
211        [REDUCED_MOTION]: '0s',
212        default: '150ms',
213      },
214      transitionProperty: 'background-color',
215      transitionTimingFunction: 'ease-out',
216      height: 32,
217      width: 32,
218    },
219    buttonSmall: {
220      borderRadius: 4,
221      height: 24,
222      width: 24,
223    },
224    buttonHovered: {
225      backgroundColor: colors.hover,
226    },
227    buttonPressed: {
228      backgroundColor: colors.pressed,
229    },
230    buttonDisabled: {
231      backgroundColor: 'transparent',
232    },
233  
234    icon: {
235      color: colors.textSoft,
236      display: 'block',
237      flexShrink: 0,
238      transform: 'rotate(0deg)',
239      transitionDuration: {
240        [REDUCED_MOTION]: '0s',
241        default: '150ms',
242      },
243      transitionProperty: 'transform',
244      transitionTimingFunction: 'ease-out',
245    },
246    iconOpen: {
247      transform: 'rotate(180deg)',
248    },
249    iconDisabled: {
250      color: colors.textDisabled,
251    },
252  
253    helpText: {
254      fontSize: 12,
255      fontWeight: 400,
256      lineHeight: '16px',
257    },
258    description: {
259      color: colors.textSoft,
260    },
261    error: {
262      color: colors.dangerText,
263    },
264  
265    popover: {
266      borderColor: colors.border,
267      borderRadius: 10,
268      borderStyle: 'solid',
269      borderWidth: 1,
270      overflow: 'hidden',
271      backgroundColor: colors.popover,
272      boxShadow: `0 8px 24px 0 ${colors.shadow}`,
273      boxSizing: 'border-box',
274      display: 'flex',
275      flexDirection: 'column',
276      outlineStyle: 'none',
277      width: 'var(--trigger-width)',
278    },
279    popoverSmall: {
280      borderRadius: 8,
281    },
282    popoverEnteringBottom: {
283      animationDuration: '150ms',
284      animationName: {
285        [REDUCED_MOTION]: 'none',
286        default: enterFromAbove,
287      },
288      animationTimingFunction: 'ease-out',
289    },
290    popoverExitingBottom: {
291      animationDuration: '100ms',
292      animationFillMode: 'forwards',
293      animationName: {
294        [REDUCED_MOTION]: 'none',
295        default: exitUpward,
296      },
297      animationTimingFunction: 'ease-in',
298    },
299    popoverEnteringTop: {
300      animationDuration: '150ms',
301      animationName: {
302        [REDUCED_MOTION]: 'none',
303        default: enterFromBelow,
304      },
305      animationTimingFunction: 'ease-out',
306    },
307    popoverExitingTop: {
308      animationDuration: '100ms',
309      animationFillMode: 'forwards',
310      animationName: {
311        [REDUCED_MOTION]: 'none',
312        default: exitDownward,
313      },
314      animationTimingFunction: 'ease-in',
315    },
316  
317    listbox: {
318      padding: 4,
319      gap: 0,
320      boxSizing: 'border-box',
321      display: 'flex',
322      flexDirection: 'column',
323      flexGrow: 1,
324      outlineStyle: 'none',
325      minHeight: 0,
326      overflowY: 'auto',
327    },
328  
329    option: {
330      borderRadius: 6,
331      gap: 8,
332      alignItems: 'center',
333      backgroundColor: 'transparent',
334      boxSizing: 'border-box',
335      color: colors.text,
336      cursor: 'default',
337      display: 'flex',
338      flexShrink: 0,
339      outlineStyle: 'none',
340      paddingInlineEnd: 8,
341      paddingInlineStart: 8,
342      height: 32,
343    },
344    optionSmall: {
345      borderRadius: 4,
346      height: 28,
347    },
348    optionHighlighted: {
349      backgroundColor: colors.hover,
350    },
351    optionDisabled: {
352      backgroundColor: 'transparent',
353    },
354  
355    check: {
356      color: colors.accent,
357      display: 'block',
358      flexShrink: 0,
359      visibility: 'hidden',
360    },
361    checkShown: {
362      visibility: 'visible',
363    },
364  
365    optionLabel: {
366      overflow: 'hidden',
367      color: colors.text,
368      flexGrow: 1,
369      fontSize: 14,
370      fontWeight: 400,
371      lineHeight: '20px',
372      textOverflow: 'ellipsis',
373      whiteSpace: 'nowrap',
374      minWidth: 0,
375    },
376    optionLabelSelected: {
377      fontWeight: 600,
378    },
379    optionLabelDisabled: {
380      color: colors.textDisabled,
381    },
382  });
383  
384  /** Resolves a user's part style against the part's state. */
385  function resolve<State>(
386    style: PartStyle<State> | undefined,
387    state: State,
388  ): StyleArg {
389    return typeof style === 'function' ? style(state) : style;
390  }
391  
392  /**
393   * Turns styles that depend on a React Aria render state into the
394   * `className` and `style` functions React Aria Components accept.
395   */
396  function sx<State>(get: (state: State) => StyleArg) {
397    return {
398      className: (state: State) => stylex.props(get(state)).className ?? '',
399      style: (state: State) => stylex.props(get(state)).style,
400    };
401  }
402  
403  /**
404   * A ComboBox built on React Aria Components, styled with StyleX.
405   *
406   * Every part carries a `data-part` attribute, and the root and the popover a
407   * `data-size` attribute. Customize it with `styles` (StyleX styles per part,
408   * optionally as functions of the part's state) and `theme` (a StyleX theme
409   * of the color tokens).
410   */
411  export function ComboBox({
412    items,
413    label,
414    placeholder,
415    description,
416    errorMessage,
417    size = 'medium',
418    styles: custom = {},
419    theme,
420    ...props
421  }: ComboBoxProps) {
422    const small = size === 'small';
423  
424    return (
425      <AriaComboBox
426        {...props}
427        items={items}
428        data-part="root"
429        data-size={size}
430        {...sx<ComboBoxRenderProps>((s) => [
431          theme,
432          styles.root,
433          resolve(custom.root, { ...s, size }),
434        ])}
435      >
436        {(rootState) => {
437          const combo: ComboBoxState = {
438            isOpen: rootState.isOpen,
439            isDisabled: rootState.isDisabled,
440            isInvalid: rootState.isInvalid,
441            isRequired: rootState.isRequired,
442            isReadOnly: rootState.isReadOnly,
443            size,
444          };
445          const { isDisabled, isOpen } = combo;
446  
447          return (
448            <>
449              <Label
450                data-part="label"
451                {...stylex.props(
452                  styles.label,
453                  isDisabled && styles.labelDisabled,
454                  resolve(custom.label, combo),
455                )}
456              >
457                {label}
458              </Label>
459              <Group
460                data-part="field"
461                {...sx<GroupRenderProps>((s) => [
462                  styles.field,
463                  small && styles.fieldSmall,
464                  s.isHovered && styles.fieldHovered,
465                  s.isFocusWithin && styles.fieldFocused,
466                  s.isInvalid && styles.fieldInvalid,
467                  s.isDisabled && styles.fieldDisabled,
468                  resolve(custom.field, { ...combo, ...s }),
469                ])}
470              >
471                <Input
472                  data-part="input"
473                  placeholder={placeholder}
474                  {...sx<InputRenderProps>((s) => [
475                    styles.input,
476                    isDisabled && styles.inputDisabled,
477                    resolve(custom.input, { ...combo, ...s }),
478                  ])}
479                />
480                <Button
481                  data-part="button"
482                  {...sx<ButtonRenderProps>((s) => [
483                    styles.button,
484                    small && styles.buttonSmall,
485                    s.isHovered && styles.buttonHovered,
486                    s.isPressed && styles.buttonPressed,
487                    (isDisabled || s.isDisabled) && styles.buttonDisabled,
488                    resolve(custom.button, { ...combo, ...s }),
489                  ])}
490                >
491                  <ChevronIcon
492                    data-part="icon"
493                    {...stylex.props(
494                      styles.icon,
495                      isOpen && styles.iconOpen,
496                      isDisabled && styles.iconDisabled,
497                      resolve(custom.icon, combo),
498                    )}
499                  />
500                </Button>
501              </Group>
502              {description && (
503                <Text
504                  slot="description"
505                  data-part="description"
506                  {...stylex.props(
507                    styles.helpText,
508                    styles.description,
509                    resolve(custom.description, combo),
510                  )}
511                >
512                  {description}
513                </Text>
514              )}
515              {errorMessage && (
516                <FieldError
517                  data-part="error"
518                  {...sx<object>(() => [
519                    styles.helpText,
520                    styles.error,
521                    resolve(custom.error, combo),
522                  ])}
523                >
524                  {errorMessage}
525                </FieldError>
526              )}
527              <Popover
528                data-part="popover"
529                data-size={size}
530                offset={4}
531                maxHeight={280}
532                {...sx<PopoverRenderProps>((s) => {
533                  const top = s.placement === 'top';
534                  return [
535                    theme,
536                    styles.popover,
537                    small && styles.popoverSmall,
538                    s.isEntering &&
539                      (top
540                        ? styles.popoverEnteringTop
541                        : styles.popoverEnteringBottom),
542                    s.isExiting &&
543                      (top
544                        ? styles.popoverExitingTop
545                        : styles.popoverExitingBottom),
546                    resolve(custom.popover, { ...combo, ...s }),
547                  ];
548                })}
549              >
550                <ListBox
551                  data-part="listbox"
552                  {...sx<ListBoxRenderProps>((s) => [
553                    styles.listbox,
554                    resolve(custom.listbox, { ...combo, ...s }),
555                  ])}
556                >
557                  {(item: ComboBoxItem) => (
558                    <ListBoxItem
559                      id={item.id}
560                      textValue={item.name}
561                      data-part="option"
562                      {...sx<ListBoxItemRenderProps>((s) => [
563                        styles.option,
564                        small && styles.optionSmall,
565                        (s.isFocused || s.isHovered) && styles.optionHighlighted,
566                        s.isDisabled && styles.optionDisabled,
567                        resolve(custom.option, { ...combo, ...s }),
568                      ])}
569                    >
570                      {(s) => {
571                        const state = { ...combo, ...s };
572                        return (
573                          <>
574                            <CheckIcon
575                              data-part="check"
576                              {...stylex.props(
577                                styles.check,
578                                s.isSelected &&
579                                  !s.isDisabled &&
580                                  styles.checkShown,
581                                resolve(custom.check, state),
582                              )}
583                            />
584                            <span
585                              data-part="option-label"
586                              {...stylex.props(
587                                styles.optionLabel,
588                                s.isSelected && styles.optionLabelSelected,
589                                s.isDisabled && styles.optionLabelDisabled,
590                                resolve(custom.optionLabel, state),
591                              )}
592                            >
593                              {item.name}
594                            </span>
595                          </>
596                        );
597                      }}
598                    </ListBoxItem>
599                  )}
600                </ListBox>
601              </Popover>
602            </>
603          );
604        }}
605      </AriaComboBox>
606    );
607  }
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -1,3 +1,5 @@
+import * as stylex from '@stylexjs/stylex';
+import type { StyleXStyles, Theme } from '@stylexjs/stylex';
 import {
   Button,
   ComboBox as AriaComboBox,
@@ -10,15 +12,62 @@
   Popover,
   Text,
 } from 'react-aria-components';
-import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
+import type {
+  ButtonRenderProps,
+  ComboBoxProps as AriaComboBoxProps,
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
 
+/** The state of the whole ComboBox, passed to every style function. */
+export interface ComboBoxState extends ComboBoxRenderProps {
+  size: 'small' | 'medium';
+}
+
+/**
+ * StyleX styles for one part, or a function that returns them from the
+ * part's state. Use a function to style a single state, for example
+ * `(s) => s.isHovered && !s.isInvalid && !s.isDisabled && myStyles.hovered`.
+ */
+export type PartStyle<State> = StyleArg | ((state: State) => StyleArg);
+
+/** StyleX styles, a theme of the color tokens, or an array of them. */
+export type StyleArg =
+  StyleXStyles | Theme<typeof colors> | ReadonlyArray<StyleArg>;
+
+/**
+ * Styles for the root and for every part, keyed like the spec's `data-part`
+ * names (`option-label` is `optionLabel`). They are merged after the
+ * component's own styles, so they win.
+ */
+export interface ComboBoxStyles {
+  root?: PartStyle<ComboBoxState>;
+  label?: PartStyle<ComboBoxState>;
+  field?: PartStyle<ComboBoxState & GroupRenderProps>;
+  input?: PartStyle<ComboBoxState & InputRenderProps>;
+  button?: PartStyle<ComboBoxState & ButtonRenderProps>;
+  icon?: PartStyle<ComboBoxState>;
+  description?: PartStyle<ComboBoxState>;
+  error?: PartStyle<ComboBoxState>;
+  popover?: PartStyle<ComboBoxState & PopoverRenderProps>;
+  listbox?: PartStyle<ComboBoxState & ListBoxRenderProps>;
+  option?: PartStyle<ComboBoxState & ListBoxItemRenderProps>;
+  check?: PartStyle<ComboBoxState & ListBoxItemRenderProps>;
+  optionLabel?: PartStyle<ComboBoxState & ListBoxItemRenderProps>;
+}
+
 export interface ComboBoxProps extends Omit<
   AriaComboBoxProps<ComboBoxItem>,
   'children' | 'items'
@@ -29,13 +78,335 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** StyleX styles for the root and the parts. */
+  styles?: ComboBoxStyles;
+  /**
+   * A `stylex.createTheme(colors, {...})` theme. It sets the color tokens
+   * for this ComboBox only, its popover included.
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
+const exitUpward = stylex.keyframes({
+  from: { opacity: 1, transform: 'translateY(0)' },
+  to: { opacity: 0, transform: 'translateY(-4px)' },
+});
+const enterFromBelow = stylex.keyframes({
+  from: { opacity: 0, transform: 'translateY(4px)' },
+  to: { opacity: 1, transform: 'translateY(0)' },
+});
+const exitDownward = stylex.keyframes({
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
+    display: 'flex',
+    outlineColor: colors.focus,
+    outlineOffset: 0,
+    outlineStyle: 'none',
+    outlineWidth: 2,
+    paddingInlineEnd: 4,
+    paddingInlineStart: 12,
+    transitionDuration: {
+      [REDUCED_MOTION]: '0s',
+      default: '150ms',
+    },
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
+    boxSizing: 'border-box',
+    display: 'flex',
+    flexShrink: 0,
+    justifyContent: 'center',
+    transitionDuration: {
+      [REDUCED_MOTION]: '0s',
+      default: '150ms',
+    },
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
+
+  icon: {
+    color: colors.textSoft,
+    display: 'block',
+    flexShrink: 0,
+    transform: 'rotate(0deg)',
+    transitionDuration: {
+      [REDUCED_MOTION]: '0s',
+      default: '150ms',
+    },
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
+  popoverEnteringBottom: {
+    animationDuration: '150ms',
+    animationName: {
+      [REDUCED_MOTION]: 'none',
+      default: enterFromAbove,
+    },
+    animationTimingFunction: 'ease-out',
+  },
+  popoverExitingBottom: {
+    animationDuration: '100ms',
+    animationFillMode: 'forwards',
+    animationName: {
+      [REDUCED_MOTION]: 'none',
+      default: exitUpward,
+    },
+    animationTimingFunction: 'ease-in',
+  },
+  popoverEnteringTop: {
+    animationDuration: '150ms',
+    animationName: {
+      [REDUCED_MOTION]: 'none',
+      default: enterFromBelow,
+    },
+    animationTimingFunction: 'ease-out',
+  },
+  popoverExitingTop: {
+    animationDuration: '100ms',
+    animationFillMode: 'forwards',
+    animationName: {
+      [REDUCED_MOTION]: 'none',
+      default: exitDownward,
+    },
+    animationTimingFunction: 'ease-in',
+  },
+
+  listbox: {
+    padding: 4,
+    gap: 0,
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
+    color: colors.text,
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
+    flexGrow: 1,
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
+/** Resolves a user's part style against the part's state. */
+function resolve<State>(
+  style: PartStyle<State> | undefined,
+  state: State,
+): StyleArg {
+  return typeof style === 'function' ? style(state) : style;
+}
+
+/**
+ * Turns styles that depend on a React Aria render state into the
+ * `className` and `style` functions React Aria Components accept.
+ */
+function sx<State>(get: (state: State) => StyleArg) {
+  return {
+    className: (state: State) => stylex.props(get(state)).className ?? '',
+    style: (state: State) => stylex.props(get(state)).style,
+  };
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with StyleX.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * `data-size` attribute. Customize it with `styles` (StyleX styles per part,
+ * optionally as functions of the part's state) and `theme` (a StyleX theme
+ * of the color tokens).
  */
 export function ComboBox({
   items,
@@ -44,35 +415,193 @@
   description,
   errorMessage,
   size = 'medium',
+  styles: custom = {},
+  theme,
   ...props
 }: ComboBoxProps) {
+  const small = size === 'small';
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
+      {...sx<ComboBoxRenderProps>((s) => [
+        theme,
+        styles.root,
+        resolve(custom.root, { ...s, size }),
+      ])}
+    >
+      {(rootState) => {
+        const combo: ComboBoxState = {
+          isOpen: rootState.isOpen,
+          isDisabled: rootState.isDisabled,
+          isInvalid: rootState.isInvalid,
+          isRequired: rootState.isRequired,
+          isReadOnly: rootState.isReadOnly,
+          size,
+        };
+        const { isDisabled, isOpen } = combo;
+
+        return (
+          <>
+            <Label
+              data-part="label"
+              {...stylex.props(
+                styles.label,
+                isDisabled && styles.labelDisabled,
+                resolve(custom.label, combo),
+              )}
+            >
+              {label}
+            </Label>
+            <Group
+              data-part="field"
+              {...sx<GroupRenderProps>((s) => [
+                styles.field,
+                small && styles.fieldSmall,
+                s.isHovered && styles.fieldHovered,
+                s.isFocusWithin && styles.fieldFocused,
+                s.isInvalid && styles.fieldInvalid,
+                s.isDisabled && styles.fieldDisabled,
+                resolve(custom.field, { ...combo, ...s }),
+              ])}
+            >
+              <Input
+                data-part="input"
+                placeholder={placeholder}
+                {...sx<InputRenderProps>((s) => [
+                  styles.input,
+                  isDisabled && styles.inputDisabled,
+                  resolve(custom.input, { ...combo, ...s }),
+                ])}
+              />
+              <Button
+                data-part="button"
+                {...sx<ButtonRenderProps>((s) => [
+                  styles.button,
+                  small && styles.buttonSmall,
+                  s.isHovered && styles.buttonHovered,
+                  s.isPressed && styles.buttonPressed,
+                  (isDisabled || s.isDisabled) && styles.buttonDisabled,
+                  resolve(custom.button, { ...combo, ...s }),
+                ])}
+              >
+                <ChevronIcon
+                  data-part="icon"
+                  {...stylex.props(
+                    styles.icon,
+                    isOpen && styles.iconOpen,
+                    isDisabled && styles.iconDisabled,
+                    resolve(custom.icon, combo),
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
+                  resolve(custom.description, combo),
+                )}
+              >
+                {description}
+              </Text>
+            )}
+            {errorMessage && (
+              <FieldError
+                data-part="error"
+                {...sx<object>(() => [
+                  styles.helpText,
+                  styles.error,
+                  resolve(custom.error, combo),
+                ])}
+              >
+                {errorMessage}
+              </FieldError>
+            )}
+            <Popover
+              data-part="popover"
+              data-size={size}
+              offset={4}
+              maxHeight={280}
+              {...sx<PopoverRenderProps>((s) => {
+                const top = s.placement === 'top';
+                return [
+                  theme,
+                  styles.popover,
+                  small && styles.popoverSmall,
+                  s.isEntering &&
+                    (top
+                      ? styles.popoverEnteringTop
+                      : styles.popoverEnteringBottom),
+                  s.isExiting &&
+                    (top
+                      ? styles.popoverExitingTop
+                      : styles.popoverExitingBottom),
+                  resolve(custom.popover, { ...combo, ...s }),
+                ];
+              })}
+            >
+              <ListBox
+                data-part="listbox"
+                {...sx<ListBoxRenderProps>((s) => [
+                  styles.listbox,
+                  resolve(custom.listbox, { ...combo, ...s }),
+                ])}
+              >
+                {(item: ComboBoxItem) => (
+                  <ListBoxItem
+                    id={item.id}
+                    textValue={item.name}
+                    data-part="option"
+                    {...sx<ListBoxItemRenderProps>((s) => [
+                      styles.option,
+                      small && styles.optionSmall,
+                      (s.isFocused || s.isHovered) && styles.optionHighlighted,
+                      s.isDisabled && styles.optionDisabled,
+                      resolve(custom.option, { ...combo, ...s }),
+                    ])}
+                  >
+                    {(s) => {
+                      const state = { ...combo, ...s };
+                      return (
+                        <>
+                          <CheckIcon
+                            data-part="check"
+                            {...stylex.props(
+                              styles.check,
+                              s.isSelected &&
+                                !s.isDisabled &&
+                                styles.checkShown,
+                              resolve(custom.check, state),
+                            )}
+                          />
+                          <span
+                            data-part="option-label"
+                            {...stylex.props(
+                              styles.optionLabel,
+                              s.isSelected && styles.optionLabelSelected,
+                              s.isDisabled && styles.optionLabelDisabled,
+                              resolve(custom.optionLabel, state),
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
