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
The ComboBox is styled to `SPEC.md` with build-time `tastyStatic()` styles in `src/ComboBox.tsx`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass. I looked at `page.png` and `open.png` and they match the spec visually. I did not test hover, press, or the open and close animation, and I did not look at `open-custom.png`.

To type the text I added three typography presets (`default`, `caption`, `body`) to `tasty-zero.config.ts` and listed them in `tasty.config.ts`. No color tokens changed.

**How a user customizes it**

Each part has its own exported style, and `ComboBox` takes a `classNames` prop. The styles are `comboBoxRoot`, `comboBoxLabel`, `comboBoxField`, `comboBoxInput`, `comboBoxButton`, `comboBoxIcon`, `comboBoxDescription`, `comboBoxError`, `comboBoxPopover`, `comboBoxListbox`, `comboBoxOption`, `comboBoxCheck` and `comboBoxOptionLabel`. A user extends one with `tastyStatic(base, styles)` and passes its `className` for that part:

```tsx
const field = tastyStatic(comboBoxField, { border: { hovered: '1bw solid #brand' } });
<ComboBox classNames={{ field: field.className }} … />
```

- **One state:** a state map without a `''` key merges into the part's existing states. The example above changes only the hovered border.
- **Color tokens for one ComboBox:** `tastyStatic({ '#accent': '#brand' })` produces a class that sets the token. Pass it as `classNames.tokens`. It goes on both the root and the popover, because the popover renders in a portal outside the root.
- **Base must be a plain name:** the Babel plugin only accepts a plain imported name as the base, not a member like `comboBoxParts.field`. That is why each part style is exported on its own.
- **Not run in the app:** I checked the field and token overrides only by building a temporary file, which I then removed. The build emitted the merged hover-border rule and the token rule, and the demos in `src/CustomizedDemo.tsx` are untouched.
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
 14  import { tastyStatic } from '@tenphi/tasty/static';
 15  
 16  import { CheckIcon, ChevronIcon } from './icons';
 17  
 18  export const comboBoxRoot = tastyStatic({
 19    display: 'flex',
 20    flow: 'column',
 21    gap: '.75x',
 22    width: '30x',
 23  });
 24  
 25  export const comboBoxLabel = tastyStatic({
 26    preset: 'caption / strong',
 27    color: { '': '#text', '@parent(disabled)': '#text-disabled' },
 28  });
 29  
 30  export const comboBoxField = tastyStatic({
 31    $transition: '150ms',
 32    '@reduced': '@media(prefers-reduced-motion: reduce)',
 33    display: 'flex',
 34    flow: 'row',
 35    placeItems: 'center stretch',
 36    gap: '.5x',
 37    boxSizing: 'border-box',
 38    height: { '': '5x', '@parent(size=small)': '4x' },
 39    padding: { '': '0 .5x 0 1.5x', '@parent(size=small)': '0 .5x 0 1.25x' },
 40    radius: { '': '1x', '@parent(size=small)': '1r' },
 41    fill: { '': '#field', disabled: '#field-disabled' },
 42    border: {
 43      '': '1bw solid #border',
 44      hovered: '1bw solid #border-strong',
 45      'focus-within': '1bw solid #accent',
 46      invalid: '1bw solid #danger',
 47      disabled: '1bw solid #border',
 48    },
 49    /* eslint-disable tasty/consistent-token-usage -- the ring is 2px wide */
 50    outline: {
 51      '': 'none',
 52      'focus-within': '2px solid #focus / 0',
 53      'invalid & focus-within': '2px solid #danger-focus / 0',
 54      disabled: 'none',
 55    },
 56    /* eslint-enable tasty/consistent-token-usage */
 57    transition: {
 58      '': 'border ease-out, outline ease-out',
 59      '@reduced': 'none',
 60    },
 61  });
 62  
 63  export const comboBoxInput = tastyStatic({
 64    flexGrow: 1,
 65    flexShrink: 1,
 66    flexBasis: 0,
 67    width: 'min 0',
 68    padding: '0',
 69    margin: '0',
 70    border: 'none',
 71    outline: 'none',
 72    fill: '#clear',
 73    preset: 'body',
 74    color: { '': '#text', disabled: '#text-disabled' },
 75    '&::placeholder': {
 76      color: { '': '#text-soft', '@parent(disabled)': '#text-disabled' },
 77    },
 78  });
 79  
 80  export const comboBoxButton = tastyStatic({
 81    $transition: '150ms',
 82    '@reduced': '@media(prefers-reduced-motion: reduce)',
 83    display: 'flex',
 84    placeContent: 'center',
 85    placeItems: 'center',
 86    flexShrink: 0,
 87    boxSizing: 'border-box',
 88    width: { '': '4x', '@parent(size=small)': '3x' },
 89    height: { '': '4x', '@parent(size=small)': '3x' },
 90    padding: '0',
 91    margin: '0',
 92    border: 'none',
 93    radius: { '': '1r', '@parent(size=small)': '.5x' },
 94    cursor: 'pointer',
 95    fill: {
 96      '': '#clear',
 97      hovered: '#hover',
 98      pressed: '#pressed',
 99      disabled: '#clear',
100    },
101    color: { '': '#text-soft', disabled: '#text-disabled' },
102    transition: { '': 'fill ease-out', '@reduced': 'none' },
103  });
104  
105  export const comboBoxIcon = tastyStatic({
106    $transition: '150ms',
107    '@reduced': '@media(prefers-reduced-motion: reduce)',
108    display: 'block',
109    flexShrink: 0,
110    color: { '': '#text-soft', '@parent(disabled)': '#text-disabled' },
111    rotate: { '': '0deg', '@parent(open)': '180deg' },
112    transition: { '': 'rotate ease-out', '@reduced': 'none' },
113  });
114  
115  export const comboBoxDescription = tastyStatic({
116    preset: 'caption',
117    color: '#text-soft',
118  });
119  
120  export const comboBoxError = tastyStatic({
121    preset: 'caption',
122    color: '#danger-text',
123  });
124  
125  export const comboBoxPopover = tastyStatic({
126    $enter: '150ms',
127    $exit: '100ms',
128    '@reduced': '@media(prefers-reduced-motion: reduce)',
129    boxSizing: 'border-box',
130    width: '$trigger-width',
131    padding: '.5x',
132    overflow: 'auto',
133    border: '1bw solid #border',
134    radius: { '': '1cr', 'size=small': '1x' },
135    fill: '#popover',
136    shadow: '0 1x 3x #shadow',
137    opacity: { '': '1', 'entering | exiting': '0' },
138    translate: {
139      '': '0 0',
140      'entering | exiting': '0 -.5x',
141      'placement=top & (entering | exiting)': '0 .5x',
142    },
143    transition: {
144      '': 'opacity $enter ease-out, translate $enter ease-out',
145      exiting: 'opacity $exit ease-in, translate $exit ease-in',
146      '@reduced': 'none',
147    },
148  });
149  
150  export const comboBoxListbox = tastyStatic({
151    display: 'block',
152    outline: 'none',
153  });
154  
155  export const comboBoxOption = tastyStatic({
156    display: 'flex',
157    placeItems: 'center stretch',
158    gap: '1x',
159    boxSizing: 'border-box',
160    height: { '': '4x', '@parent(size=small)': '3.5x' },
161    padding: '0 1x',
162    radius: { '': '1r', '@parent(size=small)': '.5x' },
163    cursor: 'default',
164    outline: 'none',
165    fill: {
166      '': '#clear',
167      'hovered | focused': '#hover',
168      disabled: '#clear',
169    },
170  });
171  
172  export const comboBoxCheck = tastyStatic({
173    flexShrink: 0,
174    color: '#accent',
175    opacity: {
176      '': '0',
177      '@parent(selected, >)': '1',
178      '@parent(disabled, >)': '0',
179    },
180  });
181  
182  export const comboBoxOptionLabel = tastyStatic({
183    preset: { '': 'body', '@parent(selected, >)': 'body / strong' },
184    color: { '': '#text', '@parent(disabled, >)': '#text-disabled' },
185  });
186  
187  /**
188   * The styles of every part, built at build time. They are exported so that a
189   * user can extend one and pass the result back in `classNames`:
190   *
191   *   const field = tastyStatic(comboBoxField, {
192   *     border: { hovered: '1bw #brand' },
193   *   });
194   *   <ComboBox classNames={{ field: field.className }} />
195   *
196   * A state map without `''` merges into the part's states.
197   */
198  export const comboBoxParts = {
199    root: comboBoxRoot,
200    label: comboBoxLabel,
201    field: comboBoxField,
202    input: comboBoxInput,
203    button: comboBoxButton,
204    icon: comboBoxIcon,
205    description: comboBoxDescription,
206    error: comboBoxError,
207    popover: comboBoxPopover,
208    listbox: comboBoxListbox,
209    option: comboBoxOption,
210    check: comboBoxCheck,
211    optionLabel: comboBoxOptionLabel,
212  };
213  
214  export interface ComboBoxItem {
215    id: string;
216    name: string;
217  }
218  
219  /**
220   * The class names that replace the styles of a part: pass the `className` of
221   * a `tastyStatic()` call that extends `comboBoxParts[part]`. `tokens` holds
222   * color token values for this ComboBox: it goes on the root and on the
223   * popover, which renders outside the root.
224   */
225  export type ComboBoxClassNames = Partial<
226    Record<keyof typeof comboBoxParts | 'tokens', string>
227  >;
228  
229  export interface ComboBoxProps extends Omit<
230    AriaComboBoxProps<ComboBoxItem>,
231    'children' | 'items' | 'className' | 'style'
232  > {
233    items: ComboBoxItem[];
234    label: string;
235    placeholder?: string;
236    description?: string;
237    errorMessage?: string;
238    size?: 'small' | 'medium';
239    classNames?: ComboBoxClassNames;
240  }
241  
242  function cx(...names: (string | undefined)[]) {
243    return names.filter(Boolean).join(' ');
244  }
245  
246  /**
247   * A ComboBox built on React Aria Components, styled with Tasty at build time.
248   *
249   * Every part carries a `data-part` attribute, and the root and the popover a
250   * `data-size` attribute.
251   */
252  export function ComboBox({
253    items,
254    label,
255    placeholder,
256    description,
257    errorMessage,
258    size = 'medium',
259    classNames = {},
260    ...props
261  }: ComboBoxProps) {
262    const c = (part: keyof typeof comboBoxParts) =>
263      classNames[part] ?? comboBoxParts[part].className;
264  
265    return (
266      <AriaComboBox
267        {...props}
268        items={items}
269        data-part="root"
270        data-size={size}
271        className={cx(c('root'), classNames.tokens)}
272      >
273        <Label data-part="label" className={c('label')}>
274          {label}
275        </Label>
276        <Group data-part="field" className={c('field')}>
277          <Input
278            data-part="input"
279            placeholder={placeholder}
280            className={c('input')}
281          />
282          <Button data-part="button" className={c('button')}>
283            <ChevronIcon data-part="icon" className={c('icon')} />
284          </Button>
285        </Group>
286        {description && (
287          <Text
288            slot="description"
289            data-part="description"
290            className={c('description')}
291          >
292            {description}
293          </Text>
294        )}
295        {errorMessage && (
296          <FieldError data-part="error" className={c('error')}>
297            {errorMessage}
298          </FieldError>
299        )}
300        <Popover
301          data-part="popover"
302          data-size={size}
303          offset={4}
304          maxHeight={280}
305          className={cx(c('popover'), classNames.tokens)}
306        >
307          <ListBox data-part="listbox" className={c('listbox')}>
308            {(item: ComboBoxItem) => (
309              <ListBoxItem
310                id={item.id}
311                textValue={item.name}
312                data-part="option"
313                className={c('option')}
314              >
315                <CheckIcon data-part="check" className={c('check')} />
316                <span data-part="option-label" className={c('optionLabel')}>
317                  {item.name}
318                </span>
319              </ListBoxItem>
320            )}
321          </ListBox>
322        </Popover>
323      </AriaComboBox>
324    );
325  }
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
13    presets: {
14      default: {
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
26      body: {
27        fontSize: '14px',
28        lineHeight: '20px',
29        fontWeight: '400',
30        boldFontWeight: '600',
31      },
32    },
33  } satisfies TastyZeroConfig;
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
12    presets: ['default', 'caption', 'body'],
13    states: ['@dark', '@high-contrast'],
14  } satisfies TastyExtensionConfig & TastyValidationConfig;
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -11,17 +11,224 @@
   Text,
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
+import { tastyStatic } from '@tenphi/tasty/static';
 
 import { CheckIcon, ChevronIcon } from './icons';
 
+export const comboBoxRoot = tastyStatic({
+  display: 'flex',
+  flow: 'column',
+  gap: '.75x',
+  width: '30x',
+});
+
+export const comboBoxLabel = tastyStatic({
+  preset: 'caption / strong',
+  color: { '': '#text', '@parent(disabled)': '#text-disabled' },
+});
+
+export const comboBoxField = tastyStatic({
+  $transition: '150ms',
+  '@reduced': '@media(prefers-reduced-motion: reduce)',
+  display: 'flex',
+  flow: 'row',
+  placeItems: 'center stretch',
+  gap: '.5x',
+  boxSizing: 'border-box',
+  height: { '': '5x', '@parent(size=small)': '4x' },
+  padding: { '': '0 .5x 0 1.5x', '@parent(size=small)': '0 .5x 0 1.25x' },
+  radius: { '': '1x', '@parent(size=small)': '1r' },
+  fill: { '': '#field', disabled: '#field-disabled' },
+  border: {
+    '': '1bw solid #border',
+    hovered: '1bw solid #border-strong',
+    'focus-within': '1bw solid #accent',
+    invalid: '1bw solid #danger',
+    disabled: '1bw solid #border',
+  },
+  /* eslint-disable tasty/consistent-token-usage -- the ring is 2px wide */
+  outline: {
+    '': 'none',
+    'focus-within': '2px solid #focus / 0',
+    'invalid & focus-within': '2px solid #danger-focus / 0',
+    disabled: 'none',
+  },
+  /* eslint-enable tasty/consistent-token-usage */
+  transition: {
+    '': 'border ease-out, outline ease-out',
+    '@reduced': 'none',
+  },
+});
+
+export const comboBoxInput = tastyStatic({
+  flexGrow: 1,
+  flexShrink: 1,
+  flexBasis: 0,
+  width: 'min 0',
+  padding: '0',
+  margin: '0',
+  border: 'none',
+  outline: 'none',
+  fill: '#clear',
+  preset: 'body',
+  color: { '': '#text', disabled: '#text-disabled' },
+  '&::placeholder': {
+    color: { '': '#text-soft', '@parent(disabled)': '#text-disabled' },
+  },
+});
+
+export const comboBoxButton = tastyStatic({
+  $transition: '150ms',
+  '@reduced': '@media(prefers-reduced-motion: reduce)',
+  display: 'flex',
+  placeContent: 'center',
+  placeItems: 'center',
+  flexShrink: 0,
+  boxSizing: 'border-box',
+  width: { '': '4x', '@parent(size=small)': '3x' },
+  height: { '': '4x', '@parent(size=small)': '3x' },
+  padding: '0',
+  margin: '0',
+  border: 'none',
+  radius: { '': '1r', '@parent(size=small)': '.5x' },
+  cursor: 'pointer',
+  fill: {
+    '': '#clear',
+    hovered: '#hover',
+    pressed: '#pressed',
+    disabled: '#clear',
+  },
+  color: { '': '#text-soft', disabled: '#text-disabled' },
+  transition: { '': 'fill ease-out', '@reduced': 'none' },
+});
+
+export const comboBoxIcon = tastyStatic({
+  $transition: '150ms',
+  '@reduced': '@media(prefers-reduced-motion: reduce)',
+  display: 'block',
+  flexShrink: 0,
+  color: { '': '#text-soft', '@parent(disabled)': '#text-disabled' },
+  rotate: { '': '0deg', '@parent(open)': '180deg' },
+  transition: { '': 'rotate ease-out', '@reduced': 'none' },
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
+  $enter: '150ms',
+  $exit: '100ms',
+  '@reduced': '@media(prefers-reduced-motion: reduce)',
+  boxSizing: 'border-box',
+  width: '$trigger-width',
+  padding: '.5x',
+  overflow: 'auto',
+  border: '1bw solid #border',
+  radius: { '': '1cr', 'size=small': '1x' },
+  fill: '#popover',
+  shadow: '0 1x 3x #shadow',
+  opacity: { '': '1', 'entering | exiting': '0' },
+  translate: {
+    '': '0 0',
+    'entering | exiting': '0 -.5x',
+    'placement=top & (entering | exiting)': '0 .5x',
+  },
+  transition: {
+    '': 'opacity $enter ease-out, translate $enter ease-out',
+    exiting: 'opacity $exit ease-in, translate $exit ease-in',
+    '@reduced': 'none',
+  },
+});
+
+export const comboBoxListbox = tastyStatic({
+  display: 'block',
+  outline: 'none',
+});
+
+export const comboBoxOption = tastyStatic({
+  display: 'flex',
+  placeItems: 'center stretch',
+  gap: '1x',
+  boxSizing: 'border-box',
+  height: { '': '4x', '@parent(size=small)': '3.5x' },
+  padding: '0 1x',
+  radius: { '': '1r', '@parent(size=small)': '.5x' },
+  cursor: 'default',
+  outline: 'none',
+  fill: {
+    '': '#clear',
+    'hovered | focused': '#hover',
+    disabled: '#clear',
+  },
+});
+
+export const comboBoxCheck = tastyStatic({
+  flexShrink: 0,
+  color: '#accent',
+  opacity: {
+    '': '0',
+    '@parent(selected, >)': '1',
+    '@parent(disabled, >)': '0',
+  },
+});
+
+export const comboBoxOptionLabel = tastyStatic({
+  preset: { '': 'body', '@parent(selected, >)': 'body / strong' },
+  color: { '': '#text', '@parent(disabled, >)': '#text-disabled' },
+});
+
+/**
+ * The styles of every part, built at build time. They are exported so that a
+ * user can extend one and pass the result back in `classNames`:
+ *
+ *   const field = tastyStatic(comboBoxField, {
+ *     border: { hovered: '1bw #brand' },
+ *   });
+ *   <ComboBox classNames={{ field: field.className }} />
+ *
+ * A state map without `''` merges into the part's states.
+ */
+export const comboBoxParts = {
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
 }
 
+/**
+ * The class names that replace the styles of a part: pass the `className` of
+ * a `tastyStatic()` call that extends `comboBoxParts[part]`. `tokens` holds
+ * color token values for this ComboBox: it goes on the root and on the
+ * popover, which renders outside the root.
+ */
+export type ComboBoxClassNames = Partial<
+  Record<keyof typeof comboBoxParts | 'tokens', string>
+>;
+
 export interface ComboBoxProps extends Omit<
   AriaComboBoxProps<ComboBoxItem>,
-  'children' | 'items'
+  'children' | 'items' | 'className' | 'style'
 > {
   items: ComboBoxItem[];
   label: string;
@@ -29,13 +236,18 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  classNames?: ComboBoxClassNames;
+}
+
+function cx(...names: (string | undefined)[]) {
+  return names.filter(Boolean).join(' ');
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Tasty at build time.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * `data-size` attribute.
  */
 export function ComboBox({
   items,
@@ -44,31 +256,66 @@
   description,
   errorMessage,
   size = 'medium',
+  classNames = {},
   ...props
 }: ComboBoxProps) {
+  const c = (part: keyof typeof comboBoxParts) =>
+    classNames[part] ?? comboBoxParts[part].className;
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
+      className={cx(c('root'), classNames.tokens)}
+    >
+      <Label data-part="label" className={c('label')}>
+        {label}
+      </Label>
+      <Group data-part="field" className={c('field')}>
+        <Input
+          data-part="input"
+          placeholder={placeholder}
+          className={c('input')}
+        />
+        <Button data-part="button" className={c('button')}>
+          <ChevronIcon data-part="icon" className={c('icon')} />
         </Button>
       </Group>
       {description && (
-        <Text slot="description" data-part="description">
+        <Text
+          slot="description"
+          data-part="description"
+          className={c('description')}
+        >
           {description}
         </Text>
       )}
       {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
+        <FieldError data-part="error" className={c('error')}>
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
+        className={cx(c('popover'), classNames.tokens)}
+      >
+        <ListBox data-part="listbox" className={c('listbox')}>
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
+            <ListBoxItem
+              id={item.id}
+              textValue={item.name}
+              data-part="option"
+              className={c('option')}
+            >
+              <CheckIcon data-part="check" className={c('check')} />
+              <span data-part="option-label" className={c('optionLabel')}>
+                {item.name}
+              </span>
             </ListBoxItem>
           )}
         </ListBox>
```

```diff
--- a/tasty-zero.config.ts
+++ b/tasty-zero.config.ts
@@ -10,4 +10,24 @@
     '@high-contrast': '@media(prefers-contrast: more)',
   },
   tokens: colorTokens,
+  presets: {
+    default: {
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
@@ -9,5 +9,6 @@
 export default {
   setup: './tasty-zero.config.ts',
   tokens: Object.keys(colorTokens),
+  presets: ['default', 'caption', 'body'],
   states: ['@dark', '@high-contrast'],
 } satisfies TastyExtensionConfig & TastyValidationConfig;
```
