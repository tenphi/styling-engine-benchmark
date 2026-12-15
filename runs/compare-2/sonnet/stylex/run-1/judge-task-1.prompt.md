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
The ComboBox in `src/ComboBox.tsx` is now styled with StyleX as `SPEC.md` describes. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` saved its images.

I also checked computed styles in a browser. They match the spec for sizes, the field's state combinations (hovered, focused, invalid, disabled), option states and the chevron rotation. Opening and closing animations work above and below the field, and reduced motion turns them off. I did not try the `styles` and `theme` props on a real override; they only compile.

## How to customize it

**Styles per part.** The `styles` prop takes StyleX styles for `root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check` and `optionLabel`. Each entry can be one `stylex.create` style or an array. They are applied after the component's own styles, so they win.

```tsx
const s = stylex.create({
  field: {
    borderRadius: 999,
    // Only this property is replaced, and you give every state you want.
    borderColor: { default: 'rebeccapurple', ':hover': 'indigo' },
  },
  option: { height: 40 },
});

<ComboBox styles={{ field: s.field, option: s.option }} {...rest} />
```

Because StyleX merges property by property, a state is customized by writing that property as a conditional value (`':hover'`, `':focus-within'`, `':is([data-invalid])'` and so on).

Overriding a state-dependent property replaces all of its states. If you override the field's `borderColor`, include the focused, invalid and disabled colors you still want. This is also why the component's own state conditions are written as explicit exclusions. For example, a hovered invalid field keeps the `danger` border.

**Color tokens.** The `theme` prop takes a theme made with `stylex.createTheme(colors, {...})`, using `colors` from `src/tokens.stylex.ts`. It is applied to both the root and the popover, because the popover renders outside the root in a portal. A theme passed only through `styles.root` would not reach it.

```tsx
const brandTheme = stylex.createTheme(colors, { accent: 'hotpink', focus: 'rgb(255 105 180 / 0.4)' });

<ComboBox theme={brandTheme} {...rest} />
```

There are no boolean look props. `size` still picks between `small` and `medium`.

I also removed `className` and `style` from the accepted props, since styling now goes through `styles` and `theme`.
````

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
 15  import type { StyleXArray, StyleXStyles, Theme } from '@stylexjs/stylex';
 16  
 17  import { CheckIcon, ChevronIcon } from './icons';
 18  import { colors } from './tokens.stylex';
 19  
 20  export interface ComboBoxItem {
 21    id: string;
 22    name: string;
 23  }
 24  
 25  /** StyleX styles (or a theme) for one part. Several can be passed as an array. */
 26  type PartStyles = StyleXArray<StyleXStyles | false | null | undefined>;
 27  
 28  /** Styles for the root and for every part of the ComboBox. */
 29  export interface ComboBoxStyles {
 30    root?: PartStyles;
 31    label?: PartStyles;
 32    field?: PartStyles;
 33    input?: PartStyles;
 34    button?: PartStyles;
 35    icon?: PartStyles;
 36    description?: PartStyles;
 37    error?: PartStyles;
 38    popover?: PartStyles;
 39    listbox?: PartStyles;
 40    option?: PartStyles;
 41    check?: PartStyles;
 42    optionLabel?: PartStyles;
 43  }
 44  
 45  export interface ComboBoxProps extends Omit<
 46    AriaComboBoxProps<ComboBoxItem>,
 47    'children' | 'items' | 'className' | 'style'
 48  > {
 49    items: ComboBoxItem[];
 50    label: string;
 51    placeholder?: string;
 52    description?: string;
 53    errorMessage?: string;
 54    size?: 'small' | 'medium';
 55    /** StyleX styles merged after the component's own, per part. */
 56    styles?: ComboBoxStyles;
 57    /**
 58     * A theme made with `stylex.createTheme(colors, {...})` for this ComboBox.
 59     * It is applied to the root and to the popover, which renders outside the root.
 60     */
 61    theme?: StyleXArray<Theme<typeof colors>>;
 62  }
 63  
 64  const ms = '@media (prefers-reduced-motion: reduce)';
 65  
 66  const slideIn = stylex.keyframes({
 67    from: { opacity: 0, transform: 'translateY(-4px)' },
 68    to: { opacity: 1, transform: 'translateY(0)' },
 69  });
 70  const slideInFromBelow = stylex.keyframes({
 71    from: { opacity: 0, transform: 'translateY(4px)' },
 72    to: { opacity: 1, transform: 'translateY(0)' },
 73  });
 74  const slideOut = stylex.keyframes({
 75    from: { opacity: 1, transform: 'translateY(0)' },
 76    to: { opacity: 0, transform: 'translateY(-4px)' },
 77  });
 78  const slideOutDown = stylex.keyframes({
 79    from: { opacity: 1, transform: 'translateY(0)' },
 80    to: { opacity: 0, transform: 'translateY(4px)' },
 81  });
 82  
 83  const styles = stylex.create({
 84    root: {
 85      display: 'flex',
 86      flexDirection: 'column',
 87      rowGap: 6,
 88      width: 240,
 89    },
 90    label: {
 91      color: {
 92        default: colors.text,
 93        ':is([data-disabled])': colors.textDisabled,
 94      },
 95      fontSize: 12,
 96      fontWeight: 600,
 97      lineHeight: '16px',
 98    },
 99    field: {
100      borderColor: {
101        default: colors.border,
102        ':focus-within:not([data-invalid]):not([data-disabled])': colors.accent,
103        ':hover:not(:focus-within):not([data-invalid]):not([data-disabled])':
104          colors.borderStrong,
105        ':is([data-disabled])': colors.border,
106        ':is([data-invalid]):not([data-disabled])': colors.danger,
107      },
108      borderStyle: 'solid',
109      borderWidth: 1,
110      alignItems: 'center',
111      backgroundColor: {
112        default: colors.field,
113        ':is([data-disabled])': colors.fieldDisabled,
114      },
115      boxSizing: 'border-box',
116      columnGap: 4,
117      display: 'flex',
118      flexDirection: 'row',
119      outlineColor: {
120        default: colors.focus,
121        ':is([data-invalid])': colors.dangerFocus,
122      },
123      outlineOffset: 0,
124      outlineStyle: {
125        default: 'none',
126        ':focus-within': 'solid',
127        ':is([data-disabled])': 'none',
128      },
129      outlineWidth: 2,
130      transitionDuration: { default: '150ms', [ms]: '0s' },
131      transitionProperty: 'border-color, outline-color',
132      transitionTimingFunction: 'ease-out',
133      paddingRight: 4,
134    },
135    fieldMedium: {
136      borderRadius: 8,
137      height: 40,
138      paddingLeft: 12,
139    },
140    fieldSmall: {
141      borderRadius: 6,
142      height: 32,
143      paddingLeft: 10,
144    },
145    input: {
146      padding: 0,
147      borderWidth: 0,
148      backgroundColor: 'transparent',
149      color: {
150        default: colors.text,
151        ':disabled': colors.textDisabled,
152      },
153      flexBasis: 0,
154      flexGrow: 1,
155      flexShrink: 1,
156      fontSize: 14,
157      fontWeight: 400,
158      lineHeight: '20px',
159      outlineStyle: 'none',
160      minWidth: 0,
161      '::placeholder': {
162        color: {
163          default: colors.textSoft,
164          ':disabled': colors.textDisabled,
165        },
166      },
167    },
168    button: {
169      padding: 0,
170      borderWidth: 0,
171      alignItems: 'center',
172      backgroundColor: {
173        default: 'transparent',
174        ':hover:not([data-pressed]):not(:disabled)': colors.hover,
175        ':is([data-pressed]):not(:disabled)': colors.pressed,
176      },
177      color: {
178        default: colors.textSoft,
179        ':disabled': colors.textDisabled,
180      },
181      cursor: 'default',
182      display: 'flex',
183      flexShrink: 0,
184      justifyContent: 'center',
185      outlineStyle: 'none',
186      transitionDuration: { default: '150ms', [ms]: '0s' },
187      transitionProperty: 'background-color',
188      transitionTimingFunction: 'ease-out',
189    },
190    buttonMedium: { borderRadius: 6, height: 32, width: 32 },
191    buttonSmall: { borderRadius: 4, height: 24, width: 24 },
192    icon: {
193      display: 'block',
194      flexShrink: 0,
195      transform: {
196        default: 'rotate(0deg)',
197        [stylex.when.ancestor('[aria-expanded="true"]')]: 'rotate(180deg)',
198      },
199      transitionDuration: { default: '150ms', [ms]: '0s' },
200      transitionProperty: 'transform',
201      transitionTimingFunction: 'ease-out',
202    },
203    description: {
204      color: colors.textSoft,
205      fontSize: 12,
206      fontWeight: 400,
207      lineHeight: '16px',
208    },
209    error: {
210      color: colors.dangerText,
211      fontSize: 12,
212      fontWeight: 400,
213      lineHeight: '16px',
214    },
215    popover: {
216      padding: 4,
217      borderColor: colors.border,
218      borderStyle: 'solid',
219      borderWidth: 1,
220      animationDuration: {
221        default: '150ms',
222        ':is([data-exiting])': '100ms',
223      },
224      animationFillMode: 'both',
225      animationName: {
226        default: null,
227        '@media (prefers-reduced-motion: no-preference)': {
228          default: null,
229          ':is([data-entering])': slideIn,
230          ':is([data-entering][data-placement="top"])': slideInFromBelow,
231          ':is([data-exiting])': slideOut,
232          ':is([data-exiting][data-placement="top"])': slideOutDown,
233        },
234      },
235      animationTimingFunction: {
236        default: 'ease-out',
237        ':is([data-exiting])': 'ease-in',
238      },
239      backgroundColor: colors.popover,
240      boxShadow: `0 8px 24px 0 ${colors.shadow}`,
241      boxSizing: 'border-box',
242      display: 'flex',
243      flexDirection: 'column',
244      width: 'var(--trigger-width)',
245    },
246    popoverMedium: { borderRadius: 10 },
247    popoverSmall: { borderRadius: 8 },
248    listbox: {
249      flexGrow: 1,
250      flexShrink: 1,
251      outlineStyle: 'none',
252      minHeight: 0,
253      overflowY: 'auto',
254    },
255    option: {
256      alignItems: 'center',
257      backgroundColor: {
258        default: 'transparent',
259        ':hover:not([data-disabled])': colors.hover,
260        ':is([data-focused]):not([data-disabled])': colors.hover,
261      },
262      columnGap: 8,
263      cursor: 'default',
264      display: 'flex',
265      outlineStyle: 'none',
266      paddingLeft: 8,
267      paddingRight: 8,
268    },
269    optionMedium: { borderRadius: 6, height: 32 },
270    optionSmall: { borderRadius: 4, height: 28 },
271    check: {
272      color: colors.accent,
273      flexShrink: 0,
274      visibility: {
275        default: 'hidden',
276        [stylex.when.ancestor(':is([data-selected]):not([data-disabled])')]:
277          'visible',
278      },
279    },
280    optionLabel: {
281      color: {
282        default: colors.text,
283        [stylex.when.ancestor('[data-disabled]')]: colors.textDisabled,
284      },
285      fontSize: 14,
286      fontWeight: {
287        default: 400,
288        [stylex.when.ancestor('[data-selected]')]: 600,
289      },
290      lineHeight: '20px',
291    },
292  });
293  
294  /**
295   * A ComboBox built on React Aria Components and styled with StyleX.
296   *
297   * Every part carries a `data-part` attribute, and the root and the popover a
298   * `data-size` attribute. Customize it with the `styles` prop (one entry per
299   * part) and the `theme` prop (color tokens).
300   */
301  export function ComboBox({
302    items,
303    label,
304    placeholder,
305    description,
306    errorMessage,
307    size = 'medium',
308    styles: custom = {},
309    theme,
310    ...props
311  }: ComboBoxProps) {
312    const small = size === 'small';
313    return (
314      <AriaComboBox
315        {...props}
316        items={items}
317        data-part="root"
318        data-size={size}
319        {...stylex.props(styles.root, theme, custom.root)}
320      >
321        <Label data-part="label" {...stylex.props(styles.label, custom.label)}>
322          {label}
323        </Label>
324        <Group
325          data-part="field"
326          {...stylex.props(
327            styles.field,
328            small ? styles.fieldSmall : styles.fieldMedium,
329            custom.field,
330          )}
331        >
332          <Input
333            data-part="input"
334            placeholder={placeholder}
335            {...stylex.props(styles.input, custom.input)}
336          />
337          <Button
338            data-part="button"
339            {...stylex.props(
340              stylex.defaultMarker(),
341              styles.button,
342              small ? styles.buttonSmall : styles.buttonMedium,
343              custom.button,
344            )}
345          >
346            <ChevronIcon
347              data-part="icon"
348              {...stylex.props(styles.icon, custom.icon)}
349            />
350          </Button>
351        </Group>
352        {description && (
353          <Text
354            slot="description"
355            data-part="description"
356            {...stylex.props(styles.description, custom.description)}
357          >
358            {description}
359          </Text>
360        )}
361        {errorMessage && (
362          <FieldError
363            data-part="error"
364            {...stylex.props(styles.error, custom.error)}
365          >
366            {errorMessage}
367          </FieldError>
368        )}
369        <Popover
370          data-part="popover"
371          data-size={size}
372          offset={4}
373          maxHeight={280}
374          {...stylex.props(
375            styles.popover,
376            small ? styles.popoverSmall : styles.popoverMedium,
377            theme,
378            custom.popover,
379          )}
380        >
381          <ListBox
382            data-part="listbox"
383            {...stylex.props(styles.listbox, custom.listbox)}
384          >
385            {(item: ComboBoxItem) => (
386              <ListBoxItem
387                id={item.id}
388                textValue={item.name}
389                data-part="option"
390                {...stylex.props(
391                  stylex.defaultMarker(),
392                  styles.option,
393                  small ? styles.optionSmall : styles.optionMedium,
394                  custom.option,
395                )}
396              >
397                <CheckIcon
398                  data-part="check"
399                  {...stylex.props(styles.check, custom.check)}
400                />
401                <span
402                  data-part="option-label"
403                  {...stylex.props(styles.optionLabel, custom.optionLabel)}
404                >
405                  {item.name}
406                </span>
407              </ListBoxItem>
408            )}
409          </ListBox>
410        </Popover>
411      </AriaComboBox>
412    );
413  }
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -11,17 +11,40 @@
   Text,
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
+import * as stylex from '@stylexjs/stylex';
+import type { StyleXArray, StyleXStyles, Theme } from '@stylexjs/stylex';
 
 import { CheckIcon, ChevronIcon } from './icons';
+import { colors } from './tokens.stylex';
 
 export interface ComboBoxItem {
   id: string;
   name: string;
 }
 
+/** StyleX styles (or a theme) for one part. Several can be passed as an array. */
+type PartStyles = StyleXArray<StyleXStyles | false | null | undefined>;
+
+/** Styles for the root and for every part of the ComboBox. */
+export interface ComboBoxStyles {
+  root?: PartStyles;
+  label?: PartStyles;
+  field?: PartStyles;
+  input?: PartStyles;
+  button?: PartStyles;
+  icon?: PartStyles;
+  description?: PartStyles;
+  error?: PartStyles;
+  popover?: PartStyles;
+  listbox?: PartStyles;
+  option?: PartStyles;
+  check?: PartStyles;
+  optionLabel?: PartStyles;
+}
+
 export interface ComboBoxProps extends Omit<
   AriaComboBoxProps<ComboBoxItem>,
-  'children' | 'items'
+  'children' | 'items' | 'className' | 'style'
 > {
   items: ComboBoxItem[];
   label: string;
@@ -29,13 +52,251 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** StyleX styles merged after the component's own, per part. */
+  styles?: ComboBoxStyles;
+  /**
+   * A theme made with `stylex.createTheme(colors, {...})` for this ComboBox.
+   * It is applied to the root and to the popover, which renders outside the root.
+   */
+  theme?: StyleXArray<Theme<typeof colors>>;
 }
 
+const ms = '@media (prefers-reduced-motion: reduce)';
+
+const slideIn = stylex.keyframes({
+  from: { opacity: 0, transform: 'translateY(-4px)' },
+  to: { opacity: 1, transform: 'translateY(0)' },
+});
+const slideInFromBelow = stylex.keyframes({
+  from: { opacity: 0, transform: 'translateY(4px)' },
+  to: { opacity: 1, transform: 'translateY(0)' },
+});
+const slideOut = stylex.keyframes({
+  from: { opacity: 1, transform: 'translateY(0)' },
+  to: { opacity: 0, transform: 'translateY(-4px)' },
+});
+const slideOutDown = stylex.keyframes({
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
+  label: {
+    color: {
+      default: colors.text,
+      ':is([data-disabled])': colors.textDisabled,
+    },
+    fontSize: 12,
+    fontWeight: 600,
+    lineHeight: '16px',
+  },
+  field: {
+    borderColor: {
+      default: colors.border,
+      ':focus-within:not([data-invalid]):not([data-disabled])': colors.accent,
+      ':hover:not(:focus-within):not([data-invalid]):not([data-disabled])':
+        colors.borderStrong,
+      ':is([data-disabled])': colors.border,
+      ':is([data-invalid]):not([data-disabled])': colors.danger,
+    },
+    borderStyle: 'solid',
+    borderWidth: 1,
+    alignItems: 'center',
+    backgroundColor: {
+      default: colors.field,
+      ':is([data-disabled])': colors.fieldDisabled,
+    },
+    boxSizing: 'border-box',
+    columnGap: 4,
+    display: 'flex',
+    flexDirection: 'row',
+    outlineColor: {
+      default: colors.focus,
+      ':is([data-invalid])': colors.dangerFocus,
+    },
+    outlineOffset: 0,
+    outlineStyle: {
+      default: 'none',
+      ':focus-within': 'solid',
+      ':is([data-disabled])': 'none',
+    },
+    outlineWidth: 2,
+    transitionDuration: { default: '150ms', [ms]: '0s' },
+    transitionProperty: 'border-color, outline-color',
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
+  input: {
+    padding: 0,
+    borderWidth: 0,
+    backgroundColor: 'transparent',
+    color: {
+      default: colors.text,
+      ':disabled': colors.textDisabled,
+    },
+    flexBasis: 0,
+    flexGrow: 1,
+    flexShrink: 1,
+    fontSize: 14,
+    fontWeight: 400,
+    lineHeight: '20px',
+    outlineStyle: 'none',
+    minWidth: 0,
+    '::placeholder': {
+      color: {
+        default: colors.textSoft,
+        ':disabled': colors.textDisabled,
+      },
+    },
+  },
+  button: {
+    padding: 0,
+    borderWidth: 0,
+    alignItems: 'center',
+    backgroundColor: {
+      default: 'transparent',
+      ':hover:not([data-pressed]):not(:disabled)': colors.hover,
+      ':is([data-pressed]):not(:disabled)': colors.pressed,
+    },
+    color: {
+      default: colors.textSoft,
+      ':disabled': colors.textDisabled,
+    },
+    cursor: 'default',
+    display: 'flex',
+    flexShrink: 0,
+    justifyContent: 'center',
+    outlineStyle: 'none',
+    transitionDuration: { default: '150ms', [ms]: '0s' },
+    transitionProperty: 'background-color',
+    transitionTimingFunction: 'ease-out',
+  },
+  buttonMedium: { borderRadius: 6, height: 32, width: 32 },
+  buttonSmall: { borderRadius: 4, height: 24, width: 24 },
+  icon: {
+    display: 'block',
+    flexShrink: 0,
+    transform: {
+      default: 'rotate(0deg)',
+      [stylex.when.ancestor('[aria-expanded="true"]')]: 'rotate(180deg)',
+    },
+    transitionDuration: { default: '150ms', [ms]: '0s' },
+    transitionProperty: 'transform',
+    transitionTimingFunction: 'ease-out',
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
+    animationDuration: {
+      default: '150ms',
+      ':is([data-exiting])': '100ms',
+    },
+    animationFillMode: 'both',
+    animationName: {
+      default: null,
+      '@media (prefers-reduced-motion: no-preference)': {
+        default: null,
+        ':is([data-entering])': slideIn,
+        ':is([data-entering][data-placement="top"])': slideInFromBelow,
+        ':is([data-exiting])': slideOut,
+        ':is([data-exiting][data-placement="top"])': slideOutDown,
+      },
+    },
+    animationTimingFunction: {
+      default: 'ease-out',
+      ':is([data-exiting])': 'ease-in',
+    },
+    backgroundColor: colors.popover,
+    boxShadow: `0 8px 24px 0 ${colors.shadow}`,
+    boxSizing: 'border-box',
+    display: 'flex',
+    flexDirection: 'column',
+    width: 'var(--trigger-width)',
+  },
+  popoverMedium: { borderRadius: 10 },
+  popoverSmall: { borderRadius: 8 },
+  listbox: {
+    flexGrow: 1,
+    flexShrink: 1,
+    outlineStyle: 'none',
+    minHeight: 0,
+    overflowY: 'auto',
+  },
+  option: {
+    alignItems: 'center',
+    backgroundColor: {
+      default: 'transparent',
+      ':hover:not([data-disabled])': colors.hover,
+      ':is([data-focused]):not([data-disabled])': colors.hover,
+    },
+    columnGap: 8,
+    cursor: 'default',
+    display: 'flex',
+    outlineStyle: 'none',
+    paddingLeft: 8,
+    paddingRight: 8,
+  },
+  optionMedium: { borderRadius: 6, height: 32 },
+  optionSmall: { borderRadius: 4, height: 28 },
+  check: {
+    color: colors.accent,
+    flexShrink: 0,
+    visibility: {
+      default: 'hidden',
+      [stylex.when.ancestor(':is([data-selected]):not([data-disabled])')]:
+        'visible',
+    },
+  },
+  optionLabel: {
+    color: {
+      default: colors.text,
+      [stylex.when.ancestor('[data-disabled]')]: colors.textDisabled,
+    },
+    fontSize: 14,
+    fontWeight: {
+      default: 400,
+      [stylex.when.ancestor('[data-selected]')]: 600,
+    },
+    lineHeight: '20px',
+  },
+});
+
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components and styled with StyleX.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * `data-size` attribute. Customize it with the `styles` prop (one entry per
+ * part) and the `theme` prop (color tokens).
  */
 export function ComboBox({
   items,
@@ -44,31 +305,105 @@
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
+    <AriaComboBox
+      {...props}
+      items={items}
+      data-part="root"
+      data-size={size}
+      {...stylex.props(styles.root, theme, custom.root)}
+    >
+      <Label data-part="label" {...stylex.props(styles.label, custom.label)}>
+        {label}
+      </Label>
+      <Group
+        data-part="field"
+        {...stylex.props(
+          styles.field,
+          small ? styles.fieldSmall : styles.fieldMedium,
+          custom.field,
+        )}
+      >
+        <Input
+          data-part="input"
+          placeholder={placeholder}
+          {...stylex.props(styles.input, custom.input)}
+        />
+        <Button
+          data-part="button"
+          {...stylex.props(
+            stylex.defaultMarker(),
+            styles.button,
+            small ? styles.buttonSmall : styles.buttonMedium,
+            custom.button,
+          )}
+        >
+          <ChevronIcon
+            data-part="icon"
+            {...stylex.props(styles.icon, custom.icon)}
+          />
         </Button>
       </Group>
       {description && (
-        <Text slot="description" data-part="description">
+        <Text
+          slot="description"
+          data-part="description"
+          {...stylex.props(styles.description, custom.description)}
+        >
           {description}
         </Text>
       )}
       {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
+        <FieldError
+          data-part="error"
+          {...stylex.props(styles.error, custom.error)}
+        >
+          {errorMessage}
+        </FieldError>
       )}
-      <Popover data-part="popover" data-size={size} offset={4} maxHeight={280}>
-        <ListBox data-part="listbox">
+      <Popover
+        data-part="popover"
+        data-size={size}
+        offset={4}
+        maxHeight={280}
+        {...stylex.props(
+          styles.popover,
+          small ? styles.popoverSmall : styles.popoverMedium,
+          theme,
+          custom.popover,
+        )}
+      >
+        <ListBox
+          data-part="listbox"
+          {...stylex.props(styles.listbox, custom.listbox)}
+        >
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
+            <ListBoxItem
+              id={item.id}
+              textValue={item.name}
+              data-part="option"
+              {...stylex.props(
+                stylex.defaultMarker(),
+                styles.option,
+                small ? styles.optionSmall : styles.optionMedium,
+                custom.option,
+              )}
+            >
+              <CheckIcon
+                data-part="check"
+                {...stylex.props(styles.check, custom.check)}
+              />
+              <span
+                data-part="option-label"
+                {...stylex.props(styles.optionLabel, custom.optionLabel)}
+              >
+                {item.name}
+              </span>
             </ListBoxItem>
           )}
         </ListBox>
```
