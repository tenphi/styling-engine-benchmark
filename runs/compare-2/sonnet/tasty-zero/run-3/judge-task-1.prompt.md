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
The ComboBox in `src/ComboBox.tsx` is now styled with `tastyStatic()`, following `SPEC.md`. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` saved `page.png`, `open.png` and `open-custom.png`. I looked at `page.png` and `open.png`, which show the field states, the open list, the selected option and the checkmark. I didn't look at `open-custom.png`, and I haven't checked hover, the opening animation or the list opening above the field.

**Config changes you didn't ask for:**
- **`tasty-zero.config.ts`:** I added three typography presets (`default`, `body`, `caption`) and a `@reduced-motion` state. I also set `$transition` to 150ms, falling to 0s under reduced motion.
- **`tasty.config.ts`:** I listed the new presets and the new state there. `tasty:config-sync` reports it in sync.
- **Color tokens:** unchanged.

**How a user customizes the ComboBox**

Each set of styles is a `StaticStyle` exported from `src/ComboBox.tsx`. Extend it with `tastyStatic(base, styles)` and pass the result as a prop. The prop replaces the default, so the extended styles override it cleanly.

| Prop | Default | Parts it styles |
| --- | --- | --- |
| `styles` | `comboBoxStyles` | the root, `Label`, `Field`, `Input`, `Placeholder`, `Button`, `Icon`, `Description`, `Error` |
| `popoverStyles` | `comboBoxPopoverStyles` | the popover, `Listbox` |
| `optionStyles` | `comboBoxOptionStyles` | the option, `Check`, `OptionLabel` |
| `tokens` | none | colour tokens for this ComboBox |

The popover and the options render in a portal, so they get their own style sets. The root's styles don't reach them.

**Styles and states.** A state map without `''` merges into the default states. For example, this changes only the hovered field border:

```ts
const mine = tastyStatic(comboBoxStyles, {
  Field: { border: { '@own(hovered)': '1bw solid #accent' } },
});
<ComboBox styles={mine} … />
```

Root-level styles work the same way, for example `width: '40x'`. Option styles take states like `selected`, `hovered`, `focused` and `disabled`.

**Tokens.** `tokens={{ '#field': 'rgb(…)' }}` sets the matching custom property on the root and on the popover, so the open list follows. The values must be CSS colors.

I didn't add any on/off look props.
````

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `src/ComboBox.tsx` (changed)

```tsx
  1  import type { CSSProperties } from 'react';
  2  import {
  3    Button,
  4    ComboBox as AriaComboBox,
  5    FieldError,
  6    Group,
  7    Input,
  8    Label,
  9    ListBox,
 10    ListBoxItem,
 11    Popover,
 12    Text,
 13  } from 'react-aria-components';
 14  import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 15  import { tastyStatic } from '@tenphi/tasty/static';
 16  import type { StaticStyle } from '@tenphi/tasty/static';
 17  
 18  import { CheckIcon, ChevronIcon } from './icons';
 19  
 20  /**
 21   * The styles of the root and the parts inside it. A part is a sub-element:
 22   * the capitalized keys `Label`, `Field`, `Input`, `Placeholder`, `Button`,
 23   * `Icon`, `Description` and `Error`.
 24   */
 25  export const comboBoxStyles = tastyStatic({
 26    display: 'flex',
 27    flow: 'column',
 28    gap: '1r',
 29    width: '30x',
 30  
 31    Label: {
 32      preset: 'caption strong',
 33      color: { '': '#text', disabled: '#text-disabled' },
 34    },
 35  
 36    Field: {
 37      display: 'flex',
 38      flow: 'row',
 39      placeItems: 'center stretch',
 40      gap: '.5x',
 41      boxSizing: 'border-box',
 42      height: { '': '5x', 'size=small': '4x' },
 43      radius: { '': '1x', 'size=small': '1r' },
 44      padding: { '': '0 .5x 0 1.5x', 'size=small': '0 .5x 0 1.25x' },
 45      border: {
 46        '': '1bw solid #border',
 47        '@own(hovered)': '1bw solid #border-strong',
 48        focused: '1bw solid #accent',
 49        invalid: '1bw solid #danger',
 50        disabled: '1bw solid #border',
 51      },
 52      fill: { '': '#field', disabled: '#field-disabled' },
 53      outline: {
 54        '': 'none',
 55        focused: '.25x solid #focus / 0',
 56        'invalid & focused': '.25x solid #danger-focus / 0',
 57        disabled: 'none',
 58      },
 59      transition: {
 60        '': 'border ease-out, outline ease-out',
 61        '@reduced-motion': 'none',
 62      },
 63    },
 64  
 65    Input: {
 66      flexGrow: 1,
 67      flexShrink: 1,
 68      width: 'min 0',
 69      height: '100%',
 70      padding: 0,
 71      border: 'none',
 72      outline: 'none',
 73      fill: '#clear',
 74      preset: 'body',
 75      color: { '': '#text', disabled: '#text-disabled' },
 76    },
 77  
 78    Placeholder: {
 79      $: '[data-element="Input"]::placeholder',
 80      color: { '': '#text-soft', disabled: '#text-disabled' },
 81      opacity: 1,
 82    },
 83  
 84    Button: {
 85      display: 'grid',
 86      placeItems: 'center',
 87      flexShrink: 0,
 88      width: { '': '4x', 'size=small': '3x' },
 89      height: { '': '4x', 'size=small': '3x' },
 90      radius: { '': '1r', 'size=small': '.5x' },
 91      padding: 0,
 92      border: 'none',
 93      fill: {
 94        '': '#clear',
 95        '@own(hovered)': '#hover',
 96        '@own(pressed)': '#pressed',
 97        disabled: '#clear',
 98      },
 99      transition: {
100        '': 'fill ease-out',
101        '@reduced-motion': 'none',
102      },
103    },
104  
105    Icon: {
106      display: 'block',
107      color: { '': '#text-soft', disabled: '#text-disabled' },
108      rotate: { '': '0deg', open: '180deg' },
109      transition: {
110        '': 'rotate ease-out',
111        '@reduced-motion': 'none',
112      },
113    },
114  
115    Description: {
116      preset: 'caption',
117      color: '#text-soft',
118    },
119  
120    Error: {
121      preset: 'caption',
122      color: '#danger-text',
123    },
124  });
125  
126  /**
127   * The styles of the popover and the parts inside it: `Listbox`, `Option`,
128   * `Check` and `OptionLabel`. The popover renders in a portal, so the root's
129   * styles don't reach it.
130   */
131  export const comboBoxPopoverStyles = tastyStatic({
132    '$close-transition': '100ms',
133  
134    display: 'flex',
135    flow: 'column',
136    boxSizing: 'border-box',
137    width: '$trigger-width',
138    padding: '.5x',
139    border: '1bw solid #border',
140    radius: { '': '1cr', 'size=small': '1x' },
141    fill: '#popover',
142    shadow: '0 1x 3x #shadow',
143    opacity: { '': 1, 'entering | exiting': 0 },
144    translate: {
145      '': '0 0',
146      'entering | exiting': '0 -.5x',
147      '(entering | exiting) & placement=top': '0 .5x',
148    },
149    transition: {
150      '': 'opacity ease-out, translate ease-out',
151      exiting:
152        'opacity $close-transition ease-in, translate $close-transition ease-in',
153      '@reduced-motion': 'none',
154    },
155  
156    Listbox: {
157      display: 'flex',
158      flow: 'column',
159      flexGrow: 1,
160      height: 'min 0',
161      overflow: 'auto',
162      outline: 'none',
163    },
164  });
165  
166  /**
167   * The styles of one option and its parts: `Check` and `OptionLabel`. Every
168   * option renders in the popover's portal with its own states.
169   */
170  export const comboBoxOptionStyles = tastyStatic({
171    display: 'flex',
172    flow: 'row',
173    placeItems: 'center stretch',
174    gap: '1x',
175    flexShrink: 0,
176    boxSizing: 'border-box',
177    height: { '': '4x', 'size=small': '3.5x' },
178    radius: { '': '1r', 'size=small': '.5x' },
179    padding: '0 1x',
180    outline: 'none',
181    cursor: { '': 'pointer', disabled: 'default' },
182    fill: {
183      '': '#clear',
184      'hovered | focused': '#hover',
185      disabled: '#clear',
186    },
187  
188    Check: {
189      flexShrink: 0,
190      color: '#accent',
191      visibility: {
192        '': 'hidden',
193        selected: 'visible',
194        disabled: 'hidden',
195      },
196    },
197  
198    OptionLabel: {
199      preset: {
200        '': 'body',
201        selected: 'body strong',
202      },
203      color: { '': '#text', disabled: '#text-disabled' },
204    },
205  });
206  
207  export interface ComboBoxItem {
208    id: string;
209    name: string;
210  }
211  
212  /** Color tokens for one ComboBox: `{ '#field': '#fff' }` sets `--field-color`. */
213  export type ComboBoxTokens = Partial<Record<`#${string}`, string>>;
214  
215  function tokensToStyle(tokens?: ComboBoxTokens): CSSProperties | undefined {
216    if (!tokens) return undefined;
217    const style: Record<string, string> = {};
218    for (const [name, value] of Object.entries(tokens)) {
219      if (value != null) style[`--${name.slice(1)}-color`] = value;
220    }
221    return style as CSSProperties;
222  }
223  
224  export interface ComboBoxProps extends Omit<
225    AriaComboBoxProps<ComboBoxItem>,
226    'children' | 'items' | 'className' | 'style'
227  > {
228    /**
229     * The styles of the root and its parts. Extend the defaults and pass the
230     * result: `tastyStatic(comboBoxStyles, { Field: { … } })`.
231     */
232    styles?: StaticStyle;
233    /** The styles of the popover and its parts, extended the same way. */
234    popoverStyles?: StaticStyle;
235    /** The styles of every option and its parts (`Check`, `OptionLabel`). */
236    optionStyles?: StaticStyle;
237    /** Values of color tokens for this ComboBox, its popover included. */
238    tokens?: ComboBoxTokens;
239    items: ComboBoxItem[];
240    label: string;
241    placeholder?: string;
242    description?: string;
243    errorMessage?: string;
244    size?: 'small' | 'medium';
245  }
246  
247  /**
248   * A ComboBox built on React Aria Components, styled with Tasty at build time.
249   *
250   * Every part carries a `data-part` attribute, and the root and the popover a
251   * `data-size` attribute. Keep the `data-part` attributes on the same elements.
252   */
253  export function ComboBox({
254    items,
255    label,
256    placeholder,
257    description,
258    errorMessage,
259    size = 'medium',
260    styles = comboBoxStyles,
261    popoverStyles = comboBoxPopoverStyles,
262    optionStyles = comboBoxOptionStyles,
263    tokens,
264    ...props
265  }: ComboBoxProps) {
266    const style = tokensToStyle(tokens);
267    return (
268      <AriaComboBox
269        {...props}
270        items={items}
271        className={styles.className}
272        style={style}
273        data-part="root"
274        data-size={size}
275      >
276        <Label data-part="label" data-element="Label">
277          {label}
278        </Label>
279        <Group data-part="field" data-element="Field">
280          <Input
281            data-part="input"
282            data-element="Input"
283            placeholder={placeholder}
284          />
285          <Button data-part="button" data-element="Button">
286            <ChevronIcon data-part="icon" data-element="Icon" />
287          </Button>
288        </Group>
289        {description && (
290          <Text
291            slot="description"
292            data-part="description"
293            data-element="Description"
294          >
295            {description}
296          </Text>
297        )}
298        {errorMessage && (
299          <FieldError data-part="error" data-element="Error">
300            {errorMessage}
301          </FieldError>
302        )}
303        <Popover
304          className={popoverStyles.className}
305          style={style}
306          data-part="popover"
307          data-size={size}
308          offset={4}
309          maxHeight={280}
310        >
311          <ListBox data-part="listbox" data-element="Listbox">
312            {(item: ComboBoxItem) => (
313              <ListBoxItem
314                id={item.id}
315                className={optionStyles.className}
316                data-size={size}
317                textValue={item.name}
318                data-part="option"
319                data-element="Option"
320              >
321                <CheckIcon data-part="check" data-element="Check" />
322                <span data-part="option-label" data-element="OptionLabel">
323                  {item.name}
324                </span>
325              </ListBoxItem>
326            )}
327          </ListBox>
328        </Popover>
329      </AriaComboBox>
330    );
331  }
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
14      default: { fontSize: '14px', lineHeight: '20px', fontWeight: '400' },
15      body: {
16        fontSize: '14px',
17        lineHeight: '20px',
18        fontWeight: '400',
19        boldFontWeight: '600',
20      },
21      caption: {
22        fontSize: '12px',
23        lineHeight: '16px',
24        fontWeight: '400',
25        boldFontWeight: '600',
26      },
27    },
28    tokens: {
29      ...colorTokens,
30      // The duration of every transition that names none.
31      $transition: { '': '150ms', '@reduced-motion': '0s' },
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
12    states: ['@dark', '@high-contrast', '@reduced-motion'],
13    presets: ['default', 'body', 'caption'],
14  } satisfies TastyExtensionConfig & TastyValidationConfig;
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -1,3 +1,4 @@
+import type { CSSProperties } from 'react';
 import {
   Button,
   ComboBox as AriaComboBox,
@@ -11,18 +12,230 @@
   Text,
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
+import { tastyStatic } from '@tenphi/tasty/static';
+import type { StaticStyle } from '@tenphi/tasty/static';
 
 import { CheckIcon, ChevronIcon } from './icons';
 
+/**
+ * The styles of the root and the parts inside it. A part is a sub-element:
+ * the capitalized keys `Label`, `Field`, `Input`, `Placeholder`, `Button`,
+ * `Icon`, `Description` and `Error`.
+ */
+export const comboBoxStyles = tastyStatic({
+  display: 'flex',
+  flow: 'column',
+  gap: '1r',
+  width: '30x',
+
+  Label: {
+    preset: 'caption strong',
+    color: { '': '#text', disabled: '#text-disabled' },
+  },
+
+  Field: {
+    display: 'flex',
+    flow: 'row',
+    placeItems: 'center stretch',
+    gap: '.5x',
+    boxSizing: 'border-box',
+    height: { '': '5x', 'size=small': '4x' },
+    radius: { '': '1x', 'size=small': '1r' },
+    padding: { '': '0 .5x 0 1.5x', 'size=small': '0 .5x 0 1.25x' },
+    border: {
+      '': '1bw solid #border',
+      '@own(hovered)': '1bw solid #border-strong',
+      focused: '1bw solid #accent',
+      invalid: '1bw solid #danger',
+      disabled: '1bw solid #border',
+    },
+    fill: { '': '#field', disabled: '#field-disabled' },
+    outline: {
+      '': 'none',
+      focused: '.25x solid #focus / 0',
+      'invalid & focused': '.25x solid #danger-focus / 0',
+      disabled: 'none',
+    },
+    transition: {
+      '': 'border ease-out, outline ease-out',
+      '@reduced-motion': 'none',
+    },
+  },
+
+  Input: {
+    flexGrow: 1,
+    flexShrink: 1,
+    width: 'min 0',
+    height: '100%',
+    padding: 0,
+    border: 'none',
+    outline: 'none',
+    fill: '#clear',
+    preset: 'body',
+    color: { '': '#text', disabled: '#text-disabled' },
+  },
+
+  Placeholder: {
+    $: '[data-element="Input"]::placeholder',
+    color: { '': '#text-soft', disabled: '#text-disabled' },
+    opacity: 1,
+  },
+
+  Button: {
+    display: 'grid',
+    placeItems: 'center',
+    flexShrink: 0,
+    width: { '': '4x', 'size=small': '3x' },
+    height: { '': '4x', 'size=small': '3x' },
+    radius: { '': '1r', 'size=small': '.5x' },
+    padding: 0,
+    border: 'none',
+    fill: {
+      '': '#clear',
+      '@own(hovered)': '#hover',
+      '@own(pressed)': '#pressed',
+      disabled: '#clear',
+    },
+    transition: {
+      '': 'fill ease-out',
+      '@reduced-motion': 'none',
+    },
+  },
+
+  Icon: {
+    display: 'block',
+    color: { '': '#text-soft', disabled: '#text-disabled' },
+    rotate: { '': '0deg', open: '180deg' },
+    transition: {
+      '': 'rotate ease-out',
+      '@reduced-motion': 'none',
+    },
+  },
+
+  Description: {
+    preset: 'caption',
+    color: '#text-soft',
+  },
+
+  Error: {
+    preset: 'caption',
+    color: '#danger-text',
+  },
+});
+
+/**
+ * The styles of the popover and the parts inside it: `Listbox`, `Option`,
+ * `Check` and `OptionLabel`. The popover renders in a portal, so the root's
+ * styles don't reach it.
+ */
+export const comboBoxPopoverStyles = tastyStatic({
+  '$close-transition': '100ms',
+
+  display: 'flex',
+  flow: 'column',
+  boxSizing: 'border-box',
+  width: '$trigger-width',
+  padding: '.5x',
+  border: '1bw solid #border',
+  radius: { '': '1cr', 'size=small': '1x' },
+  fill: '#popover',
+  shadow: '0 1x 3x #shadow',
+  opacity: { '': 1, 'entering | exiting': 0 },
+  translate: {
+    '': '0 0',
+    'entering | exiting': '0 -.5x',
+    '(entering | exiting) & placement=top': '0 .5x',
+  },
+  transition: {
+    '': 'opacity ease-out, translate ease-out',
+    exiting:
+      'opacity $close-transition ease-in, translate $close-transition ease-in',
+    '@reduced-motion': 'none',
+  },
+
+  Listbox: {
+    display: 'flex',
+    flow: 'column',
+    flexGrow: 1,
+    height: 'min 0',
+    overflow: 'auto',
+    outline: 'none',
+  },
+});
+
+/**
+ * The styles of one option and its parts: `Check` and `OptionLabel`. Every
+ * option renders in the popover's portal with its own states.
+ */
+export const comboBoxOptionStyles = tastyStatic({
+  display: 'flex',
+  flow: 'row',
+  placeItems: 'center stretch',
+  gap: '1x',
+  flexShrink: 0,
+  boxSizing: 'border-box',
+  height: { '': '4x', 'size=small': '3.5x' },
+  radius: { '': '1r', 'size=small': '.5x' },
+  padding: '0 1x',
+  outline: 'none',
+  cursor: { '': 'pointer', disabled: 'default' },
+  fill: {
+    '': '#clear',
+    'hovered | focused': '#hover',
+    disabled: '#clear',
+  },
+
+  Check: {
+    flexShrink: 0,
+    color: '#accent',
+    visibility: {
+      '': 'hidden',
+      selected: 'visible',
+      disabled: 'hidden',
+    },
+  },
+
+  OptionLabel: {
+    preset: {
+      '': 'body',
+      selected: 'body strong',
+    },
+    color: { '': '#text', disabled: '#text-disabled' },
+  },
+});
+
 export interface ComboBoxItem {
   id: string;
   name: string;
 }
 
+/** Color tokens for one ComboBox: `{ '#field': '#fff' }` sets `--field-color`. */
+export type ComboBoxTokens = Partial<Record<`#${string}`, string>>;
+
+function tokensToStyle(tokens?: ComboBoxTokens): CSSProperties | undefined {
+  if (!tokens) return undefined;
+  const style: Record<string, string> = {};
+  for (const [name, value] of Object.entries(tokens)) {
+    if (value != null) style[`--${name.slice(1)}-color`] = value;
+  }
+  return style as CSSProperties;
+}
+
 export interface ComboBoxProps extends Omit<
   AriaComboBoxProps<ComboBoxItem>,
-  'children' | 'items'
+  'children' | 'items' | 'className' | 'style'
 > {
+  /**
+   * The styles of the root and its parts. Extend the defaults and pass the
+   * result: `tastyStatic(comboBoxStyles, { Field: { … } })`.
+   */
+  styles?: StaticStyle;
+  /** The styles of the popover and its parts, extended the same way. */
+  popoverStyles?: StaticStyle;
+  /** The styles of every option and its parts (`Check`, `OptionLabel`). */
+  optionStyles?: StaticStyle;
+  /** Values of color tokens for this ComboBox, its popover included. */
+  tokens?: ComboBoxTokens;
   items: ComboBoxItem[];
   label: string;
   placeholder?: string;
@@ -32,7 +245,7 @@
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Tasty at build time.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
  * `data-size` attribute. Keep the `data-part` attributes on the same elements.
@@ -44,31 +257,71 @@
   description,
   errorMessage,
   size = 'medium',
+  styles = comboBoxStyles,
+  popoverStyles = comboBoxPopoverStyles,
+  optionStyles = comboBoxOptionStyles,
+  tokens,
   ...props
 }: ComboBoxProps) {
+  const style = tokensToStyle(tokens);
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
+      className={styles.className}
+      style={style}
+      data-part="root"
+      data-size={size}
+    >
+      <Label data-part="label" data-element="Label">
+        {label}
+      </Label>
+      <Group data-part="field" data-element="Field">
+        <Input
+          data-part="input"
+          data-element="Input"
+          placeholder={placeholder}
+        />
+        <Button data-part="button" data-element="Button">
+          <ChevronIcon data-part="icon" data-element="Icon" />
         </Button>
       </Group>
       {description && (
-        <Text slot="description" data-part="description">
+        <Text
+          slot="description"
+          data-part="description"
+          data-element="Description"
+        >
           {description}
         </Text>
       )}
       {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
+        <FieldError data-part="error" data-element="Error">
+          {errorMessage}
+        </FieldError>
       )}
-      <Popover data-part="popover" data-size={size} offset={4} maxHeight={280}>
-        <ListBox data-part="listbox">
+      <Popover
+        className={popoverStyles.className}
+        style={style}
+        data-part="popover"
+        data-size={size}
+        offset={4}
+        maxHeight={280}
+      >
+        <ListBox data-part="listbox" data-element="Listbox">
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
+            <ListBoxItem
+              id={item.id}
+              className={optionStyles.className}
+              data-size={size}
+              textValue={item.name}
+              data-part="option"
+              data-element="Option"
+            >
+              <CheckIcon data-part="check" data-element="Check" />
+              <span data-part="option-label" data-element="OptionLabel">
+                {item.name}
+              </span>
             </ListBoxItem>
           )}
         </ListBox>
```

```diff
--- a/tasty-zero.config.ts
+++ b/tasty-zero.config.ts
@@ -8,6 +8,26 @@
   states: {
     '@dark': '@media(prefers-color-scheme: dark)',
     '@high-contrast': '@media(prefers-contrast: more)',
+    '@reduced-motion': '@media(prefers-reduced-motion: reduce)',
+  },
+  presets: {
+    default: { fontSize: '14px', lineHeight: '20px', fontWeight: '400' },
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
+    // The duration of every transition that names none.
+    $transition: { '': '150ms', '@reduced-motion': '0s' },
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
+  states: ['@dark', '@high-contrast', '@reduced-motion'],
+  presets: ['default', 'body', 'caption'],
 } satisfies TastyExtensionConfig & TastyValidationConfig;
```
