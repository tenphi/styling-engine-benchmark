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
The ComboBox is styled with `tastyStatic()` as `SPEC.md` describes. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass. I looked at `screenshots/page.png` and `open.png`; they look right, but I did not look at `open-custom.png` or run the hover, focus ring and animation states in a browser.

**How to customize it**

`src/ComboBox.tsx` exports `comboBoxParts`. It holds one Tasty style per part, named like the spec's `data-part` values (the table's thirteen parts: `root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check` and `option-label`).

Extend a part's style with `tastyStatic(base, styles)` and pass the result in the new `classNames` prop:

```tsx
import { tastyStatic } from '@tenphi/tasty/static';
import { ComboBox, comboBoxParts } from './ComboBox';

const field = tastyStatic(comboBoxParts.field, {
  radius: '2x',                    // a style of the part
  border: { hovered: '1bw #brand' } // one state only; the other states are kept
});
<ComboBox classNames={{ field }} … />
```

- **State styles:** a state map without `''` merges into the part's existing states. That is how you change one state without touching the rest.
- **Root:** pass its extended style as `classNames.root`. A plain `className` string still works and is added to it.
- **Color tokens for one ComboBox:** set them through the `style` prop, for example `style={{ '--field-color': '…' }}`. The component also hands that `style` to the popover, which sits outside the root in a portal. You can also set a token in a part's extended style, such as `'#field': …`; I did not test that form.

**Other changes**

- I added presets (`default`, `caption`, `label`) and the `$transition` (150ms) and `$exit-transition` (100ms) tokens to `tasty-zero.config.ts`, with their names in `tasty.config.ts`. Both durations drop to 0s under `prefers-reduced-motion`, so the transitions don't run at all rather than being removed.
- The 2px focus rings carry an `eslint-disable-next-line` for `tasty/consistent-token-usage`, with a reason. No unit equals 2px.

I did not touch `src/App.tsx`, `src/CustomizedDemo.tsx`, `src/items.ts`, `src/icons.tsx`, `src/gallery.css` or the color tokens.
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
 18  /**
 19   * The styles of every part, one `StaticStyle` each, named like the
 20   * `data-part` of the part. To customize a part, extend its style and pass the
 21   * result in `classNames`:
 22   *
 23   *   const field = tastyStatic(comboBoxParts.field, {
 24   *     border: { hovered: '1bw #brand' },
 25   *   });
 26   *   <ComboBox classNames={{ field }} />
 27   *
 28   * A state map without `''` merges into the state map of the part.
 29   */
 30  const rootStyle = tastyStatic({
 31    display: 'flex',
 32    flow: 'column',
 33    gap: '1r',
 34    width: '30x',
 35  });
 36  const labelStyle = tastyStatic({
 37    preset: 'label',
 38    color: { '': '#text', '@parent(disabled)': '#text-disabled' },
 39  });
 40  const fieldStyle = tastyStatic({
 41    boxSizing: 'border-box',
 42    display: 'flex',
 43    flow: 'row',
 44    placeItems: 'center',
 45    gap: '.5x',
 46    height: { '': '5x', '@parent(size=small)': '4x' },
 47    padding: {
 48      '': '1.5x left, .5x right',
 49      '@parent(size=small)': '1.25x left, .5x right',
 50    },
 51    radius: { '': '1x', '@parent(size=small)': '1r' },
 52    border: {
 53      '': '1bw #border',
 54      hovered: '1bw #border-strong',
 55      'focus-within': '1bw #accent',
 56      invalid: '1bw #danger',
 57      disabled: '1bw #border',
 58    },
 59    fill: { '': '#field', disabled: '#field-disabled' },
 60    outline: {
 61      '': 'none',
 62      // eslint-disable-next-line tasty/consistent-token-usage -- the ring is 2px wide, and no unit is 2px
 63      'focus-within': '2px #focus / 0',
 64      // eslint-disable-next-line tasty/consistent-token-usage -- the ring is 2px wide, and no unit is 2px
 65      'invalid & focus-within': '2px #danger-focus / 0',
 66      disabled: 'none',
 67    },
 68    transition: 'border ease-out, outline ease-out',
 69  });
 70  const inputStyle = tastyStatic({
 71    flexGrow: 1,
 72    width: 'min 0',
 73    padding: 0,
 74    border: 'none',
 75    outline: 'none',
 76    fill: '#clear',
 77    preset: 'default',
 78    color: { '': '#text', disabled: '#text-disabled' },
 79    Placeholder: {
 80      $: '&::placeholder',
 81      color: { '': '#text-soft', disabled: '#text-disabled' },
 82    },
 83  });
 84  const buttonStyle = tastyStatic({
 85    boxSizing: 'border-box',
 86    display: 'flex',
 87    placeItems: 'center',
 88    flexShrink: 0,
 89    padding: 0,
 90    border: 'none',
 91    cursor: { '': 'pointer', disabled: 'default' },
 92    width: { '': '4x', '@parent(size=small)': '3x' },
 93    height: { '': '4x', '@parent(size=small)': '3x' },
 94    radius: { '': '1r', '@parent(size=small)': '.5x' },
 95    fill: {
 96      '': '#clear',
 97      hovered: '#hover',
 98      pressed: '#pressed',
 99      disabled: '#clear',
100    },
101    transition: 'fill ease-out',
102  });
103  const iconStyle = tastyStatic({
104    display: 'block',
105    color: { '': '#text-soft', '@parent(disabled)': '#text-disabled' },
106    rotate: { '': '0deg', '@parent(open)': '180deg' },
107    transition: 'rotate ease-out',
108  });
109  const descriptionStyle = tastyStatic({
110    preset: 'caption',
111    color: '#text-soft',
112  });
113  const errorStyle = tastyStatic({
114    preset: 'caption',
115    color: '#danger-text',
116  });
117  const popoverStyle = tastyStatic({
118    boxSizing: 'border-box',
119    display: 'flex',
120    flow: 'column',
121    width: '$trigger-width',
122    padding: '.5x',
123    border: '1bw #border',
124    radius: { '': '1cr', 'size=small': '1x' },
125    fill: '#popover',
126    shadow: '0 1x 3x #shadow',
127    opacity: { '': '1', 'entering | exiting': '0' },
128    translate: {
129      '': '0 0',
130      'placement=bottom & (entering | exiting)': '0 -.5x',
131      'placement=top & (entering | exiting)': '0 .5x',
132    },
133    transition: {
134      '': 'opacity ease-out, translate ease-out',
135      exiting:
136        'opacity $exit-transition ease-in, translate $exit-transition ease-in',
137    },
138  });
139  const listboxStyle = tastyStatic({
140    display: 'flex',
141    flow: 'column',
142    flexGrow: 1,
143    height: 'min 0',
144    overflow: 'auto',
145    outline: 'none',
146  });
147  const optionStyle = tastyStatic({
148    boxSizing: 'border-box',
149    display: 'flex',
150    flow: 'row',
151    placeItems: 'center start',
152    flexShrink: 0,
153    gap: '1x',
154    padding: '0 1x',
155    cursor: { '': 'pointer', disabled: 'default' },
156    outline: 'none',
157    height: { '': '4x', '@parent(size=small)': '3.5x' },
158    radius: { '': '1r', '@parent(size=small)': '.5x' },
159    fill: {
160      '': '#clear',
161      'hovered | focused': '#hover',
162      disabled: '#clear',
163    },
164  });
165  const checkStyle = tastyStatic({
166    display: 'block',
167    flexShrink: 0,
168    color: '#accent',
169    visibility: {
170      '': 'hidden',
171      '@parent(selected, >)': 'visible',
172      '@parent(disabled, >)': 'hidden',
173    },
174  });
175  const optionLabelStyle = tastyStatic({
176    preset: {
177      '': 'default',
178      '@parent(selected, >)': 'default strong',
179    },
180    color: { '': '#text', '@parent(disabled, >)': '#text-disabled' },
181  });
182  
183  export const comboBoxParts = {
184    root: rootStyle,
185    label: labelStyle,
186    field: fieldStyle,
187    input: inputStyle,
188    button: buttonStyle,
189    icon: iconStyle,
190    description: descriptionStyle,
191    error: errorStyle,
192    popover: popoverStyle,
193    listbox: listboxStyle,
194    option: optionStyle,
195    check: checkStyle,
196    'option-label': optionLabelStyle,
197  };
198  
199  type Part = keyof typeof comboBoxParts;
200  type PartStyle = string | { className: string };
201  
202  /** One class per part, usually a `tastyStatic()` extending `comboBoxParts`. */
203  export type ComboBoxClassNames = Partial<Record<Part, PartStyle>>;
204  
205  function part(
206    name: Part,
207    classNames: ComboBoxClassNames | undefined,
208    extra?: string,
209  ) {
210    const custom = classNames?.[name];
211    const own =
212      custom === undefined
213        ? comboBoxParts[name].className
214        : typeof custom === 'string'
215          ? custom
216          : custom.className;
217    return extra ? `${own} ${extra}` : own;
218  }
219  
220  export interface ComboBoxItem {
221    id: string;
222    name: string;
223  }
224  
225  export interface ComboBoxProps extends Omit<
226    AriaComboBoxProps<ComboBoxItem>,
227    'children' | 'items'
228  > {
229    items: ComboBoxItem[];
230    label: string;
231    placeholder?: string;
232    description?: string;
233    errorMessage?: string;
234    size?: 'small' | 'medium';
235    /**
236     * Styles of the parts, to replace the ones in `comboBoxParts`. The `style`
237     * prop of the ComboBox (for example `{ '--field-color': 'red' }`, to change
238     * a color token) reaches the popover too.
239     */
240    classNames?: ComboBoxClassNames;
241  }
242  
243  /**
244   * A ComboBox built on React Aria Components, with no styles yet.
245   *
246   * Every part carries a `data-part` attribute, and the root and the popover a
247   * `data-size` attribute. Keep the `data-part` attributes on the same elements.
248   */
249  export function ComboBox({
250    items,
251    label,
252    placeholder,
253    description,
254    errorMessage,
255    size = 'medium',
256    classNames,
257    className,
258    style,
259    ...props
260  }: ComboBoxProps) {
261    const tokens = typeof style === 'object' ? style : undefined;
262    return (
263      <AriaComboBox
264        {...props}
265        style={style}
266        className={part(
267          'root',
268          classNames,
269          typeof className === 'string' ? className : undefined,
270        )}
271        items={items}
272        data-part="root"
273        data-size={size}
274      >
275        <Label data-part="label" className={part('label', classNames)}>
276          {label}
277        </Label>
278        <Group data-part="field" className={part('field', classNames)}>
279          <Input
280            data-part="input"
281            className={part('input', classNames)}
282            placeholder={placeholder}
283          />
284          <Button data-part="button" className={part('button', classNames)}>
285            <ChevronIcon data-part="icon" className={part('icon', classNames)} />
286          </Button>
287        </Group>
288        {description && (
289          <Text
290            slot="description"
291            data-part="description"
292            className={part('description', classNames)}
293          >
294            {description}
295          </Text>
296        )}
297        {errorMessage && (
298          <FieldError data-part="error" className={part('error', classNames)}>
299            {errorMessage}
300          </FieldError>
301        )}
302        <Popover
303          data-part="popover"
304          data-size={size}
305          className={part('popover', classNames)}
306          style={tokens}
307          offset={4}
308          maxHeight={280}
309        >
310          <ListBox data-part="listbox" className={part('listbox', classNames)}>
311            {(item: ComboBoxItem) => (
312              <ListBoxItem
313                id={item.id}
314                textValue={item.name}
315                data-part="option"
316                className={part('option', classNames)}
317              >
318                <CheckIcon
319                  data-part="check"
320                  className={part('check', classNames)}
321                />
322                <span
323                  data-part="option-label"
324                  className={part('option-label', classNames)}
325                >
326                  {item.name}
327                </span>
328              </ListBoxItem>
329            )}
330          </ListBox>
331        </Popover>
332      </AriaComboBox>
333    );
334  }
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
14      // The default transition: 150ms. A closing popover uses the shorter one.
15      $transition: {
16        '': '150ms',
17        '@media(prefers-reduced-motion: reduce)': '0s',
18      },
19      '$exit-transition': {
20        '': '100ms',
21        '@media(prefers-reduced-motion: reduce)': '0s',
22      },
23    },
24    presets: {
25      default: {
26        fontSize: '14px',
27        lineHeight: '20px',
28        fontWeight: '400',
29        boldFontWeight: '600',
30      },
31      caption: {
32        fontSize: '12px',
33        lineHeight: '16px',
34        fontWeight: '400',
35      },
36      label: {
37        fontSize: '12px',
38        lineHeight: '16px',
39        fontWeight: '600',
40      },
41    },
42  } satisfies TastyZeroConfig;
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
11    tokens: [...Object.keys(colorTokens), '$transition', '$exit-transition'],
12    presets: ['default', 'caption', 'label'],
13    states: ['@dark', '@high-contrast'],
14  } satisfies TastyExtensionConfig & TastyValidationConfig;
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -11,9 +11,212 @@
   Text,
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
+import { tastyStatic } from '@tenphi/tasty/static';
 
 import { CheckIcon, ChevronIcon } from './icons';
 
+/**
+ * The styles of every part, one `StaticStyle` each, named like the
+ * `data-part` of the part. To customize a part, extend its style and pass the
+ * result in `classNames`:
+ *
+ *   const field = tastyStatic(comboBoxParts.field, {
+ *     border: { hovered: '1bw #brand' },
+ *   });
+ *   <ComboBox classNames={{ field }} />
+ *
+ * A state map without `''` merges into the state map of the part.
+ */
+const rootStyle = tastyStatic({
+  display: 'flex',
+  flow: 'column',
+  gap: '1r',
+  width: '30x',
+});
+const labelStyle = tastyStatic({
+  preset: 'label',
+  color: { '': '#text', '@parent(disabled)': '#text-disabled' },
+});
+const fieldStyle = tastyStatic({
+  boxSizing: 'border-box',
+  display: 'flex',
+  flow: 'row',
+  placeItems: 'center',
+  gap: '.5x',
+  height: { '': '5x', '@parent(size=small)': '4x' },
+  padding: {
+    '': '1.5x left, .5x right',
+    '@parent(size=small)': '1.25x left, .5x right',
+  },
+  radius: { '': '1x', '@parent(size=small)': '1r' },
+  border: {
+    '': '1bw #border',
+    hovered: '1bw #border-strong',
+    'focus-within': '1bw #accent',
+    invalid: '1bw #danger',
+    disabled: '1bw #border',
+  },
+  fill: { '': '#field', disabled: '#field-disabled' },
+  outline: {
+    '': 'none',
+    // eslint-disable-next-line tasty/consistent-token-usage -- the ring is 2px wide, and no unit is 2px
+    'focus-within': '2px #focus / 0',
+    // eslint-disable-next-line tasty/consistent-token-usage -- the ring is 2px wide, and no unit is 2px
+    'invalid & focus-within': '2px #danger-focus / 0',
+    disabled: 'none',
+  },
+  transition: 'border ease-out, outline ease-out',
+});
+const inputStyle = tastyStatic({
+  flexGrow: 1,
+  width: 'min 0',
+  padding: 0,
+  border: 'none',
+  outline: 'none',
+  fill: '#clear',
+  preset: 'default',
+  color: { '': '#text', disabled: '#text-disabled' },
+  Placeholder: {
+    $: '&::placeholder',
+    color: { '': '#text-soft', disabled: '#text-disabled' },
+  },
+});
+const buttonStyle = tastyStatic({
+  boxSizing: 'border-box',
+  display: 'flex',
+  placeItems: 'center',
+  flexShrink: 0,
+  padding: 0,
+  border: 'none',
+  cursor: { '': 'pointer', disabled: 'default' },
+  width: { '': '4x', '@parent(size=small)': '3x' },
+  height: { '': '4x', '@parent(size=small)': '3x' },
+  radius: { '': '1r', '@parent(size=small)': '.5x' },
+  fill: {
+    '': '#clear',
+    hovered: '#hover',
+    pressed: '#pressed',
+    disabled: '#clear',
+  },
+  transition: 'fill ease-out',
+});
+const iconStyle = tastyStatic({
+  display: 'block',
+  color: { '': '#text-soft', '@parent(disabled)': '#text-disabled' },
+  rotate: { '': '0deg', '@parent(open)': '180deg' },
+  transition: 'rotate ease-out',
+});
+const descriptionStyle = tastyStatic({
+  preset: 'caption',
+  color: '#text-soft',
+});
+const errorStyle = tastyStatic({
+  preset: 'caption',
+  color: '#danger-text',
+});
+const popoverStyle = tastyStatic({
+  boxSizing: 'border-box',
+  display: 'flex',
+  flow: 'column',
+  width: '$trigger-width',
+  padding: '.5x',
+  border: '1bw #border',
+  radius: { '': '1cr', 'size=small': '1x' },
+  fill: '#popover',
+  shadow: '0 1x 3x #shadow',
+  opacity: { '': '1', 'entering | exiting': '0' },
+  translate: {
+    '': '0 0',
+    'placement=bottom & (entering | exiting)': '0 -.5x',
+    'placement=top & (entering | exiting)': '0 .5x',
+  },
+  transition: {
+    '': 'opacity ease-out, translate ease-out',
+    exiting:
+      'opacity $exit-transition ease-in, translate $exit-transition ease-in',
+  },
+});
+const listboxStyle = tastyStatic({
+  display: 'flex',
+  flow: 'column',
+  flexGrow: 1,
+  height: 'min 0',
+  overflow: 'auto',
+  outline: 'none',
+});
+const optionStyle = tastyStatic({
+  boxSizing: 'border-box',
+  display: 'flex',
+  flow: 'row',
+  placeItems: 'center start',
+  flexShrink: 0,
+  gap: '1x',
+  padding: '0 1x',
+  cursor: { '': 'pointer', disabled: 'default' },
+  outline: 'none',
+  height: { '': '4x', '@parent(size=small)': '3.5x' },
+  radius: { '': '1r', '@parent(size=small)': '.5x' },
+  fill: {
+    '': '#clear',
+    'hovered | focused': '#hover',
+    disabled: '#clear',
+  },
+});
+const checkStyle = tastyStatic({
+  display: 'block',
+  flexShrink: 0,
+  color: '#accent',
+  visibility: {
+    '': 'hidden',
+    '@parent(selected, >)': 'visible',
+    '@parent(disabled, >)': 'hidden',
+  },
+});
+const optionLabelStyle = tastyStatic({
+  preset: {
+    '': 'default',
+    '@parent(selected, >)': 'default strong',
+  },
+  color: { '': '#text', '@parent(disabled, >)': '#text-disabled' },
+});
+
+export const comboBoxParts = {
+  root: rootStyle,
+  label: labelStyle,
+  field: fieldStyle,
+  input: inputStyle,
+  button: buttonStyle,
+  icon: iconStyle,
+  description: descriptionStyle,
+  error: errorStyle,
+  popover: popoverStyle,
+  listbox: listboxStyle,
+  option: optionStyle,
+  check: checkStyle,
+  'option-label': optionLabelStyle,
+};
+
+type Part = keyof typeof comboBoxParts;
+type PartStyle = string | { className: string };
+
+/** One class per part, usually a `tastyStatic()` extending `comboBoxParts`. */
+export type ComboBoxClassNames = Partial<Record<Part, PartStyle>>;
+
+function part(
+  name: Part,
+  classNames: ComboBoxClassNames | undefined,
+  extra?: string,
+) {
+  const custom = classNames?.[name];
+  const own =
+    custom === undefined
+      ? comboBoxParts[name].className
+      : typeof custom === 'string'
+        ? custom
+        : custom.className;
+  return extra ? `${own} ${extra}` : own;
+}
+
 export interface ComboBoxItem {
   id: string;
   name: string;
@@ -29,6 +232,12 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /**
+   * Styles of the parts, to replace the ones in `comboBoxParts`. The `style`
+   * prop of the ComboBox (for example `{ '--field-color': 'red' }`, to change
+   * a color token) reaches the popover too.
+   */
+  classNames?: ComboBoxClassNames;
 }
 
 /**
@@ -44,31 +253,78 @@
   description,
   errorMessage,
   size = 'medium',
+  classNames,
+  className,
+  style,
   ...props
 }: ComboBoxProps) {
+  const tokens = typeof style === 'object' ? style : undefined;
   return (
-    <AriaComboBox {...props} items={items} data-part="root" data-size={size}>
-      <Label data-part="label">{label}</Label>
-      <Group data-part="field">
-        <Input data-part="input" placeholder={placeholder} />
-        <Button data-part="button">
-          <ChevronIcon data-part="icon" />
+    <AriaComboBox
+      {...props}
+      style={style}
+      className={part(
+        'root',
+        classNames,
+        typeof className === 'string' ? className : undefined,
+      )}
+      items={items}
+      data-part="root"
+      data-size={size}
+    >
+      <Label data-part="label" className={part('label', classNames)}>
+        {label}
+      </Label>
+      <Group data-part="field" className={part('field', classNames)}>
+        <Input
+          data-part="input"
+          className={part('input', classNames)}
+          placeholder={placeholder}
+        />
+        <Button data-part="button" className={part('button', classNames)}>
+          <ChevronIcon data-part="icon" className={part('icon', classNames)} />
         </Button>
       </Group>
       {description && (
-        <Text slot="description" data-part="description">
+        <Text
+          slot="description"
+          data-part="description"
+          className={part('description', classNames)}
+        >
           {description}
         </Text>
       )}
       {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
+        <FieldError data-part="error" className={part('error', classNames)}>
+          {errorMessage}
+        </FieldError>
       )}
-      <Popover data-part="popover" data-size={size} offset={4} maxHeight={280}>
-        <ListBox data-part="listbox">
+      <Popover
+        data-part="popover"
+        data-size={size}
+        className={part('popover', classNames)}
+        style={tokens}
+        offset={4}
+        maxHeight={280}
+      >
+        <ListBox data-part="listbox" className={part('listbox', classNames)}>
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
+            <ListBoxItem
+              id={item.id}
+              textValue={item.name}
+              data-part="option"
+              className={part('option', classNames)}
+            >
+              <CheckIcon
+                data-part="check"
+                className={part('check', classNames)}
+              />
+              <span
+                data-part="option-label"
+                className={part('option-label', classNames)}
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
@@ -9,5 +9,34 @@
     '@dark': '@media(prefers-color-scheme: dark)',
     '@high-contrast': '@media(prefers-contrast: more)',
   },
-  tokens: colorTokens,
+  tokens: {
+    ...colorTokens,
+    // The default transition: 150ms. A closing popover uses the shorter one.
+    $transition: {
+      '': '150ms',
+      '@media(prefers-reduced-motion: reduce)': '0s',
+    },
+    '$exit-transition': {
+      '': '100ms',
+      '@media(prefers-reduced-motion: reduce)': '0s',
+    },
+  },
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
+    },
+    label: {
+      fontSize: '12px',
+      lineHeight: '16px',
+      fontWeight: '600',
+    },
+  },
 } satisfies TastyZeroConfig;
```

```diff
--- a/tasty.config.ts
+++ b/tasty.config.ts
@@ -8,6 +8,7 @@
 
 export default {
   setup: './tasty-zero.config.ts',
-  tokens: Object.keys(colorTokens),
+  tokens: [...Object.keys(colorTokens), '$transition', '$exit-transition'],
+  presets: ['default', 'caption', 'label'],
   states: ['@dark', '@high-contrast'],
 } satisfies TastyExtensionConfig & TastyValidationConfig;
```
