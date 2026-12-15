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
I styled the ComboBox with Panda CSS to match `SPEC.md`. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and the screenshots look right. I checked those screenshots by eye: the closed states, one open list, and the invalid, disabled and selected states. I didn't test hover, pressed, the keyframe animations or reduced motion in a browser, and I didn't check the flipped-above placement.

`src/ComboBox.tsx` defines all the styles as one slot recipe with a `size` variant (`medium` or `small`). The recipe has a slot for the root and each part in the spec's table. I also added the state conditions and the popover keyframes to `panda.config.ts`. These conditions exclude the stronger states, so the spec's order of disabled, then invalid, then focused, then hovered, holds without relying on CSS order.

**How a user customizes it**

The ComboBox takes one new prop, `styles`. It holds a Panda style object for `root` or any part: `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check` and `optionLabel`. Each object is merged over the defaults.

```tsx
<ComboBox
  styles={{
    root: css.raw({ width: '320px' }),
    field: css.raw({
      borderRadius: '999px',
      _hovered: { borderColor: 'brand' }, // one state only
    }),
  }}
/>
```

- **One state:** use the conditions below instead of nesting selectors. The weaker states already exclude the stronger ones, so `_hovered` only applies to a field that is hovered and not disabled, invalid or focused.
  - Field, button and option states: `_hovered`, `_pressing`, `_focusInside`, `_isInvalid`, `_invalidFocusInside`, `_focused`, `_disabled`.
  - State of the root or option, for the parts inside it: `_rootOpen`, `_rootDisabled`, `_optionSelected`, `_optionDisabled`.
  - Popover animation: `_entering`, `_exiting`, `_placementTop`.
- **Color tokens for one ComboBox:** set the token's CSS variable in `styles.root`, for example `css.raw({ '--colors-accent': 'var(--colors-brand)' })`. The ComboBox copies these variables onto the popover, because the popover renders in a portal outside the root. Variables nested inside a condition are copied too.
- **Root class:** a `className` prop on the root still works and is merged with the generated class.

**What `styles` costs**

- **Lint:** the merge happens at runtime, so lint's `no-dynamic-styling` rule would flag it. I disabled that rule around the merge in `src/ComboBox.tsx`, with a comment saying why. I also disabled `extraction-diagnostics` on two lines, `_focusInside` and `_focused`. It flags same-specificity conflicts there, but the conditions exclude each other or the values match.
- **Where to write the styles:** write the style objects with `css.raw(...)` in your own file, so Panda finds them when it builds.

`src/CustomizedDemo.tsx` still renders the plain ComboBox, so the `custom-*` cases in the gallery look the same as the default ones.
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
23      extend: {
24        ...conditions,
25        // Interaction states, read from the data attributes React Aria sets.
26        // Each weaker state excludes the stronger ones, so states never fight
27        // over the same property: disabled > invalid > focused > hovered.
28        hovered:
29          '&[data-hovered]:not([data-disabled], [data-invalid], [data-focus-within], [data-pressed])',
30        pressing: '&[data-pressed]:not([data-disabled])',
31        focusInside: '&[data-focus-within]:not([data-disabled], [data-invalid])',
32        isInvalid: '&[data-invalid]:not([data-disabled])',
33        invalidFocusInside:
34          '&[data-invalid][data-focus-within]:not([data-disabled])',
35        focused: '&[data-focused]:not([data-disabled])',
36        // State of an ancestor part, for the parts inside it.
37        rootOpen: '[data-part=root][data-open] &',
38        rootDisabled: '[data-part=root][data-disabled] &',
39        optionDisabled: '[data-part=option][data-disabled] &',
40        optionSelected: '[data-part=option][data-selected] &',
41        optionSelectedEnabled:
42          '[data-part=option][data-selected]:not([data-disabled]) &',
43        // Popover animation states.
44        entering: '&[data-entering]',
45        exiting: '&[data-exiting]',
46        placementTop: '&[data-placement=top]',
47      },
48    },
49  
50    theme: {
51      extend: {
52        keyframes: {
53          comboBoxIn: {
54            from: { opacity: '0', transform: 'translateY(-4px)' },
55            to: { opacity: '1', transform: 'translateY(0)' },
56          },
57          comboBoxOut: {
58            from: { opacity: '1', transform: 'translateY(0)' },
59            to: { opacity: '0', transform: 'translateY(-4px)' },
60          },
61          comboBoxInTop: {
62            from: { opacity: '0', transform: 'translateY(4px)' },
63            to: { opacity: '1', transform: 'translateY(0)' },
64          },
65          comboBoxOutTop: {
66            from: { opacity: '1', transform: 'translateY(0)' },
67            to: { opacity: '0', transform: 'translateY(4px)' },
68          },
69        },
70        semanticTokens: { colors },
71      },
72    },
73  });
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
 19  export interface ComboBoxItem {
 20    id: string;
 21    name: string;
 22  }
 23  
 24  export interface ComboBoxProps extends Omit<
 25    AriaComboBoxProps<ComboBoxItem>,
 26    'children' | 'items'
 27  > {
 28    items: ComboBoxItem[];
 29    label: string;
 30    placeholder?: string;
 31    description?: string;
 32    errorMessage?: string;
 33    size?: 'small' | 'medium';
 34    styles?: ComboBoxStyles;
 35  }
 36  
 37  const SLOTS = [
 38    'root',
 39    'label',
 40    'field',
 41    'input',
 42    'button',
 43    'icon',
 44    'description',
 45    'error',
 46    'popover',
 47    'listbox',
 48    'option',
 49    'check',
 50    'optionLabel',
 51  ] as const;
 52  
 53  type Slot = (typeof SLOTS)[number];
 54  
 55  /** Panda style objects for the root and for every part, by name. */
 56  export type ComboBoxStyles = Partial<Record<Slot, SystemStyleObject>>;
 57  
 58  const comboBox = sva({
 59    slots: SLOTS,
 60    base: {
 61      root: {
 62        display: 'flex',
 63        flexDirection: 'column',
 64        gap: '6px',
 65        width: '240px',
 66      },
 67      label: {
 68        fontSize: '12px',
 69        lineHeight: '16px',
 70        fontWeight: '600',
 71        color: 'text',
 72        _rootDisabled: { color: 'text-disabled' },
 73      },
 74      field: {
 75        display: 'flex',
 76        alignItems: 'center',
 77        gap: '4px',
 78        paddingInlineEnd: '4px',
 79        borderWidth: '1px',
 80        borderStyle: 'solid',
 81        borderColor: 'border',
 82        backgroundColor: 'field',
 83        outlineWidth: '2px',
 84        outlineStyle: 'solid',
 85        outlineColor: 'transparent',
 86        outlineOffset: '0px',
 87        transitionProperty: 'border-color, outline-color',
 88        transitionDuration: '150ms',
 89        transitionTimingFunction: 'ease-out',
 90        _motionReduce: { transitionProperty: 'none' },
 91        _hovered: { borderColor: 'border-strong' },
 92        // Exclusive with `_hovered` (see the conditions in panda.config.ts).
 93        // eslint-disable-next-line @pandacss/extraction-diagnostics
 94        _focusInside: { borderColor: 'accent', outlineColor: 'focus' },
 95        _isInvalid: { borderColor: 'danger' },
 96        _invalidFocusInside: {
 97          borderColor: 'danger',
 98          outlineColor: 'danger-focus',
 99        },
100        _disabled: { borderColor: 'border', backgroundColor: 'field-disabled' },
101      },
102      input: {
103        flex: '1',
104        minWidth: '0',
105        height: '100%',
106        padding: '0',
107        border: 'none',
108        outline: 'none',
109        backgroundColor: 'transparent',
110        fontSize: '14px',
111        lineHeight: '20px',
112        fontWeight: '400',
113        color: 'text',
114        _placeholder: { color: 'text-soft' },
115        _disabled: {
116          color: 'text-disabled',
117          _placeholder: { color: 'text-disabled' },
118        },
119      },
120      button: {
121        display: 'flex',
122        alignItems: 'center',
123        justifyContent: 'center',
124        flexShrink: '0',
125        padding: '0',
126        border: 'none',
127        outline: 'none',
128        cursor: 'pointer',
129        backgroundColor: 'transparent',
130        transitionProperty: 'background-color',
131        transitionDuration: '150ms',
132        transitionTimingFunction: 'ease-out',
133        _motionReduce: { transitionProperty: 'none' },
134        _hovered: { backgroundColor: 'hover' },
135        _pressing: { backgroundColor: 'pressed' },
136        _disabled: { cursor: 'default' },
137      },
138      icon: {
139        color: 'text-soft',
140        transitionProperty: 'transform',
141        transitionDuration: '150ms',
142        transitionTimingFunction: 'ease-out',
143        _motionReduce: { transitionProperty: 'none' },
144        _rootOpen: { transform: 'rotate(180deg)' },
145        _rootDisabled: { color: 'text-disabled' },
146      },
147      description: {
148        fontSize: '12px',
149        lineHeight: '16px',
150        fontWeight: '400',
151        color: 'text-soft',
152      },
153      error: {
154        fontSize: '12px',
155        lineHeight: '16px',
156        fontWeight: '400',
157        color: 'danger-text',
158      },
159      popover: {
160        display: 'flex',
161        flexDirection: 'column',
162        width: 'var(--trigger-width)',
163        padding: '4px',
164        borderWidth: '1px',
165        borderStyle: 'solid',
166        borderColor: 'border',
167        backgroundColor: 'popover',
168        boxShadow: '0 8px 24px 0 {colors.shadow}',
169        _entering: {
170          animationName: 'comboBoxIn',
171          animationDuration: '150ms',
172          animationTimingFunction: 'ease-out',
173          _placementTop: { animationName: 'comboBoxInTop' },
174          _motionReduce: { animationName: 'none' },
175        },
176        _exiting: {
177          animationName: 'comboBoxOut',
178          animationDuration: '100ms',
179          animationTimingFunction: 'ease-in',
180          animationFillMode: 'forwards',
181          _placementTop: { animationName: 'comboBoxOutTop' },
182          _motionReduce: { animationName: 'none' },
183        },
184      },
185      listbox: {
186        flex: '1',
187        minHeight: '0',
188        overflow: 'auto',
189        outline: 'none',
190      },
191      option: {
192        display: 'flex',
193        alignItems: 'center',
194        gap: '8px',
195        paddingInline: '8px',
196        cursor: 'default',
197        outline: 'none',
198        backgroundColor: 'transparent',
199        _hovered: { backgroundColor: 'hover' },
200        // Same color as `_hovered`, so their order doesn't matter.
201        // eslint-disable-next-line @pandacss/extraction-diagnostics
202        _focused: { backgroundColor: 'hover' },
203      },
204      check: {
205        flexShrink: '0',
206        visibility: 'hidden',
207        color: 'accent',
208        _optionSelectedEnabled: { visibility: 'visible' },
209      },
210      optionLabel: {
211        fontSize: '14px',
212        lineHeight: '20px',
213        fontWeight: '400',
214        color: 'text',
215        _optionSelected: { fontWeight: '600' },
216        _optionDisabled: { color: 'text-disabled' },
217      },
218    },
219    variants: {
220      size: {
221        medium: {
222          field: {
223            height: '40px',
224            borderRadius: '8px',
225            paddingInlineStart: '12px',
226          },
227          button: { width: '32px', height: '32px', borderRadius: '6px' },
228          popover: { borderRadius: '10px' },
229          option: { height: '32px', borderRadius: '6px' },
230        },
231        small: {
232          field: {
233            height: '32px',
234            borderRadius: '6px',
235            paddingInlineStart: '10px',
236          },
237          button: { width: '24px', height: '24px', borderRadius: '4px' },
238          popover: { borderRadius: '8px' },
239          option: { height: '28px', borderRadius: '4px' },
240        },
241      },
242    },
243    defaultVariants: { size: 'medium' },
244  });
245  
246  /**
247   * Custom properties (`--colors-accent` and so on) set in `styles.root` also
248   * apply to the popover, which renders in a portal outside the root.
249   */
250  function pickCustomProperties(style: SystemStyleObject | undefined) {
251    const picked: Record<string, unknown> = {};
252    for (const [key, value] of Object.entries(style ?? {})) {
253      if (key.startsWith('--')) {
254        picked[key] = value;
255      } else if (value && typeof value === 'object') {
256        const nested = pickCustomProperties(value as SystemStyleObject);
257        if (Object.keys(nested).length > 0) picked[key] = nested;
258      }
259    }
260    return picked as SystemStyleObject;
261  }
262  
263  /**
264   * A ComboBox built on React Aria Components, styled with Panda CSS.
265   *
266   * Every part carries a `data-part` attribute, and the root and the popover a
267   * `data-size` attribute.
268   *
269   * Customize it with `styles`: Panda style objects (`css.raw({ ... })`) for the
270   * root and for every part, merged over the defaults. Conditions work as usual,
271   * so one state can be changed (`_hovered: { borderColor: 'brand' }`). Custom
272   * properties in `styles.root` (`'--colors-accent': ...`) re-define a color
273   * token for this ComboBox only, popover included.
274   */
275  export function ComboBox({
276    items,
277    label,
278    placeholder,
279    description,
280    errorMessage,
281    size = 'medium',
282    styles,
283    className,
284    ...props
285  }: ComboBoxProps) {
286    // `styles` comes from the user's own `css.raw()` calls, which Panda extracts
287    // where they are written. Merging them here is meant to be done at runtime.
288    /* eslint-disable @pandacss/no-dynamic-styling */
289    const slots = comboBox.raw({ size });
290    const cls = (slot: Slot) => css(slots[slot], styles?.[slot]);
291    const rootClass = cls('root');
292    const popoverClass = css(
293      slots.popover,
294      pickCustomProperties(styles?.root),
295      styles?.popover,
296    );
297    /* eslint-enable @pandacss/no-dynamic-styling */
298  
299    return (
300      <AriaComboBox
301        {...props}
302        items={items}
303        data-part="root"
304        data-size={size}
305        className={(renderProps) =>
306          cx(
307            rootClass,
308            typeof className === 'function' ? className(renderProps) : className,
309          )
310        }
311      >
312        <Label data-part="label" className={cls('label')}>
313          {label}
314        </Label>
315        <Group data-part="field" className={cls('field')}>
316          <Input
317            data-part="input"
318            className={cls('input')}
319            placeholder={placeholder}
320          />
321          <Button data-part="button" className={cls('button')}>
322            <ChevronIcon data-part="icon" className={cls('icon')} />
323          </Button>
324        </Group>
325        {description && (
326          <Text
327            slot="description"
328            data-part="description"
329            className={cls('description')}
330          >
331            {description}
332          </Text>
333        )}
334        {errorMessage && (
335          <FieldError data-part="error" className={cls('error')}>
336            {errorMessage}
337          </FieldError>
338        )}
339        <Popover
340          data-part="popover"
341          className={popoverClass}
342          data-size={size}
343          offset={4}
344          maxHeight={280}
345        >
346          <ListBox data-part="listbox" className={cls('listbox')}>
347            {(item: ComboBoxItem) => (
348              <ListBoxItem
349                id={item.id}
350                textValue={item.name}
351                data-part="option"
352                className={cls('option')}
353              >
354                <CheckIcon data-part="check" className={cls('check')} />
355                <span data-part="option-label" className={cls('optionLabel')}>
356                  {item.name}
357                </span>
358              </ListBoxItem>
359            )}
360          </ListBox>
361        </Popover>
362      </AriaComboBox>
363    );
364  }
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/panda.config.ts
+++ b/panda.config.ts
@@ -20,11 +20,53 @@
   outdir: 'styled-system',
 
   conditions: {
-    extend: conditions,
+    extend: {
+      ...conditions,
+      // Interaction states, read from the data attributes React Aria sets.
+      // Each weaker state excludes the stronger ones, so states never fight
+      // over the same property: disabled > invalid > focused > hovered.
+      hovered:
+        '&[data-hovered]:not([data-disabled], [data-invalid], [data-focus-within], [data-pressed])',
+      pressing: '&[data-pressed]:not([data-disabled])',
+      focusInside: '&[data-focus-within]:not([data-disabled], [data-invalid])',
+      isInvalid: '&[data-invalid]:not([data-disabled])',
+      invalidFocusInside:
+        '&[data-invalid][data-focus-within]:not([data-disabled])',
+      focused: '&[data-focused]:not([data-disabled])',
+      // State of an ancestor part, for the parts inside it.
+      rootOpen: '[data-part=root][data-open] &',
+      rootDisabled: '[data-part=root][data-disabled] &',
+      optionDisabled: '[data-part=option][data-disabled] &',
+      optionSelected: '[data-part=option][data-selected] &',
+      optionSelectedEnabled:
+        '[data-part=option][data-selected]:not([data-disabled]) &',
+      // Popover animation states.
+      entering: '&[data-entering]',
+      exiting: '&[data-exiting]',
+      placementTop: '&[data-placement=top]',
+    },
   },
 
   theme: {
     extend: {
+      keyframes: {
+        comboBoxIn: {
+          from: { opacity: '0', transform: 'translateY(-4px)' },
+          to: { opacity: '1', transform: 'translateY(0)' },
+        },
+        comboBoxOut: {
+          from: { opacity: '1', transform: 'translateY(0)' },
+          to: { opacity: '0', transform: 'translateY(-4px)' },
+        },
+        comboBoxInTop: {
+          from: { opacity: '0', transform: 'translateY(4px)' },
+          to: { opacity: '1', transform: 'translateY(0)' },
+        },
+        comboBoxOutTop: {
+          from: { opacity: '1', transform: 'translateY(0)' },
+          to: { opacity: '0', transform: 'translateY(4px)' },
+        },
+      },
       semanticTokens: { colors },
     },
   },
```

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -12,6 +12,8 @@
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 
+import { css, cx, sva } from '../styled-system/css';
+import type { SystemStyleObject } from '../styled-system/types';
 import { CheckIcon, ChevronIcon } from './icons';
 
 export interface ComboBoxItem {
@@ -29,13 +31,246 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  styles?: ComboBoxStyles;
 }
 
+const SLOTS = [
+  'root',
+  'label',
+  'field',
+  'input',
+  'button',
+  'icon',
+  'description',
+  'error',
+  'popover',
+  'listbox',
+  'option',
+  'check',
+  'optionLabel',
+] as const;
+
+type Slot = (typeof SLOTS)[number];
+
+/** Panda style objects for the root and for every part, by name. */
+export type ComboBoxStyles = Partial<Record<Slot, SystemStyleObject>>;
+
+const comboBox = sva({
+  slots: SLOTS,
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
+      _rootDisabled: { color: 'text-disabled' },
+    },
+    field: {
+      display: 'flex',
+      alignItems: 'center',
+      gap: '4px',
+      paddingInlineEnd: '4px',
+      borderWidth: '1px',
+      borderStyle: 'solid',
+      borderColor: 'border',
+      backgroundColor: 'field',
+      outlineWidth: '2px',
+      outlineStyle: 'solid',
+      outlineColor: 'transparent',
+      outlineOffset: '0px',
+      transitionProperty: 'border-color, outline-color',
+      transitionDuration: '150ms',
+      transitionTimingFunction: 'ease-out',
+      _motionReduce: { transitionProperty: 'none' },
+      _hovered: { borderColor: 'border-strong' },
+      // Exclusive with `_hovered` (see the conditions in panda.config.ts).
+      // eslint-disable-next-line @pandacss/extraction-diagnostics
+      _focusInside: { borderColor: 'accent', outlineColor: 'focus' },
+      _isInvalid: { borderColor: 'danger' },
+      _invalidFocusInside: {
+        borderColor: 'danger',
+        outlineColor: 'danger-focus',
+      },
+      _disabled: { borderColor: 'border', backgroundColor: 'field-disabled' },
+    },
+    input: {
+      flex: '1',
+      minWidth: '0',
+      height: '100%',
+      padding: '0',
+      border: 'none',
+      outline: 'none',
+      backgroundColor: 'transparent',
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      color: 'text',
+      _placeholder: { color: 'text-soft' },
+      _disabled: {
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
+      outline: 'none',
+      cursor: 'pointer',
+      backgroundColor: 'transparent',
+      transitionProperty: 'background-color',
+      transitionDuration: '150ms',
+      transitionTimingFunction: 'ease-out',
+      _motionReduce: { transitionProperty: 'none' },
+      _hovered: { backgroundColor: 'hover' },
+      _pressing: { backgroundColor: 'pressed' },
+      _disabled: { cursor: 'default' },
+    },
+    icon: {
+      color: 'text-soft',
+      transitionProperty: 'transform',
+      transitionDuration: '150ms',
+      transitionTimingFunction: 'ease-out',
+      _motionReduce: { transitionProperty: 'none' },
+      _rootOpen: { transform: 'rotate(180deg)' },
+      _rootDisabled: { color: 'text-disabled' },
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
+      backgroundColor: 'popover',
+      boxShadow: '0 8px 24px 0 {colors.shadow}',
+      _entering: {
+        animationName: 'comboBoxIn',
+        animationDuration: '150ms',
+        animationTimingFunction: 'ease-out',
+        _placementTop: { animationName: 'comboBoxInTop' },
+        _motionReduce: { animationName: 'none' },
+      },
+      _exiting: {
+        animationName: 'comboBoxOut',
+        animationDuration: '100ms',
+        animationTimingFunction: 'ease-in',
+        animationFillMode: 'forwards',
+        _placementTop: { animationName: 'comboBoxOutTop' },
+        _motionReduce: { animationName: 'none' },
+      },
+    },
+    listbox: {
+      flex: '1',
+      minHeight: '0',
+      overflow: 'auto',
+      outline: 'none',
+    },
+    option: {
+      display: 'flex',
+      alignItems: 'center',
+      gap: '8px',
+      paddingInline: '8px',
+      cursor: 'default',
+      outline: 'none',
+      backgroundColor: 'transparent',
+      _hovered: { backgroundColor: 'hover' },
+      // Same color as `_hovered`, so their order doesn't matter.
+      // eslint-disable-next-line @pandacss/extraction-diagnostics
+      _focused: { backgroundColor: 'hover' },
+    },
+    check: {
+      flexShrink: '0',
+      visibility: 'hidden',
+      color: 'accent',
+      _optionSelectedEnabled: { visibility: 'visible' },
+    },
+    optionLabel: {
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      color: 'text',
+      _optionSelected: { fontWeight: '600' },
+      _optionDisabled: { color: 'text-disabled' },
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
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * Custom properties (`--colors-accent` and so on) set in `styles.root` also
+ * apply to the popover, which renders in a portal outside the root.
+ */
+function pickCustomProperties(style: SystemStyleObject | undefined) {
+  const picked: Record<string, unknown> = {};
+  for (const [key, value] of Object.entries(style ?? {})) {
+    if (key.startsWith('--')) {
+      picked[key] = value;
+    } else if (value && typeof value === 'object') {
+      const nested = pickCustomProperties(value as SystemStyleObject);
+      if (Object.keys(nested).length > 0) picked[key] = nested;
+    }
+  }
+  return picked as SystemStyleObject;
+}
+
+/**
+ * A ComboBox built on React Aria Components, styled with Panda CSS.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * `data-size` attribute.
+ *
+ * Customize it with `styles`: Panda style objects (`css.raw({ ... })`) for the
+ * root and for every part, merged over the defaults. Conditions work as usual,
+ * so one state can be changed (`_hovered: { borderColor: 'brand' }`). Custom
+ * properties in `styles.root` (`'--colors-accent': ...`) re-define a color
+ * token for this ComboBox only, popover included.
  */
 export function ComboBox({
   items,
@@ -44,31 +279,82 @@
   description,
   errorMessage,
   size = 'medium',
+  styles,
+  className,
   ...props
 }: ComboBoxProps) {
+  // `styles` comes from the user's own `css.raw()` calls, which Panda extracts
+  // where they are written. Merging them here is meant to be done at runtime.
+  /* eslint-disable @pandacss/no-dynamic-styling */
+  const slots = comboBox.raw({ size });
+  const cls = (slot: Slot) => css(slots[slot], styles?.[slot]);
+  const rootClass = cls('root');
+  const popoverClass = css(
+    slots.popover,
+    pickCustomProperties(styles?.root),
+    styles?.popover,
+  );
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
+      className={(renderProps) =>
+        cx(
+          rootClass,
+          typeof className === 'function' ? className(renderProps) : className,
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
+        className={popoverClass}
+        data-size={size}
+        offset={4}
+        maxHeight={280}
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
