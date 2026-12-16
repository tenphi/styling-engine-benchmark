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
The ComboBox is now styled with Tasty build-time styles. `pnpm typecheck`, `pnpm lint`, `pnpm build` and `pnpm screenshot` all pass, and the gallery screenshot shows the field, button and chevron laid out inside the border. I haven't verified hover, focus, pressed or the open/close animation by eye, and I haven't tested a user-side customization end to end.

**How a user customizes the ComboBox** (without editing `src/ComboBox.tsx`):

- **Restyle a part or the root:** each part is exported as a Tasty static style (`comboBoxRoot`, `comboBoxField`, `comboBoxOption`, and so on). Extend one with `tastyStatic(base, styles)` in your own file and pass it through the `styles` prop:
  ```tsx
  import { tastyStatic } from '@tenphi/tasty/static';
  import { ComboBox, comboBoxField } from './ComboBox';

  <ComboBox styles={{ field: tastyStatic(comboBoxField, {
    border: { hovered: '1bw #accent' },   // one state
  }) }} />
  ```
  Only the parts you name change; the rest keep their styles.
- **Change color tokens for one ComboBox:** pass `styles.tokens`, e.g. `tastyStatic(comboBoxTokens, { '#accent': '#brand' })`. It applies to the root and to the popover, because the popover is portaled and wouldn't inherit the root's tokens.

**What changed:**
- `src/ComboBox.tsx`: each part is a `tastyStatic` class with its sizes, states, transitions and reduced-motion handling from SPEC.md. Colors use only TOKENS.md tokens. Added `data-size` to the field, input, button and option so the small size can be styled. The `offset`, `maxHeight`, `data-part` attributes and behavior are unchanged.
- `tasty-zero.config.ts`: added four text presets (`combobox-label`, `combobox-caption`, `combobox-text`, `combobox-text-bold`), because the config had none and the spec's 12/14px type needs them. `tasty:config-sync` reports in sync.
- Not touched: `App.tsx`, `CustomizedDemo.tsx`, `items.ts`, `icons.tsx`, `gallery.css`, and the color tokens.

**Choices to review:**
- The field's focus ring follows the input with `:has(input:focus)`, not `focus-within`, so focusing the button alone doesn't draw the ring.
- Reduced motion sets the transition durations to 0ms, rather than removing the transition declarations.
- The 2px focus ring and the 1px border use `bw` units; the 8px/4px/6px sizes use `x` and `r` units, so no raw px values appear in the styles.
````

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `src/ComboBox.tsx` (changed)

```tsx
  1  import type { StaticStyle } from '@tenphi/tasty/static';
  2  import { tastyStatic } from '@tenphi/tasty/static';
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
 18  
 19  /*
 20   * The styles are Tasty build-time styles (`tastyStatic`): the Babel plugin in
 21   * `vite.config.ts` turns each one into a class name and writes its CSS into
 22   * `src/tasty.css`.
 23   *
 24   * Each part is exported, so a user can extend it from another file:
 25   *
 26   *   import { tastyStatic } from '@tenphi/tasty/static';
 27   *   import { ComboBox, comboBoxField } from './ComboBox';
 28   *
 29   *   <ComboBox styles={{ field: tastyStatic(comboBoxField, {
 30   *     border: { hovered: '1bw #accent' },
 31   *   }) }} />
 32   *
 33   * `styles` replaces the parts it names; the others keep their own styles.
 34   * `tokens` sets the color tokens of one ComboBox: it applies to the root and
 35   * to the popover, which is portaled and can't inherit them.
 36   */
 37  
 38  export const comboBoxTokens = tastyStatic({});
 39  
 40  export const comboBoxRoot = tastyStatic({
 41    display: 'flex',
 42    flow: 'column',
 43    gap: '.75x',
 44    width: '30x',
 45  });
 46  
 47  export const comboBoxLabel = tastyStatic({
 48    preset: 'combobox-label',
 49    color: { '': '#text', '@parent(disabled, >)': '#text-disabled' },
 50  });
 51  
 52  export const comboBoxField = tastyStatic({
 53    '@reduced': '@media(prefers-reduced-motion: reduce)',
 54    '$border-transition': { '': '150ms', '@reduced': '0ms' },
 55    '$outline-transition': { '': '150ms', '@reduced': '0ms' },
 56    display: 'flex',
 57    align: 'center',
 58    gap: '.5x',
 59    padding: '.5x right',
 60    height: { '': '5x', 'size=small': '4x' },
 61    radius: { '': '1x', 'size=small': '1r' },
 62    fill: { '': '#field', disabled: '#field-disabled' },
 63    border: {
 64      '': '1bw #border',
 65      hovered: '1bw #border-strong',
 66      ':has(input:focus)': '1bw #accent',
 67      invalid: '1bw #danger',
 68      disabled: '1bw #border',
 69    },
 70    outline: {
 71      '': 0,
 72      ':has(input:focus)': '2bw #focus',
 73      'invalid & :has(input:focus)': '2bw #danger-focus',
 74    },
 75    transition: 'border ease-out, outline ease-out',
 76  });
 77  
 78  export const comboBoxInput = tastyStatic({
 79    preset: 'combobox-text',
 80    flexGrow: 1,
 81    width: 0,
 82    padding: { '': '1.5x left', 'size=small': '1.25x left' },
 83    color: { '': '#text', disabled: '#text-disabled' },
 84    fill: '#clear',
 85    border: 0,
 86    outline: 0,
 87    Placeholder: {
 88      $: '&::placeholder',
 89      color: { '': '#text-soft', disabled: '#text-disabled' },
 90    },
 91  });
 92  
 93  export const comboBoxButton = tastyStatic({
 94    '@reduced': '@media(prefers-reduced-motion: reduce)',
 95    '$fill-transition': { '': '150ms', '@reduced': '0ms' },
 96    place: 'center',
 97    flexShrink: 0,
 98    width: { '': '4x', 'size=small': '3x' },
 99    height: { '': '4x', 'size=small': '3x' },
100    radius: { '': '1r', 'size=small': '.5x' },
101    border: 0,
102    fill: {
103      '': '#clear',
104      hovered: '#hover',
105      pressed: '#pressed',
106      disabled: '#clear',
107    },
108    transition: 'fill ease-out',
109  });
110  
111  export const comboBoxIcon = tastyStatic({
112    '@reduced': '@media(prefers-reduced-motion: reduce)',
113    '$rotate-transition': { '': '150ms', '@reduced': '0ms' },
114    color: { '': '#text-soft', '@parent(disabled, >)': '#text-disabled' },
115    rotate: { '': '0deg', '@parent([aria-expanded="true"], >)': '180deg' },
116    transition: 'rotate ease-out',
117  });
118  
119  export const comboBoxDescription = tastyStatic({
120    preset: 'combobox-caption',
121    color: '#text-soft',
122  });
123  
124  export const comboBoxError = tastyStatic({
125    preset: 'combobox-caption',
126    color: '#danger-text',
127  });
128  
129  export const comboBoxPopover = tastyStatic({
130    '@reduced': '@media(prefers-reduced-motion: reduce)',
131    '$opacity-transition': { '': '150ms', exiting: '100ms', '@reduced': '0ms' },
132    '$translate-transition': {
133      '': '150ms',
134      exiting: '100ms',
135      '@reduced': '0ms',
136    },
137    width: '$trigger-width',
138    fill: '#popover',
139    border: true,
140    radius: { '': '1cr', 'size=small': '1x' },
141    shadow: '0 1x 3x #shadow',
142    padding: '.5x',
143    overflow: 'auto',
144    opacity: { '': '1', 'entering | exiting': '0' },
145    translate: {
146      '': '0',
147      'entering | exiting': '0 -.5x',
148      'placement=top & (entering | exiting)': '0 .5x',
149    },
150    transition: {
151      '': 'opacity ease-out, translate ease-out',
152      exiting: 'opacity ease-in, translate ease-in',
153    },
154  });
155  
156  export const comboBoxListbox = tastyStatic({
157    display: 'flex',
158    flow: 'column',
159  });
160  
161  export const comboBoxOption = tastyStatic({
162    display: 'flex',
163    align: 'center',
164    gap: '1x',
165    padding: '1x left',
166    height: { '': '4x', 'size=small': '3.5x' },
167    radius: { '': '1r', 'size=small': '.5x' },
168    fill: {
169      '': '#clear',
170      'focused | hovered': '#hover',
171      disabled: '#clear',
172    },
173  });
174  
175  export const comboBoxCheck = tastyStatic({
176    flexShrink: 0,
177    color: '#accent',
178    opacity: {
179      '': 0,
180      '@parent(selected, >)': 1,
181      '@parent(disabled, >)': 0,
182    },
183  });
184  
185  export const comboBoxOptionLabel = tastyStatic({
186    preset: {
187      '': 'combobox-text',
188      '@parent(selected, >)': 'combobox-text-bold',
189    },
190    color: { '': '#text', '@parent(disabled, >)': '#text-disabled' },
191  });
192  
193  /** The parts of a ComboBox, each one a Tasty class. */
194  export interface ComboBoxStyles {
195    /** Color tokens of this ComboBox: applied to the root and the popover. */
196    tokens: StaticStyle;
197    root: StaticStyle;
198    label: StaticStyle;
199    field: StaticStyle;
200    input: StaticStyle;
201    button: StaticStyle;
202    icon: StaticStyle;
203    description: StaticStyle;
204    error: StaticStyle;
205    popover: StaticStyle;
206    listbox: StaticStyle;
207    option: StaticStyle;
208    check: StaticStyle;
209    optionLabel: StaticStyle;
210  }
211  
212  export const comboBoxStyles: ComboBoxStyles = {
213    tokens: comboBoxTokens,
214    root: comboBoxRoot,
215    label: comboBoxLabel,
216    field: comboBoxField,
217    input: comboBoxInput,
218    button: comboBoxButton,
219    icon: comboBoxIcon,
220    description: comboBoxDescription,
221    error: comboBoxError,
222    popover: comboBoxPopover,
223    listbox: comboBoxListbox,
224    option: comboBoxOption,
225    check: comboBoxCheck,
226    optionLabel: comboBoxOptionLabel,
227  };
228  
229  export interface ComboBoxItem {
230    id: string;
231    name: string;
232  }
233  
234  export interface ComboBoxProps extends Omit<
235    AriaComboBoxProps<ComboBoxItem>,
236    'children' | 'items'
237  > {
238    items: ComboBoxItem[];
239    label: string;
240    placeholder?: string;
241    description?: string;
242    errorMessage?: string;
243    size?: 'small' | 'medium';
244    /** Replaces the styles of the parts it names. */
245    styles?: Partial<ComboBoxStyles>;
246  }
247  
248  function classes(...names: Array<string | undefined>): string {
249    return names.filter(Boolean).join(' ');
250  }
251  
252  /**
253   * A ComboBox built on React Aria Components and styled with Tasty.
254   *
255   * Every part carries a `data-part` attribute, and the root and the popover a
256   * `data-size` attribute. Keep the `data-part` attributes on the same elements.
257   */
258  export function ComboBox({
259    items,
260    label,
261    placeholder,
262    description,
263    errorMessage,
264    size = 'medium',
265    styles,
266    ...props
267  }: ComboBoxProps) {
268    const parts = Object.fromEntries(
269      Object.entries(comboBoxStyles).map(([name, style]) => [
270        name,
271        styles?.[name as keyof ComboBoxStyles] ?? style,
272      ]),
273    ) as ComboBoxStyles;
274  
275    return (
276      <AriaComboBox
277        {...props}
278        items={items}
279        data-part="root"
280        data-size={size}
281        className={(values) =>
282          classes(
283            parts.tokens.className,
284            parts.root.className,
285            typeof props.className === 'function'
286              ? props.className(values)
287              : props.className,
288          )
289        }
290      >
291        <Label data-part="label" className={parts.label.className}>
292          {label}
293        </Label>
294        <Group
295          data-part="field"
296          data-size={size}
297          className={parts.field.className}
298        >
299          <Input
300            data-part="input"
301            data-size={size}
302            className={parts.input.className}
303            placeholder={placeholder}
304          />
305          <Button
306            data-part="button"
307            data-size={size}
308            className={parts.button.className}
309          >
310            <ChevronIcon data-part="icon" className={parts.icon.className} />
311          </Button>
312        </Group>
313        {description && (
314          <Text
315            slot="description"
316            data-part="description"
317            className={parts.description.className}
318          >
319            {description}
320          </Text>
321        )}
322        {errorMessage && (
323          <FieldError data-part="error" className={parts.error.className}>
324            {errorMessage}
325          </FieldError>
326        )}
327        <Popover
328          data-part="popover"
329          data-size={size}
330          offset={4}
331          maxHeight={280}
332          className={classes(
333            parts.tokens.className,
334            parts.popover.className,
335          )}
336        >
337          <ListBox data-part="listbox" className={parts.listbox.className}>
338            {(item: ComboBoxItem) => (
339              <ListBoxItem
340                id={item.id}
341                textValue={item.name}
342                data-part="option"
343                data-size={size}
344                className={parts.option.className}
345              >
346                <CheckIcon
347                  data-part="check"
348                  className={parts.check.className}
349                />
350                <span
351                  data-part="option-label"
352                  className={parts.optionLabel.className}
353                >
354                  {item.name}
355                </span>
356              </ListBoxItem>
357            )}
358          </ListBox>
359        </Popover>
360      </AriaComboBox>
361    );
362  }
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
11    },
12    tokens: colorTokens,
13    // The ComboBox's type scale (SPEC.md): a preset per size and weight.
14    presets: {
15      'combobox-label': {
16        fontSize: '12px',
17        lineHeight: '16px',
18        fontWeight: '600',
19      },
20      'combobox-caption': {
21        fontSize: '12px',
22        lineHeight: '16px',
23        fontWeight: '400',
24      },
25      'combobox-text': {
26        fontSize: '14px',
27        lineHeight: '20px',
28        fontWeight: '400',
29      },
30      'combobox-text-bold': {
31        fontSize: '14px',
32        lineHeight: '20px',
33        fontWeight: '600',
34      },
35    },
36  } satisfies TastyZeroConfig;
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -1,3 +1,5 @@
+import type { StaticStyle } from '@tenphi/tasty/static';
+import { tastyStatic } from '@tenphi/tasty/static';
 import {
   Button,
   ComboBox as AriaComboBox,
@@ -14,6 +16,216 @@
 
 import { CheckIcon, ChevronIcon } from './icons';
 
+/*
+ * The styles are Tasty build-time styles (`tastyStatic`): the Babel plugin in
+ * `vite.config.ts` turns each one into a class name and writes its CSS into
+ * `src/tasty.css`.
+ *
+ * Each part is exported, so a user can extend it from another file:
+ *
+ *   import { tastyStatic } from '@tenphi/tasty/static';
+ *   import { ComboBox, comboBoxField } from './ComboBox';
+ *
+ *   <ComboBox styles={{ field: tastyStatic(comboBoxField, {
+ *     border: { hovered: '1bw #accent' },
+ *   }) }} />
+ *
+ * `styles` replaces the parts it names; the others keep their own styles.
+ * `tokens` sets the color tokens of one ComboBox: it applies to the root and
+ * to the popover, which is portaled and can't inherit them.
+ */
+
+export const comboBoxTokens = tastyStatic({});
+
+export const comboBoxRoot = tastyStatic({
+  display: 'flex',
+  flow: 'column',
+  gap: '.75x',
+  width: '30x',
+});
+
+export const comboBoxLabel = tastyStatic({
+  preset: 'combobox-label',
+  color: { '': '#text', '@parent(disabled, >)': '#text-disabled' },
+});
+
+export const comboBoxField = tastyStatic({
+  '@reduced': '@media(prefers-reduced-motion: reduce)',
+  '$border-transition': { '': '150ms', '@reduced': '0ms' },
+  '$outline-transition': { '': '150ms', '@reduced': '0ms' },
+  display: 'flex',
+  align: 'center',
+  gap: '.5x',
+  padding: '.5x right',
+  height: { '': '5x', 'size=small': '4x' },
+  radius: { '': '1x', 'size=small': '1r' },
+  fill: { '': '#field', disabled: '#field-disabled' },
+  border: {
+    '': '1bw #border',
+    hovered: '1bw #border-strong',
+    ':has(input:focus)': '1bw #accent',
+    invalid: '1bw #danger',
+    disabled: '1bw #border',
+  },
+  outline: {
+    '': 0,
+    ':has(input:focus)': '2bw #focus',
+    'invalid & :has(input:focus)': '2bw #danger-focus',
+  },
+  transition: 'border ease-out, outline ease-out',
+});
+
+export const comboBoxInput = tastyStatic({
+  preset: 'combobox-text',
+  flexGrow: 1,
+  width: 0,
+  padding: { '': '1.5x left', 'size=small': '1.25x left' },
+  color: { '': '#text', disabled: '#text-disabled' },
+  fill: '#clear',
+  border: 0,
+  outline: 0,
+  Placeholder: {
+    $: '&::placeholder',
+    color: { '': '#text-soft', disabled: '#text-disabled' },
+  },
+});
+
+export const comboBoxButton = tastyStatic({
+  '@reduced': '@media(prefers-reduced-motion: reduce)',
+  '$fill-transition': { '': '150ms', '@reduced': '0ms' },
+  place: 'center',
+  flexShrink: 0,
+  width: { '': '4x', 'size=small': '3x' },
+  height: { '': '4x', 'size=small': '3x' },
+  radius: { '': '1r', 'size=small': '.5x' },
+  border: 0,
+  fill: {
+    '': '#clear',
+    hovered: '#hover',
+    pressed: '#pressed',
+    disabled: '#clear',
+  },
+  transition: 'fill ease-out',
+});
+
+export const comboBoxIcon = tastyStatic({
+  '@reduced': '@media(prefers-reduced-motion: reduce)',
+  '$rotate-transition': { '': '150ms', '@reduced': '0ms' },
+  color: { '': '#text-soft', '@parent(disabled, >)': '#text-disabled' },
+  rotate: { '': '0deg', '@parent([aria-expanded="true"], >)': '180deg' },
+  transition: 'rotate ease-out',
+});
+
+export const comboBoxDescription = tastyStatic({
+  preset: 'combobox-caption',
+  color: '#text-soft',
+});
+
+export const comboBoxError = tastyStatic({
+  preset: 'combobox-caption',
+  color: '#danger-text',
+});
+
+export const comboBoxPopover = tastyStatic({
+  '@reduced': '@media(prefers-reduced-motion: reduce)',
+  '$opacity-transition': { '': '150ms', exiting: '100ms', '@reduced': '0ms' },
+  '$translate-transition': {
+    '': '150ms',
+    exiting: '100ms',
+    '@reduced': '0ms',
+  },
+  width: '$trigger-width',
+  fill: '#popover',
+  border: true,
+  radius: { '': '1cr', 'size=small': '1x' },
+  shadow: '0 1x 3x #shadow',
+  padding: '.5x',
+  overflow: 'auto',
+  opacity: { '': '1', 'entering | exiting': '0' },
+  translate: {
+    '': '0',
+    'entering | exiting': '0 -.5x',
+    'placement=top & (entering | exiting)': '0 .5x',
+  },
+  transition: {
+    '': 'opacity ease-out, translate ease-out',
+    exiting: 'opacity ease-in, translate ease-in',
+  },
+});
+
+export const comboBoxListbox = tastyStatic({
+  display: 'flex',
+  flow: 'column',
+});
+
+export const comboBoxOption = tastyStatic({
+  display: 'flex',
+  align: 'center',
+  gap: '1x',
+  padding: '1x left',
+  height: { '': '4x', 'size=small': '3.5x' },
+  radius: { '': '1r', 'size=small': '.5x' },
+  fill: {
+    '': '#clear',
+    'focused | hovered': '#hover',
+    disabled: '#clear',
+  },
+});
+
+export const comboBoxCheck = tastyStatic({
+  flexShrink: 0,
+  color: '#accent',
+  opacity: {
+    '': 0,
+    '@parent(selected, >)': 1,
+    '@parent(disabled, >)': 0,
+  },
+});
+
+export const comboBoxOptionLabel = tastyStatic({
+  preset: {
+    '': 'combobox-text',
+    '@parent(selected, >)': 'combobox-text-bold',
+  },
+  color: { '': '#text', '@parent(disabled, >)': '#text-disabled' },
+});
+
+/** The parts of a ComboBox, each one a Tasty class. */
+export interface ComboBoxStyles {
+  /** Color tokens of this ComboBox: applied to the root and the popover. */
+  tokens: StaticStyle;
+  root: StaticStyle;
+  label: StaticStyle;
+  field: StaticStyle;
+  input: StaticStyle;
+  button: StaticStyle;
+  icon: StaticStyle;
+  description: StaticStyle;
+  error: StaticStyle;
+  popover: StaticStyle;
+  listbox: StaticStyle;
+  option: StaticStyle;
+  check: StaticStyle;
+  optionLabel: StaticStyle;
+}
+
+export const comboBoxStyles: ComboBoxStyles = {
+  tokens: comboBoxTokens,
+  root: comboBoxRoot,
+  label: comboBoxLabel,
+  field: comboBoxField,
+  input: comboBoxInput,
+  button: comboBoxButton,
+  icon: comboBoxIcon,
+  description: comboBoxDescription,
+  error: comboBoxError,
+  popover: comboBoxPopover,
+  listbox: comboBoxListbox,
+  option: comboBoxOption,
+  check: comboBoxCheck,
+  optionLabel: comboBoxOptionLabel,
+};
+
 export interface ComboBoxItem {
   id: string;
   name: string;
@@ -29,10 +241,16 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** Replaces the styles of the parts it names. */
+  styles?: Partial<ComboBoxStyles>;
+}
+
+function classes(...names: Array<string | undefined>): string {
+  return names.filter(Boolean).join(' ');
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components and styled with Tasty.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
  * `data-size` attribute. Keep the `data-part` attributes on the same elements.
@@ -44,31 +262,97 @@
   description,
   errorMessage,
   size = 'medium',
+  styles,
   ...props
 }: ComboBoxProps) {
+  const parts = Object.fromEntries(
+    Object.entries(comboBoxStyles).map(([name, style]) => [
+      name,
+      styles?.[name as keyof ComboBoxStyles] ?? style,
+    ]),
+  ) as ComboBoxStyles;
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
+        classes(
+          parts.tokens.className,
+          parts.root.className,
+          typeof props.className === 'function'
+            ? props.className(values)
+            : props.className,
+        )
+      }
+    >
+      <Label data-part="label" className={parts.label.className}>
+        {label}
+      </Label>
+      <Group
+        data-part="field"
+        data-size={size}
+        className={parts.field.className}
+      >
+        <Input
+          data-part="input"
+          data-size={size}
+          className={parts.input.className}
+          placeholder={placeholder}
+        />
+        <Button
+          data-part="button"
+          data-size={size}
+          className={parts.button.className}
+        >
+          <ChevronIcon data-part="icon" className={parts.icon.className} />
         </Button>
       </Group>
       {description && (
-        <Text slot="description" data-part="description">
+        <Text
+          slot="description"
+          data-part="description"
+          className={parts.description.className}
+        >
           {description}
         </Text>
       )}
       {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
+        <FieldError data-part="error" className={parts.error.className}>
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
+        className={classes(
+          parts.tokens.className,
+          parts.popover.className,
+        )}
+      >
+        <ListBox data-part="listbox" className={parts.listbox.className}>
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
+            <ListBoxItem
+              id={item.id}
+              textValue={item.name}
+              data-part="option"
+              data-size={size}
+              className={parts.option.className}
+            >
+              <CheckIcon
+                data-part="check"
+                className={parts.check.className}
+              />
+              <span
+                data-part="option-label"
+                className={parts.optionLabel.className}
+              >
+                {item.name}
+              </span>
             </ListBoxItem>
           )}
         </ListBox>
```

```diff
--- a/tasty-zero.config.ts
+++ b/tasty-zero.config.ts
@@ -10,4 +10,27 @@
     '@high-contrast': '@media(prefers-contrast: more)',
   },
   tokens: colorTokens,
+  // The ComboBox's type scale (SPEC.md): a preset per size and weight.
+  presets: {
+    'combobox-label': {
+      fontSize: '12px',
+      lineHeight: '16px',
+      fontWeight: '600',
+    },
+    'combobox-caption': {
+      fontSize: '12px',
+      lineHeight: '16px',
+      fontWeight: '400',
+    },
+    'combobox-text': {
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+    },
+    'combobox-text-bold': {
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '600',
+    },
+  },
 } satisfies TastyZeroConfig;
```
