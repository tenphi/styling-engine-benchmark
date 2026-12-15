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
Both screenshots look right. I'll commit nothing, since you didn't ask for that.

The ComboBox in `src/ComboBox.tsx` is now styled with StyleX as `SPEC.md` describes. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass. I looked at `page.png` and `open.png`. I did not look at `open-custom.png`, and I did not check the flip-above case or reduced-motion behavior.

## How to customize it

- **Root and parts:** pass a `styles` prop. It has one key per part: `root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check` and `optionLabel`. Each value is a `stylex.create` style, and it is applied after the component's own styles, so it wins on any property it sets. Example: `styles={{ root: custom.wide, field: custom.field }}`.
- **One state:** for parts that have states, the value can also be a function of the state. It returns styles, or `false` for none. The state contains `isHovered`, `isFocused`, `isInvalid`, `isDisabled`, `isPressed`, `isOpen`, `isSelected`, `isEntering`, `isExiting` and `placement`, depending on the part.
  - For example, a hovered border is `styles={{ field: ({ isHovered }) => isHovered && custom.hoverBorder }}`.
  - The function form means you don't have to restate a property's other states.
- **Color tokens:** pass `theme={stylex.createTheme(colors, { accent: ..., ... })}`. The popover renders outside the root, so a theme set only through `styles.root` would not reach it. The `theme` prop applies to both.

I added no props that switch a look on or off.
```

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
 15  import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 16  
 17  import { CheckIcon, ChevronIcon } from './icons';
 18  import { colors } from './tokens.stylex';
 19  
 20  export interface ComboBoxItem {
 21    id: string;
 22    name: string;
 23  }
 24  
 25  export interface ComboBoxProps extends Omit<
 26    AriaComboBoxProps<ComboBoxItem>,
 27    'children' | 'items'
 28  > {
 29    items: ComboBoxItem[];
 30    label: string;
 31    placeholder?: string;
 32    description?: string;
 33    errorMessage?: string;
 34    size?: 'small' | 'medium';
 35    /**
 36     * Extra StyleX styles for the root and for every part, applied after the
 37     * component's own styles. A part takes styles, or a function of its state
 38     * that returns styles (so one state can be styled alone).
 39     */
 40    styles?: ComboBoxStyles;
 41    /**
 42     * A theme from `stylex.createTheme(colors, {...})`. It is applied to the
 43     * root and to the popover, which renders outside the root.
 44     */
 45    theme?: Theme<typeof colors>;
 46  }
 47  
 48  export interface RootState {
 49    isOpen: boolean;
 50    isDisabled: boolean;
 51    isInvalid: boolean;
 52  }
 53  export interface FieldState {
 54    isHovered: boolean;
 55    isFocused: boolean;
 56    isInvalid: boolean;
 57    isDisabled: boolean;
 58  }
 59  export interface ButtonState {
 60    isHovered: boolean;
 61    isPressed: boolean;
 62    isOpen: boolean;
 63    isDisabled: boolean;
 64  }
 65  export interface PopoverState {
 66    isEntering: boolean;
 67    isExiting: boolean;
 68    placement: string | null;
 69  }
 70  export interface OptionState {
 71    isHovered: boolean;
 72    isFocused: boolean;
 73    isSelected: boolean;
 74    isDisabled: boolean;
 75  }
 76  export interface DisabledState {
 77    isDisabled: boolean;
 78  }
 79  
 80  type Styles = StyleXStyles;
 81  type StyleProp<S> = Styles | ((state: S) => Styles);
 82  
 83  export interface ComboBoxStyles {
 84    root?: StyleProp<RootState>;
 85    label?: StyleProp<DisabledState>;
 86    field?: StyleProp<FieldState>;
 87    input?: StyleProp<DisabledState>;
 88    button?: StyleProp<ButtonState>;
 89    icon?: StyleProp<ButtonState>;
 90    description?: Styles;
 91    error?: Styles;
 92    popover?: StyleProp<PopoverState>;
 93    listbox?: Styles;
 94    option?: StyleProp<OptionState>;
 95    check?: StyleProp<OptionState>;
 96    optionLabel?: StyleProp<OptionState>;
 97  }
 98  
 99  const open = stylex.keyframes({
100    from: { opacity: 0, transform: 'translateY(-4px)' },
101    to: { opacity: 1, transform: 'translateY(0)' },
102  });
103  const close = stylex.keyframes({
104    from: { opacity: 1, transform: 'translateY(0)' },
105    to: { opacity: 0, transform: 'translateY(-4px)' },
106  });
107  const openTop = stylex.keyframes({
108    from: { opacity: 0, transform: 'translateY(4px)' },
109    to: { opacity: 1, transform: 'translateY(0)' },
110  });
111  const closeTop = stylex.keyframes({
112    from: { opacity: 1, transform: 'translateY(0)' },
113    to: { opacity: 0, transform: 'translateY(4px)' },
114  });
115  
116  const REDUCED = '@media (prefers-reduced-motion: reduce)';
117  
118  const s = stylex.create({
119    root: {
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
132    field: {
133      borderColor: colors.border,
134      borderStyle: 'solid',
135      borderWidth: 1,
136      alignItems: 'center',
137      backgroundColor: colors.field,
138      columnGap: 4,
139      display: 'flex',
140      outlineColor: 'transparent',
141      outlineOffset: 0,
142      outlineStyle: 'solid',
143      outlineWidth: 0,
144      transitionDuration: '150ms',
145      transitionProperty: {
146        [REDUCED]: 'none',
147        default: 'border-color, outline-color',
148      },
149      transitionTimingFunction: 'ease-out',
150      paddingRight: 4,
151    },
152    fieldMedium: { borderRadius: 8, height: 40, paddingLeft: 12 },
153    fieldSmall: { borderRadius: 6, height: 32, paddingLeft: 10 },
154    fieldHovered: { borderColor: colors.borderStrong },
155    fieldFocused: {
156      borderColor: colors.accent,
157      outlineColor: colors.focus,
158      outlineWidth: 2,
159    },
160    fieldInvalid: { borderColor: colors.danger },
161    fieldInvalidFocused: {
162      borderColor: colors.danger,
163      outlineColor: colors.dangerFocus,
164      outlineWidth: 2,
165    },
166    fieldDisabled: {
167      borderColor: colors.border,
168      backgroundColor: colors.fieldDisabled,
169      outlineColor: 'transparent',
170      outlineWidth: 0,
171    },
172    input: {
173      margin: 0,
174      padding: 0,
175      borderStyle: 'none',
176      borderWidth: 0,
177      backgroundColor: 'transparent',
178      color: colors.text,
179      flexBasis: 0,
180      flexGrow: 1,
181      flexShrink: 1,
182      fontSize: 14,
183      fontWeight: 400,
184      lineHeight: '20px',
185      outlineStyle: 'none',
186      minWidth: 0,
187      '::placeholder': { color: colors.textSoft, opacity: 1 },
188    },
189    inputDisabled: {
190      color: colors.textDisabled,
191      '::placeholder': { color: colors.textDisabled, opacity: 1 },
192    },
193    button: {
194      margin: 0,
195      padding: 0,
196      borderStyle: 'none',
197      borderWidth: 0,
198      alignItems: 'center',
199      backgroundColor: 'transparent',
200      cursor: 'pointer',
201      display: 'inline-flex',
202      flexShrink: 0,
203      justifyContent: 'center',
204      outlineStyle: 'none',
205      transitionDuration: '150ms',
206      transitionProperty: { [REDUCED]: 'none', default: 'background-color' },
207      transitionTimingFunction: 'ease-out',
208    },
209    buttonMedium: { borderRadius: 6, height: 32, width: 32 },
210    buttonSmall: { borderRadius: 4, height: 24, width: 24 },
211    buttonHovered: { backgroundColor: colors.hover },
212    buttonPressed: { backgroundColor: colors.pressed },
213    buttonDisabled: { backgroundColor: 'transparent', cursor: 'default' },
214    icon: {
215      color: colors.textSoft,
216      display: 'block',
217      flexShrink: 0,
218      transform: 'rotate(0deg)',
219      transitionDuration: '150ms',
220      transitionProperty: { [REDUCED]: 'none', default: 'transform' },
221      transitionTimingFunction: 'ease-out',
222    },
223    iconOpen: { transform: 'rotate(180deg)' },
224    iconDisabled: { color: colors.textDisabled },
225    description: {
226      color: colors.textSoft,
227      fontSize: 12,
228      fontWeight: 400,
229      lineHeight: '16px',
230    },
231    error: {
232      color: colors.dangerText,
233      fontSize: 12,
234      fontWeight: 400,
235      lineHeight: '16px',
236    },
237    popover: {
238      padding: 4,
239      borderColor: colors.border,
240      borderStyle: 'solid',
241      borderWidth: 1,
242      animationFillMode: 'both',
243      animationTimingFunction: 'ease-out',
244      backgroundColor: colors.popover,
245      boxShadow: `0 8px 24px 0 ${colors.shadow}`,
246      boxSizing: 'border-box',
247      display: 'flex',
248      flexDirection: 'column',
249      width: 'var(--trigger-width)',
250    },
251    popoverMedium: { borderRadius: 10 },
252    popoverSmall: { borderRadius: 8 },
253    popoverEntering: {
254      animationDuration: '150ms',
255      animationName: { [REDUCED]: 'none', default: open },
256    },
257    popoverEnteringTop: {
258      animationDuration: '150ms',
259      animationName: { [REDUCED]: 'none', default: openTop },
260    },
261    popoverExiting: {
262      animationDuration: '100ms',
263      animationName: { [REDUCED]: 'none', default: close },
264      animationTimingFunction: 'ease-in',
265    },
266    popoverExitingTop: {
267      animationDuration: '100ms',
268      animationName: { [REDUCED]: 'none', default: closeTop },
269      animationTimingFunction: 'ease-in',
270    },
271    listbox: {
272      flexGrow: 1,
273      flexShrink: 1,
274      outlineStyle: 'none',
275      minHeight: 0,
276      overflowY: 'auto',
277    },
278    option: {
279      alignItems: 'center',
280      backgroundColor: 'transparent',
281      columnGap: 8,
282      cursor: 'default',
283      display: 'flex',
284      outlineStyle: 'none',
285      paddingLeft: 8,
286      paddingRight: 8,
287    },
288    optionMedium: { borderRadius: 6, height: 32 },
289    optionSmall: { borderRadius: 4, height: 28 },
290    optionActive: { backgroundColor: colors.hover },
291    optionDisabled: { backgroundColor: 'transparent' },
292    check: {
293      color: colors.accent,
294      flexShrink: 0,
295      visibility: 'hidden',
296    },
297    checkSelected: { visibility: 'visible' },
298    optionLabel: {
299      color: colors.text,
300      fontSize: 14,
301      fontWeight: 400,
302      lineHeight: '20px',
303    },
304    optionLabelSelected: { fontWeight: 600 },
305    optionLabelDisabled: { color: colors.textDisabled },
306  });
307  
308  function resolve<S>(
309    prop: StyleProp<S> | undefined,
310    state: S,
311  ): Styles | undefined {
312    return typeof prop === 'function' ? prop(state) : prop;
313  }
314  
315  /**
316   * A ComboBox built on React Aria Components, styled with StyleX.
317   *
318   * Every part carries a `data-part` attribute, and the root and the popover a
319   * `data-size` attribute.
320   */
321  export function ComboBox({
322    items,
323    label,
324    placeholder,
325    description,
326    errorMessage,
327    size = 'medium',
328    styles = {},
329    theme,
330    ...props
331  }: ComboBoxProps) {
332    const small = size === 'small';
333  
334    const popoverProps = (state: PopoverState) => {
335      const top = state.placement === 'top';
336      return stylex.props(
337        s.popover,
338        small ? s.popoverSmall : s.popoverMedium,
339        state.isEntering && (top ? s.popoverEnteringTop : s.popoverEntering),
340        state.isExiting && (top ? s.popoverExitingTop : s.popoverExiting),
341        theme,
342        resolve(styles.popover, state),
343      );
344    };
345  
346    const optionState = (o: OptionState): OptionState => ({
347      isHovered: o.isHovered,
348      isFocused: o.isFocused,
349      isSelected: o.isSelected,
350      isDisabled: o.isDisabled,
351    });
352  
353    const optionProps = (o: OptionState) =>
354      stylex.props(
355        s.option,
356        small ? s.optionSmall : s.optionMedium,
357        (o.isFocused || o.isHovered) && s.optionActive,
358        o.isDisabled && s.optionDisabled,
359        resolve(styles.option, optionState(o)),
360      );
361  
362    return (
363      <AriaComboBox
364        {...props}
365        items={items}
366        data-part="root"
367        data-size={size}
368        className={(r) =>
369          stylex.props(s.root, theme, resolve(styles.root, r)).className ?? ''
370        }
371        style={(r) => stylex.props(s.root, theme, resolve(styles.root, r)).style}
372      >
373        {({ isOpen, isDisabled, isInvalid }) => (
374          <>
375            <Label
376              data-part="label"
377              {...stylex.props(
378                s.label,
379                isDisabled && s.labelDisabled,
380                resolve(styles.label, { isDisabled }),
381              )}
382            >
383              {label}
384            </Label>
385            <Group
386              data-part="field"
387              className={({ isHovered, isFocusWithin }) =>
388                stylex.props(
389                  s.field,
390                  small ? s.fieldSmall : s.fieldMedium,
391                  isHovered && s.fieldHovered,
392                  isFocusWithin && s.fieldFocused,
393                  isInvalid &&
394                    (isFocusWithin ? s.fieldInvalidFocused : s.fieldInvalid),
395                  isDisabled && s.fieldDisabled,
396                  resolve(styles.field, {
397                    isHovered,
398                    isFocused: isFocusWithin,
399                    isInvalid,
400                    isDisabled,
401                  }),
402                ).className ?? ''
403              }
404            >
405              <Input
406                data-part="input"
407                placeholder={placeholder}
408                {...stylex.props(
409                  s.input,
410                  isDisabled && s.inputDisabled,
411                  resolve(styles.input, { isDisabled }),
412                )}
413              />
414              <Button
415                data-part="button"
416                className={({ isHovered, isPressed }) =>
417                  stylex.props(
418                    s.button,
419                    small ? s.buttonSmall : s.buttonMedium,
420                    isHovered && s.buttonHovered,
421                    isPressed && s.buttonPressed,
422                    isDisabled && s.buttonDisabled,
423                    resolve(styles.button, {
424                      isHovered,
425                      isPressed,
426                      isOpen,
427                      isDisabled,
428                    }),
429                  ).className ?? ''
430                }
431              >
432                {({ isHovered, isPressed }) => (
433                  <ChevronIcon
434                    data-part="icon"
435                    {...stylex.props(
436                      s.icon,
437                      isOpen && s.iconOpen,
438                      isDisabled && s.iconDisabled,
439                      resolve(styles.icon, {
440                        isHovered,
441                        isPressed,
442                        isOpen,
443                        isDisabled,
444                      }),
445                    )}
446                  />
447                )}
448              </Button>
449            </Group>
450            {description && (
451              <Text
452                slot="description"
453                data-part="description"
454                {...stylex.props(s.description, styles.description)}
455              >
456                {description}
457              </Text>
458            )}
459            {errorMessage && (
460              <FieldError
461                data-part="error"
462                {...stylex.props(s.error, styles.error)}
463              >
464                {errorMessage}
465              </FieldError>
466            )}
467            <Popover
468              data-part="popover"
469              data-size={size}
470              offset={4}
471              maxHeight={280}
472              className={({ isEntering, isExiting, placement }) =>
473                popoverProps({ isEntering, isExiting, placement }).className ?? ''
474              }
475              style={({ isEntering, isExiting, placement }) =>
476                popoverProps({ isEntering, isExiting, placement }).style
477              }
478            >
479              <ListBox
480                data-part="listbox"
481                {...stylex.props(s.listbox, styles.listbox)}
482              >
483                {(item: ComboBoxItem) => (
484                  <ListBoxItem
485                    id={item.id}
486                    textValue={item.name}
487                    data-part="option"
488                    className={(o) => optionProps(o).className ?? ''}
489                  >
490                    {(o) => (
491                      <>
492                        <CheckIcon
493                          data-part="check"
494                          {...stylex.props(
495                            s.check,
496                            o.isSelected && !o.isDisabled && s.checkSelected,
497                            resolve(styles.check, optionState(o)),
498                          )}
499                        />
500                        <span
501                          data-part="option-label"
502                          {...stylex.props(
503                            s.optionLabel,
504                            o.isSelected && s.optionLabelSelected,
505                            o.isDisabled && s.optionLabelDisabled,
506                            resolve(styles.optionLabel, optionState(o)),
507                          )}
508                        >
509                          {item.name}
510                        </span>
511                      </>
512                    )}
513                  </ListBoxItem>
514                )}
515              </ListBox>
516            </Popover>
517          </>
518        )}
519      </AriaComboBox>
520    );
521  }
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
@@ -13,6 +15,7 @@
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 
 import { CheckIcon, ChevronIcon } from './icons';
+import { colors } from './tokens.stylex';
 
 export interface ComboBoxItem {
   id: string;
@@ -29,13 +32,291 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /**
+   * Extra StyleX styles for the root and for every part, applied after the
+   * component's own styles. A part takes styles, or a function of its state
+   * that returns styles (so one state can be styled alone).
+   */
+  styles?: ComboBoxStyles;
+  /**
+   * A theme from `stylex.createTheme(colors, {...})`. It is applied to the
+   * root and to the popover, which renders outside the root.
+   */
+  theme?: Theme<typeof colors>;
+}
+
+export interface RootState {
+  isOpen: boolean;
+  isDisabled: boolean;
+  isInvalid: boolean;
+}
+export interface FieldState {
+  isHovered: boolean;
+  isFocused: boolean;
+  isInvalid: boolean;
+  isDisabled: boolean;
+}
+export interface ButtonState {
+  isHovered: boolean;
+  isPressed: boolean;
+  isOpen: boolean;
+  isDisabled: boolean;
+}
+export interface PopoverState {
+  isEntering: boolean;
+  isExiting: boolean;
+  placement: string | null;
+}
+export interface OptionState {
+  isHovered: boolean;
+  isFocused: boolean;
+  isSelected: boolean;
+  isDisabled: boolean;
+}
+export interface DisabledState {
+  isDisabled: boolean;
+}
+
+type Styles = StyleXStyles;
+type StyleProp<S> = Styles | ((state: S) => Styles);
+
+export interface ComboBoxStyles {
+  root?: StyleProp<RootState>;
+  label?: StyleProp<DisabledState>;
+  field?: StyleProp<FieldState>;
+  input?: StyleProp<DisabledState>;
+  button?: StyleProp<ButtonState>;
+  icon?: StyleProp<ButtonState>;
+  description?: Styles;
+  error?: Styles;
+  popover?: StyleProp<PopoverState>;
+  listbox?: Styles;
+  option?: StyleProp<OptionState>;
+  check?: StyleProp<OptionState>;
+  optionLabel?: StyleProp<OptionState>;
+}
+
+const open = stylex.keyframes({
+  from: { opacity: 0, transform: 'translateY(-4px)' },
+  to: { opacity: 1, transform: 'translateY(0)' },
+});
+const close = stylex.keyframes({
+  from: { opacity: 1, transform: 'translateY(0)' },
+  to: { opacity: 0, transform: 'translateY(-4px)' },
+});
+const openTop = stylex.keyframes({
+  from: { opacity: 0, transform: 'translateY(4px)' },
+  to: { opacity: 1, transform: 'translateY(0)' },
+});
+const closeTop = stylex.keyframes({
+  from: { opacity: 1, transform: 'translateY(0)' },
+  to: { opacity: 0, transform: 'translateY(4px)' },
+});
+
+const REDUCED = '@media (prefers-reduced-motion: reduce)';
+
+const s = stylex.create({
+  root: {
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
+    outlineWidth: 0,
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
+    outlineWidth: 2,
+  },
+  fieldInvalid: { borderColor: colors.danger },
+  fieldInvalidFocused: {
+    borderColor: colors.danger,
+    outlineColor: colors.dangerFocus,
+    outlineWidth: 2,
+  },
+  fieldDisabled: {
+    borderColor: colors.border,
+    backgroundColor: colors.fieldDisabled,
+    outlineColor: 'transparent',
+    outlineWidth: 0,
+  },
+  input: {
+    margin: 0,
+    padding: 0,
+    borderStyle: 'none',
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
+    minWidth: 0,
+    '::placeholder': { color: colors.textSoft, opacity: 1 },
+  },
+  inputDisabled: {
+    color: colors.textDisabled,
+    '::placeholder': { color: colors.textDisabled, opacity: 1 },
+  },
+  button: {
+    margin: 0,
+    padding: 0,
+    borderStyle: 'none',
+    borderWidth: 0,
+    alignItems: 'center',
+    backgroundColor: 'transparent',
+    cursor: 'pointer',
+    display: 'inline-flex',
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
+  buttonDisabled: { backgroundColor: 'transparent', cursor: 'default' },
+  icon: {
+    color: colors.textSoft,
+    display: 'block',
+    flexShrink: 0,
+    transform: 'rotate(0deg)',
+    transitionDuration: '150ms',
+    transitionProperty: { [REDUCED]: 'none', default: 'transform' },
+    transitionTimingFunction: 'ease-out',
+  },
+  iconOpen: { transform: 'rotate(180deg)' },
+  iconDisabled: { color: colors.textDisabled },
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
+    animationFillMode: 'both',
+    animationTimingFunction: 'ease-out',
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
+    animationName: { [REDUCED]: 'none', default: open },
+  },
+  popoverEnteringTop: {
+    animationDuration: '150ms',
+    animationName: { [REDUCED]: 'none', default: openTop },
+  },
+  popoverExiting: {
+    animationDuration: '100ms',
+    animationName: { [REDUCED]: 'none', default: close },
+    animationTimingFunction: 'ease-in',
+  },
+  popoverExitingTop: {
+    animationDuration: '100ms',
+    animationName: { [REDUCED]: 'none', default: closeTop },
+    animationTimingFunction: 'ease-in',
+  },
+  listbox: {
+    flexGrow: 1,
+    flexShrink: 1,
+    outlineStyle: 'none',
+    minHeight: 0,
+    overflowY: 'auto',
+  },
+  option: {
+    alignItems: 'center',
+    backgroundColor: 'transparent',
+    columnGap: 8,
+    cursor: 'default',
+    display: 'flex',
+    outlineStyle: 'none',
+    paddingLeft: 8,
+    paddingRight: 8,
+  },
+  optionMedium: { borderRadius: 6, height: 32 },
+  optionSmall: { borderRadius: 4, height: 28 },
+  optionActive: { backgroundColor: colors.hover },
+  optionDisabled: { backgroundColor: 'transparent' },
+  check: {
+    color: colors.accent,
+    flexShrink: 0,
+    visibility: 'hidden',
+  },
+  checkSelected: { visibility: 'visible' },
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
+function resolve<S>(
+  prop: StyleProp<S> | undefined,
+  state: S,
+): Styles | undefined {
+  return typeof prop === 'function' ? prop(state) : prop;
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
@@ -44,35 +325,197 @@
   description,
   errorMessage,
   size = 'medium',
+  styles = {},
+  theme,
   ...props
 }: ComboBoxProps) {
+  const small = size === 'small';
+
+  const popoverProps = (state: PopoverState) => {
+    const top = state.placement === 'top';
+    return stylex.props(
+      s.popover,
+      small ? s.popoverSmall : s.popoverMedium,
+      state.isEntering && (top ? s.popoverEnteringTop : s.popoverEntering),
+      state.isExiting && (top ? s.popoverExitingTop : s.popoverExiting),
+      theme,
+      resolve(styles.popover, state),
+    );
+  };
+
+  const optionState = (o: OptionState): OptionState => ({
+    isHovered: o.isHovered,
+    isFocused: o.isFocused,
+    isSelected: o.isSelected,
+    isDisabled: o.isDisabled,
+  });
+
+  const optionProps = (o: OptionState) =>
+    stylex.props(
+      s.option,
+      small ? s.optionSmall : s.optionMedium,
+      (o.isFocused || o.isHovered) && s.optionActive,
+      o.isDisabled && s.optionDisabled,
+      resolve(styles.option, optionState(o)),
+    );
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
+      className={(r) =>
+        stylex.props(s.root, theme, resolve(styles.root, r)).className ?? ''
+      }
+      style={(r) => stylex.props(s.root, theme, resolve(styles.root, r)).style}
+    >
+      {({ isOpen, isDisabled, isInvalid }) => (
+        <>
+          <Label
+            data-part="label"
+            {...stylex.props(
+              s.label,
+              isDisabled && s.labelDisabled,
+              resolve(styles.label, { isDisabled }),
+            )}
+          >
+            {label}
+          </Label>
+          <Group
+            data-part="field"
+            className={({ isHovered, isFocusWithin }) =>
+              stylex.props(
+                s.field,
+                small ? s.fieldSmall : s.fieldMedium,
+                isHovered && s.fieldHovered,
+                isFocusWithin && s.fieldFocused,
+                isInvalid &&
+                  (isFocusWithin ? s.fieldInvalidFocused : s.fieldInvalid),
+                isDisabled && s.fieldDisabled,
+                resolve(styles.field, {
+                  isHovered,
+                  isFocused: isFocusWithin,
+                  isInvalid,
+                  isDisabled,
+                }),
+              ).className ?? ''
+            }
+          >
+            <Input
+              data-part="input"
+              placeholder={placeholder}
+              {...stylex.props(
+                s.input,
+                isDisabled && s.inputDisabled,
+                resolve(styles.input, { isDisabled }),
+              )}
+            />
+            <Button
+              data-part="button"
+              className={({ isHovered, isPressed }) =>
+                stylex.props(
+                  s.button,
+                  small ? s.buttonSmall : s.buttonMedium,
+                  isHovered && s.buttonHovered,
+                  isPressed && s.buttonPressed,
+                  isDisabled && s.buttonDisabled,
+                  resolve(styles.button, {
+                    isHovered,
+                    isPressed,
+                    isOpen,
+                    isDisabled,
+                  }),
+                ).className ?? ''
+              }
+            >
+              {({ isHovered, isPressed }) => (
+                <ChevronIcon
+                  data-part="icon"
+                  {...stylex.props(
+                    s.icon,
+                    isOpen && s.iconOpen,
+                    isDisabled && s.iconDisabled,
+                    resolve(styles.icon, {
+                      isHovered,
+                      isPressed,
+                      isOpen,
+                      isDisabled,
+                    }),
+                  )}
+                />
+              )}
+            </Button>
+          </Group>
+          {description && (
+            <Text
+              slot="description"
+              data-part="description"
+              {...stylex.props(s.description, styles.description)}
+            >
+              {description}
+            </Text>
           )}
-        </ListBox>
-      </Popover>
+          {errorMessage && (
+            <FieldError
+              data-part="error"
+              {...stylex.props(s.error, styles.error)}
+            >
+              {errorMessage}
+            </FieldError>
+          )}
+          <Popover
+            data-part="popover"
+            data-size={size}
+            offset={4}
+            maxHeight={280}
+            className={({ isEntering, isExiting, placement }) =>
+              popoverProps({ isEntering, isExiting, placement }).className ?? ''
+            }
+            style={({ isEntering, isExiting, placement }) =>
+              popoverProps({ isEntering, isExiting, placement }).style
+            }
+          >
+            <ListBox
+              data-part="listbox"
+              {...stylex.props(s.listbox, styles.listbox)}
+            >
+              {(item: ComboBoxItem) => (
+                <ListBoxItem
+                  id={item.id}
+                  textValue={item.name}
+                  data-part="option"
+                  className={(o) => optionProps(o).className ?? ''}
+                >
+                  {(o) => (
+                    <>
+                      <CheckIcon
+                        data-part="check"
+                        {...stylex.props(
+                          s.check,
+                          o.isSelected && !o.isDisabled && s.checkSelected,
+                          resolve(styles.check, optionState(o)),
+                        )}
+                      />
+                      <span
+                        data-part="option-label"
+                        {...stylex.props(
+                          s.optionLabel,
+                          o.isSelected && s.optionLabelSelected,
+                          o.isDisabled && s.optionLabelDisabled,
+                          resolve(styles.optionLabel, optionState(o)),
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
