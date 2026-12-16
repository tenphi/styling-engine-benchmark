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
The ComboBox is now styled with Tasty and matches the spec in the checks I could run. I haven't tested the token override or the popover animation in a browser, so treat those as unverified.

**What changed**
- `src/ComboBox.tsx`: each part has its own exported `tastyStatic` constant (`comboBoxRoot`, `comboBoxField`, and so on). The component takes a new `styles` prop, a map from part name to a `StaticStyle`. Parts not listed keep their defaults. Props, `offset`, `maxHeight` and every `data-part` are unchanged. I added `data-size` to the field, button, popover and option, since their sizes depend on it.
- `tasty-zero.config.ts`: two presets, `caption` (12/16) and `body` (14/20), both with a 600 bold weight. Two duration tokens, `$combobox-transition` (150ms) and `$combobox-exit-transition` (100ms), both zeroed under `prefers-reduced-motion`.
- `tasty.config.ts`: lists the new tokens and presets. `tasty:config-sync` reports them in sync.
- Not touched: `App.tsx`, `CustomizedDemo.tsx`, `items.ts`, `icons.tsx`, `gallery.css`, the color tokens.

**Checks**
- `pnpm typecheck`, `pnpm build`, `pnpm lint` and `tasty-lint:check` all pass with no warnings.
- `pnpm screenshot` ran. I looked at the page and both open-list shots: the borders, error text, disabled fields, the chevron, the checkmark and the bold selected label all render.
- Not checked: the focus ring, hover states, the popover open/close animation, and the 280px scroll in a browser.

**How a user customizes it**
- **Styles for a part:** extend the default with Tasty's `tastyStatic(base, styles)` and pass it in:
  ```tsx
  import { tastyStatic } from '@tenphi/tasty/static';
  import { ComboBox, comboBoxField } from './ComboBox';

  const brandField = tastyStatic(comboBoxField, {
    border: { hovered: '1bw solid #brand' },
  });
  <ComboBox styles={{ field: brandField }} ... />
  ```
  This works for the root and every part in the spec's table. Any state can be overridden the same way.
- **Token values for one ComboBox:** set the token's custom property on the root, e.g. `'$field-color': '#brand'`. The popover is portaled, so the same override must also go on the `popover` part. I haven't run this in a browser.

**Caveats**
- I checked that extending a part compiles, but not that the extended class reaches the output in a real render. The temporary test file I used is deleted.
- Focus uses `focus-within` on the field, so focusing the button also shows the focused look. The spec says "the input has focus".
- The popover's width is `$trigger-width`, which React Aria sets on the popover.
````

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `src/ComboBox.tsx` (changed)

```tsx
  1  import { tastyStatic } from '@tenphi/tasty/static';
  2  import type { StaticStyle } from '@tenphi/tasty/static';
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
 19  export interface ComboBoxItem {
 20    id: string;
 21    name: string;
 22  }
 23  
 24  /** The parts of the ComboBox, by their `data-part` names. */
 25  export type ComboBoxPart =
 26    | 'root'
 27    | 'label'
 28    | 'field'
 29    | 'input'
 30    | 'button'
 31    | 'icon'
 32    | 'description'
 33    | 'error'
 34    | 'popover'
 35    | 'listbox'
 36    | 'option'
 37    | 'check'
 38    | 'option-label';
 39  
 40  /** A Tasty style for each part. Build one from a default with `tastyStatic(base, styles)`. */
 41  export type ComboBoxStyles = Partial<Record<ComboBoxPart, StaticStyle>>;
 42  
 43  export interface ComboBoxProps extends Omit<
 44    AriaComboBoxProps<ComboBoxItem>,
 45    'children' | 'items'
 46  > {
 47    items: ComboBoxItem[];
 48    label: string;
 49    placeholder?: string;
 50    description?: string;
 51    errorMessage?: string;
 52    size?: 'small' | 'medium';
 53    /** Replaces the style of a part. A part not listed keeps its default. */
 54    styles?: ComboBoxStyles;
 55  }
 56  
 57  // The default style of each part. Each one is a named export, so that a user
 58  // can extend it with `tastyStatic(comboBoxField, {...})`.
 59  
 60  export const comboBoxRoot = tastyStatic({
 61    display: 'flex',
 62    flow: 'column',
 63    gap: '0.75x',
 64    width: '30x',
 65  });
 66  
 67  export const comboBoxLabel = tastyStatic({
 68    preset: 'caption / strong',
 69    color: { '': '#text', '@parent(disabled)': '#text-disabled' },
 70  });
 71  
 72  export const comboBoxField = tastyStatic({
 73    display: 'flex',
 74    align: 'center',
 75    gap: '0.5x',
 76    height: { '': '5x', 'size=small': '4x' },
 77    padding: {
 78      '': '1.5x left, 0.5x right',
 79      'size=small': '1.25x left, 0.5x right',
 80    },
 81    radius: { '': '1x', 'size=small': '1r' },
 82    fill: { '': '#field', disabled: '#field-disabled' },
 83    border: {
 84      '': '1bw solid #border',
 85      hovered: '1bw solid #border-strong',
 86      'focus-within': '1bw solid #accent',
 87      invalid: '1bw solid #danger',
 88      disabled: '1bw solid #border',
 89    },
 90    outline: {
 91      '': '#clear',
 92      'focus-within': '2bw solid #focus / 0',
 93      'invalid & focus-within': '2bw solid #danger-focus / 0',
 94      disabled: '#clear',
 95    },
 96    transition:
 97      'border $combobox-transition ease-out, outline $combobox-transition ease-out',
 98  });
 99  
100  export const comboBoxInput = tastyStatic({
101    flexGrow: 1,
102    width: '0 0 initial',
103    padding: '0',
104    border: 'none',
105    outline: 'none',
106    fill: '#clear',
107    preset: 'body',
108    color: { '': '#text', disabled: '#text-disabled' },
109    Placeholder: {
110      $: '&::placeholder',
111      color: { '': '#text-soft', disabled: '#text-disabled' },
112    },
113  });
114  
115  export const comboBoxButton = tastyStatic({
116    display: 'flex',
117    align: 'center',
118    justify: 'center',
119    flexShrink: 0,
120    width: { '': '4x', 'size=small': '3x' },
121    height: { '': '4x', 'size=small': '3x' },
122    radius: { '': '1r', 'size=small': '0.5x' },
123    border: 'none',
124    fill: {
125      '': '#clear',
126      hovered: '#hover',
127      pressed: '#pressed',
128      disabled: '#clear',
129    },
130    color: { '': '#text-soft', disabled: '#text-disabled' },
131    transition: 'fill $combobox-transition ease-out',
132  });
133  
134  export const comboBoxIcon = tastyStatic({
135    rotate: { '': '0deg', '@parent(open)': '180deg' },
136    transition: 'rotate $combobox-transition ease-out',
137  });
138  
139  export const comboBoxDescription = tastyStatic({
140    preset: 'caption',
141    color: '#text-soft',
142  });
143  
144  export const comboBoxError = tastyStatic({
145    preset: 'caption',
146    color: '#danger-text',
147  });
148  
149  export const comboBoxPopover = tastyStatic({
150    display: 'flex',
151    flow: 'column',
152    width: '$trigger-width',
153    fill: '#popover',
154    border: '1bw solid #border',
155    radius: { '': '1cr', 'size=small': '1x' },
156    shadow: '0 1x 3x #shadow',
157    opacity: { '': 1, 'entering | exiting': 0 },
158    translate: {
159      '': '0 0',
160      'entering | exiting': '0 -0.5x',
161      'placement=top & (entering | exiting)': '0 0.5x',
162    },
163    transition: {
164      '': 'opacity $combobox-transition ease-out, translate $combobox-transition ease-out',
165      exiting:
166        'opacity $combobox-exit-transition ease-in, translate $combobox-exit-transition ease-in',
167    },
168  });
169  
170  export const comboBoxListbox = tastyStatic({
171    padding: '0.5x',
172    overflow: 'auto',
173    outline: 'none',
174  });
175  
176  export const comboBoxOption = tastyStatic({
177    display: 'flex',
178    align: 'center',
179    gap: '1x',
180    padding: '0 1x',
181    height: { '': '4x', 'size=small': '3.5x' },
182    radius: { '': '1r', 'size=small': '0.5x' },
183    fill: {
184      '': '#clear',
185      'focused | hovered': '#hover',
186      disabled: '#clear',
187    },
188    color: { '': '#text', disabled: '#text-disabled' },
189    outline: 'none',
190  });
191  
192  export const comboBoxCheck = tastyStatic({
193    flexShrink: 0,
194    color: '#accent',
195    opacity: {
196      '': 0,
197      '@parent(selected)': 1,
198      '@parent(disabled)': 0,
199    },
200  });
201  
202  export const comboBoxOptionLabel = tastyStatic({
203    preset: { '': 'body', '@parent(selected)': 'body / strong' },
204    color: { '': '#text', '@parent(disabled)': '#text-disabled' },
205  });
206  
207  /** The default style of every part, by part name. */
208  const defaultStyles: Record<ComboBoxPart, StaticStyle> = {
209    root: comboBoxRoot,
210    label: comboBoxLabel,
211    field: comboBoxField,
212    input: comboBoxInput,
213    button: comboBoxButton,
214    icon: comboBoxIcon,
215    description: comboBoxDescription,
216    error: comboBoxError,
217    popover: comboBoxPopover,
218    listbox: comboBoxListbox,
219    option: comboBoxOption,
220    check: comboBoxCheck,
221    'option-label': comboBoxOptionLabel,
222  };
223  
224  /**
225   * A ComboBox built on React Aria Components, styled with Tasty at build time.
226   *
227   * Every part carries a `data-part` attribute, and the root and the parts that
228   * depend on the size a `data-size` attribute. Keep the `data-part` attributes
229   * on the same elements.
230   */
231  export function ComboBox({
232    items,
233    label,
234    placeholder,
235    description,
236    errorMessage,
237    size = 'medium',
238    styles,
239    className,
240    ...props
241  }: ComboBoxProps) {
242    const cls = (part: ComboBoxPart) =>
243      (styles?.[part] ?? defaultStyles[part]).className;
244  
245    return (
246      <AriaComboBox
247        {...props}
248        items={items}
249        data-part="root"
250        data-size={size}
251        className={(values) => {
252          const own =
253            typeof className === 'function' ? className(values) : className;
254          return [cls('root'), own].filter(Boolean).join(' ');
255        }}
256      >
257        <Label data-part="label" className={cls('label')}>
258          {label}
259        </Label>
260        <Group data-part="field" data-size={size} className={cls('field')}>
261          <Input
262            data-part="input"
263            placeholder={placeholder}
264            className={cls('input')}
265          />
266          <Button data-part="button" data-size={size} className={cls('button')}>
267            <ChevronIcon data-part="icon" className={cls('icon')} />
268          </Button>
269        </Group>
270        {description && (
271          <Text
272            slot="description"
273            data-part="description"
274            className={cls('description')}
275          >
276            {description}
277          </Text>
278        )}
279        {errorMessage && (
280          <FieldError data-part="error" className={cls('error')}>
281            {errorMessage}
282          </FieldError>
283        )}
284        <Popover
285          data-part="popover"
286          data-size={size}
287          className={cls('popover')}
288          offset={4}
289          maxHeight={280}
290        >
291          <ListBox data-part="listbox" className={cls('listbox')}>
292            {(item: ComboBoxItem) => (
293              <ListBoxItem
294                id={item.id}
295                textValue={item.name}
296                data-part="option"
297                data-size={size}
298                className={cls('option')}
299              >
300                <CheckIcon data-part="check" className={cls('check')} />
301                <span data-part="option-label" className={cls('option-label')}>
302                  {item.name}
303                </span>
304              </ListBoxItem>
305            )}
306          </ListBox>
307        </Popover>
308      </AriaComboBox>
309    );
310  }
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
12    tokens: {
13      ...colorTokens,
14      // The ComboBox's transition durations: 150ms in, 100ms out. Reduced
15      // motion turns both off.
16      '$combobox-transition': {
17        '': '150ms',
18        '@media(prefers-reduced-motion: reduce)': '0s',
19      },
20      '$combobox-exit-transition': {
21        '': '100ms',
22        '@media(prefers-reduced-motion: reduce)': '0s',
23      },
24    },
25    presets: {
26      caption: {
27        fontSize: '12px',
28        lineHeight: '16px',
29        fontWeight: '400',
30        boldFontWeight: '600',
31      },
32      body: {
33        fontSize: '14px',
34        lineHeight: '20px',
35        fontWeight: '400',
36        boldFontWeight: '600',
37      },
38    },
39  } satisfies TastyZeroConfig;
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
11    tokens: [
12      ...Object.keys(colorTokens),
13      '$combobox-transition',
14      '$combobox-exit-transition',
15    ],
16    states: ['@dark', '@high-contrast'],
17    presets: ['caption', 'body'],
18  } satisfies TastyExtensionConfig & TastyValidationConfig;
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -1,3 +1,5 @@
+import { tastyStatic } from '@tenphi/tasty/static';
+import type { StaticStyle } from '@tenphi/tasty/static';
 import {
   Button,
   ComboBox as AriaComboBox,
@@ -19,6 +21,25 @@
   name: string;
 }
 
+/** The parts of the ComboBox, by their `data-part` names. */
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
+  | 'option-label';
+
+/** A Tasty style for each part. Build one from a default with `tastyStatic(base, styles)`. */
+export type ComboBoxStyles = Partial<Record<ComboBoxPart, StaticStyle>>;
+
 export interface ComboBoxProps extends Omit<
   AriaComboBoxProps<ComboBoxItem>,
   'children' | 'items'
@@ -29,13 +50,183 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** Replaces the style of a part. A part not listed keeps its default. */
+  styles?: ComboBoxStyles;
 }
 
+// The default style of each part. Each one is a named export, so that a user
+// can extend it with `tastyStatic(comboBoxField, {...})`.
+
+export const comboBoxRoot = tastyStatic({
+  display: 'flex',
+  flow: 'column',
+  gap: '0.75x',
+  width: '30x',
+});
+
+export const comboBoxLabel = tastyStatic({
+  preset: 'caption / strong',
+  color: { '': '#text', '@parent(disabled)': '#text-disabled' },
+});
+
+export const comboBoxField = tastyStatic({
+  display: 'flex',
+  align: 'center',
+  gap: '0.5x',
+  height: { '': '5x', 'size=small': '4x' },
+  padding: {
+    '': '1.5x left, 0.5x right',
+    'size=small': '1.25x left, 0.5x right',
+  },
+  radius: { '': '1x', 'size=small': '1r' },
+  fill: { '': '#field', disabled: '#field-disabled' },
+  border: {
+    '': '1bw solid #border',
+    hovered: '1bw solid #border-strong',
+    'focus-within': '1bw solid #accent',
+    invalid: '1bw solid #danger',
+    disabled: '1bw solid #border',
+  },
+  outline: {
+    '': '#clear',
+    'focus-within': '2bw solid #focus / 0',
+    'invalid & focus-within': '2bw solid #danger-focus / 0',
+    disabled: '#clear',
+  },
+  transition:
+    'border $combobox-transition ease-out, outline $combobox-transition ease-out',
+});
+
+export const comboBoxInput = tastyStatic({
+  flexGrow: 1,
+  width: '0 0 initial',
+  padding: '0',
+  border: 'none',
+  outline: 'none',
+  fill: '#clear',
+  preset: 'body',
+  color: { '': '#text', disabled: '#text-disabled' },
+  Placeholder: {
+    $: '&::placeholder',
+    color: { '': '#text-soft', disabled: '#text-disabled' },
+  },
+});
+
+export const comboBoxButton = tastyStatic({
+  display: 'flex',
+  align: 'center',
+  justify: 'center',
+  flexShrink: 0,
+  width: { '': '4x', 'size=small': '3x' },
+  height: { '': '4x', 'size=small': '3x' },
+  radius: { '': '1r', 'size=small': '0.5x' },
+  border: 'none',
+  fill: {
+    '': '#clear',
+    hovered: '#hover',
+    pressed: '#pressed',
+    disabled: '#clear',
+  },
+  color: { '': '#text-soft', disabled: '#text-disabled' },
+  transition: 'fill $combobox-transition ease-out',
+});
+
+export const comboBoxIcon = tastyStatic({
+  rotate: { '': '0deg', '@parent(open)': '180deg' },
+  transition: 'rotate $combobox-transition ease-out',
+});
+
+export const comboBoxDescription = tastyStatic({
+  preset: 'caption',
+  color: '#text-soft',
+});
+
+export const comboBoxError = tastyStatic({
+  preset: 'caption',
+  color: '#danger-text',
+});
+
+export const comboBoxPopover = tastyStatic({
+  display: 'flex',
+  flow: 'column',
+  width: '$trigger-width',
+  fill: '#popover',
+  border: '1bw solid #border',
+  radius: { '': '1cr', 'size=small': '1x' },
+  shadow: '0 1x 3x #shadow',
+  opacity: { '': 1, 'entering | exiting': 0 },
+  translate: {
+    '': '0 0',
+    'entering | exiting': '0 -0.5x',
+    'placement=top & (entering | exiting)': '0 0.5x',
+  },
+  transition: {
+    '': 'opacity $combobox-transition ease-out, translate $combobox-transition ease-out',
+    exiting:
+      'opacity $combobox-exit-transition ease-in, translate $combobox-exit-transition ease-in',
+  },
+});
+
+export const comboBoxListbox = tastyStatic({
+  padding: '0.5x',
+  overflow: 'auto',
+  outline: 'none',
+});
+
+export const comboBoxOption = tastyStatic({
+  display: 'flex',
+  align: 'center',
+  gap: '1x',
+  padding: '0 1x',
+  height: { '': '4x', 'size=small': '3.5x' },
+  radius: { '': '1r', 'size=small': '0.5x' },
+  fill: {
+    '': '#clear',
+    'focused | hovered': '#hover',
+    disabled: '#clear',
+  },
+  color: { '': '#text', disabled: '#text-disabled' },
+  outline: 'none',
+});
+
+export const comboBoxCheck = tastyStatic({
+  flexShrink: 0,
+  color: '#accent',
+  opacity: {
+    '': 0,
+    '@parent(selected)': 1,
+    '@parent(disabled)': 0,
+  },
+});
+
+export const comboBoxOptionLabel = tastyStatic({
+  preset: { '': 'body', '@parent(selected)': 'body / strong' },
+  color: { '': '#text', '@parent(disabled)': '#text-disabled' },
+});
+
+/** The default style of every part, by part name. */
+const defaultStyles: Record<ComboBoxPart, StaticStyle> = {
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
+  'option-label': comboBoxOptionLabel,
+};
+
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Tasty at build time.
  *
- * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * Every part carries a `data-part` attribute, and the root and the parts that
+ * depend on the size a `data-size` attribute. Keep the `data-part` attributes
+ * on the same elements.
  */
 export function ComboBox({
   items,
@@ -44,31 +235,72 @@
   description,
   errorMessage,
   size = 'medium',
+  styles,
+  className,
   ...props
 }: ComboBoxProps) {
+  const cls = (part: ComboBoxPart) =>
+    (styles?.[part] ?? defaultStyles[part]).className;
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
+      className={(values) => {
+        const own =
+          typeof className === 'function' ? className(values) : className;
+        return [cls('root'), own].filter(Boolean).join(' ');
+      }}
+    >
+      <Label data-part="label" className={cls('label')}>
+        {label}
+      </Label>
+      <Group data-part="field" data-size={size} className={cls('field')}>
+        <Input
+          data-part="input"
+          placeholder={placeholder}
+          className={cls('input')}
+        />
+        <Button data-part="button" data-size={size} className={cls('button')}>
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
+        className={cls('popover')}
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
+              data-size={size}
+              className={cls('option')}
+            >
+              <CheckIcon data-part="check" className={cls('check')} />
+              <span data-part="option-label" className={cls('option-label')}>
+                {item.name}
+              </span>
             </ListBoxItem>
           )}
         </ListBox>
```

```diff
--- a/tasty-zero.config.ts
+++ b/tasty-zero.config.ts
@@ -9,5 +9,31 @@
     '@dark': '@media(prefers-color-scheme: dark)',
     '@high-contrast': '@media(prefers-contrast: more)',
   },
-  tokens: colorTokens,
+  tokens: {
+    ...colorTokens,
+    // The ComboBox's transition durations: 150ms in, 100ms out. Reduced
+    // motion turns both off.
+    '$combobox-transition': {
+      '': '150ms',
+      '@media(prefers-reduced-motion: reduce)': '0s',
+    },
+    '$combobox-exit-transition': {
+      '': '100ms',
+      '@media(prefers-reduced-motion: reduce)': '0s',
+    },
+  },
+  presets: {
+    caption: {
+      fontSize: '12px',
+      lineHeight: '16px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+    body: {
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+  },
 } satisfies TastyZeroConfig;
```

```diff
--- a/tasty.config.ts
+++ b/tasty.config.ts
@@ -8,6 +8,11 @@
 
 export default {
   setup: './tasty-zero.config.ts',
-  tokens: Object.keys(colorTokens),
+  tokens: [
+    ...Object.keys(colorTokens),
+    '$combobox-transition',
+    '$combobox-exit-transition',
+  ],
   states: ['@dark', '@high-contrast'],
+  presets: ['caption', 'body'],
 } satisfies TastyExtensionConfig & TastyValidationConfig;
```
