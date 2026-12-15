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
The ComboBox in `src/ComboBox.tsx` is now styled with StyleX to match `SPEC.md`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass, and the screenshots look right. I also measured these in the browser and they match the spec:
- field heights of 40 and 32
- button sizes and gaps
- the input text inset
- the popover's width, left edge and 4px gap
- option text starting 32px in
- the popover flipping above the field near the bottom of the page

I didn't check every state in the browser. Hover, focus, pressed, the open/close animations and reduced motion are written to the spec but not measured.

Only `src/ComboBox.tsx` changed. All colors come from the existing tokens, and the `offset`, `maxHeight` and every `data-part` are unchanged.

**Decision for you:** I removed the inherited `className` and `style` props, because StyleX's guide says not to combine them with its own styles. That changes the component's props, which you asked me to keep. If anyone relies on them I can put them back, but a passed `className` or `style` would then fight with the StyleX styles.

## How a user customizes the ComboBox

There are two props, and you never need to edit the component.

**1. `styles`** takes StyleX styles from `stylex.create()`, one key per part in the spec's table:
- The base keys are `root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check` and `optionLabel`.
- Each part also has state keys, such as `fieldHovered`, `fieldFocused`, `fieldInvalid`, `fieldInvalidFocused`, `fieldDisabled`, `buttonPressed`, `iconOpen`, `popoverTop`, `popoverEntering`, `optionFocused`, `optionSelected`, `checkSelected` and `optionLabelDisabled`.
- Your styles apply after the component's own styles for the same state, so they win there. A stronger state still wins over a weaker one, in the spec's order: disabled, invalid, focused, hovered. For example, `fieldHovered` changes the hover border but leaves an invalid field's red border alone.

**2. `theme`** takes a `stylex.createTheme(colors, {...})` and changes the color tokens for that one ComboBox. It applies to both the root and the popover, because the popover is rendered outside the root.

```tsx
const s = stylex.create({
  root: { width: '100%' },
  fieldHovered: { borderColor: colors.brand },
});
const brand = stylex.createTheme(colors, { accent: '…', focus: '…' });

<ComboBox styles={{ root: s.root, fieldHovered: s.fieldHovered }} theme={brand} … />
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
 16  import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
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
 27   * StyleX styles for each part of the ComboBox, and for each of its states.
 28   *
 29   * Each key takes styles made with `stylex.create()`. A part's base key (for
 30   * example `field`) applies in every state; a state key (for example
 31   * `fieldHovered`) applies only in that state. Your styles are merged after the
 32   * component's own styles of the same state, so they win over them, but a
 33   * stronger state still wins over a weaker one: `fieldHovered` doesn't change
 34   * the border of a hovered invalid field, because invalid is stronger than
 35   * hovered. The states of a part are listed from weakest to strongest.
 36   */
 37  export interface ComboBoxStyles {
 38    /** The whole ComboBox. */
 39    root?: StyleXStyles;
 40    /** The label above the field. */
 41    label?: StyleXStyles;
 42    labelDisabled?: StyleXStyles;
 43    /** The box that holds the input and the button. */
 44    field?: StyleXStyles;
 45    /** The pointer is over the field. */
 46    fieldHovered?: StyleXStyles;
 47    /** The input has focus. */
 48    fieldFocused?: StyleXStyles;
 49    fieldInvalid?: StyleXStyles;
 50    fieldInvalidFocused?: StyleXStyles;
 51    fieldDisabled?: StyleXStyles;
 52    /** The text input. */
 53    input?: StyleXStyles;
 54    inputDisabled?: StyleXStyles;
 55    /** The button that opens the list. */
 56    button?: StyleXStyles;
 57    buttonHovered?: StyleXStyles;
 58    buttonPressed?: StyleXStyles;
 59    buttonDisabled?: StyleXStyles;
 60    /** The chevron inside the button. */
 61    icon?: StyleXStyles;
 62    /** The list is open. */
 63    iconOpen?: StyleXStyles;
 64    iconDisabled?: StyleXStyles;
 65    /** Help text under the field. */
 66    description?: StyleXStyles;
 67    /** Error message under the field. */
 68    error?: StyleXStyles;
 69    /** The floating box with the list. */
 70    popover?: StyleXStyles;
 71    /** The popover opens above the field. */
 72    popoverTop?: StyleXStyles;
 73    /** The popover is opening (its enter animation). */
 74    popoverEntering?: StyleXStyles;
 75    /** The popover is closing (its exit animation). */
 76    popoverExiting?: StyleXStyles;
 77    /** The list inside the popover. */
 78    listbox?: StyleXStyles;
 79    /** One row of the list. */
 80    option?: StyleXStyles;
 81    /** The option is focused or hovered. */
 82    optionFocused?: StyleXStyles;
 83    optionSelected?: StyleXStyles;
 84    optionDisabled?: StyleXStyles;
 85    /** The checkmark at the start of an option. */
 86    check?: StyleXStyles;
 87    checkSelected?: StyleXStyles;
 88    checkDisabled?: StyleXStyles;
 89    /** The text of an option. */
 90    optionLabel?: StyleXStyles;
 91    optionLabelSelected?: StyleXStyles;
 92    optionLabelDisabled?: StyleXStyles;
 93  }
 94  
 95  export interface ComboBoxProps extends Omit<
 96    AriaComboBoxProps<ComboBoxItem>,
 97    'children' | 'items' | 'className' | 'style'
 98  > {
 99    items: ComboBoxItem[];
100    label: string;
101    placeholder?: string;
102    description?: string;
103    errorMessage?: string;
104    size?: 'small' | 'medium';
105    /** StyleX styles for the root, every part and their states. */
106    styles?: ComboBoxStyles;
107    /**
108     * A theme of the color tokens, made with
109     * `stylex.createTheme(colors, {...})`, applied to this ComboBox only (its
110     * root and its popover).
111     */
112    theme?: Theme<typeof colors>;
113  }
114  
115  type Styles = StyleXStyles | Theme<typeof colors> | false | null | undefined;
116  
117  /** Turns StyleX styles into the props of a React Aria component, by state. */
118  function rac<T>(get: (values: T) => Styles[]) {
119    return {
120      className: (values: T) => stylex.props(get(values)).className ?? '',
121      style: (values: T) =>
122        stylex.props(get(values)).style as CSSProperties | undefined,
123    };
124  }
125  
126  /**
127   * A ComboBox built on React Aria Components, styled with StyleX.
128   *
129   * Every part carries a `data-part` attribute, and the root and the popover a
130   * `data-size` attribute. Customize it with the `styles` and `theme` props.
131   */
132  export function ComboBox({
133    items,
134    label,
135    placeholder,
136    description,
137    errorMessage,
138    size = 'medium',
139    styles: user = {},
140    theme,
141    ...props
142  }: ComboBoxProps) {
143    const small = size === 'small';
144    return (
145      <AriaComboBox
146        {...props}
147        items={items}
148        data-part="root"
149        data-size={size}
150        {...stylex.props(theme, styles.root, user.root)}
151      >
152        {({ isDisabled, isInvalid, isOpen }) => (
153          <>
154            <Label
155              data-part="label"
156              {...stylex.props(
157                styles.label,
158                user.label,
159                isDisabled && styles.labelDisabled,
160                isDisabled && user.labelDisabled,
161              )}
162            >
163              {label}
164            </Label>
165            <Group
166              data-part="field"
167              {...rac(
168                ({
169                  isHovered,
170                  isFocusWithin,
171                }: {
172                  isHovered: boolean;
173                  isFocusWithin: boolean;
174                }) => {
175                  const hovered = isHovered && !isDisabled;
176                  const focused = isFocusWithin && !isDisabled;
177                  return [
178                    styles.field,
179                    small && styles.fieldSmall,
180                    user.field,
181                    hovered && styles.fieldHovered,
182                    hovered && user.fieldHovered,
183                    focused && styles.fieldFocused,
184                    focused && user.fieldFocused,
185                    isInvalid && styles.fieldInvalid,
186                    isInvalid && user.fieldInvalid,
187                    isInvalid && focused && styles.fieldInvalidFocused,
188                    isInvalid && focused && user.fieldInvalidFocused,
189                    isDisabled && styles.fieldDisabled,
190                    isDisabled && user.fieldDisabled,
191                  ];
192                },
193              )}
194            >
195              <Input
196                data-part="input"
197                placeholder={placeholder}
198                {...stylex.props(
199                  styles.input,
200                  user.input,
201                  isDisabled && styles.inputDisabled,
202                  isDisabled && user.inputDisabled,
203                )}
204              />
205              <Button
206                data-part="button"
207                {...rac(
208                  ({
209                    isHovered,
210                    isPressed,
211                  }: {
212                    isHovered: boolean;
213                    isPressed: boolean;
214                  }) => {
215                    const hovered = isHovered && !isDisabled;
216                    const pressed = isPressed && !isDisabled;
217                    return [
218                      styles.button,
219                      small && styles.buttonSmall,
220                      user.button,
221                      hovered && styles.buttonHovered,
222                      hovered && user.buttonHovered,
223                      pressed && styles.buttonPressed,
224                      pressed && user.buttonPressed,
225                      isDisabled && styles.buttonDisabled,
226                      isDisabled && user.buttonDisabled,
227                    ];
228                  },
229                )}
230              >
231                <ChevronIcon
232                  data-part="icon"
233                  {...stylex.props(
234                    styles.icon,
235                    user.icon,
236                    isOpen && styles.iconOpen,
237                    isOpen && user.iconOpen,
238                    isDisabled && styles.iconDisabled,
239                    isDisabled && user.iconDisabled,
240                  )}
241                />
242              </Button>
243            </Group>
244            {description && (
245              <Text
246                slot="description"
247                data-part="description"
248                {...stylex.props(styles.description, user.description)}
249              >
250                {description}
251              </Text>
252            )}
253            {errorMessage && (
254              <FieldError
255                data-part="error"
256                {...stylex.props(styles.error, user.error)}
257              >
258                {errorMessage}
259              </FieldError>
260            )}
261            <Popover
262              data-part="popover"
263              data-size={size}
264              offset={4}
265              maxHeight={280}
266              {...rac(
267                ({
268                  placement,
269                  isEntering,
270                  isExiting,
271                }: {
272                  placement: string | null;
273                  isEntering: boolean;
274                  isExiting: boolean;
275                }) => {
276                  const top = placement === 'top';
277                  return [
278                    theme,
279                    styles.popover,
280                    small && styles.popoverSmall,
281                    user.popover,
282                    top && user.popoverTop,
283                    isEntering &&
284                      (top ? styles.popoverEnteringTop : styles.popoverEntering),
285                    isEntering && user.popoverEntering,
286                    isExiting &&
287                      (top ? styles.popoverExitingTop : styles.popoverExiting),
288                    isExiting && user.popoverExiting,
289                  ];
290                },
291              )}
292            >
293              <ListBox
294                data-part="listbox"
295                {...stylex.props(styles.listbox, user.listbox)}
296              >
297                {(item: ComboBoxItem) => (
298                  <ListBoxItem
299                    id={item.id}
300                    textValue={item.name}
301                    data-part="option"
302                    {...rac(
303                      ({
304                        isFocused,
305                        isHovered,
306                        isSelected,
307                        isDisabled: optionDisabled,
308                      }: {
309                        isFocused: boolean;
310                        isHovered: boolean;
311                        isSelected: boolean;
312                        isDisabled: boolean;
313                      }) => {
314                        const focused = isFocused || isHovered;
315                        return [
316                          styles.option,
317                          small && styles.optionSmall,
318                          user.option,
319                          focused && styles.optionFocused,
320                          focused && user.optionFocused,
321                          isSelected && user.optionSelected,
322                          optionDisabled && styles.optionDisabled,
323                          optionDisabled && user.optionDisabled,
324                        ];
325                      },
326                    )}
327                  >
328                    {({ isSelected, isDisabled: optionDisabled }) => (
329                      <>
330                        <CheckIcon
331                          data-part="check"
332                          {...stylex.props(
333                            styles.check,
334                            user.check,
335                            isSelected && styles.checkSelected,
336                            isSelected && user.checkSelected,
337                            optionDisabled && styles.checkDisabled,
338                            optionDisabled && user.checkDisabled,
339                          )}
340                        />
341                        <span
342                          data-part="option-label"
343                          {...stylex.props(
344                            styles.optionLabel,
345                            user.optionLabel,
346                            isSelected && styles.optionLabelSelected,
347                            isSelected && user.optionLabelSelected,
348                            optionDisabled && styles.optionLabelDisabled,
349                            optionDisabled && user.optionLabelDisabled,
350                          )}
351                        >
352                          {item.name}
353                        </span>
354                      </>
355                    )}
356                  </ListBoxItem>
357                )}
358              </ListBox>
359            </Popover>
360          </>
361        )}
362      </AriaComboBox>
363    );
364  }
365  
366  const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)';
367  
368  const slideDownIn = stylex.keyframes({
369    from: { opacity: 0, transform: 'translateY(-4px)' },
370    to: { opacity: 1, transform: 'translateY(0)' },
371  });
372  
373  const slideUpOut = stylex.keyframes({
374    from: { opacity: 1, transform: 'translateY(0)' },
375    to: { opacity: 0, transform: 'translateY(-4px)' },
376  });
377  
378  const slideUpIn = stylex.keyframes({
379    from: { opacity: 0, transform: 'translateY(4px)' },
380    to: { opacity: 1, transform: 'translateY(0)' },
381  });
382  
383  const slideDownOut = stylex.keyframes({
384    from: { opacity: 1, transform: 'translateY(0)' },
385    to: { opacity: 0, transform: 'translateY(4px)' },
386  });
387  
388  const styles = stylex.create({
389    root: {
390      gap: 6,
391      display: 'flex',
392      flexDirection: 'column',
393      width: 240,
394    },
395  
396    label: {
397      color: colors.text,
398      fontSize: 12,
399      fontWeight: 600,
400      lineHeight: '16px',
401    },
402    labelDisabled: {
403      color: colors.textDisabled,
404    },
405  
406    field: {
407      borderColor: colors.border,
408      borderRadius: 8,
409      borderStyle: 'solid',
410      borderWidth: 1,
411      gap: 4,
412      alignItems: 'center',
413      backgroundColor: colors.field,
414      boxSizing: 'border-box',
415      display: 'flex',
416      outlineColor: 'transparent',
417      outlineOffset: 0,
418      outlineStyle: 'none',
419      outlineWidth: 2,
420      paddingInlineEnd: 4,
421      paddingInlineStart: 12,
422      transitionDuration: { [REDUCED_MOTION]: '0s', default: '150ms' },
423      transitionProperty: 'border-color, outline-color',
424      transitionTimingFunction: 'ease-out',
425      height: 40,
426    },
427    fieldSmall: {
428      borderRadius: 6,
429      paddingInlineStart: 10,
430      height: 32,
431    },
432    fieldHovered: {
433      borderColor: colors.borderStrong,
434    },
435    fieldFocused: {
436      borderColor: colors.accent,
437      outlineColor: colors.focus,
438      outlineStyle: 'solid',
439    },
440    fieldInvalid: {
441      borderColor: colors.danger,
442    },
443    fieldInvalidFocused: {
444      outlineColor: colors.dangerFocus,
445    },
446    fieldDisabled: {
447      borderColor: colors.border,
448      backgroundColor: colors.fieldDisabled,
449      outlineColor: 'transparent',
450      outlineStyle: 'none',
451    },
452  
453    input: {
454      margin: 0,
455      padding: 0,
456      borderStyle: 'none',
457      backgroundColor: 'transparent',
458      color: colors.text,
459      flexGrow: 1,
460      flexShrink: 1,
461      fontFamily: 'inherit',
462      fontSize: 14,
463      fontWeight: 400,
464      lineHeight: '20px',
465      outlineStyle: 'none',
466      minWidth: 0,
467      '::placeholder': {
468        color: colors.textSoft,
469        opacity: 1,
470      },
471    },
472    inputDisabled: {
473      color: colors.textDisabled,
474      '::placeholder': {
475        color: colors.textDisabled,
476      },
477    },
478  
479    button: {
480      margin: 0,
481      padding: 0,
482      borderRadius: 6,
483      borderStyle: 'none',
484      alignItems: 'center',
485      backgroundColor: 'transparent',
486      boxSizing: 'border-box',
487      color: colors.textSoft,
488      display: 'flex',
489      flexShrink: 0,
490      justifyContent: 'center',
491      outlineStyle: 'none',
492      transitionDuration: { [REDUCED_MOTION]: '0s', default: '150ms' },
493      transitionProperty: 'background-color',
494      transitionTimingFunction: 'ease-out',
495      height: 32,
496      width: 32,
497    },
498    buttonSmall: {
499      borderRadius: 4,
500      height: 24,
501      width: 24,
502    },
503    buttonHovered: {
504      backgroundColor: colors.hover,
505    },
506    buttonPressed: {
507      backgroundColor: colors.pressed,
508    },
509    buttonDisabled: {
510      backgroundColor: 'transparent',
511    },
512  
513    icon: {
514      display: 'block',
515      flexShrink: 0,
516      transform: 'rotate(0deg)',
517      transitionDuration: { [REDUCED_MOTION]: '0s', default: '150ms' },
518      transitionProperty: 'transform',
519      transitionTimingFunction: 'ease-out',
520    },
521    iconOpen: {
522      transform: 'rotate(180deg)',
523    },
524    iconDisabled: {
525      color: colors.textDisabled,
526    },
527  
528    description: {
529      color: colors.textSoft,
530      fontSize: 12,
531      fontWeight: 400,
532      lineHeight: '16px',
533    },
534    error: {
535      color: colors.dangerText,
536      fontSize: 12,
537      fontWeight: 400,
538      lineHeight: '16px',
539    },
540  
541    popover: {
542      borderColor: colors.border,
543      borderRadius: 10,
544      borderStyle: 'solid',
545      borderWidth: 1,
546      overflow: 'hidden',
547      backgroundColor: colors.popover,
548      boxShadow: `0 8px 24px 0 ${colors.shadow}`,
549      boxSizing: 'border-box',
550      display: 'flex',
551      flexDirection: 'column',
552      outlineStyle: 'none',
553      width: 'var(--trigger-width)',
554    },
555    popoverSmall: {
556      borderRadius: 8,
557    },
558    popoverEntering: {
559      animationDuration: '150ms',
560      animationName: { [REDUCED_MOTION]: 'none', default: slideDownIn },
561      animationTimingFunction: 'ease-out',
562    },
563    popoverEnteringTop: {
564      animationDuration: '150ms',
565      animationName: { [REDUCED_MOTION]: 'none', default: slideUpIn },
566      animationTimingFunction: 'ease-out',
567    },
568    popoverExiting: {
569      animationDuration: '100ms',
570      animationFillMode: 'forwards',
571      animationName: { [REDUCED_MOTION]: 'none', default: slideUpOut },
572      animationTimingFunction: 'ease-in',
573    },
574    popoverExitingTop: {
575      animationDuration: '100ms',
576      animationFillMode: 'forwards',
577      animationName: { [REDUCED_MOTION]: 'none', default: slideDownOut },
578      animationTimingFunction: 'ease-in',
579    },
580  
581    listbox: {
582      padding: 4,
583      boxSizing: 'border-box',
584      display: 'flex',
585      flexDirection: 'column',
586      flexGrow: 1,
587      outlineStyle: 'none',
588      minHeight: 0,
589      overflowY: 'auto',
590    },
591  
592    option: {
593      borderRadius: 6,
594      gap: 8,
595      paddingInline: 8,
596      alignItems: 'center',
597      backgroundColor: 'transparent',
598      boxSizing: 'border-box',
599      cursor: 'default',
600      display: 'flex',
601      flexShrink: 0,
602      outlineStyle: 'none',
603      height: 32,
604    },
605    optionSmall: {
606      borderRadius: 4,
607      height: 28,
608    },
609    optionFocused: {
610      backgroundColor: colors.hover,
611    },
612    optionDisabled: {
613      backgroundColor: 'transparent',
614    },
615  
616    check: {
617      display: 'block',
618      flexShrink: 0,
619      visibility: 'hidden',
620    },
621    checkSelected: {
622      color: colors.accent,
623      visibility: 'visible',
624    },
625    checkDisabled: {
626      visibility: 'hidden',
627    },
628  
629    optionLabel: {
630      overflow: 'hidden',
631      color: colors.text,
632      fontSize: 14,
633      fontWeight: 400,
634      lineHeight: '20px',
635      textOverflow: 'ellipsis',
636      whiteSpace: 'nowrap',
637      minWidth: 0,
638    },
639    optionLabelSelected: {
640      fontWeight: 600,
641    },
642    optionLabelDisabled: {
643      color: colors.textDisabled,
644    },
645  });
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
@@ -13,15 +16,85 @@
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 
 import { CheckIcon, ChevronIcon } from './icons';
+import { colors } from './tokens.stylex';
 
 export interface ComboBoxItem {
   id: string;
   name: string;
 }
 
+/**
+ * StyleX styles for each part of the ComboBox, and for each of its states.
+ *
+ * Each key takes styles made with `stylex.create()`. A part's base key (for
+ * example `field`) applies in every state; a state key (for example
+ * `fieldHovered`) applies only in that state. Your styles are merged after the
+ * component's own styles of the same state, so they win over them, but a
+ * stronger state still wins over a weaker one: `fieldHovered` doesn't change
+ * the border of a hovered invalid field, because invalid is stronger than
+ * hovered. The states of a part are listed from weakest to strongest.
+ */
+export interface ComboBoxStyles {
+  /** The whole ComboBox. */
+  root?: StyleXStyles;
+  /** The label above the field. */
+  label?: StyleXStyles;
+  labelDisabled?: StyleXStyles;
+  /** The box that holds the input and the button. */
+  field?: StyleXStyles;
+  /** The pointer is over the field. */
+  fieldHovered?: StyleXStyles;
+  /** The input has focus. */
+  fieldFocused?: StyleXStyles;
+  fieldInvalid?: StyleXStyles;
+  fieldInvalidFocused?: StyleXStyles;
+  fieldDisabled?: StyleXStyles;
+  /** The text input. */
+  input?: StyleXStyles;
+  inputDisabled?: StyleXStyles;
+  /** The button that opens the list. */
+  button?: StyleXStyles;
+  buttonHovered?: StyleXStyles;
+  buttonPressed?: StyleXStyles;
+  buttonDisabled?: StyleXStyles;
+  /** The chevron inside the button. */
+  icon?: StyleXStyles;
+  /** The list is open. */
+  iconOpen?: StyleXStyles;
+  iconDisabled?: StyleXStyles;
+  /** Help text under the field. */
+  description?: StyleXStyles;
+  /** Error message under the field. */
+  error?: StyleXStyles;
+  /** The floating box with the list. */
+  popover?: StyleXStyles;
+  /** The popover opens above the field. */
+  popoverTop?: StyleXStyles;
+  /** The popover is opening (its enter animation). */
+  popoverEntering?: StyleXStyles;
+  /** The popover is closing (its exit animation). */
+  popoverExiting?: StyleXStyles;
+  /** The list inside the popover. */
+  listbox?: StyleXStyles;
+  /** One row of the list. */
+  option?: StyleXStyles;
+  /** The option is focused or hovered. */
+  optionFocused?: StyleXStyles;
+  optionSelected?: StyleXStyles;
+  optionDisabled?: StyleXStyles;
+  /** The checkmark at the start of an option. */
+  check?: StyleXStyles;
+  checkSelected?: StyleXStyles;
+  checkDisabled?: StyleXStyles;
+  /** The text of an option. */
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
@@ -29,13 +102,32 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** StyleX styles for the root, every part and their states. */
+  styles?: ComboBoxStyles;
+  /**
+   * A theme of the color tokens, made with
+   * `stylex.createTheme(colors, {...})`, applied to this ComboBox only (its
+   * root and its popover).
+   */
+  theme?: Theme<typeof colors>;
+}
+
+type Styles = StyleXStyles | Theme<typeof colors> | false | null | undefined;
+
+/** Turns StyleX styles into the props of a React Aria component, by state. */
+function rac<T>(get: (values: T) => Styles[]) {
+  return {
+    className: (values: T) => stylex.props(get(values)).className ?? '',
+    style: (values: T) =>
+      stylex.props(get(values)).style as CSSProperties | undefined,
+  };
 }
 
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
@@ -44,35 +136,510 @@
   description,
   errorMessage,
   size = 'medium',
+  styles: user = {},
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
+      {...stylex.props(theme, styles.root, user.root)}
+    >
+      {({ isDisabled, isInvalid, isOpen }) => (
+        <>
+          <Label
+            data-part="label"
+            {...stylex.props(
+              styles.label,
+              user.label,
+              isDisabled && styles.labelDisabled,
+              isDisabled && user.labelDisabled,
+            )}
+          >
+            {label}
+          </Label>
+          <Group
+            data-part="field"
+            {...rac(
+              ({
+                isHovered,
+                isFocusWithin,
+              }: {
+                isHovered: boolean;
+                isFocusWithin: boolean;
+              }) => {
+                const hovered = isHovered && !isDisabled;
+                const focused = isFocusWithin && !isDisabled;
+                return [
+                  styles.field,
+                  small && styles.fieldSmall,
+                  user.field,
+                  hovered && styles.fieldHovered,
+                  hovered && user.fieldHovered,
+                  focused && styles.fieldFocused,
+                  focused && user.fieldFocused,
+                  isInvalid && styles.fieldInvalid,
+                  isInvalid && user.fieldInvalid,
+                  isInvalid && focused && styles.fieldInvalidFocused,
+                  isInvalid && focused && user.fieldInvalidFocused,
+                  isDisabled && styles.fieldDisabled,
+                  isDisabled && user.fieldDisabled,
+                ];
+              },
+            )}
+          >
+            <Input
+              data-part="input"
+              placeholder={placeholder}
+              {...stylex.props(
+                styles.input,
+                user.input,
+                isDisabled && styles.inputDisabled,
+                isDisabled && user.inputDisabled,
+              )}
+            />
+            <Button
+              data-part="button"
+              {...rac(
+                ({
+                  isHovered,
+                  isPressed,
+                }: {
+                  isHovered: boolean;
+                  isPressed: boolean;
+                }) => {
+                  const hovered = isHovered && !isDisabled;
+                  const pressed = isPressed && !isDisabled;
+                  return [
+                    styles.button,
+                    small && styles.buttonSmall,
+                    user.button,
+                    hovered && styles.buttonHovered,
+                    hovered && user.buttonHovered,
+                    pressed && styles.buttonPressed,
+                    pressed && user.buttonPressed,
+                    isDisabled && styles.buttonDisabled,
+                    isDisabled && user.buttonDisabled,
+                  ];
+                },
+              )}
+            >
+              <ChevronIcon
+                data-part="icon"
+                {...stylex.props(
+                  styles.icon,
+                  user.icon,
+                  isOpen && styles.iconOpen,
+                  isOpen && user.iconOpen,
+                  isDisabled && styles.iconDisabled,
+                  isDisabled && user.iconDisabled,
+                )}
+              />
+            </Button>
+          </Group>
+          {description && (
+            <Text
+              slot="description"
+              data-part="description"
+              {...stylex.props(styles.description, user.description)}
+            >
+              {description}
+            </Text>
           )}
-        </ListBox>
-      </Popover>
+          {errorMessage && (
+            <FieldError
+              data-part="error"
+              {...stylex.props(styles.error, user.error)}
+            >
+              {errorMessage}
+            </FieldError>
+          )}
+          <Popover
+            data-part="popover"
+            data-size={size}
+            offset={4}
+            maxHeight={280}
+            {...rac(
+              ({
+                placement,
+                isEntering,
+                isExiting,
+              }: {
+                placement: string | null;
+                isEntering: boolean;
+                isExiting: boolean;
+              }) => {
+                const top = placement === 'top';
+                return [
+                  theme,
+                  styles.popover,
+                  small && styles.popoverSmall,
+                  user.popover,
+                  top && user.popoverTop,
+                  isEntering &&
+                    (top ? styles.popoverEnteringTop : styles.popoverEntering),
+                  isEntering && user.popoverEntering,
+                  isExiting &&
+                    (top ? styles.popoverExitingTop : styles.popoverExiting),
+                  isExiting && user.popoverExiting,
+                ];
+              },
+            )}
+          >
+            <ListBox
+              data-part="listbox"
+              {...stylex.props(styles.listbox, user.listbox)}
+            >
+              {(item: ComboBoxItem) => (
+                <ListBoxItem
+                  id={item.id}
+                  textValue={item.name}
+                  data-part="option"
+                  {...rac(
+                    ({
+                      isFocused,
+                      isHovered,
+                      isSelected,
+                      isDisabled: optionDisabled,
+                    }: {
+                      isFocused: boolean;
+                      isHovered: boolean;
+                      isSelected: boolean;
+                      isDisabled: boolean;
+                    }) => {
+                      const focused = isFocused || isHovered;
+                      return [
+                        styles.option,
+                        small && styles.optionSmall,
+                        user.option,
+                        focused && styles.optionFocused,
+                        focused && user.optionFocused,
+                        isSelected && user.optionSelected,
+                        optionDisabled && styles.optionDisabled,
+                        optionDisabled && user.optionDisabled,
+                      ];
+                    },
+                  )}
+                >
+                  {({ isSelected, isDisabled: optionDisabled }) => (
+                    <>
+                      <CheckIcon
+                        data-part="check"
+                        {...stylex.props(
+                          styles.check,
+                          user.check,
+                          isSelected && styles.checkSelected,
+                          isSelected && user.checkSelected,
+                          optionDisabled && styles.checkDisabled,
+                          optionDisabled && user.checkDisabled,
+                        )}
+                      />
+                      <span
+                        data-part="option-label"
+                        {...stylex.props(
+                          styles.optionLabel,
+                          user.optionLabel,
+                          isSelected && styles.optionLabelSelected,
+                          isSelected && user.optionLabelSelected,
+                          optionDisabled && styles.optionLabelDisabled,
+                          optionDisabled && user.optionLabelDisabled,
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
+const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)';
+
+const slideDownIn = stylex.keyframes({
+  from: { opacity: 0, transform: 'translateY(-4px)' },
+  to: { opacity: 1, transform: 'translateY(0)' },
+});
+
+const slideUpOut = stylex.keyframes({
+  from: { opacity: 1, transform: 'translateY(0)' },
+  to: { opacity: 0, transform: 'translateY(-4px)' },
+});
+
+const slideUpIn = stylex.keyframes({
+  from: { opacity: 0, transform: 'translateY(4px)' },
+  to: { opacity: 1, transform: 'translateY(0)' },
+});
+
+const slideDownOut = stylex.keyframes({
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
+    outlineColor: 'transparent',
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
+    padding: 0,
+    borderStyle: 'none',
+    backgroundColor: 'transparent',
+    color: colors.text,
+    flexGrow: 1,
+    flexShrink: 1,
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
+
+  icon: {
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
+    animationName: { [REDUCED_MOTION]: 'none', default: slideDownIn },
+    animationTimingFunction: 'ease-out',
+  },
+  popoverEnteringTop: {
+    animationDuration: '150ms',
+    animationName: { [REDUCED_MOTION]: 'none', default: slideUpIn },
+    animationTimingFunction: 'ease-out',
+  },
+  popoverExiting: {
+    animationDuration: '100ms',
+    animationFillMode: 'forwards',
+    animationName: { [REDUCED_MOTION]: 'none', default: slideUpOut },
+    animationTimingFunction: 'ease-in',
+  },
+  popoverExitingTop: {
+    animationDuration: '100ms',
+    animationFillMode: 'forwards',
+    animationName: { [REDUCED_MOTION]: 'none', default: slideDownOut },
+    animationTimingFunction: 'ease-in',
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
+  optionFocused: {
+    backgroundColor: colors.hover,
+  },
+  optionDisabled: {
+    backgroundColor: 'transparent',
+  },
+
+  check: {
+    display: 'block',
+    flexShrink: 0,
+    visibility: 'hidden',
+  },
+  checkSelected: {
+    color: colors.accent,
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
```
