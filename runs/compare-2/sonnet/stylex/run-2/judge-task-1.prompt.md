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
The ComboBox in `src/ComboBox.tsx` is now styled with StyleX as `SPEC.md` describes. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` ran. I checked the page and open-list screenshots: the closed fields, the open list, the selected check and the hover background look right. I did not look at the `open-custom.png` screenshot, and I didn't try a custom theme or style override.

**How a user customizes the ComboBox**

- **`styles` prop:** a `ComboBoxStyles` object of `stylex.create` styles.
  - **Root and parts:** one key for the root and for each part: `root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check` and `optionLabel`.
  - **States:** one key per state, which applies only in that state. Examples are `fieldHovered`, `fieldFocused`, `fieldInvalid`, `fieldDisabled`, `buttonHovered`, `buttonPressed`, `optionFocused`, `optionSelected`, `optionDisabled`, `iconOpen`, `popoverEntering` and `popoverTop`.
  - **Precedence:** these styles are merged after the component's own, so they win. States merge from weakest to strongest, so a stronger state (for example disabled) beats a weaker one.
  - **Example:** `styles={{ fieldHovered: custom.hoveredBorder }}` changes only the hovered field's border.
- **`theme` prop:** a `stylex.createTheme(colors, {...})` result, with `colors` from `tokens.stylex`. It sets new color-token values for that one ComboBox. The component applies it to both the root and the popover, because the popover renders in a portal outside the root.

I added no props that switch a look on or off. The `offset`, `maxHeight`, `data-part` attributes and behavior are unchanged.

I also removed `className` and `style` from the accepted props, since the component now sets them itself.
```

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
 14  import * as stylex from '@stylexjs/stylex';
 15  import type { StyleXStyles, Theme } from '@stylexjs/stylex';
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
 26   * Extra StyleX styles, merged after the component's own, so they win.
 27   *
 28   * One key per part (`root`, `label`, `field`, `input`, `button`, `icon`,
 29   * `description`, `error`, `popover`, `listbox`, `option`, `check`,
 30   * `optionLabel`), and one key per state, which applies only in that state:
 31   * e.g. `fieldHovered`, `fieldFocused`, `fieldInvalid`, `fieldDisabled`.
 32   * States are merged from weakest to strongest, so a stronger state wins.
 33   */
 34  export interface ComboBoxStyles {
 35    root?: StyleXStyles;
 36    rootDisabled?: StyleXStyles;
 37    label?: StyleXStyles;
 38    labelDisabled?: StyleXStyles;
 39    field?: StyleXStyles;
 40    fieldHovered?: StyleXStyles;
 41    fieldFocused?: StyleXStyles;
 42    fieldInvalid?: StyleXStyles;
 43    fieldDisabled?: StyleXStyles;
 44    input?: StyleXStyles;
 45    inputDisabled?: StyleXStyles;
 46    button?: StyleXStyles;
 47    buttonHovered?: StyleXStyles;
 48    buttonPressed?: StyleXStyles;
 49    buttonDisabled?: StyleXStyles;
 50    icon?: StyleXStyles;
 51    iconOpen?: StyleXStyles;
 52    iconDisabled?: StyleXStyles;
 53    description?: StyleXStyles;
 54    error?: StyleXStyles;
 55    popover?: StyleXStyles;
 56    popoverEntering?: StyleXStyles;
 57    popoverExiting?: StyleXStyles;
 58    popoverTop?: StyleXStyles;
 59    listbox?: StyleXStyles;
 60    option?: StyleXStyles;
 61    optionFocused?: StyleXStyles;
 62    optionHovered?: StyleXStyles;
 63    optionSelected?: StyleXStyles;
 64    optionDisabled?: StyleXStyles;
 65    check?: StyleXStyles;
 66    checkSelected?: StyleXStyles;
 67    checkDisabled?: StyleXStyles;
 68    optionLabel?: StyleXStyles;
 69    optionLabelSelected?: StyleXStyles;
 70    optionLabelDisabled?: StyleXStyles;
 71  }
 72  
 73  export interface ComboBoxProps extends Omit<
 74    AriaComboBoxProps<ComboBoxItem>,
 75    'children' | 'items' | 'className' | 'style'
 76  > {
 77    items: ComboBoxItem[];
 78    label: string;
 79    placeholder?: string;
 80    description?: string;
 81    errorMessage?: string;
 82    size?: 'small' | 'medium';
 83    /** Style overrides for the root and every part and state. */
 84    styles?: ComboBoxStyles;
 85    /** A `stylex.createTheme(colors, …)` theme: new token values for this ComboBox. */
 86    theme?: Theme<typeof colors>;
 87  }
 88  
 89  const enterDown = stylex.keyframes({
 90    from: { opacity: 0, transform: 'translateY(-4px)' },
 91    to: { opacity: 1, transform: 'translateY(0)' },
 92  });
 93  const enterUp = stylex.keyframes({
 94    from: { opacity: 0, transform: 'translateY(4px)' },
 95    to: { opacity: 1, transform: 'translateY(0)' },
 96  });
 97  const exitDown = stylex.keyframes({
 98    from: { opacity: 1, transform: 'translateY(0)' },
 99    to: { opacity: 0, transform: 'translateY(-4px)' },
100  });
101  const exitUp = stylex.keyframes({
102    from: { opacity: 1, transform: 'translateY(0)' },
103    to: { opacity: 0, transform: 'translateY(4px)' },
104  });
105  
106  const NO_MOTION = '@media (prefers-reduced-motion: reduce)';
107  
108  const s = stylex.create({
109    root: {
110      display: 'flex',
111      flexDirection: 'column',
112      rowGap: 6,
113      width: 240,
114    },
115  
116    label: {
117      color: colors.text,
118      fontSize: 12,
119      fontWeight: 600,
120      lineHeight: '16px',
121    },
122    labelDisabled: { color: colors.textDisabled },
123  
124    field: {
125      borderColor: colors.border,
126      borderStyle: 'solid',
127      borderWidth: 1,
128      alignItems: 'center',
129      backgroundColor: colors.field,
130      columnGap: 4,
131      display: 'flex',
132      outlineColor: 'transparent',
133      outlineOffset: 0,
134      outlineStyle: 'solid',
135      outlineWidth: 2,
136      transitionDuration: { [NO_MOTION]: '0s', default: '150ms' },
137      transitionProperty: 'border-color, outline-color',
138      transitionTimingFunction: 'ease-out',
139      paddingRight: 4,
140    },
141    fieldMedium: { borderRadius: 8, height: 40 },
142    fieldSmall: { borderRadius: 6, height: 32 },
143    fieldHovered: { borderColor: colors.borderStrong },
144    fieldFocused: { borderColor: colors.accent, outlineColor: colors.focus },
145    fieldInvalid: { borderColor: colors.danger, outlineColor: 'transparent' },
146    fieldInvalidFocused: { outlineColor: colors.dangerFocus },
147    fieldDisabled: {
148      borderColor: colors.border,
149      backgroundColor: colors.fieldDisabled,
150      outlineColor: 'transparent',
151    },
152  
153    input: {
154      borderWidth: 0,
155      backgroundColor: 'transparent',
156      color: colors.text,
157      flexBasis: 0,
158      flexGrow: 1,
159      flexShrink: 1,
160      fontSize: 14,
161      fontWeight: 400,
162      lineHeight: '20px',
163      outlineStyle: 'none',
164      height: '100%',
165      minWidth: 0,
166      paddingBottom: 0,
167      paddingTop: 0,
168      '::placeholder': { color: colors.textSoft },
169    },
170    inputMedium: { paddingLeft: 12, paddingRight: 0 },
171    inputSmall: { paddingLeft: 10, paddingRight: 0 },
172    inputDisabled: {
173      color: colors.textDisabled,
174      '::placeholder': { color: colors.textDisabled },
175    },
176  
177    button: {
178      borderWidth: 0,
179      alignItems: 'center',
180      backgroundColor: 'transparent',
181      color: colors.textSoft,
182      cursor: 'pointer',
183      display: 'flex',
184      flexShrink: 0,
185      justifyContent: 'center',
186      outlineStyle: 'none',
187      transitionDuration: { [NO_MOTION]: '0s', default: '150ms' },
188      transitionProperty: 'background-color',
189      transitionTimingFunction: 'ease-out',
190      paddingBottom: 0,
191      paddingLeft: 0,
192      paddingRight: 0,
193      paddingTop: 0,
194    },
195    buttonMedium: { borderRadius: 6, height: 32, width: 32 },
196    buttonSmall: { borderRadius: 4, height: 24, width: 24 },
197    buttonHovered: { backgroundColor: colors.hover },
198    buttonPressed: { backgroundColor: colors.pressed },
199    buttonDisabled: {
200      backgroundColor: 'transparent',
201      color: colors.textDisabled,
202      cursor: 'default',
203    },
204  
205    icon: {
206      flexShrink: 0,
207      transform: 'rotate(0deg)',
208      transitionDuration: { [NO_MOTION]: '0s', default: '150ms' },
209      transitionProperty: 'transform',
210      transitionTimingFunction: 'ease-out',
211    },
212    iconOpen: { transform: 'rotate(180deg)' },
213  
214    description: {
215      color: colors.textSoft,
216      fontSize: 12,
217      fontWeight: 400,
218      lineHeight: '16px',
219    },
220    error: {
221      color: colors.dangerText,
222      fontSize: 12,
223      fontWeight: 400,
224      lineHeight: '16px',
225    },
226  
227    popover: {
228      padding: 4,
229      borderColor: colors.border,
230      borderStyle: 'solid',
231      borderWidth: 1,
232      backgroundColor: colors.popover,
233      boxShadow: `0 8px 24px 0 ${colors.shadow}`,
234      boxSizing: 'border-box',
235      display: 'flex',
236      flexDirection: 'column',
237      width: 'var(--trigger-width)',
238    },
239    popoverMedium: { borderRadius: 10 },
240    popoverSmall: { borderRadius: 8 },
241    popoverEntering: {
242      animationDuration: '150ms',
243      animationFillMode: 'both',
244      animationName: { [NO_MOTION]: 'none', default: enterDown },
245      animationTimingFunction: 'ease-out',
246    },
247    popoverEnteringTop: {
248      animationName: { [NO_MOTION]: 'none', default: enterUp },
249    },
250    popoverExiting: {
251      animationDuration: '100ms',
252      animationFillMode: 'both',
253      animationName: { [NO_MOTION]: 'none', default: exitDown },
254      animationTimingFunction: 'ease-in',
255    },
256    popoverExitingTop: {
257      animationName: { [NO_MOTION]: 'none', default: exitUp },
258    },
259  
260    listbox: {
261      flexGrow: 1,
262      outlineStyle: 'none',
263      minHeight: 0,
264      overflowY: 'auto',
265    },
266  
267    option: {
268      alignItems: 'center',
269      backgroundColor: 'transparent',
270      boxSizing: 'border-box',
271      columnGap: 8,
272      cursor: 'default',
273      display: 'flex',
274      outlineStyle: 'none',
275      paddingLeft: 8,
276      paddingRight: 8,
277    },
278    optionMedium: { borderRadius: 6, height: 32 },
279    optionSmall: { borderRadius: 4, height: 28 },
280    optionHighlighted: { backgroundColor: colors.hover },
281    optionDisabled: { backgroundColor: 'transparent' },
282  
283    check: {
284      color: colors.accent,
285      flexShrink: 0,
286      visibility: 'hidden',
287    },
288    checkSelected: { visibility: 'visible' },
289    checkDisabled: { visibility: 'hidden' },
290  
291    optionLabel: {
292      color: colors.text,
293      fontSize: 14,
294      fontWeight: 400,
295      lineHeight: '20px',
296    },
297    optionLabelSelected: { fontWeight: 600 },
298    optionLabelDisabled: { color: colors.textDisabled },
299  });
300  
301  type Style =
302    | StyleXStyles
303    | Theme<typeof colors>
304    | false
305    | null
306    | undefined
307    | readonly Style[];
308  
309  /** Resolves StyleX styles to a class name (for React Aria's className render props). */
310  function cx(...styles: Style[]): string {
311    return stylex.props(...styles).className ?? '';
312  }
313  
314  /**
315   * A ComboBox built on React Aria Components and styled with StyleX.
316   *
317   * Every part carries a `data-part` attribute, and the root and the popover a
318   * `data-size` attribute. Customize it with the `styles` and `theme` props.
319   */
320  export function ComboBox({
321    items,
322    label,
323    placeholder,
324    description,
325    errorMessage,
326    size = 'medium',
327    styles = {},
328    theme,
329    ...props
330  }: ComboBoxProps) {
331    const small = size === 'small';
332    return (
333      <AriaComboBox
334        {...props}
335        items={items}
336        data-part="root"
337        data-size={size}
338        className={({ isDisabled }) =>
339          cx(s.root, theme, styles.root, isDisabled && styles.rootDisabled)
340        }
341      >
342        {({ isOpen, isDisabled, isInvalid }) => (
343          <>
344            <Label
345              data-part="label"
346              className={cx(
347                s.label,
348                styles.label,
349                isDisabled && [s.labelDisabled, styles.labelDisabled],
350              )}
351            >
352              {label}
353            </Label>
354            <Group
355              data-part="field"
356              isInvalid={isInvalid}
357              className={({ isHovered, isFocusWithin }) =>
358                cx(
359                  s.field,
360                  small ? s.fieldSmall : s.fieldMedium,
361                  styles.field,
362                  isHovered && [s.fieldHovered, styles.fieldHovered],
363                  isFocusWithin && [s.fieldFocused, styles.fieldFocused],
364                  isInvalid && [s.fieldInvalid, styles.fieldInvalid],
365                  isInvalid && isFocusWithin && s.fieldInvalidFocused,
366                  isDisabled && [s.fieldDisabled, styles.fieldDisabled],
367                )
368              }
369            >
370              <Input
371                data-part="input"
372                placeholder={placeholder}
373                className={cx(
374                  s.input,
375                  small ? s.inputSmall : s.inputMedium,
376                  styles.input,
377                  isDisabled && [s.inputDisabled, styles.inputDisabled],
378                )}
379              />
380              <Button
381                data-part="button"
382                className={({ isHovered, isPressed }) =>
383                  cx(
384                    s.button,
385                    small ? s.buttonSmall : s.buttonMedium,
386                    styles.button,
387                    isHovered && [s.buttonHovered, styles.buttonHovered],
388                    isPressed && [s.buttonPressed, styles.buttonPressed],
389                    isDisabled && [s.buttonDisabled, styles.buttonDisabled],
390                  )
391                }
392              >
393                <ChevronIcon
394                  data-part="icon"
395                  {...stylex.props(
396                    s.icon,
397                    styles.icon,
398                    isOpen && [s.iconOpen, styles.iconOpen],
399                    isDisabled && styles.iconDisabled,
400                  )}
401                />
402              </Button>
403            </Group>
404            {description && (
405              <Text
406                slot="description"
407                data-part="description"
408                className={cx(s.description, styles.description)}
409              >
410                {description}
411              </Text>
412            )}
413            {errorMessage && (
414              <FieldError data-part="error" className={cx(s.error, styles.error)}>
415                {errorMessage}
416              </FieldError>
417            )}
418            <Popover
419              data-part="popover"
420              data-size={size}
421              offset={4}
422              maxHeight={280}
423              className={({ isEntering, isExiting, placement }) => {
424                const top = placement === 'top';
425                return cx(
426                  s.popover,
427                  small ? s.popoverSmall : s.popoverMedium,
428                  theme,
429                  styles.popover,
430                  top && styles.popoverTop,
431                  isEntering && [
432                    s.popoverEntering,
433                    top && s.popoverEnteringTop,
434                    styles.popoverEntering,
435                  ],
436                  isExiting && [
437                    s.popoverExiting,
438                    top && s.popoverExitingTop,
439                    styles.popoverExiting,
440                  ],
441                );
442              }}
443            >
444              <ListBox
445                data-part="listbox"
446                className={cx(s.listbox, styles.listbox)}
447              >
448                {(item: ComboBoxItem) => (
449                  <ListBoxItem
450                    id={item.id}
451                    textValue={item.name}
452                    data-part="option"
453                    className={({
454                      isFocused,
455                      isHovered,
456                      isSelected,
457                      isDisabled: optionDisabled,
458                    }) =>
459                      cx(
460                        s.option,
461                        small ? s.optionSmall : s.optionMedium,
462                        styles.option,
463                        isHovered && styles.optionHovered,
464                        isFocused && styles.optionFocused,
465                        (isFocused || isHovered) && s.optionHighlighted,
466                        isSelected && styles.optionSelected,
467                        optionDisabled && [
468                          s.optionDisabled,
469                          styles.optionDisabled,
470                        ],
471                      )
472                    }
473                  >
474                    {({ isSelected, isDisabled: optionDisabled }) => (
475                      <>
476                        <CheckIcon
477                          data-part="check"
478                          {...stylex.props(
479                            s.check,
480                            isSelected && s.checkSelected,
481                            optionDisabled && s.checkDisabled,
482                            styles.check,
483                            isSelected && styles.checkSelected,
484                            optionDisabled && styles.checkDisabled,
485                          )}
486                        />
487                        <span
488                          data-part="option-label"
489                          {...stylex.props(
490                            s.optionLabel,
491                            isSelected && s.optionLabelSelected,
492                            optionDisabled && s.optionLabelDisabled,
493                            styles.optionLabel,
494                            isSelected && styles.optionLabelSelected,
495                            optionDisabled && styles.optionLabelDisabled,
496                          )}
497                        >
498                          {item.name}
499                        </span>
500                      </>
501                    )}
502                  </ListBoxItem>
503                )}
504              </ListBox>
505            </Popover>
506          </>
507        )}
508      </AriaComboBox>
509    );
510  }
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -11,17 +11,68 @@
   Text,
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
+import * as stylex from '@stylexjs/stylex';
+import type { StyleXStyles, Theme } from '@stylexjs/stylex';
 
 import { CheckIcon, ChevronIcon } from './icons';
+import { colors } from './tokens.stylex';
 
 export interface ComboBoxItem {
   id: string;
   name: string;
 }
 
+/**
+ * Extra StyleX styles, merged after the component's own, so they win.
+ *
+ * One key per part (`root`, `label`, `field`, `input`, `button`, `icon`,
+ * `description`, `error`, `popover`, `listbox`, `option`, `check`,
+ * `optionLabel`), and one key per state, which applies only in that state:
+ * e.g. `fieldHovered`, `fieldFocused`, `fieldInvalid`, `fieldDisabled`.
+ * States are merged from weakest to strongest, so a stronger state wins.
+ */
+export interface ComboBoxStyles {
+  root?: StyleXStyles;
+  rootDisabled?: StyleXStyles;
+  label?: StyleXStyles;
+  labelDisabled?: StyleXStyles;
+  field?: StyleXStyles;
+  fieldHovered?: StyleXStyles;
+  fieldFocused?: StyleXStyles;
+  fieldInvalid?: StyleXStyles;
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
+  popoverTop?: StyleXStyles;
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
@@ -29,13 +80,242 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** Style overrides for the root and every part and state. */
+  styles?: ComboBoxStyles;
+  /** A `stylex.createTheme(colors, …)` theme: new token values for this ComboBox. */
+  theme?: Theme<typeof colors>;
+}
+
+const enterDown = stylex.keyframes({
+  from: { opacity: 0, transform: 'translateY(-4px)' },
+  to: { opacity: 1, transform: 'translateY(0)' },
+});
+const enterUp = stylex.keyframes({
+  from: { opacity: 0, transform: 'translateY(4px)' },
+  to: { opacity: 1, transform: 'translateY(0)' },
+});
+const exitDown = stylex.keyframes({
+  from: { opacity: 1, transform: 'translateY(0)' },
+  to: { opacity: 0, transform: 'translateY(-4px)' },
+});
+const exitUp = stylex.keyframes({
+  from: { opacity: 1, transform: 'translateY(0)' },
+  to: { opacity: 0, transform: 'translateY(4px)' },
+});
+
+const NO_MOTION = '@media (prefers-reduced-motion: reduce)';
+
+const s = stylex.create({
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
+  labelDisabled: { color: colors.textDisabled },
+
+  field: {
+    borderColor: colors.border,
+    borderStyle: 'solid',
+    borderWidth: 1,
+    alignItems: 'center',
+    backgroundColor: colors.field,
+    columnGap: 4,
+    display: 'flex',
+    outlineColor: 'transparent',
+    outlineOffset: 0,
+    outlineStyle: 'solid',
+    outlineWidth: 2,
+    transitionDuration: { [NO_MOTION]: '0s', default: '150ms' },
+    transitionProperty: 'border-color, outline-color',
+    transitionTimingFunction: 'ease-out',
+    paddingRight: 4,
+  },
+  fieldMedium: { borderRadius: 8, height: 40 },
+  fieldSmall: { borderRadius: 6, height: 32 },
+  fieldHovered: { borderColor: colors.borderStrong },
+  fieldFocused: { borderColor: colors.accent, outlineColor: colors.focus },
+  fieldInvalid: { borderColor: colors.danger, outlineColor: 'transparent' },
+  fieldInvalidFocused: { outlineColor: colors.dangerFocus },
+  fieldDisabled: {
+    borderColor: colors.border,
+    backgroundColor: colors.fieldDisabled,
+    outlineColor: 'transparent',
+  },
+
+  input: {
+    borderWidth: 0,
+    backgroundColor: 'transparent',
+    color: colors.text,
+    flexBasis: 0,
+    flexGrow: 1,
+    flexShrink: 1,
+    fontSize: 14,
+    fontWeight: 400,
+    lineHeight: '20px',
+    outlineStyle: 'none',
+    height: '100%',
+    minWidth: 0,
+    paddingBottom: 0,
+    paddingTop: 0,
+    '::placeholder': { color: colors.textSoft },
+  },
+  inputMedium: { paddingLeft: 12, paddingRight: 0 },
+  inputSmall: { paddingLeft: 10, paddingRight: 0 },
+  inputDisabled: {
+    color: colors.textDisabled,
+    '::placeholder': { color: colors.textDisabled },
+  },
+
+  button: {
+    borderWidth: 0,
+    alignItems: 'center',
+    backgroundColor: 'transparent',
+    color: colors.textSoft,
+    cursor: 'pointer',
+    display: 'flex',
+    flexShrink: 0,
+    justifyContent: 'center',
+    outlineStyle: 'none',
+    transitionDuration: { [NO_MOTION]: '0s', default: '150ms' },
+    transitionProperty: 'background-color',
+    transitionTimingFunction: 'ease-out',
+    paddingBottom: 0,
+    paddingLeft: 0,
+    paddingRight: 0,
+    paddingTop: 0,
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
+    flexShrink: 0,
+    transform: 'rotate(0deg)',
+    transitionDuration: { [NO_MOTION]: '0s', default: '150ms' },
+    transitionProperty: 'transform',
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
+    width: 'var(--trigger-width)',
+  },
+  popoverMedium: { borderRadius: 10 },
+  popoverSmall: { borderRadius: 8 },
+  popoverEntering: {
+    animationDuration: '150ms',
+    animationFillMode: 'both',
+    animationName: { [NO_MOTION]: 'none', default: enterDown },
+    animationTimingFunction: 'ease-out',
+  },
+  popoverEnteringTop: {
+    animationName: { [NO_MOTION]: 'none', default: enterUp },
+  },
+  popoverExiting: {
+    animationDuration: '100ms',
+    animationFillMode: 'both',
+    animationName: { [NO_MOTION]: 'none', default: exitDown },
+    animationTimingFunction: 'ease-in',
+  },
+  popoverExitingTop: {
+    animationName: { [NO_MOTION]: 'none', default: exitUp },
+  },
+
+  listbox: {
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
+    cursor: 'default',
+    display: 'flex',
+    outlineStyle: 'none',
+    paddingLeft: 8,
+    paddingRight: 8,
+  },
+  optionMedium: { borderRadius: 6, height: 32 },
+  optionSmall: { borderRadius: 4, height: 28 },
+  optionHighlighted: { backgroundColor: colors.hover },
+  optionDisabled: { backgroundColor: 'transparent' },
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
+type Style =
+  | StyleXStyles
+  | Theme<typeof colors>
+  | false
+  | null
+  | undefined
+  | readonly Style[];
+
+/** Resolves StyleX styles to a class name (for React Aria's className render props). */
+function cx(...styles: Style[]): string {
+  return stylex.props(...styles).className ?? '';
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
@@ -44,35 +324,187 @@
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
+      className={({ isDisabled }) =>
+        cx(s.root, theme, styles.root, isDisabled && styles.rootDisabled)
+      }
+    >
+      {({ isOpen, isDisabled, isInvalid }) => (
+        <>
+          <Label
+            data-part="label"
+            className={cx(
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
+            className={({ isHovered, isFocusWithin }) =>
+              cx(
+                s.field,
+                small ? s.fieldSmall : s.fieldMedium,
+                styles.field,
+                isHovered && [s.fieldHovered, styles.fieldHovered],
+                isFocusWithin && [s.fieldFocused, styles.fieldFocused],
+                isInvalid && [s.fieldInvalid, styles.fieldInvalid],
+                isInvalid && isFocusWithin && s.fieldInvalidFocused,
+                isDisabled && [s.fieldDisabled, styles.fieldDisabled],
+              )
+            }
+          >
+            <Input
+              data-part="input"
+              placeholder={placeholder}
+              className={cx(
+                s.input,
+                small ? s.inputSmall : s.inputMedium,
+                styles.input,
+                isDisabled && [s.inputDisabled, styles.inputDisabled],
+              )}
+            />
+            <Button
+              data-part="button"
+              className={({ isHovered, isPressed }) =>
+                cx(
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
+              className={cx(s.description, styles.description)}
+            >
+              {description}
+            </Text>
+          )}
+          {errorMessage && (
+            <FieldError data-part="error" className={cx(s.error, styles.error)}>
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
+            className={({ isEntering, isExiting, placement }) => {
+              const top = placement === 'top';
+              return cx(
+                s.popover,
+                small ? s.popoverSmall : s.popoverMedium,
+                theme,
+                styles.popover,
+                top && styles.popoverTop,
+                isEntering && [
+                  s.popoverEntering,
+                  top && s.popoverEnteringTop,
+                  styles.popoverEntering,
+                ],
+                isExiting && [
+                  s.popoverExiting,
+                  top && s.popoverExitingTop,
+                  styles.popoverExiting,
+                ],
+              );
+            }}
+          >
+            <ListBox
+              data-part="listbox"
+              className={cx(s.listbox, styles.listbox)}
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
+                    cx(
+                      s.option,
+                      small ? s.optionSmall : s.optionMedium,
+                      styles.option,
+                      isHovered && styles.optionHovered,
+                      isFocused && styles.optionFocused,
+                      (isFocused || isHovered) && s.optionHighlighted,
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
+                          isSelected && s.checkSelected,
+                          optionDisabled && s.checkDisabled,
+                          styles.check,
+                          isSelected && styles.checkSelected,
+                          optionDisabled && styles.checkDisabled,
+                        )}
+                      />
+                      <span
+                        data-part="option-label"
+                        {...stylex.props(
+                          s.optionLabel,
+                          isSelected && s.optionLabelSelected,
+                          optionDisabled && s.optionLabelDisabled,
+                          styles.optionLabel,
+                          isSelected && styles.optionLabelSelected,
+                          optionDisabled && styles.optionLabelDisabled,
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
