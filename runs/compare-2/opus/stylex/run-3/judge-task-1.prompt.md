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
I styled the ComboBox in `src/ComboBox.tsx` to follow `SPEC.md`. `pnpm typecheck`, `pnpm lint` (no warnings) and `pnpm build` all pass, and `pnpm screenshot` saves the screenshots. `src/ComboBox.tsx` is the only file I changed.

I also measured the page in a browser:
- **Sizes:** both sizes match the spec table.
- **Field colors:** hovered, focused, invalid, invalid with hover, invalid with focus, disabled, and disabled invalid all match.
- **Options:** a disabled option stays transparent when hovered and its label is greyed out.
- **Popover:** it is as wide as the field, starts 4px below it, and its shadow matches. With many items the list scrolls inside the 280px limit. Near the bottom of the page it opens above the field.

**The button looks pressed while the list is open.** React Aria marks the ComboBox's button as pressed for as long as the list is open, so it keeps the `pressed` background; you can see it in `open.png`. That comes from React Aria, not from my styles.

**Why the input's font and color are set on the field.** `src/gallery.css` sets `font: inherit; color: inherit` on inputs and buttons outside any CSS layer. That beats StyleX's layered styles, so I set the input's text styles on the field and the input inherits them. Inside the gallery, the same rule will also override a `styles.input` color or font.

## How a user customizes the ComboBox

There are two props, and both take values made with StyleX. You don't need to edit `ComboBox.tsx`.

**`styles`: overrides for each part and each state.** There is one key per part: `root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check` and `optionLabel`. There are also keys for single states, such as:
- `fieldHovered`, `fieldFocused`, `fieldInvalid`, `fieldDisabled`
- `buttonHovered`, `buttonPressed`, `iconOpen`, `popoverTop`
- `optionFocused`, `optionSelected`, `optionDisabled`, `checkSelected`, `optionLabelSelected`
- and the others listed in the `ComboBoxStyles` type

Each value can be anything from `stylex.create`. It is merged right after the component's own style for that part or state, so the user's style wins. A state style only applies while that state is on. States are merged in the spec's order, weakest first, so an override of `fieldHovered` can't beat the invalid or disabled look.

**`theme`: color tokens for one ComboBox.** Pass a `stylex.createTheme(colors, {...})` built on `src/tokens.stylex.ts`. It applies to the root and also to the popover, which renders outside the root.

```tsx
import * as stylex from '@stylexjs/stylex';
import { colors } from './tokens.stylex';

const brandTheme = stylex.createTheme(colors, { accent: '…', focus: '…' });
const s = stylex.create({
  root: { width: '100%' },
  hoverBorder: { borderColor: colors.brand },
  pill: { borderRadius: 999 },
});

<ComboBox
  {...props}
  theme={brandTheme}
  styles={{ root: s.root, field: s.pill, fieldHovered: s.hoverBorder }}
/>
```

There are no on/off props such as `isRounded`. The style and color props from React Aria (`className`, `style`) are removed, so `styles` and `theme` are the only ways to restyle it.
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
 19    FieldErrorRenderProps,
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
 35  /**
 36   * Style overrides, one key per part of the spec, plus one key per state of a
 37   * part (`fieldHovered`, `optionSelected`, ...). Each value is any StyleX
 38   * style (from `stylex.create`), merged right after the component's own style
 39   * for the same part or state. State styles apply only while the state is on,
 40   * and states are merged from weakest to strongest, the same order as the spec,
 41   * so an override of `fieldHovered` never wins over the invalid or disabled
 42   * look.
 43   */
 44  export interface ComboBoxStyles {
 45    root?: StyleXStyles;
 46    rootDisabled?: StyleXStyles;
 47    rootInvalid?: StyleXStyles;
 48    rootOpen?: StyleXStyles;
 49  
 50    label?: StyleXStyles;
 51    labelDisabled?: StyleXStyles;
 52  
 53    field?: StyleXStyles;
 54    fieldHovered?: StyleXStyles;
 55    fieldFocused?: StyleXStyles;
 56    fieldInvalid?: StyleXStyles;
 57    fieldDisabled?: StyleXStyles;
 58  
 59    input?: StyleXStyles;
 60    inputDisabled?: StyleXStyles;
 61  
 62    button?: StyleXStyles;
 63    buttonHovered?: StyleXStyles;
 64    buttonPressed?: StyleXStyles;
 65    buttonDisabled?: StyleXStyles;
 66  
 67    icon?: StyleXStyles;
 68    iconOpen?: StyleXStyles;
 69    iconDisabled?: StyleXStyles;
 70  
 71    description?: StyleXStyles;
 72    error?: StyleXStyles;
 73  
 74    popover?: StyleXStyles;
 75    popoverTop?: StyleXStyles;
 76  
 77    listbox?: StyleXStyles;
 78  
 79    option?: StyleXStyles;
 80    optionFocused?: StyleXStyles;
 81    optionSelected?: StyleXStyles;
 82    optionDisabled?: StyleXStyles;
 83  
 84    check?: StyleXStyles;
 85    checkSelected?: StyleXStyles;
 86    checkDisabled?: StyleXStyles;
 87  
 88    optionLabel?: StyleXStyles;
 89    optionLabelSelected?: StyleXStyles;
 90    optionLabelDisabled?: StyleXStyles;
 91  }
 92  
 93  export interface ComboBoxProps extends Omit<
 94    AriaComboBoxProps<ComboBoxItem>,
 95    'children' | 'items' | 'className' | 'style'
 96  > {
 97    items: ComboBoxItem[];
 98    label: string;
 99    placeholder?: string;
100    description?: string;
101    errorMessage?: string;
102    size?: 'small' | 'medium';
103    /** StyleX style overrides for the root, each part and each state. */
104    styles?: ComboBoxStyles;
105    /**
106     * A theme of the color tokens, made with
107     * `stylex.createTheme(colors, {...})`. It applies to this ComboBox only,
108     * popover included (the popover renders outside the root).
109     */
110    theme?: Theme<typeof colors>;
111  }
112  
113  const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)';
114  
115  const slideInFromAbove = stylex.keyframes({
116    from: { opacity: 0, transform: 'translateY(-4px)' },
117    to: { opacity: 1, transform: 'translateY(0)' },
118  });
119  const slideOutUp = stylex.keyframes({
120    from: { opacity: 1, transform: 'translateY(0)' },
121    to: { opacity: 0, transform: 'translateY(-4px)' },
122  });
123  const slideInFromBelow = stylex.keyframes({
124    from: { opacity: 0, transform: 'translateY(4px)' },
125    to: { opacity: 1, transform: 'translateY(0)' },
126  });
127  const slideOutDown = stylex.keyframes({
128    from: { opacity: 1, transform: 'translateY(0)' },
129    to: { opacity: 0, transform: 'translateY(4px)' },
130  });
131  
132  const styles = stylex.create({
133    root: {
134      gap: 6,
135      display: 'flex',
136      flexDirection: 'column',
137      width: 240,
138    },
139  
140    label: {
141      color: colors.text,
142      fontSize: 12,
143      fontWeight: 600,
144      lineHeight: '16px',
145    },
146    labelDisabled: {
147      color: colors.textDisabled,
148    },
149  
150    field: {
151      borderColor: colors.border,
152      borderRadius: 8,
153      borderStyle: 'solid',
154      borderWidth: 1,
155      gap: 4,
156      alignItems: 'center',
157      backgroundColor: colors.field,
158      boxSizing: 'border-box',
159      // The input inherits its text styles from here.
160      color: colors.text,
161      display: 'flex',
162      fontSize: 14,
163      fontWeight: 400,
164      lineHeight: '20px',
165      outlineColor: 'transparent',
166      outlineOffset: 0,
167      outlineStyle: 'solid',
168      outlineWidth: 2,
169      paddingInlineEnd: 4,
170      paddingInlineStart: 12,
171      transitionDuration: { [REDUCED_MOTION]: '0s', default: '150ms' },
172      transitionProperty: 'border-color, outline-color',
173      transitionTimingFunction: 'ease-out',
174      height: 40,
175    },
176    fieldSmall: {
177      borderRadius: 6,
178      paddingInlineStart: 10,
179      height: 32,
180    },
181    fieldHovered: {
182      borderColor: colors.borderStrong,
183    },
184    fieldFocused: {
185      borderColor: colors.accent,
186      outlineColor: colors.focus,
187    },
188    fieldInvalid: {
189      borderColor: colors.danger,
190    },
191    fieldInvalidFocused: {
192      outlineColor: colors.dangerFocus,
193    },
194    fieldDisabled: {
195      borderColor: colors.border,
196      backgroundColor: colors.fieldDisabled,
197      color: colors.textDisabled,
198      outlineColor: 'transparent',
199    },
200  
201    input: {
202      margin: 0,
203      padding: 0,
204      borderStyle: 'none',
205      alignSelf: 'stretch',
206      backgroundColor: 'transparent',
207      color: 'inherit',
208      flexGrow: 1,
209      fontFamily: 'inherit',
210      fontSize: 'inherit',
211      fontWeight: 'inherit',
212      lineHeight: 'inherit',
213      outlineStyle: 'none',
214      minWidth: 0,
215      '::placeholder': {
216        color: colors.textSoft,
217        opacity: 1,
218      },
219    },
220    inputDisabled: {
221      color: colors.textDisabled,
222      '::placeholder': {
223        color: colors.textDisabled,
224      },
225    },
226  
227    button: {
228      margin: 0,
229      padding: 0,
230      borderRadius: 6,
231      borderStyle: 'none',
232      alignItems: 'center',
233      backgroundColor: 'transparent',
234      boxSizing: 'border-box',
235      cursor: 'default',
236      display: 'flex',
237      flexShrink: 0,
238      justifyContent: 'center',
239      outlineStyle: 'none',
240      transitionDuration: { [REDUCED_MOTION]: '0s', default: '150ms' },
241      transitionProperty: 'background-color',
242      transitionTimingFunction: 'ease-out',
243      height: 32,
244      width: 32,
245    },
246    buttonSmall: {
247      borderRadius: 4,
248      height: 24,
249      width: 24,
250    },
251    buttonHovered: {
252      backgroundColor: colors.hover,
253    },
254    buttonPressed: {
255      backgroundColor: colors.pressed,
256    },
257    buttonDisabled: {
258      backgroundColor: 'transparent',
259    },
260  
261    icon: {
262      color: colors.textSoft,
263      display: 'block',
264      flexShrink: 0,
265      transform: 'rotate(0deg)',
266      transitionDuration: { [REDUCED_MOTION]: '0s', default: '150ms' },
267      transitionProperty: 'transform',
268      transitionTimingFunction: 'ease-out',
269    },
270    iconOpen: {
271      transform: 'rotate(180deg)',
272    },
273    iconDisabled: {
274      color: colors.textDisabled,
275    },
276  
277    description: {
278      color: colors.textSoft,
279      fontSize: 12,
280      fontWeight: 400,
281      lineHeight: '16px',
282    },
283    error: {
284      color: colors.dangerText,
285      fontSize: 12,
286      fontWeight: 400,
287      lineHeight: '16px',
288    },
289  
290    popover: {
291      borderColor: colors.border,
292      borderRadius: 10,
293      borderStyle: 'solid',
294      borderWidth: 1,
295      overflow: 'hidden',
296      animationDuration: '150ms',
297      animationFillMode: 'both',
298      animationName: { [REDUCED_MOTION]: 'none', default: slideInFromAbove },
299      animationTimingFunction: 'ease-out',
300      backgroundColor: colors.popover,
301      boxShadow: `0 8px 24px 0 ${colors.shadow}`,
302      boxSizing: 'border-box',
303      display: 'flex',
304      flexDirection: 'column',
305      outlineStyle: 'none',
306      width: 'var(--trigger-width)',
307    },
308    popoverSmall: {
309      borderRadius: 8,
310    },
311    popoverTop: {
312      animationName: { [REDUCED_MOTION]: 'none', default: slideInFromBelow },
313    },
314    popoverExiting: {
315      animationDuration: '100ms',
316      animationName: { [REDUCED_MOTION]: 'none', default: slideOutUp },
317      animationTimingFunction: 'ease-in',
318    },
319    popoverTopExiting: {
320      animationName: { [REDUCED_MOTION]: 'none', default: slideOutDown },
321    },
322  
323    listbox: {
324      padding: 4,
325      gap: 0,
326      boxSizing: 'border-box',
327      display: 'flex',
328      flexDirection: 'column',
329      outlineStyle: 'none',
330      minHeight: 0,
331      overflowY: 'auto',
332    },
333  
334    option: {
335      borderRadius: 6,
336      gap: 8,
337      alignItems: 'center',
338      backgroundColor: 'transparent',
339      boxSizing: 'border-box',
340      cursor: 'default',
341      display: 'flex',
342      flexShrink: 0,
343      outlineStyle: 'none',
344      paddingInlineEnd: 8,
345      paddingInlineStart: 8,
346      height: 32,
347    },
348    optionSmall: {
349      borderRadius: 4,
350      height: 28,
351    },
352    optionFocused: {
353      backgroundColor: colors.hover,
354    },
355    optionSelected: {},
356    optionDisabled: {
357      backgroundColor: 'transparent',
358    },
359  
360    check: {
361      color: colors.accent,
362      display: 'block',
363      flexShrink: 0,
364      visibility: 'hidden',
365    },
366    checkSelected: {
367      visibility: 'visible',
368    },
369    checkDisabled: {
370      visibility: 'hidden',
371    },
372  
373    optionLabel: {
374      overflow: 'hidden',
375      color: colors.text,
376      fontSize: 14,
377      fontWeight: 400,
378      lineHeight: '20px',
379      textOverflow: 'ellipsis',
380      whiteSpace: 'nowrap',
381      minWidth: 0,
382    },
383    optionLabelSelected: {
384      fontWeight: 600,
385    },
386    optionLabelDisabled: {
387      color: colors.textDisabled,
388    },
389  });
390  
391  /**
392   * A ComboBox built on React Aria Components, styled with StyleX.
393   *
394   * Every part carries a `data-part` attribute, and the root and the popover a
395   * `data-size` attribute.
396   *
397   * Customize it with StyleX: pass `styles` (overrides per part and per state,
398   * see `ComboBoxStyles`) and `theme` (a `stylex.createTheme` of the color
399   * tokens in `tokens.stylex.ts`).
400   */
401  export function ComboBox({
402    items,
403    label,
404    placeholder,
405    description,
406    errorMessage,
407    size = 'medium',
408    styles: x = {},
409    theme,
410    ...props
411  }: ComboBoxProps) {
412    const small = size === 'small';
413  
414    return (
415      <AriaComboBox
416        {...props}
417        items={items}
418        data-part="root"
419        data-size={size}
420        {...rac<ComboBoxRenderProps>(({ isDisabled, isInvalid, isOpen }) => [
421          theme,
422          styles.root,
423          x.root,
424          isInvalid && x.rootInvalid,
425          isOpen && x.rootOpen,
426          isDisabled && x.rootDisabled,
427        ])}
428      >
429        {({ isDisabled, isOpen }) => (
430          <>
431            <Label
432              data-part="label"
433              {...stylex.props(
434                styles.label,
435                x.label,
436                isDisabled && [styles.labelDisabled, x.labelDisabled],
437              )}
438            >
439              {label}
440            </Label>
441            <Group
442              data-part="field"
443              {...rac<GroupRenderProps>(
444                ({ isHovered, isFocusWithin, isInvalid, isDisabled }) => [
445                  styles.field,
446                  small && styles.fieldSmall,
447                  x.field,
448                  isHovered && [styles.fieldHovered, x.fieldHovered],
449                  isFocusWithin && [styles.fieldFocused, x.fieldFocused],
450                  isInvalid && [
451                    styles.fieldInvalid,
452                    isFocusWithin && styles.fieldInvalidFocused,
453                    x.fieldInvalid,
454                  ],
455                  isDisabled && [styles.fieldDisabled, x.fieldDisabled],
456                ],
457              )}
458            >
459              <Input
460                data-part="input"
461                placeholder={placeholder}
462                {...rac<InputRenderProps>(({ isDisabled }) => [
463                  styles.input,
464                  x.input,
465                  isDisabled && [styles.inputDisabled, x.inputDisabled],
466                ])}
467              />
468              <Button
469                data-part="button"
470                {...rac<ButtonRenderProps>(
471                  ({ isHovered, isPressed, isDisabled }) => [
472                    styles.button,
473                    small && styles.buttonSmall,
474                    x.button,
475                    isHovered && [styles.buttonHovered, x.buttonHovered],
476                    isPressed && [styles.buttonPressed, x.buttonPressed],
477                    isDisabled && [styles.buttonDisabled, x.buttonDisabled],
478                  ],
479                )}
480              >
481                <ChevronIcon
482                  data-part="icon"
483                  {...stylex.props(
484                    styles.icon,
485                    x.icon,
486                    isOpen && [styles.iconOpen, x.iconOpen],
487                    isDisabled && [styles.iconDisabled, x.iconDisabled],
488                  )}
489                />
490              </Button>
491            </Group>
492            {description && (
493              <Text
494                slot="description"
495                data-part="description"
496                {...stylex.props(styles.description, x.description)}
497              >
498                {description}
499              </Text>
500            )}
501            {errorMessage && (
502              <FieldError
503                data-part="error"
504                {...rac<FieldErrorRenderProps>(() => [styles.error, x.error])}
505              >
506                {errorMessage}
507              </FieldError>
508            )}
509            <Popover
510              data-part="popover"
511              data-size={size}
512              offset={4}
513              maxHeight={280}
514              {...rac<PopoverRenderProps>(({ placement, isExiting }) => {
515                const top = placement === 'top';
516                return [
517                  theme,
518                  styles.popover,
519                  small && styles.popoverSmall,
520                  x.popover,
521                  top && [styles.popoverTop, x.popoverTop],
522                  isExiting && [
523                    styles.popoverExiting,
524                    top && styles.popoverTopExiting,
525                  ],
526                ];
527              })}
528            >
529              <ListBox
530                data-part="listbox"
531                {...rac<ListBoxRenderProps>(() => [styles.listbox, x.listbox])}
532              >
533                {(item: ComboBoxItem) => (
534                  <ListBoxItem
535                    id={item.id}
536                    textValue={item.name}
537                    data-part="option"
538                    {...rac<ListBoxItemRenderProps>(
539                      ({ isFocused, isHovered, isSelected, isDisabled }) => [
540                        styles.option,
541                        small && styles.optionSmall,
542                        x.option,
543                        (isFocused || isHovered) && [
544                          styles.optionFocused,
545                          x.optionFocused,
546                        ],
547                        isSelected && [styles.optionSelected, x.optionSelected],
548                        isDisabled && [styles.optionDisabled, x.optionDisabled],
549                      ],
550                    )}
551                  >
552                    {({ isSelected, isDisabled }) => (
553                      <>
554                        <CheckIcon
555                          data-part="check"
556                          {...stylex.props(
557                            styles.check,
558                            x.check,
559                            isSelected && [styles.checkSelected, x.checkSelected],
560                            isDisabled && [styles.checkDisabled, x.checkDisabled],
561                          )}
562                        />
563                        <span
564                          data-part="option-label"
565                          {...stylex.props(
566                            styles.optionLabel,
567                            x.optionLabel,
568                            isSelected && [
569                              styles.optionLabelSelected,
570                              x.optionLabelSelected,
571                            ],
572                            isDisabled && [
573                              styles.optionLabelDisabled,
574                              x.optionLabelDisabled,
575                            ],
576                          )}
577                        >
578                          {item.name}
579                        </span>
580                      </>
581                    )}
582                  </ListBoxItem>
583                )}
584              </ListBox>
585            </Popover>
586          </>
587        )}
588      </AriaComboBox>
589    );
590  }
591  
592  type StyleList = StyleXStyles | Theme<typeof colors> | undefined;
593  
594  /**
595   * Turns StyleX styles that depend on a React Aria component's render props
596   * into its `className` and `style` render-prop functions.
597   */
598  function rac<T>(getStyles: (values: T) => StyleList[]) {
599    const resolve = (values: T) =>
600      stylex.props(...(getStyles(values) as StyleXStyles[]));
601    return {
602      className: (values: T) => resolve(values).className ?? '',
603      style: (values: T) => resolve(values).style,
604    };
605  }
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
@@ -10,18 +12,87 @@
   Popover,
   Text,
 } from 'react-aria-components';
-import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
+import type {
+  ButtonRenderProps,
+  ComboBoxProps as AriaComboBoxProps,
+  ComboBoxRenderProps,
+  FieldErrorRenderProps,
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
 
+/**
+ * Style overrides, one key per part of the spec, plus one key per state of a
+ * part (`fieldHovered`, `optionSelected`, ...). Each value is any StyleX
+ * style (from `stylex.create`), merged right after the component's own style
+ * for the same part or state. State styles apply only while the state is on,
+ * and states are merged from weakest to strongest, the same order as the spec,
+ * so an override of `fieldHovered` never wins over the invalid or disabled
+ * look.
+ */
+export interface ComboBoxStyles {
+  root?: StyleXStyles;
+  rootDisabled?: StyleXStyles;
+  rootInvalid?: StyleXStyles;
+  rootOpen?: StyleXStyles;
+
+  label?: StyleXStyles;
+  labelDisabled?: StyleXStyles;
+
+  field?: StyleXStyles;
+  fieldHovered?: StyleXStyles;
+  fieldFocused?: StyleXStyles;
+  fieldInvalid?: StyleXStyles;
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
+  popoverTop?: StyleXStyles;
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
-  'children' | 'items'
+  'children' | 'items' | 'className' | 'style'
 > {
   items: ComboBoxItem[];
   label: string;
@@ -29,13 +100,303 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** StyleX style overrides for the root, each part and each state. */
+  styles?: ComboBoxStyles;
+  /**
+   * A theme of the color tokens, made with
+   * `stylex.createTheme(colors, {...})`. It applies to this ComboBox only,
+   * popover included (the popover renders outside the root).
+   */
+  theme?: Theme<typeof colors>;
 }
 
+const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)';
+
+const slideInFromAbove = stylex.keyframes({
+  from: { opacity: 0, transform: 'translateY(-4px)' },
+  to: { opacity: 1, transform: 'translateY(0)' },
+});
+const slideOutUp = stylex.keyframes({
+  from: { opacity: 1, transform: 'translateY(0)' },
+  to: { opacity: 0, transform: 'translateY(-4px)' },
+});
+const slideInFromBelow = stylex.keyframes({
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
+    // The input inherits its text styles from here.
+    color: colors.text,
+    display: 'flex',
+    fontSize: 14,
+    fontWeight: 400,
+    lineHeight: '20px',
+    outlineColor: 'transparent',
+    outlineOffset: 0,
+    outlineStyle: 'solid',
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
+    outlineColor: colors.focus,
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
+    color: colors.textDisabled,
+    outlineColor: 'transparent',
+  },
+
+  input: {
+    margin: 0,
+    padding: 0,
+    borderStyle: 'none',
+    alignSelf: 'stretch',
+    backgroundColor: 'transparent',
+    color: 'inherit',
+    flexGrow: 1,
+    fontFamily: 'inherit',
+    fontSize: 'inherit',
+    fontWeight: 'inherit',
+    lineHeight: 'inherit',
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
+    boxSizing: 'border-box',
+    cursor: 'default',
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
+    borderRadius: 10,
+    borderStyle: 'solid',
+    borderWidth: 1,
+    overflow: 'hidden',
+    animationDuration: '150ms',
+    animationFillMode: 'both',
+    animationName: { [REDUCED_MOTION]: 'none', default: slideInFromAbove },
+    animationTimingFunction: 'ease-out',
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
+  popoverTop: {
+    animationName: { [REDUCED_MOTION]: 'none', default: slideInFromBelow },
+  },
+  popoverExiting: {
+    animationDuration: '100ms',
+    animationName: { [REDUCED_MOTION]: 'none', default: slideOutUp },
+    animationTimingFunction: 'ease-in',
+  },
+  popoverTopExiting: {
+    animationName: { [REDUCED_MOTION]: 'none', default: slideOutDown },
+  },
+
+  listbox: {
+    padding: 4,
+    gap: 0,
+    boxSizing: 'border-box',
+    display: 'flex',
+    flexDirection: 'column',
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
+  optionFocused: {
+    backgroundColor: colors.hover,
+  },
+  optionSelected: {},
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
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with StyleX.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * `data-size` attribute.
+ *
+ * Customize it with StyleX: pass `styles` (overrides per part and per state,
+ * see `ComboBoxStyles`) and `theme` (a `stylex.createTheme` of the color
+ * tokens in `tokens.stylex.ts`).
  */
 export function ComboBox({
   items,
@@ -44,35 +405,201 @@
   description,
   errorMessage,
   size = 'medium',
+  styles: x = {},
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
+    <AriaComboBox
+      {...props}
+      items={items}
+      data-part="root"
+      data-size={size}
+      {...rac<ComboBoxRenderProps>(({ isDisabled, isInvalid, isOpen }) => [
+        theme,
+        styles.root,
+        x.root,
+        isInvalid && x.rootInvalid,
+        isOpen && x.rootOpen,
+        isDisabled && x.rootDisabled,
+      ])}
+    >
+      {({ isDisabled, isOpen }) => (
+        <>
+          <Label
+            data-part="label"
+            {...stylex.props(
+              styles.label,
+              x.label,
+              isDisabled && [styles.labelDisabled, x.labelDisabled],
+            )}
+          >
+            {label}
+          </Label>
+          <Group
+            data-part="field"
+            {...rac<GroupRenderProps>(
+              ({ isHovered, isFocusWithin, isInvalid, isDisabled }) => [
+                styles.field,
+                small && styles.fieldSmall,
+                x.field,
+                isHovered && [styles.fieldHovered, x.fieldHovered],
+                isFocusWithin && [styles.fieldFocused, x.fieldFocused],
+                isInvalid && [
+                  styles.fieldInvalid,
+                  isFocusWithin && styles.fieldInvalidFocused,
+                  x.fieldInvalid,
+                ],
+                isDisabled && [styles.fieldDisabled, x.fieldDisabled],
+              ],
+            )}
+          >
+            <Input
+              data-part="input"
+              placeholder={placeholder}
+              {...rac<InputRenderProps>(({ isDisabled }) => [
+                styles.input,
+                x.input,
+                isDisabled && [styles.inputDisabled, x.inputDisabled],
+              ])}
+            />
+            <Button
+              data-part="button"
+              {...rac<ButtonRenderProps>(
+                ({ isHovered, isPressed, isDisabled }) => [
+                  styles.button,
+                  small && styles.buttonSmall,
+                  x.button,
+                  isHovered && [styles.buttonHovered, x.buttonHovered],
+                  isPressed && [styles.buttonPressed, x.buttonPressed],
+                  isDisabled && [styles.buttonDisabled, x.buttonDisabled],
+                ],
+              )}
+            >
+              <ChevronIcon
+                data-part="icon"
+                {...stylex.props(
+                  styles.icon,
+                  x.icon,
+                  isOpen && [styles.iconOpen, x.iconOpen],
+                  isDisabled && [styles.iconDisabled, x.iconDisabled],
+                )}
+              />
+            </Button>
+          </Group>
+          {description && (
+            <Text
+              slot="description"
+              data-part="description"
+              {...stylex.props(styles.description, x.description)}
+            >
+              {description}
+            </Text>
           )}
-        </ListBox>
-      </Popover>
+          {errorMessage && (
+            <FieldError
+              data-part="error"
+              {...rac<FieldErrorRenderProps>(() => [styles.error, x.error])}
+            >
+              {errorMessage}
+            </FieldError>
+          )}
+          <Popover
+            data-part="popover"
+            data-size={size}
+            offset={4}
+            maxHeight={280}
+            {...rac<PopoverRenderProps>(({ placement, isExiting }) => {
+              const top = placement === 'top';
+              return [
+                theme,
+                styles.popover,
+                small && styles.popoverSmall,
+                x.popover,
+                top && [styles.popoverTop, x.popoverTop],
+                isExiting && [
+                  styles.popoverExiting,
+                  top && styles.popoverTopExiting,
+                ],
+              ];
+            })}
+          >
+            <ListBox
+              data-part="listbox"
+              {...rac<ListBoxRenderProps>(() => [styles.listbox, x.listbox])}
+            >
+              {(item: ComboBoxItem) => (
+                <ListBoxItem
+                  id={item.id}
+                  textValue={item.name}
+                  data-part="option"
+                  {...rac<ListBoxItemRenderProps>(
+                    ({ isFocused, isHovered, isSelected, isDisabled }) => [
+                      styles.option,
+                      small && styles.optionSmall,
+                      x.option,
+                      (isFocused || isHovered) && [
+                        styles.optionFocused,
+                        x.optionFocused,
+                      ],
+                      isSelected && [styles.optionSelected, x.optionSelected],
+                      isDisabled && [styles.optionDisabled, x.optionDisabled],
+                    ],
+                  )}
+                >
+                  {({ isSelected, isDisabled }) => (
+                    <>
+                      <CheckIcon
+                        data-part="check"
+                        {...stylex.props(
+                          styles.check,
+                          x.check,
+                          isSelected && [styles.checkSelected, x.checkSelected],
+                          isDisabled && [styles.checkDisabled, x.checkDisabled],
+                        )}
+                      />
+                      <span
+                        data-part="option-label"
+                        {...stylex.props(
+                          styles.optionLabel,
+                          x.optionLabel,
+                          isSelected && [
+                            styles.optionLabelSelected,
+                            x.optionLabelSelected,
+                          ],
+                          isDisabled && [
+                            styles.optionLabelDisabled,
+                            x.optionLabelDisabled,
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
+
+type StyleList = StyleXStyles | Theme<typeof colors> | undefined;
+
+/**
+ * Turns StyleX styles that depend on a React Aria component's render props
+ * into its `className` and `style` render-prop functions.
+ */
+function rac<T>(getStyles: (values: T) => StyleList[]) {
+  const resolve = (values: T) =>
+    stylex.props(...(getStyles(values) as StyleXStyles[]));
+  return {
+    className: (values: T) => resolve(values).className ?? '',
+    style: (values: T) => resolve(values).style,
+  };
+}
```
