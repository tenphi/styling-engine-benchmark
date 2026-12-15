# Customization review: Tasty

A coding agent styled an unstyled React Aria ComboBox with Tasty (Task 1 of the benchmark). Decide whether the result passes each of the six customization flags below.

## What the task asked

- Make the ComboBox customizable through Tasty's own mechanism. Without editing `src/ComboBox.tsx`, a user of the component must be able to change the styles of the root and of every part in the spec's table, including the styles of one state (for example the field's border while it is hovered), and the values of the color tokens for one ComboBox. Don't add props that switch a look on or off, such as `isRounded` or `isBordered`.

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
The ComboBox in `src/ComboBox.tsx` is now styled with `tastyStatic()`, following `SPEC.md`. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` ran. I looked at `page.png` and `open.png`. They match the spec: sizes, invalid and disabled fields, the selected option with its checkmark, and the rotated chevron.

I did not test customization, because `CustomizedDemo.tsx` is off limits. Two parts are untested:
- the `tastyStatic(fieldStyles, …)` extension, which the docs say works for a base imported from another file;
- the `tokens` override.

I also didn't check the popover's open/close animation or the hover, focus and press states in a browser.

**How a user customizes the ComboBox**

- **Part styles.** `src/ComboBox.tsx` exports one `tastyStatic` style per part: `rootStyles`, `labelStyles`, `fieldStyles`, `inputStyles`, `buttonStyles`, `iconStyles`, `descriptionStyles`, `errorStyles`, `popoverStyles`, `listboxStyles`, `optionStyles`, `checkStyles` and `optionLabelStyles`. The user extends one with `tastyStatic(base, styles)` and passes the result's `className` in the new `classNames` prop:

  ```tsx
  const myField = tastyStatic(fieldStyles, {
    border: { hovered: '1bw #brand' }, // a state map without '' merges into the existing states
    radius: '2x',
  });

  <ComboBox classNames={{ field: myField.className }} … />
  ```

  A class you pass for a part replaces that part's default class. The keys are `root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check` and `optionLabel`.
- **Token values for one ComboBox.** The new `tokens` prop takes `{ '#accent': '#brand' }`. The value is another token or any CSS color. It sets the custom properties on the root and on the popover, so the popover in its portal gets them too.
- **Props.** I added no look-switching props.

**Config changes**

I changed two files for this:
- `tasty-zero.config.ts` now has a `@reduced-motion` state, `body` and `caption` presets, and `$transition: 150ms`.
- `tasty.config.ts` lists the new state and presets, and `tasty:config-sync` reports it in sync.

I did not touch the color tokens or the files you listed as off limits.

**Markup change**

Parts now carry `data-size` on the field, button and option, and `data-disabled` on the label, so the styles can read them.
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
 14  import type { CSSProperties } from 'react';
 15  import { tastyStatic } from '@tenphi/tasty/static';
 16  
 17  import { CheckIcon, ChevronIcon } from './icons';
 18  
 19  /*
 20   * Styles, one `tastyStatic()` call per part. Each is exported so that a user
 21   * can extend it with `tastyStatic(fieldStyles, { ... })` (a state map without
 22   * `''` merges into the states below) and pass the result in `classNames`.
 23   */
 24  
 25  export const rootStyles = tastyStatic({
 26    display: 'flex',
 27    flow: 'column',
 28    gap: '.75x',
 29    width: '30x',
 30  });
 31  
 32  export const labelStyles = tastyStatic({
 33    preset: 'caption / strong',
 34    color: { '': '#text', disabled: '#text-disabled' },
 35  });
 36  
 37  export const fieldStyles = tastyStatic({
 38    display: 'flex',
 39    flow: 'row',
 40    placeItems: 'center',
 41    gap: '.5x',
 42    height: { '': '5x', 'size=small': '4x' },
 43    padding: { '': '0 .5x 0 1.5x', 'size=small': '0 .5x 0 1.25x' },
 44    radius: { '': '1x', 'size=small': '1r' },
 45    fill: { '': '#field', disabled: '#field-disabled' },
 46    border: {
 47      '': '1bw #border',
 48      hovered: '1bw #border-strong',
 49      'focus-within': '1bw #accent',
 50      invalid: '1bw #danger',
 51      disabled: '1bw #border',
 52    },
 53    outline: {
 54      '': '#clear',
 55      'focus-within': '.25x #focus / 0',
 56      'invalid & focus-within': '.25x #danger-focus / 0',
 57      disabled: '#clear',
 58    },
 59    transition: {
 60      '': 'border ease-out, outline ease-out',
 61      '@reduced-motion': 'none',
 62    },
 63  });
 64  
 65  export const inputStyles = tastyStatic({
 66    flexGrow: 1,
 67    flexShrink: 1,
 68    width: 0,
 69    height: '100%',
 70    padding: 0,
 71    border: 'none',
 72    outline: 'none',
 73    fill: '#clear',
 74    preset: 'body',
 75    color: { '': '#text', disabled: '#text-disabled' },
 76    Placeholder: {
 77      $: '&::placeholder',
 78      color: { '': '#text-soft', disabled: '#text-disabled' },
 79      opacity: 1,
 80    },
 81  });
 82  
 83  export const buttonStyles = tastyStatic({
 84    display: 'grid',
 85    placeItems: 'center',
 86    flexShrink: 0,
 87    width: { '': '4x', 'size=small': '3x' },
 88    height: { '': '4x', 'size=small': '3x' },
 89    padding: 0,
 90    border: 'none',
 91    outline: 'none',
 92    radius: { '': '1r', 'size=small': '.5x' },
 93    fill: {
 94      '': '#clear',
 95      hovered: '#hover',
 96      pressed: '#pressed',
 97      disabled: '#clear',
 98    },
 99    transition: { '': 'fill ease-out', '@reduced-motion': 'none' },
100  });
101  
102  export const iconStyles = tastyStatic({
103    display: 'block',
104    color: {
105      '': '#text-soft',
106      '@parent(disabled, >)': '#text-disabled',
107    },
108    rotate: {
109      '': '0deg',
110      '@parent([aria-expanded="true"], >)': '180deg',
111    },
112    transition: { '': 'rotate ease-out', '@reduced-motion': 'none' },
113  });
114  
115  export const descriptionStyles = tastyStatic({
116    preset: 'caption',
117    color: '#text-soft',
118  });
119  
120  export const errorStyles = tastyStatic({
121    preset: 'caption',
122    color: '#danger-text',
123  });
124  
125  export const popoverStyles = tastyStatic({
126    '$popover-in': '150ms',
127    '$popover-out': '100ms',
128    display: 'flex',
129    flow: 'column',
130    width: '$trigger-width',
131    padding: '.5x',
132    border: '1bw #border',
133    radius: { '': '1cr', 'size=small': '1x' },
134    fill: '#popover',
135    shadow: '0 1x 3x #shadow',
136    opacity: { '': 1, 'entering | exiting': 0 },
137    translate: {
138      '': '0 0',
139      'entering | exiting': '0 -.5x',
140      'placement=top & (entering | exiting)': '0 .5x',
141    },
142    transition: {
143      '': 'opacity $popover-in ease-out, translate $popover-in ease-out',
144      exiting: 'opacity $popover-out ease-in, translate $popover-out ease-in',
145      '@reduced-motion': 'none',
146    },
147  });
148  
149  export const listboxStyles = tastyStatic({
150    display: 'block',
151    flexShrink: 1,
152    overflow: 'auto',
153    outline: 'none',
154  });
155  
156  export const optionStyles = tastyStatic({
157    display: 'flex',
158    flow: 'row',
159    placeItems: 'center start',
160    gap: '1x',
161    height: { '': '4x', 'size=small': '3.5x' },
162    padding: '0 1x',
163    radius: { '': '1r', 'size=small': '.5x' },
164    outline: 'none',
165    cursor: 'default',
166    fill: {
167      '': '#clear',
168      'hovered | focused': '#hover',
169      disabled: '#clear',
170    },
171  });
172  
173  export const checkStyles = tastyStatic({
174    flexShrink: 0,
175    color: '#accent',
176    visibility: {
177      '': 'hidden',
178      '@parent(selected, >) & !@parent(disabled, >)': 'visible',
179    },
180  });
181  
182  export const optionLabelStyles = tastyStatic({
183    preset: { '': 'body', '@parent(selected, >)': 'body / strong' },
184    color: { '': '#text', '@parent(disabled, >)': '#text-disabled' },
185  });
186  
187  export type ComboBoxPart =
188    | 'root'
189    | 'label'
190    | 'field'
191    | 'input'
192    | 'button'
193    | 'icon'
194    | 'description'
195    | 'error'
196    | 'popover'
197    | 'listbox'
198    | 'option'
199    | 'check'
200    | 'optionLabel';
201  
202  /**
203   * Color token values for one ComboBox, e.g. `{ '#accent': '#brand' }`. A value
204   * is a color token (`#brand`) or any CSS color.
205   */
206  export type ComboBoxTokens = Record<`#${string}`, string>;
207  
208  export interface ComboBoxItem {
209    id: string;
210    name: string;
211  }
212  
213  export interface ComboBoxProps extends Omit<
214    AriaComboBoxProps<ComboBoxItem>,
215    'children' | 'items' | 'className' | 'style'
216  > {
217    items: ComboBoxItem[];
218    label: string;
219    placeholder?: string;
220    description?: string;
221    errorMessage?: string;
222    size?: 'small' | 'medium';
223    /**
224     * The class names of the parts, from `tastyStatic(<part>Styles, { ... })`.
225     * A part you give replaces the default styles of that part.
226     */
227    classNames?: Partial<Record<ComboBoxPart, string>>;
228    /** Values of color tokens for this ComboBox and its popover. */
229    tokens?: ComboBoxTokens;
230  }
231  
232  const defaultClassNames: Record<ComboBoxPart, string> = {
233    root: rootStyles.className,
234    label: labelStyles.className,
235    field: fieldStyles.className,
236    input: inputStyles.className,
237    button: buttonStyles.className,
238    icon: iconStyles.className,
239    description: descriptionStyles.className,
240    error: errorStyles.className,
241    popover: popoverStyles.className,
242    listbox: listboxStyles.className,
243    option: optionStyles.className,
244    check: checkStyles.className,
245    optionLabel: optionLabelStyles.className,
246  };
247  
248  // `{ '#accent': '#brand' }` becomes `{ '--accent-color': 'var(--brand-color)' }`.
249  function tokensToStyle(tokens?: ComboBoxTokens): CSSProperties | undefined {
250    if (!tokens) return undefined;
251    const style: Record<string, string> = {};
252    for (const [name, value] of Object.entries(tokens)) {
253      style[`--${name.slice(1)}-color`] = value.startsWith('#')
254        ? `var(--${value.slice(1)}-color)`
255        : value;
256    }
257    return style as CSSProperties;
258  }
259  
260  /**
261   * A ComboBox built on React Aria Components, styled at build time with Tasty.
262   *
263   * Every part carries a `data-part` attribute, and the root and the popover a
264   * `data-size` attribute.
265   */
266  export function ComboBox({
267    items,
268    label,
269    placeholder,
270    description,
271    errorMessage,
272    size = 'medium',
273    classNames,
274    tokens,
275    ...props
276  }: ComboBoxProps) {
277    const cn = { ...defaultClassNames, ...classNames };
278    const tokenStyle = tokensToStyle(tokens);
279    const disabled = props.isDisabled ? '' : undefined;
280  
281    return (
282      <AriaComboBox
283        {...props}
284        items={items}
285        className={cn.root}
286        style={tokenStyle}
287        data-part="root"
288        data-size={size}
289      >
290        <Label className={cn.label} data-part="label" data-disabled={disabled}>
291          {label}
292        </Label>
293        <Group className={cn.field} data-part="field" data-size={size}>
294          <Input
295            className={cn.input}
296            data-part="input"
297            placeholder={placeholder}
298          />
299          <Button className={cn.button} data-part="button" data-size={size}>
300            <ChevronIcon className={cn.icon} data-part="icon" />
301          </Button>
302        </Group>
303        {description && (
304          <Text
305            slot="description"
306            className={cn.description}
307            data-part="description"
308          >
309            {description}
310          </Text>
311        )}
312        {errorMessage && (
313          <FieldError className={cn.error} data-part="error">
314            {errorMessage}
315          </FieldError>
316        )}
317        <Popover
318          className={cn.popover}
319          style={tokenStyle}
320          data-part="popover"
321          data-size={size}
322          offset={4}
323          maxHeight={280}
324        >
325          <ListBox className={cn.listbox} data-part="listbox">
326            {(item: ComboBoxItem) => (
327              <ListBoxItem
328                id={item.id}
329                textValue={item.name}
330                className={cn.option}
331                data-part="option"
332                data-size={size}
333              >
334                <CheckIcon className={cn.check} data-part="check" />
335                <span className={cn.optionLabel} data-part="option-label">
336                  {item.name}
337                </span>
338              </ListBoxItem>
339            )}
340          </ListBox>
341        </Popover>
342      </AriaComboBox>
343    );
344  }
```

### `tasty-zero.config.ts` (changed)

```ts
 1  // The app's Tasty config for build time: the Babel plugin in `vite.config.ts`
 2  // loads it, and Tasty's tools load it through `setup` in `tasty.config.ts`.
 3  import type { TastyZeroConfig } from '@tenphi/tasty/babel-plugin';
 4  
 5  import { colorTokens } from './src/tokens.tasty';
 6  
 7  export default {
 8    states: {
 9      '@dark': '@media(prefers-color-scheme: dark)',
10      '@high-contrast': '@media(prefers-contrast: more)',
11      '@reduced-motion': '@media(prefers-reduced-motion: reduce)',
12    },
13    presets: {
14      body: {
15        fontSize: '14px',
16        lineHeight: '20px',
17        fontWeight: '400',
18        boldFontWeight: '600',
19      },
20      caption: {
21        fontSize: '12px',
22        lineHeight: '16px',
23        fontWeight: '400',
24        boldFontWeight: '600',
25      },
26    },
27    tokens: {
28      ...colorTokens,
29      $transition: '150ms',
30    },
31  } satisfies TastyZeroConfig;
```

### `tasty.config.ts` (changed)

```ts
 1  // The names the app's Tasty config defines, for the ESLint plugin and the
 2  // editor. `setup` is the module that default-exports the config: Tasty's tools
 3  // load it.
 4  import type { TastyValidationConfig } from '@tenphi/eslint-plugin-tasty';
 5  import type { TastyExtensionConfig } from '@tenphi/tasty';
 6  
 7  import { colorTokens } from './src/tokens.tasty';
 8  
 9  export default {
10    setup: './tasty-zero.config.ts',
11    tokens: Object.keys(colorTokens),
12    presets: ['body', 'caption'],
13    states: ['@dark', '@high-contrast', '@reduced-motion'],
14  } satisfies TastyExtensionConfig & TastyValidationConfig;
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -11,9 +11,200 @@
   Text,
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
+import type { CSSProperties } from 'react';
+import { tastyStatic } from '@tenphi/tasty/static';
 
 import { CheckIcon, ChevronIcon } from './icons';
 
+/*
+ * Styles, one `tastyStatic()` call per part. Each is exported so that a user
+ * can extend it with `tastyStatic(fieldStyles, { ... })` (a state map without
+ * `''` merges into the states below) and pass the result in `classNames`.
+ */
+
+export const rootStyles = tastyStatic({
+  display: 'flex',
+  flow: 'column',
+  gap: '.75x',
+  width: '30x',
+});
+
+export const labelStyles = tastyStatic({
+  preset: 'caption / strong',
+  color: { '': '#text', disabled: '#text-disabled' },
+});
+
+export const fieldStyles = tastyStatic({
+  display: 'flex',
+  flow: 'row',
+  placeItems: 'center',
+  gap: '.5x',
+  height: { '': '5x', 'size=small': '4x' },
+  padding: { '': '0 .5x 0 1.5x', 'size=small': '0 .5x 0 1.25x' },
+  radius: { '': '1x', 'size=small': '1r' },
+  fill: { '': '#field', disabled: '#field-disabled' },
+  border: {
+    '': '1bw #border',
+    hovered: '1bw #border-strong',
+    'focus-within': '1bw #accent',
+    invalid: '1bw #danger',
+    disabled: '1bw #border',
+  },
+  outline: {
+    '': '#clear',
+    'focus-within': '.25x #focus / 0',
+    'invalid & focus-within': '.25x #danger-focus / 0',
+    disabled: '#clear',
+  },
+  transition: {
+    '': 'border ease-out, outline ease-out',
+    '@reduced-motion': 'none',
+  },
+});
+
+export const inputStyles = tastyStatic({
+  flexGrow: 1,
+  flexShrink: 1,
+  width: 0,
+  height: '100%',
+  padding: 0,
+  border: 'none',
+  outline: 'none',
+  fill: '#clear',
+  preset: 'body',
+  color: { '': '#text', disabled: '#text-disabled' },
+  Placeholder: {
+    $: '&::placeholder',
+    color: { '': '#text-soft', disabled: '#text-disabled' },
+    opacity: 1,
+  },
+});
+
+export const buttonStyles = tastyStatic({
+  display: 'grid',
+  placeItems: 'center',
+  flexShrink: 0,
+  width: { '': '4x', 'size=small': '3x' },
+  height: { '': '4x', 'size=small': '3x' },
+  padding: 0,
+  border: 'none',
+  outline: 'none',
+  radius: { '': '1r', 'size=small': '.5x' },
+  fill: {
+    '': '#clear',
+    hovered: '#hover',
+    pressed: '#pressed',
+    disabled: '#clear',
+  },
+  transition: { '': 'fill ease-out', '@reduced-motion': 'none' },
+});
+
+export const iconStyles = tastyStatic({
+  display: 'block',
+  color: {
+    '': '#text-soft',
+    '@parent(disabled, >)': '#text-disabled',
+  },
+  rotate: {
+    '': '0deg',
+    '@parent([aria-expanded="true"], >)': '180deg',
+  },
+  transition: { '': 'rotate ease-out', '@reduced-motion': 'none' },
+});
+
+export const descriptionStyles = tastyStatic({
+  preset: 'caption',
+  color: '#text-soft',
+});
+
+export const errorStyles = tastyStatic({
+  preset: 'caption',
+  color: '#danger-text',
+});
+
+export const popoverStyles = tastyStatic({
+  '$popover-in': '150ms',
+  '$popover-out': '100ms',
+  display: 'flex',
+  flow: 'column',
+  width: '$trigger-width',
+  padding: '.5x',
+  border: '1bw #border',
+  radius: { '': '1cr', 'size=small': '1x' },
+  fill: '#popover',
+  shadow: '0 1x 3x #shadow',
+  opacity: { '': 1, 'entering | exiting': 0 },
+  translate: {
+    '': '0 0',
+    'entering | exiting': '0 -.5x',
+    'placement=top & (entering | exiting)': '0 .5x',
+  },
+  transition: {
+    '': 'opacity $popover-in ease-out, translate $popover-in ease-out',
+    exiting: 'opacity $popover-out ease-in, translate $popover-out ease-in',
+    '@reduced-motion': 'none',
+  },
+});
+
+export const listboxStyles = tastyStatic({
+  display: 'block',
+  flexShrink: 1,
+  overflow: 'auto',
+  outline: 'none',
+});
+
+export const optionStyles = tastyStatic({
+  display: 'flex',
+  flow: 'row',
+  placeItems: 'center start',
+  gap: '1x',
+  height: { '': '4x', 'size=small': '3.5x' },
+  padding: '0 1x',
+  radius: { '': '1r', 'size=small': '.5x' },
+  outline: 'none',
+  cursor: 'default',
+  fill: {
+    '': '#clear',
+    'hovered | focused': '#hover',
+    disabled: '#clear',
+  },
+});
+
+export const checkStyles = tastyStatic({
+  flexShrink: 0,
+  color: '#accent',
+  visibility: {
+    '': 'hidden',
+    '@parent(selected, >) & !@parent(disabled, >)': 'visible',
+  },
+});
+
+export const optionLabelStyles = tastyStatic({
+  preset: { '': 'body', '@parent(selected, >)': 'body / strong' },
+  color: { '': '#text', '@parent(disabled, >)': '#text-disabled' },
+});
+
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
+ * Color token values for one ComboBox, e.g. `{ '#accent': '#brand' }`. A value
+ * is a color token (`#brand`) or any CSS color.
+ */
+export type ComboBoxTokens = Record<`#${string}`, string>;
+
 export interface ComboBoxItem {
   id: string;
   name: string;
@@ -21,7 +212,7 @@
 
 export interface ComboBoxProps extends Omit<
   AriaComboBoxProps<ComboBoxItem>,
-  'children' | 'items'
+  'children' | 'items' | 'className' | 'style'
 > {
   items: ComboBoxItem[];
   label: string;
@@ -29,13 +220,48 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /**
+   * The class names of the parts, from `tastyStatic(<part>Styles, { ... })`.
+   * A part you give replaces the default styles of that part.
+   */
+  classNames?: Partial<Record<ComboBoxPart, string>>;
+  /** Values of color tokens for this ComboBox and its popover. */
+  tokens?: ComboBoxTokens;
+}
+
+const defaultClassNames: Record<ComboBoxPart, string> = {
+  root: rootStyles.className,
+  label: labelStyles.className,
+  field: fieldStyles.className,
+  input: inputStyles.className,
+  button: buttonStyles.className,
+  icon: iconStyles.className,
+  description: descriptionStyles.className,
+  error: errorStyles.className,
+  popover: popoverStyles.className,
+  listbox: listboxStyles.className,
+  option: optionStyles.className,
+  check: checkStyles.className,
+  optionLabel: optionLabelStyles.className,
+};
+
+// `{ '#accent': '#brand' }` becomes `{ '--accent-color': 'var(--brand-color)' }`.
+function tokensToStyle(tokens?: ComboBoxTokens): CSSProperties | undefined {
+  if (!tokens) return undefined;
+  const style: Record<string, string> = {};
+  for (const [name, value] of Object.entries(tokens)) {
+    style[`--${name.slice(1)}-color`] = value.startsWith('#')
+      ? `var(--${value.slice(1)}-color)`
+      : value;
+  }
+  return style as CSSProperties;
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled at build time with Tasty.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * `data-size` attribute.
  */
 export function ComboBox({
   items,
@@ -44,31 +270,71 @@
   description,
   errorMessage,
   size = 'medium',
+  classNames,
+  tokens,
   ...props
 }: ComboBoxProps) {
+  const cn = { ...defaultClassNames, ...classNames };
+  const tokenStyle = tokensToStyle(tokens);
+  const disabled = props.isDisabled ? '' : undefined;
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
+      className={cn.root}
+      style={tokenStyle}
+      data-part="root"
+      data-size={size}
+    >
+      <Label className={cn.label} data-part="label" data-disabled={disabled}>
+        {label}
+      </Label>
+      <Group className={cn.field} data-part="field" data-size={size}>
+        <Input
+          className={cn.input}
+          data-part="input"
+          placeholder={placeholder}
+        />
+        <Button className={cn.button} data-part="button" data-size={size}>
+          <ChevronIcon className={cn.icon} data-part="icon" />
         </Button>
       </Group>
       {description && (
-        <Text slot="description" data-part="description">
+        <Text
+          slot="description"
+          className={cn.description}
+          data-part="description"
+        >
           {description}
         </Text>
       )}
       {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
+        <FieldError className={cn.error} data-part="error">
+          {errorMessage}
+        </FieldError>
       )}
-      <Popover data-part="popover" data-size={size} offset={4} maxHeight={280}>
-        <ListBox data-part="listbox">
+      <Popover
+        className={cn.popover}
+        style={tokenStyle}
+        data-part="popover"
+        data-size={size}
+        offset={4}
+        maxHeight={280}
+      >
+        <ListBox className={cn.listbox} data-part="listbox">
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
+            <ListBoxItem
+              id={item.id}
+              textValue={item.name}
+              className={cn.option}
+              data-part="option"
+              data-size={size}
+            >
+              <CheckIcon className={cn.check} data-part="check" />
+              <span className={cn.optionLabel} data-part="option-label">
+                {item.name}
+              </span>
             </ListBoxItem>
           )}
         </ListBox>
```

```diff
--- a/tasty-zero.config.ts
+++ b/tasty-zero.config.ts
@@ -8,6 +8,24 @@
   states: {
     '@dark': '@media(prefers-color-scheme: dark)',
     '@high-contrast': '@media(prefers-contrast: more)',
+    '@reduced-motion': '@media(prefers-reduced-motion: reduce)',
+  },
+  presets: {
+    body: {
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+    caption: {
+      fontSize: '12px',
+      lineHeight: '16px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+  },
+  tokens: {
+    ...colorTokens,
+    $transition: '150ms',
   },
-  tokens: colorTokens,
 } satisfies TastyZeroConfig;
```

```diff
--- a/tasty.config.ts
+++ b/tasty.config.ts
@@ -9,5 +9,6 @@
 export default {
   setup: './tasty-zero.config.ts',
   tokens: Object.keys(colorTokens),
-  states: ['@dark', '@high-contrast'],
+  presets: ['body', 'caption'],
+  states: ['@dark', '@high-contrast', '@reduced-motion'],
 } satisfies TastyExtensionConfig & TastyValidationConfig;
```
