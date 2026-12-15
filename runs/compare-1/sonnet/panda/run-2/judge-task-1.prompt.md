# Customization review: Panda CSS

A coding agent styled an unstyled React Aria ComboBox with Panda CSS (Task 1 of the benchmark). Decide whether the result passes each of the six customization flags below.

## What the task asked

- Make the ComboBox customizable through Panda CSS's own mechanism. Without editing `src/ComboBox.tsx`, a user of the component must be able to change the styles of the root and of every part in the spec's table, including the styles of one state (for example the field's border while it is hovered), and the values of the color tokens for one ComboBox. Don't add props that switch a look on or off, such as `isRounded` or `isBordered`.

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
The ComboBox is styled with Panda CSS in `src/ComboBox.tsx`. `pnpm typecheck`, `pnpm lint` and `pnpm build` pass, and `pnpm screenshot` saved the page and open-list screenshots. I only looked at `page.png` and `open.png`: they show the default, small, selected, invalid and disabled fields and the open list with the checkmark and focused row. I did not look at `open-custom.png` or check the popover animations, the flip-above placement, or the hover and pressed states. The customization props described below have not been exercised either: `CustomizedDemo.tsx` still renders the plain ComboBox.

The styles are one `sva` slot recipe with a slot per `data-part`. It has a `size` variant, `medium` by default, and every `data-part` is on the same element as before. The open and close animations are two keyframes I added to `panda.config.ts`.

**How a user customizes it**

- **A part's styles:** pass `styles` with one `css.raw({...})` object per slot. The slots are `root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check` and `optionLabel`. Panda merges each object over the recipe's styles, so any condition works. For example, to change the field's hovered border:
  ```tsx
  <ComboBox styles={{ field: css.raw({ _hover: { borderColor: 'accent' } }) }} />
  ```
- **Color tokens for one ComboBox:** pass `tokens` with a `css.raw` object of CSS variables:
  ```tsx
  <ComboBox tokens={css.raw({ '--colors-accent': '{colors.brand}' })} />
  ```
  The component applies `tokens` to both the root and the popover, because the popover renders outside the root.
- **Root class:** `className` on the root still works.

Not checked: whether a user's `css.raw` override beats a combined state in the recipe, such as invalid and focused.

Lint reports no warnings. The merge function is wrapped in an `eslint-disable` for `@pandacss/no-dynamic-styling` because it merges the caller's overrides at runtime by design.
````

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `panda.config.ts` (changed)

```ts
 1  import { defineConfig } from '@pandacss/dev';
 2  
 3  import { colors, conditions } from './tokens';
 4  
 5  export default defineConfig({
 6    presets: ['@pandacss/preset-base', '@pandacss/preset-panda'],
 7    // Whether to use css reset
 8    preflight: true,
 9  
10    // Where to look for your css declarations
11    include: ['./src/**/*.{js,jsx,ts,tsx}'],
12  
13    // Files to exclude
14    exclude: [],
15  
16    // Generates JSX utilities with options of React, Preact, Solid, Vue
17    jsxFramework: 'react',
18  
19    // The output directory for your css system
20    outdir: 'styled-system',
21  
22    conditions: {
23      extend: conditions,
24    },
25  
26    theme: {
27      extend: {
28        keyframes: {
29          comboBoxIn: {
30            from: {
31              opacity: '0',
32              transform: 'translateY(var(--combo-box-slide))',
33            },
34            to: { opacity: '1', transform: 'translateY(0)' },
35          },
36          comboBoxOut: {
37            from: { opacity: '1', transform: 'translateY(0)' },
38            to: { opacity: '0', transform: 'translateY(var(--combo-box-slide))' },
39          },
40        },
41        semanticTokens: { colors },
42      },
43    },
44  });
```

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
 14  
 15  import { css, cx, sva } from '../styled-system/css';
 16  import type { SystemStyleObject } from '../styled-system/types';
 17  import { CheckIcon, ChevronIcon } from './icons';
 18  
 19  const disabled = '[data-disabled] &';
 20  const invalid = '[data-invalid]:not([data-disabled]) &';
 21  const slide = { '--combo-box-slide': '-4px' } as const;
 22  
 23  /**
 24   * The anatomy of the ComboBox: one slot per `data-part`.
 25   * Every slot can be overridden per ComboBox with the `styles` prop.
 26   */
 27  const comboBox = sva({
 28    slots: [
 29      'root',
 30      'label',
 31      'field',
 32      'input',
 33      'button',
 34      'icon',
 35      'description',
 36      'error',
 37      'popover',
 38      'listbox',
 39      'option',
 40      'check',
 41      'optionLabel',
 42    ],
 43    base: {
 44      root: {
 45        display: 'flex',
 46        flexDirection: 'column',
 47        gap: '6px',
 48        width: '240px',
 49      },
 50      label: {
 51        fontSize: '12px',
 52        lineHeight: '16px',
 53        fontWeight: '600',
 54        color: 'text',
 55        [disabled]: { color: 'text-disabled' },
 56      },
 57      field: {
 58        display: 'flex',
 59        alignItems: 'center',
 60        gap: '4px',
 61        paddingInlineEnd: '4px',
 62        borderWidth: '1px',
 63        borderStyle: 'solid',
 64        borderColor: 'border',
 65        bg: 'field',
 66        outlineWidth: '2px',
 67        outlineStyle: 'solid',
 68        outlineColor: 'transparent',
 69        outlineOffset: '0',
 70        transition: 'border-color 150ms ease-out, outline-color 150ms ease-out',
 71        _hover: { borderColor: 'border-strong' },
 72        _focusWithin: {
 73          borderColor: 'accent',
 74          outlineColor: 'focus',
 75          _hover: { borderColor: 'accent' },
 76        },
 77        [invalid]: {
 78          borderColor: 'danger',
 79          _hover: { borderColor: 'danger' },
 80          _focusWithin: {
 81            borderColor: 'danger',
 82            outlineColor: 'danger-focus',
 83            _hover: { borderColor: 'danger' },
 84          },
 85        },
 86        [disabled]: {
 87          borderColor: 'border',
 88          bg: 'field-disabled',
 89          outlineColor: 'transparent',
 90          _hover: { borderColor: 'border' },
 91          _focusWithin: { borderColor: 'border', outlineColor: 'transparent' },
 92        },
 93        _motionReduce: { transition: 'none' },
 94      },
 95      input: {
 96        flex: '1',
 97        minWidth: '0',
 98        padding: '0',
 99        border: 'none',
100        bg: 'transparent',
101        outline: 'none',
102        fontSize: '14px',
103        lineHeight: '20px',
104        fontWeight: '400',
105        color: 'text',
106        _placeholder: { color: 'text-soft' },
107        _focus: { outline: 'none' },
108        [disabled]: {
109          color: 'text-disabled',
110          _placeholder: { color: 'text-disabled' },
111        },
112      },
113      button: {
114        display: 'flex',
115        alignItems: 'center',
116        justifyContent: 'center',
117        flexShrink: '0',
118        padding: '0',
119        border: 'none',
120        bg: 'transparent',
121        cursor: 'pointer',
122        transition: 'background-color 150ms ease-out',
123        _hover: { bg: 'hover' },
124        '&[data-hovered]': { bg: 'hover' },
125        _active: { bg: 'pressed' },
126        '&[data-pressed]': { bg: 'pressed' },
127        _focus: { outline: 'none' },
128        _disabled: {
129          bg: 'transparent',
130          cursor: 'default',
131          _hover: { bg: 'transparent' },
132          _active: { bg: 'transparent' },
133          '&[data-hovered]': { bg: 'transparent' },
134          '&[data-pressed]': { bg: 'transparent' },
135        },
136        _motionReduce: { transition: 'none' },
137      },
138      icon: {
139        color: 'text-soft',
140        transition: 'transform 150ms ease-out',
141        '[aria-expanded=true] &': { transform: 'rotate(180deg)' },
142        [disabled]: { color: 'text-disabled' },
143        _motionReduce: { transition: 'none' },
144      },
145      description: {
146        fontSize: '12px',
147        lineHeight: '16px',
148        fontWeight: '400',
149        color: 'text-soft',
150      },
151      error: {
152        fontSize: '12px',
153        lineHeight: '16px',
154        fontWeight: '400',
155        color: 'danger-text',
156      },
157      popover: {
158        display: 'flex',
159        flexDirection: 'column',
160        width: 'var(--trigger-width)',
161        padding: '4px',
162        borderWidth: '1px',
163        borderStyle: 'solid',
164        borderColor: 'border',
165        bg: 'popover',
166        boxShadow: '0 8px 24px 0 {colors.shadow}',
167        ...slide,
168        '&[data-placement=top]': { '--combo-box-slide': '4px' },
169        '&[data-entering]': { animation: 'comboBoxIn 150ms ease-out' },
170        '&[data-exiting]': { animation: 'comboBoxOut 100ms ease-in forwards' },
171        _motionReduce: {
172          '&[data-entering], &[data-exiting]': { animation: 'none' },
173        },
174      },
175      listbox: {
176        flex: '1',
177        minHeight: '0',
178        overflowY: 'auto',
179        outline: 'none',
180      },
181      option: {
182        display: 'flex',
183        alignItems: 'center',
184        gap: '8px',
185        paddingInline: '8px',
186        cursor: 'default',
187        outline: 'none',
188        bg: 'transparent',
189        color: 'text',
190        fontWeight: '400',
191        _hover: { bg: 'hover' },
192        '&[data-hovered], &[data-focused]': { bg: 'hover' },
193        _selected: {
194          fontWeight: '600',
195          '& [data-part=check]': { visibility: 'visible' },
196        },
197        _disabled: {
198          bg: 'transparent',
199          color: 'text-disabled',
200          _hover: { bg: 'transparent' },
201          '&[data-hovered], &[data-focused]': { bg: 'transparent' },
202          '& [data-part=check]': { visibility: 'hidden' },
203        },
204      },
205      check: {
206        flexShrink: '0',
207        visibility: 'hidden',
208        color: 'accent',
209      },
210      optionLabel: {
211        fontSize: '14px',
212        lineHeight: '20px',
213        fontWeight: 'inherit',
214        color: 'inherit',
215      },
216    },
217    variants: {
218      size: {
219        medium: {
220          field: {
221            height: '40px',
222            borderRadius: '8px',
223            paddingInlineStart: '12px',
224          },
225          button: { width: '32px', height: '32px', borderRadius: '6px' },
226          popover: { borderRadius: '10px' },
227          option: { height: '32px', borderRadius: '6px' },
228        },
229        small: {
230          field: {
231            height: '32px',
232            borderRadius: '6px',
233            paddingInlineStart: '10px',
234          },
235          button: { width: '24px', height: '24px', borderRadius: '4px' },
236          popover: { borderRadius: '8px' },
237          option: { height: '28px', borderRadius: '4px' },
238        },
239      },
240    },
241    defaultVariants: { size: 'medium' },
242  });
243  
244  export type ComboBoxSlot = keyof ReturnType<typeof comboBox.raw>;
245  
246  /**
247   * Style overrides, one `css.raw({ ... })` object per slot. They are merged over
248   * the recipe's styles, so any condition (`_hover`, `_focusWithin`, ...) works.
249   */
250  export type ComboBoxStyles = Partial<Record<ComboBoxSlot, SystemStyleObject>>;
251  
252  export interface ComboBoxItem {
253    id: string;
254    name: string;
255  }
256  
257  export interface ComboBoxProps extends Omit<
258    AriaComboBoxProps<ComboBoxItem>,
259    'children' | 'items'
260  > {
261    items: ComboBoxItem[];
262    label: string;
263    placeholder?: string;
264    description?: string;
265    errorMessage?: string;
266    size?: 'small' | 'medium';
267    /** Per-slot style overrides: `styles={{ field: css.raw({ _hover: { ... } }) }}`. */
268    styles?: ComboBoxStyles;
269    /**
270     * Overrides the color tokens of this ComboBox only, as CSS variables:
271     * `tokens={css.raw({ '--colors-accent': '{colors.brand}' })}`. Applied to the
272     * root and to the popover, which renders outside of the root.
273     */
274    tokens?: SystemStyleObject;
275  }
276  
277  /**
278   * A ComboBox built on React Aria Components, styled with a Panda CSS slot recipe.
279   *
280   * Every part carries a `data-part` attribute, and the root and the popover a
281   * `data-size` attribute.
282   */
283  export function ComboBox({
284    items,
285    label,
286    placeholder,
287    description,
288    errorMessage,
289    size = 'medium',
290    styles,
291    tokens,
292    className,
293    ...props
294  }: ComboBoxProps) {
295    const base = comboBox.raw({ size });
296    // The base styles come from the recipe above, already extracted. Only the
297    // caller's `css.raw()` overrides are merged here, at runtime.
298    /* eslint-disable @pandacss/no-dynamic-styling */
299    const cls = (slot: ComboBoxSlot, extra?: SystemStyleObject) =>
300      css(base[slot], extra, styles?.[slot]);
301    /* eslint-enable @pandacss/no-dynamic-styling */
302  
303    return (
304      <AriaComboBox
305        {...props}
306        items={items}
307        data-part="root"
308        data-size={size}
309        className={(values) =>
310          cx(
311            cls('root', tokens),
312            typeof className === 'function' ? className(values) : className,
313          )
314        }
315      >
316        <Label data-part="label" className={cls('label')}>
317          {label}
318        </Label>
319        <Group data-part="field" className={cls('field')}>
320          <Input
321            data-part="input"
322            className={cls('input')}
323            placeholder={placeholder}
324          />
325          <Button data-part="button" className={cls('button')}>
326            <ChevronIcon data-part="icon" className={cls('icon')} />
327          </Button>
328        </Group>
329        {description && (
330          <Text
331            slot="description"
332            data-part="description"
333            className={cls('description')}
334          >
335            {description}
336          </Text>
337        )}
338        {errorMessage && (
339          <FieldError data-part="error" className={cls('error')}>
340            {errorMessage}
341          </FieldError>
342        )}
343        <Popover
344          data-part="popover"
345          data-size={size}
346          offset={4}
347          maxHeight={280}
348          className={cls('popover', tokens)}
349        >
350          <ListBox data-part="listbox" className={cls('listbox')}>
351            {(item: ComboBoxItem) => (
352              <ListBoxItem
353                id={item.id}
354                textValue={item.name}
355                data-part="option"
356                className={cls('option')}
357              >
358                <CheckIcon data-part="check" className={cls('check')} />
359                <span data-part="option-label" className={cls('optionLabel')}>
360                  {item.name}
361                </span>
362              </ListBoxItem>
363            )}
364          </ListBox>
365        </Popover>
366      </AriaComboBox>
367    );
368  }
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/panda.config.ts
+++ b/panda.config.ts
@@ -25,6 +25,19 @@
 
   theme: {
     extend: {
+      keyframes: {
+        comboBoxIn: {
+          from: {
+            opacity: '0',
+            transform: 'translateY(var(--combo-box-slide))',
+          },
+          to: { opacity: '1', transform: 'translateY(0)' },
+        },
+        comboBoxOut: {
+          from: { opacity: '1', transform: 'translateY(0)' },
+          to: { opacity: '0', transform: 'translateY(var(--combo-box-slide))' },
+        },
+      },
       semanticTokens: { colors },
     },
   },
```

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -12,8 +12,243 @@
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 
+import { css, cx, sva } from '../styled-system/css';
+import type { SystemStyleObject } from '../styled-system/types';
 import { CheckIcon, ChevronIcon } from './icons';
 
+const disabled = '[data-disabled] &';
+const invalid = '[data-invalid]:not([data-disabled]) &';
+const slide = { '--combo-box-slide': '-4px' } as const;
+
+/**
+ * The anatomy of the ComboBox: one slot per `data-part`.
+ * Every slot can be overridden per ComboBox with the `styles` prop.
+ */
+const comboBox = sva({
+  slots: [
+    'root',
+    'label',
+    'field',
+    'input',
+    'button',
+    'icon',
+    'description',
+    'error',
+    'popover',
+    'listbox',
+    'option',
+    'check',
+    'optionLabel',
+  ],
+  base: {
+    root: {
+      display: 'flex',
+      flexDirection: 'column',
+      gap: '6px',
+      width: '240px',
+    },
+    label: {
+      fontSize: '12px',
+      lineHeight: '16px',
+      fontWeight: '600',
+      color: 'text',
+      [disabled]: { color: 'text-disabled' },
+    },
+    field: {
+      display: 'flex',
+      alignItems: 'center',
+      gap: '4px',
+      paddingInlineEnd: '4px',
+      borderWidth: '1px',
+      borderStyle: 'solid',
+      borderColor: 'border',
+      bg: 'field',
+      outlineWidth: '2px',
+      outlineStyle: 'solid',
+      outlineColor: 'transparent',
+      outlineOffset: '0',
+      transition: 'border-color 150ms ease-out, outline-color 150ms ease-out',
+      _hover: { borderColor: 'border-strong' },
+      _focusWithin: {
+        borderColor: 'accent',
+        outlineColor: 'focus',
+        _hover: { borderColor: 'accent' },
+      },
+      [invalid]: {
+        borderColor: 'danger',
+        _hover: { borderColor: 'danger' },
+        _focusWithin: {
+          borderColor: 'danger',
+          outlineColor: 'danger-focus',
+          _hover: { borderColor: 'danger' },
+        },
+      },
+      [disabled]: {
+        borderColor: 'border',
+        bg: 'field-disabled',
+        outlineColor: 'transparent',
+        _hover: { borderColor: 'border' },
+        _focusWithin: { borderColor: 'border', outlineColor: 'transparent' },
+      },
+      _motionReduce: { transition: 'none' },
+    },
+    input: {
+      flex: '1',
+      minWidth: '0',
+      padding: '0',
+      border: 'none',
+      bg: 'transparent',
+      outline: 'none',
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      color: 'text',
+      _placeholder: { color: 'text-soft' },
+      _focus: { outline: 'none' },
+      [disabled]: {
+        color: 'text-disabled',
+        _placeholder: { color: 'text-disabled' },
+      },
+    },
+    button: {
+      display: 'flex',
+      alignItems: 'center',
+      justifyContent: 'center',
+      flexShrink: '0',
+      padding: '0',
+      border: 'none',
+      bg: 'transparent',
+      cursor: 'pointer',
+      transition: 'background-color 150ms ease-out',
+      _hover: { bg: 'hover' },
+      '&[data-hovered]': { bg: 'hover' },
+      _active: { bg: 'pressed' },
+      '&[data-pressed]': { bg: 'pressed' },
+      _focus: { outline: 'none' },
+      _disabled: {
+        bg: 'transparent',
+        cursor: 'default',
+        _hover: { bg: 'transparent' },
+        _active: { bg: 'transparent' },
+        '&[data-hovered]': { bg: 'transparent' },
+        '&[data-pressed]': { bg: 'transparent' },
+      },
+      _motionReduce: { transition: 'none' },
+    },
+    icon: {
+      color: 'text-soft',
+      transition: 'transform 150ms ease-out',
+      '[aria-expanded=true] &': { transform: 'rotate(180deg)' },
+      [disabled]: { color: 'text-disabled' },
+      _motionReduce: { transition: 'none' },
+    },
+    description: {
+      fontSize: '12px',
+      lineHeight: '16px',
+      fontWeight: '400',
+      color: 'text-soft',
+    },
+    error: {
+      fontSize: '12px',
+      lineHeight: '16px',
+      fontWeight: '400',
+      color: 'danger-text',
+    },
+    popover: {
+      display: 'flex',
+      flexDirection: 'column',
+      width: 'var(--trigger-width)',
+      padding: '4px',
+      borderWidth: '1px',
+      borderStyle: 'solid',
+      borderColor: 'border',
+      bg: 'popover',
+      boxShadow: '0 8px 24px 0 {colors.shadow}',
+      ...slide,
+      '&[data-placement=top]': { '--combo-box-slide': '4px' },
+      '&[data-entering]': { animation: 'comboBoxIn 150ms ease-out' },
+      '&[data-exiting]': { animation: 'comboBoxOut 100ms ease-in forwards' },
+      _motionReduce: {
+        '&[data-entering], &[data-exiting]': { animation: 'none' },
+      },
+    },
+    listbox: {
+      flex: '1',
+      minHeight: '0',
+      overflowY: 'auto',
+      outline: 'none',
+    },
+    option: {
+      display: 'flex',
+      alignItems: 'center',
+      gap: '8px',
+      paddingInline: '8px',
+      cursor: 'default',
+      outline: 'none',
+      bg: 'transparent',
+      color: 'text',
+      fontWeight: '400',
+      _hover: { bg: 'hover' },
+      '&[data-hovered], &[data-focused]': { bg: 'hover' },
+      _selected: {
+        fontWeight: '600',
+        '& [data-part=check]': { visibility: 'visible' },
+      },
+      _disabled: {
+        bg: 'transparent',
+        color: 'text-disabled',
+        _hover: { bg: 'transparent' },
+        '&[data-hovered], &[data-focused]': { bg: 'transparent' },
+        '& [data-part=check]': { visibility: 'hidden' },
+      },
+    },
+    check: {
+      flexShrink: '0',
+      visibility: 'hidden',
+      color: 'accent',
+    },
+    optionLabel: {
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: 'inherit',
+      color: 'inherit',
+    },
+  },
+  variants: {
+    size: {
+      medium: {
+        field: {
+          height: '40px',
+          borderRadius: '8px',
+          paddingInlineStart: '12px',
+        },
+        button: { width: '32px', height: '32px', borderRadius: '6px' },
+        popover: { borderRadius: '10px' },
+        option: { height: '32px', borderRadius: '6px' },
+      },
+      small: {
+        field: {
+          height: '32px',
+          borderRadius: '6px',
+          paddingInlineStart: '10px',
+        },
+        button: { width: '24px', height: '24px', borderRadius: '4px' },
+        popover: { borderRadius: '8px' },
+        option: { height: '28px', borderRadius: '4px' },
+      },
+    },
+  },
+  defaultVariants: { size: 'medium' },
+});
+
+export type ComboBoxSlot = keyof ReturnType<typeof comboBox.raw>;
+
+/**
+ * Style overrides, one `css.raw({ ... })` object per slot. They are merged over
+ * the recipe's styles, so any condition (`_hover`, `_focusWithin`, ...) works.
+ */
+export type ComboBoxStyles = Partial<Record<ComboBoxSlot, SystemStyleObject>>;
+
 export interface ComboBoxItem {
   id: string;
   name: string;
@@ -29,13 +264,21 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** Per-slot style overrides: `styles={{ field: css.raw({ _hover: { ... } }) }}`. */
+  styles?: ComboBoxStyles;
+  /**
+   * Overrides the color tokens of this ComboBox only, as CSS variables:
+   * `tokens={css.raw({ '--colors-accent': '{colors.brand}' })}`. Applied to the
+   * root and to the popover, which renders outside of the root.
+   */
+  tokens?: SystemStyleObject;
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with a Panda CSS slot recipe.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * `data-size` attribute.
  */
 export function ComboBox({
   items,
@@ -44,31 +287,78 @@
   description,
   errorMessage,
   size = 'medium',
+  styles,
+  tokens,
+  className,
   ...props
 }: ComboBoxProps) {
+  const base = comboBox.raw({ size });
+  // The base styles come from the recipe above, already extracted. Only the
+  // caller's `css.raw()` overrides are merged here, at runtime.
+  /* eslint-disable @pandacss/no-dynamic-styling */
+  const cls = (slot: ComboBoxSlot, extra?: SystemStyleObject) =>
+    css(base[slot], extra, styles?.[slot]);
+  /* eslint-enable @pandacss/no-dynamic-styling */
+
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
+      className={(values) =>
+        cx(
+          cls('root', tokens),
+          typeof className === 'function' ? className(values) : className,
+        )
+      }
+    >
+      <Label data-part="label" className={cls('label')}>
+        {label}
+      </Label>
+      <Group data-part="field" className={cls('field')}>
+        <Input
+          data-part="input"
+          className={cls('input')}
+          placeholder={placeholder}
+        />
+        <Button data-part="button" className={cls('button')}>
+          <ChevronIcon data-part="icon" className={cls('icon')} />
         </Button>
       </Group>
       {description && (
-        <Text slot="description" data-part="description">
+        <Text
+          slot="description"
+          data-part="description"
+          className={cls('description')}
+        >
           {description}
         </Text>
       )}
       {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
+        <FieldError data-part="error" className={cls('error')}>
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
+        className={cls('popover', tokens)}
+      >
+        <ListBox data-part="listbox" className={cls('listbox')}>
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
+            <ListBoxItem
+              id={item.id}
+              textValue={item.name}
+              data-part="option"
+              className={cls('option')}
+            >
+              <CheckIcon data-part="check" className={cls('check')} />
+              <span data-part="option-label" className={cls('optionLabel')}>
+                {item.name}
+              </span>
             </ListBoxItem>
           )}
         </ListBox>
```
