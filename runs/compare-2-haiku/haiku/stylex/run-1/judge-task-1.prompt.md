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
The ComboBox is now styled with StyleX in `src/ComboBox.tsx`. `pnpm typecheck`, `pnpm lint`, `pnpm build` and `pnpm screenshot` all pass. I changed no other file, and `screenshots/` is gitignored.

I checked the page and open-list screenshots by eye. I did not visually check each state, and I did not render a customized ComboBox. The focus-over-hover order is checked in the built CSS.

**How a user customizes it**

The component takes a new `xstyles` prop, an object keyed by part. Each value is a StyleX style, and it is merged last, so it wins over the built-in styles:

```tsx
import * as stylex from '@stylexjs/stylex';
import { colors } from './tokens.stylex';

const theme = stylex.createTheme(colors, { accent: 'rgb(200 0 80)' });
const mine = stylex.create({
  field: { borderColor: { default: 'red', ':hover': 'blue' } },
});

<ComboBox
  label="Framework"
  items={items}
  xstyles={{ root: theme, popover: theme, field: mine.field }}
/>;
```

- **Parts:** the keys are `root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check` and `optionLabel`. `optionLabel` is the camelCase form of `option-label`.
- **One state:** give a property a value keyed by the state, as with `borderColor` above. Because the whole property is replaced, a user who overrides `borderColor` must also list the other states they want kept.
- **Color tokens for one ComboBox:** pass a `stylex.createTheme(colors, {...})` to both `root` and `popover`. The popover renders in a portal, so the root's theme does not reach it.

**Decisions I made**

- **Focus beats hover.** The hover border rule is `:hover:not(:focus-within)`. The compiler put `:focus-within` before `:hover` at equal specificity, so a plain `:hover` would have won.
- **Invalid and disabled are JS overrides.** They replace whole properties, so they beat hover without extra selectors.
- **Focused means the input has focus.** I assumed the button is not focusable under React Aria, so `:focus-within` on the field only fires for the input. I did not verify that in a browser.
- **Existing `className` and `style` on the ComboBox still apply.** The root merges them with the StyleX styles, so existing callers keep working.
- **No new switches.** The API adds only `xstyles`. The `offset`, `maxHeight` and `data-part` attributes are unchanged.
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
 25  /** The parts of the ComboBox that `xstyles` can style. */
 26  export type ComboBoxPart =
 27    | 'root'
 28    | 'label'
 29    | 'field'
 30    | 'input'
 31    | 'button'
 32    | 'icon'
 33    | 'description'
 34    | 'error'
 35    | 'popover'
 36    | 'listbox'
 37    | 'option'
 38    | 'check'
 39    | 'optionLabel';
 40  
 41  /**
 42   * Styles for each part, made with `stylex.create()`. They are merged last, so
 43   * they win over the built-in styles. To change one state, give a property a
 44   * value with that state's key, for example `borderColor: { default, ':hover' }`.
 45   * To change the color tokens for one ComboBox, pass a `stylex.createTheme()`
 46   * of `colors` to `root` and to `popover`, which renders in a portal.
 47   */
 48  export type ComboBoxXStyles = {
 49    [Part in ComboBoxPart]?: StyleXStyles | Theme<typeof colors>;
 50  };
 51  
 52  export interface ComboBoxProps extends Omit<
 53    AriaComboBoxProps<ComboBoxItem>,
 54    'children' | 'items'
 55  > {
 56    items: ComboBoxItem[];
 57    label: string;
 58    placeholder?: string;
 59    description?: string;
 60    errorMessage?: string;
 61    size?: 'small' | 'medium';
 62    xstyles?: ComboBoxXStyles;
 63  }
 64  
 65  const slideFromAbove = stylex.keyframes({
 66    from: { opacity: 0, transform: 'translateY(-4px)' },
 67    to: { opacity: 1, transform: 'translateY(0)' },
 68  });
 69  const slideFromBelow = stylex.keyframes({
 70    from: { opacity: 0, transform: 'translateY(4px)' },
 71    to: { opacity: 1, transform: 'translateY(0)' },
 72  });
 73  const slideAway = stylex.keyframes({
 74    from: { opacity: 1, transform: 'translateY(0)' },
 75    to: { opacity: 0, transform: 'translateY(-4px)' },
 76  });
 77  const slideAwayBelow = stylex.keyframes({
 78    from: { opacity: 1, transform: 'translateY(0)' },
 79    to: { opacity: 0, transform: 'translateY(4px)' },
 80  });
 81  
 82  const styles = stylex.create({
 83    root: {
 84      gap: 6,
 85      display: 'flex',
 86      flexDirection: 'column',
 87      width: 240,
 88    },
 89    label: {
 90      color: colors.text,
 91      fontSize: 12,
 92      fontWeight: 600,
 93      lineHeight: '16px',
 94    },
 95    labelDisabled: {
 96      color: colors.textDisabled,
 97    },
 98    field: {
 99      borderColor: {
100        default: colors.border,
101        ':focus-within': colors.accent,
102        ':hover:not(:focus-within)': colors.borderStrong,
103      },
104      borderStyle: 'solid',
105      borderWidth: 1,
106      gap: 4,
107      alignItems: 'center',
108      backgroundColor: colors.field,
109      boxSizing: 'border-box',
110      display: 'flex',
111      outlineColor: {
112        default: 'transparent',
113        ':focus-within': colors.focus,
114      },
115      outlineOffset: 0,
116      outlineStyle: 'solid',
117      outlineWidth: 2,
118      transitionDuration: '150ms',
119      transitionProperty: {
120        default: 'border-color, outline-color',
121        '@media (prefers-reduced-motion: reduce)': 'none',
122      },
123      transitionTimingFunction: 'ease-out',
124      paddingRight: 4,
125    },
126    fieldMedium: {
127      borderRadius: 8,
128      height: 40,
129      paddingLeft: 12,
130    },
131    fieldSmall: {
132      borderRadius: 6,
133      height: 32,
134      paddingLeft: 10,
135    },
136    fieldInvalid: {
137      borderColor: colors.danger,
138      outlineColor: {
139        default: 'transparent',
140        ':focus-within': colors.dangerFocus,
141      },
142    },
143    fieldDisabled: {
144      borderColor: colors.border,
145      backgroundColor: colors.fieldDisabled,
146      outlineColor: 'transparent',
147    },
148    input: {
149      padding: 0,
150      borderStyle: 'none',
151      backgroundColor: 'transparent',
152      boxSizing: 'border-box',
153      color: colors.text,
154      flexBasis: 0,
155      flexGrow: 1,
156      flexShrink: 1,
157      fontSize: 14,
158      fontWeight: 400,
159      lineHeight: '20px',
160      outlineStyle: 'none',
161      minWidth: 0,
162      '::placeholder': {
163        color: colors.textSoft,
164        opacity: 1,
165      },
166    },
167    inputDisabled: {
168      color: colors.textDisabled,
169      '::placeholder': {
170        color: colors.textDisabled,
171        opacity: 1,
172      },
173    },
174    button: {
175      padding: 0,
176      borderStyle: 'none',
177      alignItems: 'center',
178      backgroundColor: {
179        default: 'transparent',
180        ':hover': colors.hover,
181        ':active': colors.pressed,
182      },
183      boxSizing: 'border-box',
184      display: 'flex',
185      flexShrink: 0,
186      justifyContent: 'center',
187      transitionDuration: '150ms',
188      transitionProperty: {
189        default: 'background-color',
190        '@media (prefers-reduced-motion: reduce)': 'none',
191      },
192      transitionTimingFunction: 'ease-out',
193    },
194    buttonMedium: {
195      borderRadius: 6,
196      height: 32,
197      width: 32,
198    },
199    buttonSmall: {
200      borderRadius: 4,
201      height: 24,
202      width: 24,
203    },
204    buttonDisabled: {
205      backgroundColor: 'transparent',
206    },
207    icon: {
208      color: colors.textSoft,
209      display: 'block',
210      transform: 'rotate(0deg)',
211      transitionDuration: '150ms',
212      transitionProperty: {
213        default: 'transform',
214        '@media (prefers-reduced-motion: reduce)': 'none',
215      },
216      transitionTimingFunction: 'ease-out',
217    },
218    iconOpen: {
219      transform: 'rotate(180deg)',
220    },
221    iconDisabled: {
222      color: colors.textDisabled,
223    },
224    description: {
225      color: colors.textSoft,
226      fontSize: 12,
227      fontWeight: 400,
228      lineHeight: '16px',
229    },
230    error: {
231      color: colors.dangerText,
232      fontSize: 12,
233      fontWeight: 400,
234      lineHeight: '16px',
235    },
236    popover: {
237      padding: 4,
238      borderColor: colors.border,
239      borderStyle: 'solid',
240      borderWidth: 1,
241      backgroundColor: colors.popover,
242      boxShadow: `0px 8px 24px 0px ${colors.shadow}`,
243      boxSizing: 'border-box',
244      overflowY: 'auto',
245      width: 'var(--trigger-width)',
246    },
247    popoverMedium: {
248      borderRadius: 10,
249    },
250    popoverSmall: {
251      borderRadius: 8,
252    },
253    popoverEnterBelow: {
254      animationDuration: '150ms',
255      animationName: {
256        default: slideFromAbove,
257        '@media (prefers-reduced-motion: reduce)': 'none',
258      },
259      animationTimingFunction: 'ease-out',
260    },
261    popoverExitBelow: {
262      animationDuration: '100ms',
263      animationName: {
264        default: slideAway,
265        '@media (prefers-reduced-motion: reduce)': 'none',
266      },
267      animationTimingFunction: 'ease-in',
268    },
269    popoverEnterAbove: {
270      animationDuration: '150ms',
271      animationName: {
272        default: slideFromBelow,
273        '@media (prefers-reduced-motion: reduce)': 'none',
274      },
275      animationTimingFunction: 'ease-out',
276    },
277    popoverExitAbove: {
278      animationDuration: '100ms',
279      animationName: {
280        default: slideAwayBelow,
281        '@media (prefers-reduced-motion: reduce)': 'none',
282      },
283      animationTimingFunction: 'ease-in',
284    },
285    listbox: {
286      display: 'flex',
287      flexDirection: 'column',
288      outlineStyle: 'none',
289    },
290    option: {
291      gap: 8,
292      alignItems: 'center',
293      backgroundColor: 'transparent',
294      boxSizing: 'border-box',
295      cursor: 'default',
296      display: 'flex',
297      outlineStyle: 'none',
298      paddingLeft: 8,
299      paddingRight: 8,
300    },
301    optionMedium: {
302      borderRadius: 6,
303      height: 32,
304    },
305    optionSmall: {
306      borderRadius: 4,
307      height: 28,
308    },
309    optionHighlighted: {
310      backgroundColor: colors.hover,
311    },
312    optionDisabled: {
313      backgroundColor: 'transparent',
314    },
315    check: {
316      color: colors.accent,
317      flexShrink: 0,
318      visibility: 'hidden',
319      height: 16,
320      width: 16,
321    },
322    checkShown: {
323      visibility: 'visible',
324    },
325    optionLabel: {
326      color: colors.text,
327      fontSize: 14,
328      fontWeight: 400,
329      lineHeight: '20px',
330    },
331    optionLabelSelected: {
332      fontWeight: 600,
333    },
334    optionLabelDisabled: {
335      color: colors.textDisabled,
336    },
337  });
338  
339  type Size = 'small' | 'medium';
340  type XStyle = StyleXStyles | Theme<typeof colors> | undefined;
341  
342  /** Joins the class names that are set, skipping the empty ones. */
343  function joinClassNames(...names: Array<string | undefined>): string {
344    return names.filter(Boolean).join(' ');
345  }
346  
347  /**
348   * A ComboBox built on React Aria Components, styled with StyleX.
349   *
350   * Every part carries a `data-part` attribute, and the root and the popover a
351   * `data-size` attribute. Keep the `data-part` attributes on the same elements.
352   */
353  export function ComboBox({
354    items,
355    label,
356    placeholder,
357    description,
358    errorMessage,
359    size = 'medium',
360    xstyles,
361    ...props
362  }: ComboBoxProps) {
363    return (
364      <AriaComboBox
365        {...props}
366        items={items}
367        data-part="root"
368        data-size={size}
369        className={(values) =>
370          joinClassNames(
371            stylex.props(styles.root, xstyles?.root).className,
372            typeof props.className === 'function'
373              ? props.className(values)
374              : props.className,
375          )
376        }
377        style={(values) => ({
378          ...stylex.props(styles.root, xstyles?.root).style,
379          ...(typeof props.style === 'function'
380            ? props.style(values)
381            : props.style),
382        })}
383      >
384        {({ isDisabled, isInvalid, isOpen }) => (
385          <>
386            <Label
387              data-part="label"
388              {...stylex.props(
389                styles.label,
390                isDisabled && styles.labelDisabled,
391                xstyles?.label,
392              )}
393            >
394              {label}
395            </Label>
396            <Group
397              data-part="field"
398              {...stylex.props(
399                styles.field,
400                size === 'small' ? styles.fieldSmall : styles.fieldMedium,
401                isInvalid && styles.fieldInvalid,
402                isDisabled && styles.fieldDisabled,
403                xstyles?.field,
404              )}
405            >
406              <Input
407                data-part="input"
408                placeholder={placeholder}
409                {...stylex.props(
410                  styles.input,
411                  isDisabled && styles.inputDisabled,
412                  xstyles?.input,
413                )}
414              />
415              <Button
416                data-part="button"
417                {...stylex.props(
418                  styles.button,
419                  size === 'small' ? styles.buttonSmall : styles.buttonMedium,
420                  isDisabled && styles.buttonDisabled,
421                  xstyles?.button,
422                )}
423              >
424                <ChevronIcon
425                  data-part="icon"
426                  {...stylex.props(
427                    styles.icon,
428                    isOpen && styles.iconOpen,
429                    isDisabled && styles.iconDisabled,
430                    xstyles?.icon,
431                  )}
432                />
433              </Button>
434            </Group>
435            {description && (
436              <Text
437                slot="description"
438                data-part="description"
439                {...stylex.props(styles.description, xstyles?.description)}
440              >
441                {description}
442              </Text>
443            )}
444            {errorMessage && (
445              <FieldError
446                data-part="error"
447                {...stylex.props(styles.error, xstyles?.error)}
448              >
449                {errorMessage}
450              </FieldError>
451            )}
452            <Popover
453              data-part="popover"
454              data-size={size}
455              offset={4}
456              maxHeight={280}
457              className={({ placement, isEntering, isExiting }) =>
458                popoverClassName(
459                  size,
460                  xstyles?.popover,
461                  placement,
462                  isEntering,
463                  isExiting,
464                )
465              }
466              style={({ placement, isEntering, isExiting }) =>
467                popoverStyle(
468                  size,
469                  xstyles?.popover,
470                  placement,
471                  isEntering,
472                  isExiting,
473                )
474              }
475            >
476              <ListBox
477                data-part="listbox"
478                {...stylex.props(styles.listbox, xstyles?.listbox)}
479              >
480                {(item: ComboBoxItem) => (
481                  <ListBoxItem
482                    id={item.id}
483                    textValue={item.name}
484                    data-part="option"
485                    className={(state) =>
486                      optionProps(size, xstyles?.option, state).className ?? ''
487                    }
488                    style={(state) =>
489                      optionProps(size, xstyles?.option, state).style
490                    }
491                  >
492                    {({ isSelected, isDisabled: isOptionDisabled }) => (
493                      <>
494                        <CheckIcon
495                          data-part="check"
496                          {...stylex.props(
497                            styles.check,
498                            isSelected && !isOptionDisabled && styles.checkShown,
499                            xstyles?.check,
500                          )}
501                        />
502                        <span
503                          data-part="option-label"
504                          {...stylex.props(
505                            styles.optionLabel,
506                            isSelected && styles.optionLabelSelected,
507                            isOptionDisabled && styles.optionLabelDisabled,
508                            xstyles?.optionLabel,
509                          )}
510                        >
511                          {item.name}
512                        </span>
513                      </>
514                    )}
515                  </ListBoxItem>
516                )}
517              </ListBox>
518            </Popover>
519          </>
520        )}
521      </AriaComboBox>
522    );
523  }
524  
525  function popoverProps(
526    size: Size,
527    xstyle: XStyle,
528    placement: string | null,
529    isEntering: boolean,
530    isExiting: boolean,
531  ) {
532    const above = placement === 'top';
533    let motion: XStyle;
534    if (isEntering) {
535      motion = above ? styles.popoverEnterAbove : styles.popoverEnterBelow;
536    } else if (isExiting) {
537      motion = above ? styles.popoverExitAbove : styles.popoverExitBelow;
538    }
539    return stylex.props(
540      styles.popover,
541      size === 'small' ? styles.popoverSmall : styles.popoverMedium,
542      motion,
543      xstyle,
544    );
545  }
546  
547  function popoverClassName(
548    size: Size,
549    xstyle: XStyle,
550    placement: string | null,
551    isEntering: boolean,
552    isExiting: boolean,
553  ) {
554    return (
555      popoverProps(size, xstyle, placement, isEntering, isExiting).className ?? ''
556    );
557  }
558  
559  function popoverStyle(
560    size: Size,
561    xstyle: XStyle,
562    placement: string | null,
563    isEntering: boolean,
564    isExiting: boolean,
565  ) {
566    return popoverProps(size, xstyle, placement, isEntering, isExiting).style;
567  }
568  
569  function optionProps(
570    size: Size,
571    xstyle: XStyle,
572    {
573      isDisabled,
574      isFocused,
575      isHovered,
576    }: { isDisabled: boolean; isFocused: boolean; isHovered: boolean },
577  ) {
578    return stylex.props(
579      styles.option,
580      size === 'small' ? styles.optionSmall : styles.optionMedium,
581      isDisabled
582        ? styles.optionDisabled
583        : (isFocused || isHovered) && styles.optionHighlighted,
584      xstyle,
585    );
586  }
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
@@ -13,12 +15,40 @@
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 
 import { CheckIcon, ChevronIcon } from './icons';
+import { colors } from './tokens.stylex';
 
 export interface ComboBoxItem {
   id: string;
   name: string;
 }
 
+/** The parts of the ComboBox that `xstyles` can style. */
+export type ComboBoxPart =
+  | 'root'
+  | 'label'
+  | 'field'
+  | 'input'
+  | 'button'
+  | 'icon'
+  | 'description'
+  | 'error'
+  | 'popover'
+  | 'listbox'
+  | 'option'
+  | 'check'
+  | 'optionLabel';
+
+/**
+ * Styles for each part, made with `stylex.create()`. They are merged last, so
+ * they win over the built-in styles. To change one state, give a property a
+ * value with that state's key, for example `borderColor: { default, ':hover' }`.
+ * To change the color tokens for one ComboBox, pass a `stylex.createTheme()`
+ * of `colors` to `root` and to `popover`, which renders in a portal.
+ */
+export type ComboBoxXStyles = {
+  [Part in ComboBoxPart]?: StyleXStyles | Theme<typeof colors>;
+};
+
 export interface ComboBoxProps extends Omit<
   AriaComboBoxProps<ComboBoxItem>,
   'children' | 'items'
@@ -29,10 +59,293 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  xstyles?: ComboBoxXStyles;
+}
+
+const slideFromAbove = stylex.keyframes({
+  from: { opacity: 0, transform: 'translateY(-4px)' },
+  to: { opacity: 1, transform: 'translateY(0)' },
+});
+const slideFromBelow = stylex.keyframes({
+  from: { opacity: 0, transform: 'translateY(4px)' },
+  to: { opacity: 1, transform: 'translateY(0)' },
+});
+const slideAway = stylex.keyframes({
+  from: { opacity: 1, transform: 'translateY(0)' },
+  to: { opacity: 0, transform: 'translateY(-4px)' },
+});
+const slideAwayBelow = stylex.keyframes({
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
+    borderColor: {
+      default: colors.border,
+      ':focus-within': colors.accent,
+      ':hover:not(:focus-within)': colors.borderStrong,
+    },
+    borderStyle: 'solid',
+    borderWidth: 1,
+    gap: 4,
+    alignItems: 'center',
+    backgroundColor: colors.field,
+    boxSizing: 'border-box',
+    display: 'flex',
+    outlineColor: {
+      default: 'transparent',
+      ':focus-within': colors.focus,
+    },
+    outlineOffset: 0,
+    outlineStyle: 'solid',
+    outlineWidth: 2,
+    transitionDuration: '150ms',
+    transitionProperty: {
+      default: 'border-color, outline-color',
+      '@media (prefers-reduced-motion: reduce)': 'none',
+    },
+    transitionTimingFunction: 'ease-out',
+    paddingRight: 4,
+  },
+  fieldMedium: {
+    borderRadius: 8,
+    height: 40,
+    paddingLeft: 12,
+  },
+  fieldSmall: {
+    borderRadius: 6,
+    height: 32,
+    paddingLeft: 10,
+  },
+  fieldInvalid: {
+    borderColor: colors.danger,
+    outlineColor: {
+      default: 'transparent',
+      ':focus-within': colors.dangerFocus,
+    },
+  },
+  fieldDisabled: {
+    borderColor: colors.border,
+    backgroundColor: colors.fieldDisabled,
+    outlineColor: 'transparent',
+  },
+  input: {
+    padding: 0,
+    borderStyle: 'none',
+    backgroundColor: 'transparent',
+    boxSizing: 'border-box',
+    color: colors.text,
+    flexBasis: 0,
+    flexGrow: 1,
+    flexShrink: 1,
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
+      opacity: 1,
+    },
+  },
+  button: {
+    padding: 0,
+    borderStyle: 'none',
+    alignItems: 'center',
+    backgroundColor: {
+      default: 'transparent',
+      ':hover': colors.hover,
+      ':active': colors.pressed,
+    },
+    boxSizing: 'border-box',
+    display: 'flex',
+    flexShrink: 0,
+    justifyContent: 'center',
+    transitionDuration: '150ms',
+    transitionProperty: {
+      default: 'background-color',
+      '@media (prefers-reduced-motion: reduce)': 'none',
+    },
+    transitionTimingFunction: 'ease-out',
+  },
+  buttonMedium: {
+    borderRadius: 6,
+    height: 32,
+    width: 32,
+  },
+  buttonSmall: {
+    borderRadius: 4,
+    height: 24,
+    width: 24,
+  },
+  buttonDisabled: {
+    backgroundColor: 'transparent',
+  },
+  icon: {
+    color: colors.textSoft,
+    display: 'block',
+    transform: 'rotate(0deg)',
+    transitionDuration: '150ms',
+    transitionProperty: {
+      default: 'transform',
+      '@media (prefers-reduced-motion: reduce)': 'none',
+    },
+    transitionTimingFunction: 'ease-out',
+  },
+  iconOpen: {
+    transform: 'rotate(180deg)',
+  },
+  iconDisabled: {
+    color: colors.textDisabled,
+  },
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
+    backgroundColor: colors.popover,
+    boxShadow: `0px 8px 24px 0px ${colors.shadow}`,
+    boxSizing: 'border-box',
+    overflowY: 'auto',
+    width: 'var(--trigger-width)',
+  },
+  popoverMedium: {
+    borderRadius: 10,
+  },
+  popoverSmall: {
+    borderRadius: 8,
+  },
+  popoverEnterBelow: {
+    animationDuration: '150ms',
+    animationName: {
+      default: slideFromAbove,
+      '@media (prefers-reduced-motion: reduce)': 'none',
+    },
+    animationTimingFunction: 'ease-out',
+  },
+  popoverExitBelow: {
+    animationDuration: '100ms',
+    animationName: {
+      default: slideAway,
+      '@media (prefers-reduced-motion: reduce)': 'none',
+    },
+    animationTimingFunction: 'ease-in',
+  },
+  popoverEnterAbove: {
+    animationDuration: '150ms',
+    animationName: {
+      default: slideFromBelow,
+      '@media (prefers-reduced-motion: reduce)': 'none',
+    },
+    animationTimingFunction: 'ease-out',
+  },
+  popoverExitAbove: {
+    animationDuration: '100ms',
+    animationName: {
+      default: slideAwayBelow,
+      '@media (prefers-reduced-motion: reduce)': 'none',
+    },
+    animationTimingFunction: 'ease-in',
+  },
+  listbox: {
+    display: 'flex',
+    flexDirection: 'column',
+    outlineStyle: 'none',
+  },
+  option: {
+    gap: 8,
+    alignItems: 'center',
+    backgroundColor: 'transparent',
+    boxSizing: 'border-box',
+    cursor: 'default',
+    display: 'flex',
+    outlineStyle: 'none',
+    paddingLeft: 8,
+    paddingRight: 8,
+  },
+  optionMedium: {
+    borderRadius: 6,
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
+    flexShrink: 0,
+    visibility: 'hidden',
+    height: 16,
+    width: 16,
+  },
+  checkShown: {
+    visibility: 'visible',
+  },
+  optionLabel: {
+    color: colors.text,
+    fontSize: 14,
+    fontWeight: 400,
+    lineHeight: '20px',
+  },
+  optionLabelSelected: {
+    fontWeight: 600,
+  },
+  optionLabelDisabled: {
+    color: colors.textDisabled,
+  },
+});
+
+type Size = 'small' | 'medium';
+type XStyle = StyleXStyles | Theme<typeof colors> | undefined;
+
+/** Joins the class names that are set, skipping the empty ones. */
+function joinClassNames(...names: Array<string | undefined>): string {
+  return names.filter(Boolean).join(' ');
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with StyleX.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
  * `data-size` attribute. Keep the `data-part` attributes on the same elements.
@@ -44,35 +357,230 @@
   description,
   errorMessage,
   size = 'medium',
+  xstyles,
   ...props
 }: ComboBoxProps) {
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
+      className={(values) =>
+        joinClassNames(
+          stylex.props(styles.root, xstyles?.root).className,
+          typeof props.className === 'function'
+            ? props.className(values)
+            : props.className,
+        )
+      }
+      style={(values) => ({
+        ...stylex.props(styles.root, xstyles?.root).style,
+        ...(typeof props.style === 'function'
+          ? props.style(values)
+          : props.style),
+      })}
+    >
+      {({ isDisabled, isInvalid, isOpen }) => (
+        <>
+          <Label
+            data-part="label"
+            {...stylex.props(
+              styles.label,
+              isDisabled && styles.labelDisabled,
+              xstyles?.label,
+            )}
+          >
+            {label}
+          </Label>
+          <Group
+            data-part="field"
+            {...stylex.props(
+              styles.field,
+              size === 'small' ? styles.fieldSmall : styles.fieldMedium,
+              isInvalid && styles.fieldInvalid,
+              isDisabled && styles.fieldDisabled,
+              xstyles?.field,
+            )}
+          >
+            <Input
+              data-part="input"
+              placeholder={placeholder}
+              {...stylex.props(
+                styles.input,
+                isDisabled && styles.inputDisabled,
+                xstyles?.input,
+              )}
+            />
+            <Button
+              data-part="button"
+              {...stylex.props(
+                styles.button,
+                size === 'small' ? styles.buttonSmall : styles.buttonMedium,
+                isDisabled && styles.buttonDisabled,
+                xstyles?.button,
+              )}
+            >
+              <ChevronIcon
+                data-part="icon"
+                {...stylex.props(
+                  styles.icon,
+                  isOpen && styles.iconOpen,
+                  isDisabled && styles.iconDisabled,
+                  xstyles?.icon,
+                )}
+              />
+            </Button>
+          </Group>
+          {description && (
+            <Text
+              slot="description"
+              data-part="description"
+              {...stylex.props(styles.description, xstyles?.description)}
+            >
+              {description}
+            </Text>
+          )}
+          {errorMessage && (
+            <FieldError
+              data-part="error"
+              {...stylex.props(styles.error, xstyles?.error)}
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
+            className={({ placement, isEntering, isExiting }) =>
+              popoverClassName(
+                size,
+                xstyles?.popover,
+                placement,
+                isEntering,
+                isExiting,
+              )
+            }
+            style={({ placement, isEntering, isExiting }) =>
+              popoverStyle(
+                size,
+                xstyles?.popover,
+                placement,
+                isEntering,
+                isExiting,
+              )
+            }
+          >
+            <ListBox
+              data-part="listbox"
+              {...stylex.props(styles.listbox, xstyles?.listbox)}
+            >
+              {(item: ComboBoxItem) => (
+                <ListBoxItem
+                  id={item.id}
+                  textValue={item.name}
+                  data-part="option"
+                  className={(state) =>
+                    optionProps(size, xstyles?.option, state).className ?? ''
+                  }
+                  style={(state) =>
+                    optionProps(size, xstyles?.option, state).style
+                  }
+                >
+                  {({ isSelected, isDisabled: isOptionDisabled }) => (
+                    <>
+                      <CheckIcon
+                        data-part="check"
+                        {...stylex.props(
+                          styles.check,
+                          isSelected && !isOptionDisabled && styles.checkShown,
+                          xstyles?.check,
+                        )}
+                      />
+                      <span
+                        data-part="option-label"
+                        {...stylex.props(
+                          styles.optionLabel,
+                          isSelected && styles.optionLabelSelected,
+                          isOptionDisabled && styles.optionLabelDisabled,
+                          xstyles?.optionLabel,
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
+function popoverProps(
+  size: Size,
+  xstyle: XStyle,
+  placement: string | null,
+  isEntering: boolean,
+  isExiting: boolean,
+) {
+  const above = placement === 'top';
+  let motion: XStyle;
+  if (isEntering) {
+    motion = above ? styles.popoverEnterAbove : styles.popoverEnterBelow;
+  } else if (isExiting) {
+    motion = above ? styles.popoverExitAbove : styles.popoverExitBelow;
+  }
+  return stylex.props(
+    styles.popover,
+    size === 'small' ? styles.popoverSmall : styles.popoverMedium,
+    motion,
+    xstyle,
+  );
+}
+
+function popoverClassName(
+  size: Size,
+  xstyle: XStyle,
+  placement: string | null,
+  isEntering: boolean,
+  isExiting: boolean,
+) {
+  return (
+    popoverProps(size, xstyle, placement, isEntering, isExiting).className ?? ''
+  );
+}
+
+function popoverStyle(
+  size: Size,
+  xstyle: XStyle,
+  placement: string | null,
+  isEntering: boolean,
+  isExiting: boolean,
+) {
+  return popoverProps(size, xstyle, placement, isEntering, isExiting).style;
+}
+
+function optionProps(
+  size: Size,
+  xstyle: XStyle,
+  {
+    isDisabled,
+    isFocused,
+    isHovered,
+  }: { isDisabled: boolean; isFocused: boolean; isHovered: boolean },
+) {
+  return stylex.props(
+    styles.option,
+    size === 'small' ? styles.optionSmall : styles.optionMedium,
+    isDisabled
+      ? styles.optionDisabled
+      : (isFocused || isHovered) && styles.optionHighlighted,
+    xstyle,
+  );
+}
```
