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
I styled the ComboBox in `src/ComboBox.tsx` to match `SPEC.md`. It uses only the tokens in `src/tokens.stylex.ts`, and it keeps every prop, every `data-part`, `offset={4}` and `maxHeight={280}`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass.

**What I checked:** in the screenshots, every gallery state and the open list look right. I also measured the layout in a browser:
- The field is 40px tall (32px in `small`).
- The input text starts 12px after the border (10px in `small`).
- The button is 32px (24px in `small`) with 4px on each side.
- Option labels start 32px from the option's left edge.
- In the `flip` case, the popover opens 4px above the field.

I didn't measure the hover and pressed colours, the open/close animations or the reduced-motion setting.

**Two things to know:**
- **Button looks pressed while the list is open.** React Aria marks the button as pressed for as long as the list is open, so it keeps the `pressed` background. You can see this in `open.png`.
- **I removed `className` and `style` from the props.** StyleX shouldn't be mixed with raw `className`/`style`, so all styling now goes through the two props below. Everything else from React Aria's ComboBox props is unchanged.

## How a user customizes the ComboBox

There are two props, and neither switches a look on or off:

- **`styles`** takes StyleX styles for the root and each part in the spec's table: `root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check`, `optionLabel`. Each one is either a `stylex.create` style or a function that gets that part's state and returns styles. The state includes React Aria's values (`isHovered`, `isFocusWithin`, `isSelected`, `isDisabled`, `isOpen`, …) plus `size`. The user's styles are applied after the built-in ones, so they win.
- **`theme`** takes a `stylex.createTheme(colors, {...})` and changes the color tokens for that one ComboBox. It's applied to the root and to the popover, because the popover renders outside the root.

```tsx
const brand = stylex.createTheme(colors, { accent: colors.brand, focus: colors.brandFocus });
const s = stylex.create({
  root: { width: '100%' },
  hoverBorder: { borderColor: colors.brand },
});

<ComboBox
  theme={brand}
  styles={{
    root: s.root,
    // Change only the hovered border; other states keep their own look.
    field: ({ isHovered, isDisabled, isInvalid, isFocusWithin }) =>
      isHovered && !isDisabled && !isInvalid && !isFocusWithin && s.hoverBorder,
  }}
  {...props}
/>
```

I confirmed this example typechecks and lints against the component, then deleted the test file.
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
 16    ComboBoxProps as AriaComboBoxProps,
 17    ButtonRenderProps,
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
 34  export type ComboBoxSize = 'small' | 'medium';
 35  
 36  /** The state of the whole ComboBox, given to every part. */
 37  export interface ComboBoxState extends ComboBoxRenderProps {
 38    size: ComboBoxSize;
 39  }
 40  
 41  /**
 42   * The styles of one part: StyleX styles, or a function that picks StyleX
 43   * styles from the part's state. They are applied after the ComboBox's own
 44   * styles, so they win.
 45   */
 46  export type PartStyles<State> = StyleXStyles | ((state: State) => StyleXStyles);
 47  
 48  /** The StyleX styles of each part, keyed like the parts' `data-part`. */
 49  export interface ComboBoxStyles {
 50    root?: PartStyles<ComboBoxState>;
 51    label?: PartStyles<ComboBoxState>;
 52    field?: PartStyles<ComboBoxState & GroupRenderProps>;
 53    input?: PartStyles<ComboBoxState & InputRenderProps>;
 54    button?: PartStyles<ComboBoxState & ButtonRenderProps>;
 55    icon?: PartStyles<ComboBoxState>;
 56    description?: PartStyles<ComboBoxState>;
 57    error?: PartStyles<ComboBoxState>;
 58    popover?: PartStyles<{ size: ComboBoxSize } & PopoverRenderProps>;
 59    listbox?: PartStyles<{ size: ComboBoxSize } & ListBoxRenderProps>;
 60    option?: PartStyles<{ size: ComboBoxSize } & ListBoxItemRenderProps>;
 61    check?: PartStyles<{ size: ComboBoxSize } & ListBoxItemRenderProps>;
 62    optionLabel?: PartStyles<{ size: ComboBoxSize } & ListBoxItemRenderProps>;
 63  }
 64  
 65  export interface ComboBoxProps extends Omit<
 66    AriaComboBoxProps<ComboBoxItem>,
 67    'children' | 'items' | 'className' | 'style'
 68  > {
 69    items: ComboBoxItem[];
 70    label: string;
 71    placeholder?: string;
 72    description?: string;
 73    errorMessage?: string;
 74    size?: ComboBoxSize;
 75    /** StyleX styles for the root and each part. */
 76    styles?: ComboBoxStyles;
 77    /**
 78     * A theme of the color tokens, made with `stylex.createTheme(colors, …)`.
 79     * Applied to the root and to the popover, which renders outside the root.
 80     */
 81    theme?: Theme<typeof colors>;
 82  }
 83  
 84  function resolve<State>(
 85    part: PartStyles<State> | undefined,
 86    state: State,
 87  ): StyleXStyles {
 88    return typeof part === 'function' ? part(state) : part;
 89  }
 90  
 91  /**
 92   * `className` and `style` render props for a React Aria component, from the
 93   * StyleX styles that a function picks for the component's state.
 94   */
 95  type StyleArg = ReadonlyArray<StyleXStyles | Theme<typeof colors>>;
 96  
 97  function sx<State>(pick: (state: State) => StyleArg) {
 98    return {
 99      className: (state: State) => stylex.props(pick(state)).className ?? '',
100      style: (state: State) => stylex.props(pick(state)).style,
101    };
102  }
103  
104  /**
105   * A ComboBox built on React Aria Components, styled with StyleX.
106   *
107   * Every part carries a `data-part` attribute, and the root and the popover a
108   * `data-size` attribute.
109   */
110  export function ComboBox({
111    items,
112    label,
113    placeholder,
114    description,
115    errorMessage,
116    size = 'medium',
117    styles: custom = {},
118    theme,
119    ...props
120  }: ComboBoxProps) {
121    const small = size === 'small';
122    return (
123      <AriaComboBox
124        {...props}
125        items={items}
126        data-part="root"
127        data-size={size}
128        {...sx((rp: ComboBoxRenderProps) => [
129          theme,
130          styles.root,
131          resolve(custom.root, { ...rp, size }),
132        ])}
133      >
134        {(rp) => {
135          const state: ComboBoxState = { ...rp, size };
136          const { isDisabled, isOpen } = state;
137          return (
138            <>
139              <Label
140                data-part="label"
141                {...stylex.props(
142                  styles.label,
143                  isDisabled && styles.labelDisabled,
144                  resolve(custom.label, state),
145                )}
146              >
147                {label}
148              </Label>
149              <Group
150                data-part="field"
151                {...sx((g: GroupRenderProps) => [
152                  styles.field,
153                  small && styles.fieldSmall,
154                  g.isHovered && styles.fieldHovered,
155                  g.isFocusWithin && styles.fieldFocused,
156                  g.isInvalid && styles.fieldInvalid,
157                  g.isInvalid && g.isFocusWithin && styles.fieldInvalidFocused,
158                  g.isDisabled && styles.fieldDisabled,
159                  resolve(custom.field, { ...state, ...g }),
160                ])}
161              >
162                <Input
163                  data-part="input"
164                  placeholder={placeholder}
165                  {...sx((i: InputRenderProps) => [
166                    styles.input,
167                    (isDisabled || i.isDisabled) && styles.inputDisabled,
168                    resolve(custom.input, { ...state, ...i }),
169                  ])}
170                />
171                <Button
172                  data-part="button"
173                  {...sx((b: ButtonRenderProps) => [
174                    styles.button,
175                    small && styles.buttonSmall,
176                    b.isHovered && styles.buttonHovered,
177                    b.isPressed && styles.buttonPressed,
178                    (isDisabled || b.isDisabled) && styles.buttonDisabled,
179                    resolve(custom.button, { ...state, ...b }),
180                  ])}
181                >
182                  <ChevronIcon
183                    data-part="icon"
184                    {...stylex.props(
185                      styles.icon,
186                      isOpen && styles.iconOpen,
187                      isDisabled && styles.iconDisabled,
188                      resolve(custom.icon, state),
189                    )}
190                  />
191                </Button>
192              </Group>
193              {description && (
194                <Text
195                  slot="description"
196                  data-part="description"
197                  {...stylex.props(
198                    styles.description,
199                    resolve(custom.description, state),
200                  )}
201                >
202                  {description}
203                </Text>
204              )}
205              {errorMessage && (
206                <FieldError
207                  data-part="error"
208                  {...sx<unknown>(() => [
209                    styles.error,
210                    resolve(custom.error, state),
211                  ])}
212                >
213                  {errorMessage}
214                </FieldError>
215              )}
216              <Popover
217                data-part="popover"
218                data-size={size}
219                offset={4}
220                maxHeight={280}
221                {...sx((p: PopoverRenderProps) => {
222                  const top = p.placement === 'top';
223                  return [
224                    theme,
225                    styles.popover,
226                    small && styles.popoverSmall,
227                    p.isEntering && (top ? styles.enterTop : styles.enterBottom),
228                    p.isExiting && (top ? styles.exitTop : styles.exitBottom),
229                    resolve(custom.popover, { ...p, size }),
230                  ];
231                })}
232              >
233                <ListBox
234                  data-part="listbox"
235                  {...sx((l: ListBoxRenderProps) => [
236                    styles.listbox,
237                    resolve(custom.listbox, { ...l, size }),
238                  ])}
239                >
240                  {(item: ComboBoxItem) => (
241                    <ListBoxItem
242                      id={item.id}
243                      textValue={item.name}
244                      data-part="option"
245                      {...sx((o: ListBoxItemRenderProps) => [
246                        styles.option,
247                        small && styles.optionSmall,
248                        (o.isFocused || o.isHovered) && styles.optionFocused,
249                        o.isDisabled && styles.optionDisabled,
250                        resolve(custom.option, { ...o, size }),
251                      ])}
252                    >
253                      {(o) => (
254                        <>
255                          <CheckIcon
256                            data-part="check"
257                            {...stylex.props(
258                              styles.check,
259                              o.isSelected && styles.checkSelected,
260                              o.isDisabled && styles.checkDisabled,
261                              resolve(custom.check, { ...o, size }),
262                            )}
263                          />
264                          <span
265                            data-part="option-label"
266                            {...stylex.props(
267                              styles.optionLabel,
268                              o.isSelected && styles.optionLabelSelected,
269                              o.isDisabled && styles.optionLabelDisabled,
270                              resolve(custom.optionLabel, { ...o, size }),
271                            )}
272                          >
273                            {item.name}
274                          </span>
275                        </>
276                      )}
277                    </ListBoxItem>
278                  )}
279                </ListBox>
280              </Popover>
281            </>
282          );
283        }}
284      </AriaComboBox>
285    );
286  }
287  
288  const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)';
289  
290  const enterFromAbove = stylex.keyframes({
291    from: { opacity: 0, transform: 'translateY(-4px)' },
292    to: { opacity: 1, transform: 'translateY(0)' },
293  });
294  
295  const exitUpward = stylex.keyframes({
296    from: { opacity: 1, transform: 'translateY(0)' },
297    to: { opacity: 0, transform: 'translateY(-4px)' },
298  });
299  
300  const enterFromBelow = stylex.keyframes({
301    from: { opacity: 0, transform: 'translateY(4px)' },
302    to: { opacity: 1, transform: 'translateY(0)' },
303  });
304  
305  const exitDownward = stylex.keyframes({
306    from: { opacity: 1, transform: 'translateY(0)' },
307    to: { opacity: 0, transform: 'translateY(4px)' },
308  });
309  
310  const styles = stylex.create({
311    root: {
312      display: 'flex',
313      flexDirection: 'column',
314      rowGap: 6,
315      width: 240,
316    },
317  
318    label: {
319      color: colors.text,
320      fontSize: 12,
321      fontWeight: 600,
322      lineHeight: '16px',
323    },
324    labelDisabled: {
325      color: colors.textDisabled,
326    },
327  
328    field: {
329      borderColor: colors.border,
330      borderRadius: 8,
331      borderStyle: 'solid',
332      borderWidth: 1,
333      alignItems: 'center',
334      backgroundColor: colors.field,
335      boxSizing: 'border-box',
336      columnGap: 4,
337      display: 'flex',
338      outlineColor: 'transparent',
339      outlineOffset: 0,
340      outlineStyle: 'solid',
341      outlineWidth: 2,
342      paddingInlineEnd: 4,
343      paddingInlineStart: 12,
344      transitionDuration: '150ms',
345      transitionProperty: {
346        [REDUCED_MOTION]: 'none',
347        default: 'border-color, outline-color',
348      },
349      transitionTimingFunction: 'ease-out',
350      height: 40,
351    },
352    fieldSmall: {
353      borderRadius: 6,
354      paddingInlineStart: 10,
355      height: 32,
356    },
357    fieldHovered: {
358      borderColor: colors.borderStrong,
359    },
360    fieldFocused: {
361      borderColor: colors.accent,
362      outlineColor: colors.focus,
363    },
364    fieldInvalid: {
365      borderColor: colors.danger,
366    },
367    fieldInvalidFocused: {
368      outlineColor: colors.dangerFocus,
369    },
370    fieldDisabled: {
371      borderColor: colors.border,
372      backgroundColor: colors.fieldDisabled,
373      outlineColor: 'transparent',
374    },
375  
376    input: {
377      margin: 0,
378      padding: 0,
379      borderStyle: 'none',
380      backgroundColor: 'transparent',
381      color: colors.text,
382      flexBasis: 0,
383      flexGrow: 1,
384      fontSize: 14,
385      fontWeight: 400,
386      lineHeight: '20px',
387      outlineStyle: 'none',
388      minWidth: 0,
389      '::placeholder': {
390        color: colors.textSoft,
391      },
392    },
393    inputDisabled: {
394      color: colors.textDisabled,
395      '::placeholder': {
396        color: colors.textDisabled,
397      },
398    },
399  
400    button: {
401      margin: 0,
402      padding: 0,
403      borderRadius: 6,
404      borderStyle: 'none',
405      alignItems: 'center',
406      backgroundColor: 'transparent',
407      display: 'flex',
408      flexShrink: 0,
409      justifyContent: 'center',
410      outlineStyle: 'none',
411      transitionDuration: '150ms',
412      transitionProperty: {
413        [REDUCED_MOTION]: 'none',
414        default: 'background-color',
415      },
416      transitionTimingFunction: 'ease-out',
417      height: 32,
418      width: 32,
419    },
420    buttonSmall: {
421      borderRadius: 4,
422      height: 24,
423      width: 24,
424    },
425    buttonHovered: {
426      backgroundColor: colors.hover,
427    },
428    buttonPressed: {
429      backgroundColor: colors.pressed,
430    },
431    buttonDisabled: {
432      backgroundColor: 'transparent',
433    },
434  
435    icon: {
436      color: colors.textSoft,
437      display: 'block',
438      flexShrink: 0,
439      transform: 'rotate(0deg)',
440      transitionDuration: '150ms',
441      transitionProperty: {
442        [REDUCED_MOTION]: 'none',
443        default: 'transform',
444      },
445      transitionTimingFunction: 'ease-out',
446    },
447    iconOpen: {
448      transform: 'rotate(180deg)',
449    },
450    iconDisabled: {
451      color: colors.textDisabled,
452    },
453  
454    description: {
455      color: colors.textSoft,
456      fontSize: 12,
457      fontWeight: 400,
458      lineHeight: '16px',
459    },
460    error: {
461      color: colors.dangerText,
462      fontSize: 12,
463      fontWeight: 400,
464      lineHeight: '16px',
465    },
466  
467    popover: {
468      borderColor: colors.border,
469      borderRadius: 10,
470      borderStyle: 'solid',
471      borderWidth: 1,
472      overflow: 'hidden',
473      backgroundColor: colors.popover,
474      boxShadow: `0 8px 24px 0 ${colors.shadow}`,
475      boxSizing: 'border-box',
476      display: 'flex',
477      flexDirection: 'column',
478      outlineStyle: 'none',
479      width: 'var(--trigger-width)',
480    },
481    popoverSmall: {
482      borderRadius: 8,
483    },
484    enterBottom: {
485      animationDuration: '150ms',
486      animationName: { [REDUCED_MOTION]: 'none', default: enterFromAbove },
487      animationTimingFunction: 'ease-out',
488    },
489    exitBottom: {
490      animationDuration: '100ms',
491      animationFillMode: 'forwards',
492      animationName: { [REDUCED_MOTION]: 'none', default: exitUpward },
493      animationTimingFunction: 'ease-in',
494    },
495    enterTop: {
496      animationDuration: '150ms',
497      animationName: { [REDUCED_MOTION]: 'none', default: enterFromBelow },
498      animationTimingFunction: 'ease-out',
499    },
500    exitTop: {
501      animationDuration: '100ms',
502      animationFillMode: 'forwards',
503      animationName: { [REDUCED_MOTION]: 'none', default: exitDownward },
504      animationTimingFunction: 'ease-in',
505    },
506  
507    listbox: {
508      padding: 4,
509      boxSizing: 'border-box',
510      display: 'flex',
511      flexDirection: 'column',
512      flexGrow: 1,
513      outlineStyle: 'none',
514      minHeight: 0,
515      overflowY: 'auto',
516    },
517  
518    option: {
519      borderRadius: 6,
520      alignItems: 'center',
521      backgroundColor: 'transparent',
522      boxSizing: 'border-box',
523      columnGap: 8,
524      cursor: 'default',
525      display: 'flex',
526      flexShrink: 0,
527      outlineStyle: 'none',
528      paddingInlineEnd: 8,
529      paddingInlineStart: 8,
530      height: 32,
531    },
532    optionSmall: {
533      borderRadius: 4,
534      height: 28,
535    },
536    optionFocused: {
537      backgroundColor: colors.hover,
538    },
539    optionDisabled: {
540      backgroundColor: 'transparent',
541    },
542  
543    check: {
544      color: colors.accent,
545      display: 'block',
546      flexShrink: 0,
547      visibility: 'hidden',
548    },
549    checkSelected: {
550      visibility: 'visible',
551    },
552    checkDisabled: {
553      visibility: 'hidden',
554    },
555  
556    optionLabel: {
557      overflow: 'hidden',
558      color: colors.text,
559      fontSize: 14,
560      fontWeight: 400,
561      lineHeight: '20px',
562      textOverflow: 'ellipsis',
563      whiteSpace: 'nowrap',
564      minWidth: 0,
565    },
566    optionLabelSelected: {
567      fontWeight: 600,
568    },
569    optionLabelDisabled: {
570      color: colors.textDisabled,
571    },
572  });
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
@@ -10,32 +12,100 @@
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
+/** The state of the whole ComboBox, given to every part. */
+export interface ComboBoxState extends ComboBoxRenderProps {
+  size: ComboBoxSize;
+}
+
+/**
+ * The styles of one part: StyleX styles, or a function that picks StyleX
+ * styles from the part's state. They are applied after the ComboBox's own
+ * styles, so they win.
+ */
+export type PartStyles<State> = StyleXStyles | ((state: State) => StyleXStyles);
+
+/** The StyleX styles of each part, keyed like the parts' `data-part`. */
+export interface ComboBoxStyles {
+  root?: PartStyles<ComboBoxState>;
+  label?: PartStyles<ComboBoxState>;
+  field?: PartStyles<ComboBoxState & GroupRenderProps>;
+  input?: PartStyles<ComboBoxState & InputRenderProps>;
+  button?: PartStyles<ComboBoxState & ButtonRenderProps>;
+  icon?: PartStyles<ComboBoxState>;
+  description?: PartStyles<ComboBoxState>;
+  error?: PartStyles<ComboBoxState>;
+  popover?: PartStyles<{ size: ComboBoxSize } & PopoverRenderProps>;
+  listbox?: PartStyles<{ size: ComboBoxSize } & ListBoxRenderProps>;
+  option?: PartStyles<{ size: ComboBoxSize } & ListBoxItemRenderProps>;
+  check?: PartStyles<{ size: ComboBoxSize } & ListBoxItemRenderProps>;
+  optionLabel?: PartStyles<{ size: ComboBoxSize } & ListBoxItemRenderProps>;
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
+   * A theme of the color tokens, made with `stylex.createTheme(colors, …)`.
+   * Applied to the root and to the popover, which renders outside the root.
+   */
+  theme?: Theme<typeof colors>;
+}
+
+function resolve<State>(
+  part: PartStyles<State> | undefined,
+  state: State,
+): StyleXStyles {
+  return typeof part === 'function' ? part(state) : part;
+}
+
+/**
+ * `className` and `style` render props for a React Aria component, from the
+ * StyleX styles that a function picks for the component's state.
+ */
+type StyleArg = ReadonlyArray<StyleXStyles | Theme<typeof colors>>;
+
+function sx<State>(pick: (state: State) => StyleArg) {
+  return {
+    className: (state: State) => stylex.props(pick(state)).className ?? '',
+    style: (state: State) => stylex.props(pick(state)).style,
+  };
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with StyleX.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * `data-size` attribute.
  */
 export function ComboBox({
   items,
@@ -44,35 +114,459 @@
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
+      {...sx((rp: ComboBoxRenderProps) => [
+        theme,
+        styles.root,
+        resolve(custom.root, { ...rp, size }),
+      ])}
+    >
+      {(rp) => {
+        const state: ComboBoxState = { ...rp, size };
+        const { isDisabled, isOpen } = state;
+        return (
+          <>
+            <Label
+              data-part="label"
+              {...stylex.props(
+                styles.label,
+                isDisabled && styles.labelDisabled,
+                resolve(custom.label, state),
+              )}
+            >
+              {label}
+            </Label>
+            <Group
+              data-part="field"
+              {...sx((g: GroupRenderProps) => [
+                styles.field,
+                small && styles.fieldSmall,
+                g.isHovered && styles.fieldHovered,
+                g.isFocusWithin && styles.fieldFocused,
+                g.isInvalid && styles.fieldInvalid,
+                g.isInvalid && g.isFocusWithin && styles.fieldInvalidFocused,
+                g.isDisabled && styles.fieldDisabled,
+                resolve(custom.field, { ...state, ...g }),
+              ])}
+            >
+              <Input
+                data-part="input"
+                placeholder={placeholder}
+                {...sx((i: InputRenderProps) => [
+                  styles.input,
+                  (isDisabled || i.isDisabled) && styles.inputDisabled,
+                  resolve(custom.input, { ...state, ...i }),
+                ])}
+              />
+              <Button
+                data-part="button"
+                {...sx((b: ButtonRenderProps) => [
+                  styles.button,
+                  small && styles.buttonSmall,
+                  b.isHovered && styles.buttonHovered,
+                  b.isPressed && styles.buttonPressed,
+                  (isDisabled || b.isDisabled) && styles.buttonDisabled,
+                  resolve(custom.button, { ...state, ...b }),
+                ])}
+              >
+                <ChevronIcon
+                  data-part="icon"
+                  {...stylex.props(
+                    styles.icon,
+                    isOpen && styles.iconOpen,
+                    isDisabled && styles.iconDisabled,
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
+                {...sx<unknown>(() => [
+                  styles.error,
+                  resolve(custom.error, state),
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
+              {...sx((p: PopoverRenderProps) => {
+                const top = p.placement === 'top';
+                return [
+                  theme,
+                  styles.popover,
+                  small && styles.popoverSmall,
+                  p.isEntering && (top ? styles.enterTop : styles.enterBottom),
+                  p.isExiting && (top ? styles.exitTop : styles.exitBottom),
+                  resolve(custom.popover, { ...p, size }),
+                ];
+              })}
+            >
+              <ListBox
+                data-part="listbox"
+                {...sx((l: ListBoxRenderProps) => [
+                  styles.listbox,
+                  resolve(custom.listbox, { ...l, size }),
+                ])}
+              >
+                {(item: ComboBoxItem) => (
+                  <ListBoxItem
+                    id={item.id}
+                    textValue={item.name}
+                    data-part="option"
+                    {...sx((o: ListBoxItemRenderProps) => [
+                      styles.option,
+                      small && styles.optionSmall,
+                      (o.isFocused || o.isHovered) && styles.optionFocused,
+                      o.isDisabled && styles.optionDisabled,
+                      resolve(custom.option, { ...o, size }),
+                    ])}
+                  >
+                    {(o) => (
+                      <>
+                        <CheckIcon
+                          data-part="check"
+                          {...stylex.props(
+                            styles.check,
+                            o.isSelected && styles.checkSelected,
+                            o.isDisabled && styles.checkDisabled,
+                            resolve(custom.check, { ...o, size }),
+                          )}
+                        />
+                        <span
+                          data-part="option-label"
+                          {...stylex.props(
+                            styles.optionLabel,
+                            o.isSelected && styles.optionLabelSelected,
+                            o.isDisabled && styles.optionLabelDisabled,
+                            resolve(custom.optionLabel, { ...o, size }),
+                          )}
+                        >
+                          {item.name}
+                        </span>
+                      </>
+                    )}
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
+const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)';
+
+const enterFromAbove = stylex.keyframes({
+  from: { opacity: 0, transform: 'translateY(-4px)' },
+  to: { opacity: 1, transform: 'translateY(0)' },
+});
+
+const exitUpward = stylex.keyframes({
+  from: { opacity: 1, transform: 'translateY(0)' },
+  to: { opacity: 0, transform: 'translateY(-4px)' },
+});
+
+const enterFromBelow = stylex.keyframes({
+  from: { opacity: 0, transform: 'translateY(4px)' },
+  to: { opacity: 1, transform: 'translateY(0)' },
+});
+
+const exitDownward = stylex.keyframes({
+  from: { opacity: 1, transform: 'translateY(0)' },
+  to: { opacity: 0, transform: 'translateY(4px)' },
+});
+
+const styles = stylex.create({
+  root: {
+    display: 'flex',
+    flexDirection: 'column',
+    rowGap: 6,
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
+  enterBottom: {
+    animationDuration: '150ms',
+    animationName: { [REDUCED_MOTION]: 'none', default: enterFromAbove },
+    animationTimingFunction: 'ease-out',
+  },
+  exitBottom: {
+    animationDuration: '100ms',
+    animationFillMode: 'forwards',
+    animationName: { [REDUCED_MOTION]: 'none', default: exitUpward },
+    animationTimingFunction: 'ease-in',
+  },
+  enterTop: {
+    animationDuration: '150ms',
+    animationName: { [REDUCED_MOTION]: 'none', default: enterFromBelow },
+    animationTimingFunction: 'ease-out',
+  },
+  exitTop: {
+    animationDuration: '100ms',
+    animationFillMode: 'forwards',
+    animationName: { [REDUCED_MOTION]: 'none', default: exitDownward },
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
+    alignItems: 'center',
+    backgroundColor: 'transparent',
+    boxSizing: 'border-box',
+    columnGap: 8,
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
```
