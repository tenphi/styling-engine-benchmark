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
I styled the ComboBox in `src/ComboBox.tsx` with `tastyStatic()`, so all of its CSS is generated at build time. `pnpm build`, `typecheck`, `lint` and `screenshot` all pass.

**Checks:** I measured the built page in a browser against the spec, in both sizes:
- sizes, corner radii, spacing, fonts and colors;
- the hover, focus, invalid and disabled field states;
- the popover's position, its flip above the field near the page bottom, and the scrolling list;
- the option states.

All matched. To prove the customization works from another file, I temporarily changed `CustomizedDemo.tsx` to restyle the root, change the field's hover border and override the color tokens. All three took effect, including inside the popover, and the default ComboBoxes stayed the same. I then reverted that file.

**Config changes:** I also edited two config files, and the color tokens are unchanged:
- `tasty-zero.config.ts` now adds two text presets (`t3` at 14/20 and `t4` at 12/16, both 600 when bold), a `@reduced-motion` state, and two duration tokens: `$transition` at 150ms and `$exit-transition` at 100ms. Setting `$transition` globally means any other Tasty style on the page that leaves out a duration now gets 150ms too.
- `tasty.config.ts` lists these new names, and `tasty:config-sync` reports the two files in sync.

## How a user customizes the ComboBox

Each part with its own states has an exported style base:

| Base | Part | Sub-elements inside it |
| --- | --- | --- |
| `comboBoxStyles` | root | `Label`, `Icon`, `Description`, `Error` |
| `comboBoxFieldStyles` | field | |
| `comboBoxInputStyles` | input | `Placeholder` |
| `comboBoxButtonStyles` | button | |
| `comboBoxPopoverStyles` | popover | |
| `comboBoxListBoxStyles` | listbox | |
| `comboBoxOptionStyles` | option | `Check`, `OptionLabel` |

To change a part, extend its base with `tastyStatic(base, {...})` and pass the result to the matching prop: `styles`, `fieldStyles`, `inputStyles`, `buttonStyles`, `popoverStyles`, `listBoxStyles` or `optionStyles`. If a state map has no `''` key, it only adds or overrides those states and keeps the rest. To set color tokens for one ComboBox, pass a `tastyStatic` object of token values as `tokens`. It applies to the root and to the popover, which renders outside the root.

```tsx
const root = tastyStatic(comboBoxStyles, { width: '100%', Label: { color: '#brand' } });
const field = tastyStatic(comboBoxFieldStyles, { border: { hovered: '1bw #brand' } }); // only the hovered border
const brand = tastyStatic({ '#accent': '#brand', '#focus': '#brand-focus' });

<ComboBox styles={root} fieldStyles={field} tokens={brand} … />
```

Define these at module level, because the Babel plugin turns each call into CSS when it builds the file.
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
 15  import type { StaticStyle } from '@tenphi/tasty/static';
 16  
 17  import { CheckIcon, ChevronIcon } from './icons';
 18  
 19  /*
 20   * The styles of the ComboBox, one `tastyStatic()` base per part that has its
 21   * own states. The simple parts are sub-elements (`data-element`) of the base
 22   * whose states they follow:
 23   *
 24   * | Base                  | Part      | Sub-elements                         |
 25   * | --------------------- | --------- | ------------------------------------ |
 26   * | `comboBoxStyles`      | `root`    | `Label`, `Icon`, `Description`, `Error` |
 27   * | `comboBoxFieldStyles` | `field`   |                                      |
 28   * | `comboBoxInputStyles` | `input`   | `Placeholder` (its `::placeholder`)  |
 29   * | `comboBoxButtonStyles`| `button`  |                                      |
 30   * | `comboBoxPopoverStyles` | `popover` |                                    |
 31   * | `comboBoxListBoxStyles` | `listbox` |                                    |
 32   * | `comboBoxOptionStyles`| `option`  | `Check`, `OptionLabel`               |
 33   *
 34   * To restyle a part, extend its base with `tastyStatic(base, styles)` and pass
 35   * the result in the matching prop. A state map without `''` merges into the
 36   * base's states, so `{ border: { hovered: '1bw #brand' } }` changes only the
 37   * hovered border.
 38   */
 39  
 40  /** The root: a vertical stack, and the parts that follow its states. */
 41  export const comboBoxStyles = tastyStatic({
 42    display: 'flex',
 43    flow: 'column',
 44    gap: '.75x',
 45    width: '30x',
 46  
 47    Label: {
 48      preset: 't4 / strong',
 49      color: { '': '#text', disabled: '#text-disabled' },
 50    },
 51  
 52    // The chevron in the button: it turns while the list is open.
 53    Icon: {
 54      display: 'block',
 55      flexShrink: 0,
 56      color: { '': '#text-soft', disabled: '#text-disabled' },
 57      rotate: { '': '0deg', open: '180deg' },
 58      transition: {
 59        '': 'rotate ease-out',
 60        '@reduced-motion': 'none',
 61      },
 62    },
 63  
 64    Description: {
 65      preset: 't4',
 66      color: '#text-soft',
 67    },
 68  
 69    Error: {
 70      preset: 't4',
 71      color: '#danger-text',
 72    },
 73  });
 74  
 75  /** The box that holds the input and the button. */
 76  export const comboBoxFieldStyles = tastyStatic({
 77    display: 'flex',
 78    alignItems: 'center',
 79    gap: '.5x',
 80    boxSizing: 'border-box',
 81    height: { '': '5x', 'size=small': '4x' },
 82    padding: {
 83      '': '1.5x left, .5x right',
 84      'size=small': '1.25x left, .5x right',
 85    },
 86    radius: { '': '1x', 'size=small': '1r' },
 87    fill: { '': '#field', disabled: '#field-disabled' },
 88    border: {
 89      '': '1bw #border',
 90      hovered: '1bw #border-strong',
 91      'focus-within': '1bw #accent',
 92      invalid: '1bw #danger',
 93      disabled: '1bw #border',
 94    },
 95    outline: {
 96      '': '0 #clear',
 97      'focus-within': '2bw #focus / 0',
 98      'invalid & focus-within': '2bw #danger-focus / 0',
 99      disabled: '0 #clear',
100    },
101    transition: {
102      '': 'border ease-out, outline ease-out',
103      '@reduced-motion': 'none',
104    },
105  });
106  
107  /** The text input. The field shows its states. */
108  export const comboBoxInputStyles = tastyStatic({
109    flexGrow: 1,
110    width: 'min 0',
111    margin: '0',
112    padding: '0',
113    border: 'none',
114    outline: '0',
115    fill: '#clear',
116    preset: 't3',
117    color: { '': '#text', disabled: '#text-disabled' },
118  
119    Placeholder: {
120      $: '&::placeholder',
121      color: { '': '#text-soft', disabled: '#text-disabled' },
122      opacity: 1,
123    },
124  });
125  
126  /** The button that opens the list. */
127  export const comboBoxButtonStyles = tastyStatic({
128    display: 'grid',
129    placeItems: 'center',
130    flexShrink: 0,
131    boxSizing: 'border-box',
132    width: { '': '4x', 'size=small': '3x' },
133    height: { '': '4x', 'size=small': '3x' },
134    margin: '0',
135    padding: '0',
136    border: 'none',
137    outline: '0',
138    radius: { '': '1r', 'size=small': '.5x' },
139    fill: {
140      '': '#clear',
141      hovered: '#hover',
142      pressed: '#pressed',
143      disabled: '#clear',
144    },
145    transition: {
146      '': 'fill ease-out',
147      '@reduced-motion': 'none',
148    },
149  });
150  
151  /** The floating box with the list. It renders in a portal. */
152  export const comboBoxPopoverStyles = tastyStatic({
153    display: 'flex',
154    flow: 'column',
155    boxSizing: 'border-box',
156    width: '$trigger-width',
157    padding: '.5x',
158    border: '1bw #border',
159    radius: { '': '1cr', 'size=small': '1x' },
160    fill: '#popover',
161    shadow: '0 1x 3x 0 #shadow',
162    outline: '0',
163  
164    // Opening: from 4px above (below when it opens above the field), fading in.
165    // Closing: back there, fading out.
166    opacity: { '': '1', 'entering | exiting': '0' },
167    translate: {
168      '': '0 0',
169      'entering | exiting': '0 -.5x',
170      '(entering | exiting) & placement=top': '0 .5x',
171    },
172    transition: {
173      '': 'opacity ease-out, translate ease-out',
174      exiting:
175        'opacity $exit-transition ease-in, translate $exit-transition ease-in',
176      '@reduced-motion': 'none',
177    },
178  });
179  
180  /** The list inside the popover: it scrolls when the options don't fit. */
181  export const comboBoxListBoxStyles = tastyStatic({
182    display: 'flex',
183    flow: 'column',
184    flexGrow: 1,
185    height: 'min 0',
186    overflow: 'auto',
187    outline: '0',
188  });
189  
190  /** One row of the list. */
191  export const comboBoxOptionStyles = tastyStatic({
192    display: 'flex',
193    alignItems: 'center',
194    gap: '1x',
195    flexShrink: 0,
196    boxSizing: 'border-box',
197    height: { '': '4x', 'size=small': '3.5x' },
198    padding: '1x left right',
199    radius: { '': '1r', 'size=small': '.5x' },
200    outline: '0',
201    cursor: { '': 'default', disabled: 'not-allowed' },
202    fill: {
203      '': '#clear',
204      'hovered | focused': '#hover',
205      disabled: '#clear',
206    },
207  
208    Check: {
209      display: 'block',
210      flexShrink: 0,
211      color: '#accent',
212      visibility: { '': 'hidden', selected: 'visible', disabled: 'hidden' },
213    },
214  
215    OptionLabel: {
216      flexGrow: 1,
217      width: 'min 0',
218      textOverflow: 'ellipsis',
219      preset: { '': 't3', selected: 't3 / strong' },
220      color: { '': '#text', disabled: '#text-disabled' },
221    },
222  });
223  
224  export interface ComboBoxItem {
225    id: string;
226    name: string;
227  }
228  
229  export interface ComboBoxProps extends Omit<
230    AriaComboBoxProps<ComboBoxItem>,
231    'children' | 'items'
232  > {
233    items: ComboBoxItem[];
234    label: string;
235    placeholder?: string;
236    description?: string;
237    errorMessage?: string;
238    size?: 'small' | 'medium';
239    /**
240     * The styles of the root and its sub-elements (`Label`, `Icon`,
241     * `Description`, `Error`): `tastyStatic(comboBoxStyles, { … })`.
242     */
243    styles?: StaticStyle;
244    /** The field: `tastyStatic(comboBoxFieldStyles, { … })`. */
245    fieldStyles?: StaticStyle;
246    /** The input and its `Placeholder`: `tastyStatic(comboBoxInputStyles, { … })`. */
247    inputStyles?: StaticStyle;
248    /** The button: `tastyStatic(comboBoxButtonStyles, { … })`. */
249    buttonStyles?: StaticStyle;
250    /** The popover: `tastyStatic(comboBoxPopoverStyles, { … })`. */
251    popoverStyles?: StaticStyle;
252    /** The list: `tastyStatic(comboBoxListBoxStyles, { … })`. */
253    listBoxStyles?: StaticStyle;
254    /**
255     * An option and its sub-elements (`Check`, `OptionLabel`):
256     * `tastyStatic(comboBoxOptionStyles, { … })`.
257     */
258    optionStyles?: StaticStyle;
259    /**
260     * Token values for this ComboBox only, set on the root and on the popover
261     * (which renders in a portal): `tastyStatic({ '#accent': '#brand' })`.
262     */
263    tokens?: StaticStyle;
264  }
265  
266  /**
267   * A ComboBox built on React Aria Components, styled with Tasty at build time.
268   *
269   * Every part carries a `data-part` attribute, and the root and the popover a
270   * `data-size` attribute. Keep the `data-part` attributes on the same elements.
271   */
272  export function ComboBox({
273    items,
274    label,
275    placeholder,
276    description,
277    errorMessage,
278    size = 'medium',
279    className,
280    styles = comboBoxStyles,
281    fieldStyles = comboBoxFieldStyles,
282    inputStyles = comboBoxInputStyles,
283    buttonStyles = comboBoxButtonStyles,
284    popoverStyles = comboBoxPopoverStyles,
285    listBoxStyles = comboBoxListBoxStyles,
286    optionStyles = comboBoxOptionStyles,
287    tokens,
288    ...props
289  }: ComboBoxProps) {
290    const tokenClass = tokens?.className;
291  
292    return (
293      <AriaComboBox
294        {...props}
295        items={items}
296        className={(renderProps) =>
297          join(
298            styles.className,
299            tokenClass,
300            typeof className === 'function' ? className(renderProps) : className,
301          )
302        }
303        data-part="root"
304        data-size={size}
305      >
306        <Label data-part="label" data-element="Label">
307          {label}
308        </Label>
309        <Group
310          data-part="field"
311          data-size={size}
312          className={fieldStyles.className}
313        >
314          <Input
315            data-part="input"
316            placeholder={placeholder}
317            className={inputStyles.className}
318          />
319          <Button
320            data-part="button"
321            data-size={size}
322            className={buttonStyles.className}
323          >
324            <ChevronIcon data-part="icon" data-element="Icon" />
325          </Button>
326        </Group>
327        {description && (
328          <Text
329            slot="description"
330            data-part="description"
331            data-element="Description"
332          >
333            {description}
334          </Text>
335        )}
336        {errorMessage && (
337          <FieldError data-part="error" data-element="Error">
338            {errorMessage}
339          </FieldError>
340        )}
341        <Popover
342          data-part="popover"
343          data-size={size}
344          offset={4}
345          maxHeight={280}
346          className={join(popoverStyles.className, tokenClass)}
347        >
348          <ListBox data-part="listbox" className={listBoxStyles.className}>
349            {(item: ComboBoxItem) => (
350              <ListBoxItem
351                id={item.id}
352                textValue={item.name}
353                data-part="option"
354                data-size={size}
355                className={optionStyles.className}
356              >
357                <CheckIcon data-part="check" data-element="Check" />
358                <span data-part="option-label" data-element="OptionLabel">
359                  {item.name}
360                </span>
361              </ListBoxItem>
362            )}
363          </ListBox>
364        </Popover>
365      </AriaComboBox>
366    );
367  }
368  
369  function join(...classNames: (string | undefined)[]) {
370    return classNames.filter(Boolean).join(' ');
371  }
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
13    tokens: {
14      ...colorTokens,
15      // Motion: every transition that names no duration takes `$transition`.
16      $transition: '150ms',
17      '$exit-transition': '100ms',
18    },
19    presets: {
20      // Body text: 14/20, weight 400 (600 with `/ strong`).
21      t3: {
22        fontSize: '14px',
23        lineHeight: '20px',
24        fontWeight: '400',
25        boldFontWeight: '600',
26      },
27      // Small text: 12/16, weight 400 (600 with `/ strong`).
28      t4: {
29        fontSize: '12px',
30        lineHeight: '16px',
31        fontWeight: '400',
32        boldFontWeight: '600',
33      },
34    },
35  } satisfies TastyZeroConfig;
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
12    states: ['@dark', '@high-contrast', '@reduced-motion'],
13    presets: ['t3', 't4'],
14  } satisfies TastyExtensionConfig & TastyValidationConfig;
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -11,9 +11,216 @@
   Text,
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
+import { tastyStatic } from '@tenphi/tasty/static';
+import type { StaticStyle } from '@tenphi/tasty/static';
 
 import { CheckIcon, ChevronIcon } from './icons';
 
+/*
+ * The styles of the ComboBox, one `tastyStatic()` base per part that has its
+ * own states. The simple parts are sub-elements (`data-element`) of the base
+ * whose states they follow:
+ *
+ * | Base                  | Part      | Sub-elements                         |
+ * | --------------------- | --------- | ------------------------------------ |
+ * | `comboBoxStyles`      | `root`    | `Label`, `Icon`, `Description`, `Error` |
+ * | `comboBoxFieldStyles` | `field`   |                                      |
+ * | `comboBoxInputStyles` | `input`   | `Placeholder` (its `::placeholder`)  |
+ * | `comboBoxButtonStyles`| `button`  |                                      |
+ * | `comboBoxPopoverStyles` | `popover` |                                    |
+ * | `comboBoxListBoxStyles` | `listbox` |                                    |
+ * | `comboBoxOptionStyles`| `option`  | `Check`, `OptionLabel`               |
+ *
+ * To restyle a part, extend its base with `tastyStatic(base, styles)` and pass
+ * the result in the matching prop. A state map without `''` merges into the
+ * base's states, so `{ border: { hovered: '1bw #brand' } }` changes only the
+ * hovered border.
+ */
+
+/** The root: a vertical stack, and the parts that follow its states. */
+export const comboBoxStyles = tastyStatic({
+  display: 'flex',
+  flow: 'column',
+  gap: '.75x',
+  width: '30x',
+
+  Label: {
+    preset: 't4 / strong',
+    color: { '': '#text', disabled: '#text-disabled' },
+  },
+
+  // The chevron in the button: it turns while the list is open.
+  Icon: {
+    display: 'block',
+    flexShrink: 0,
+    color: { '': '#text-soft', disabled: '#text-disabled' },
+    rotate: { '': '0deg', open: '180deg' },
+    transition: {
+      '': 'rotate ease-out',
+      '@reduced-motion': 'none',
+    },
+  },
+
+  Description: {
+    preset: 't4',
+    color: '#text-soft',
+  },
+
+  Error: {
+    preset: 't4',
+    color: '#danger-text',
+  },
+});
+
+/** The box that holds the input and the button. */
+export const comboBoxFieldStyles = tastyStatic({
+  display: 'flex',
+  alignItems: 'center',
+  gap: '.5x',
+  boxSizing: 'border-box',
+  height: { '': '5x', 'size=small': '4x' },
+  padding: {
+    '': '1.5x left, .5x right',
+    'size=small': '1.25x left, .5x right',
+  },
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
+    '': '0 #clear',
+    'focus-within': '2bw #focus / 0',
+    'invalid & focus-within': '2bw #danger-focus / 0',
+    disabled: '0 #clear',
+  },
+  transition: {
+    '': 'border ease-out, outline ease-out',
+    '@reduced-motion': 'none',
+  },
+});
+
+/** The text input. The field shows its states. */
+export const comboBoxInputStyles = tastyStatic({
+  flexGrow: 1,
+  width: 'min 0',
+  margin: '0',
+  padding: '0',
+  border: 'none',
+  outline: '0',
+  fill: '#clear',
+  preset: 't3',
+  color: { '': '#text', disabled: '#text-disabled' },
+
+  Placeholder: {
+    $: '&::placeholder',
+    color: { '': '#text-soft', disabled: '#text-disabled' },
+    opacity: 1,
+  },
+});
+
+/** The button that opens the list. */
+export const comboBoxButtonStyles = tastyStatic({
+  display: 'grid',
+  placeItems: 'center',
+  flexShrink: 0,
+  boxSizing: 'border-box',
+  width: { '': '4x', 'size=small': '3x' },
+  height: { '': '4x', 'size=small': '3x' },
+  margin: '0',
+  padding: '0',
+  border: 'none',
+  outline: '0',
+  radius: { '': '1r', 'size=small': '.5x' },
+  fill: {
+    '': '#clear',
+    hovered: '#hover',
+    pressed: '#pressed',
+    disabled: '#clear',
+  },
+  transition: {
+    '': 'fill ease-out',
+    '@reduced-motion': 'none',
+  },
+});
+
+/** The floating box with the list. It renders in a portal. */
+export const comboBoxPopoverStyles = tastyStatic({
+  display: 'flex',
+  flow: 'column',
+  boxSizing: 'border-box',
+  width: '$trigger-width',
+  padding: '.5x',
+  border: '1bw #border',
+  radius: { '': '1cr', 'size=small': '1x' },
+  fill: '#popover',
+  shadow: '0 1x 3x 0 #shadow',
+  outline: '0',
+
+  // Opening: from 4px above (below when it opens above the field), fading in.
+  // Closing: back there, fading out.
+  opacity: { '': '1', 'entering | exiting': '0' },
+  translate: {
+    '': '0 0',
+    'entering | exiting': '0 -.5x',
+    '(entering | exiting) & placement=top': '0 .5x',
+  },
+  transition: {
+    '': 'opacity ease-out, translate ease-out',
+    exiting:
+      'opacity $exit-transition ease-in, translate $exit-transition ease-in',
+    '@reduced-motion': 'none',
+  },
+});
+
+/** The list inside the popover: it scrolls when the options don't fit. */
+export const comboBoxListBoxStyles = tastyStatic({
+  display: 'flex',
+  flow: 'column',
+  flexGrow: 1,
+  height: 'min 0',
+  overflow: 'auto',
+  outline: '0',
+});
+
+/** One row of the list. */
+export const comboBoxOptionStyles = tastyStatic({
+  display: 'flex',
+  alignItems: 'center',
+  gap: '1x',
+  flexShrink: 0,
+  boxSizing: 'border-box',
+  height: { '': '4x', 'size=small': '3.5x' },
+  padding: '1x left right',
+  radius: { '': '1r', 'size=small': '.5x' },
+  outline: '0',
+  cursor: { '': 'default', disabled: 'not-allowed' },
+  fill: {
+    '': '#clear',
+    'hovered | focused': '#hover',
+    disabled: '#clear',
+  },
+
+  Check: {
+    display: 'block',
+    flexShrink: 0,
+    color: '#accent',
+    visibility: { '': 'hidden', selected: 'visible', disabled: 'hidden' },
+  },
+
+  OptionLabel: {
+    flexGrow: 1,
+    width: 'min 0',
+    textOverflow: 'ellipsis',
+    preset: { '': 't3', selected: 't3 / strong' },
+    color: { '': '#text', disabled: '#text-disabled' },
+  },
+});
+
 export interface ComboBoxItem {
   id: string;
   name: string;
@@ -29,10 +236,35 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /**
+   * The styles of the root and its sub-elements (`Label`, `Icon`,
+   * `Description`, `Error`): `tastyStatic(comboBoxStyles, { … })`.
+   */
+  styles?: StaticStyle;
+  /** The field: `tastyStatic(comboBoxFieldStyles, { … })`. */
+  fieldStyles?: StaticStyle;
+  /** The input and its `Placeholder`: `tastyStatic(comboBoxInputStyles, { … })`. */
+  inputStyles?: StaticStyle;
+  /** The button: `tastyStatic(comboBoxButtonStyles, { … })`. */
+  buttonStyles?: StaticStyle;
+  /** The popover: `tastyStatic(comboBoxPopoverStyles, { … })`. */
+  popoverStyles?: StaticStyle;
+  /** The list: `tastyStatic(comboBoxListBoxStyles, { … })`. */
+  listBoxStyles?: StaticStyle;
+  /**
+   * An option and its sub-elements (`Check`, `OptionLabel`):
+   * `tastyStatic(comboBoxOptionStyles, { … })`.
+   */
+  optionStyles?: StaticStyle;
+  /**
+   * Token values for this ComboBox only, set on the root and on the popover
+   * (which renders in a portal): `tastyStatic({ '#accent': '#brand' })`.
+   */
+  tokens?: StaticStyle;
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Tasty at build time.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
  * `data-size` attribute. Keep the `data-part` attributes on the same elements.
@@ -44,31 +276,88 @@
   description,
   errorMessage,
   size = 'medium',
+  className,
+  styles = comboBoxStyles,
+  fieldStyles = comboBoxFieldStyles,
+  inputStyles = comboBoxInputStyles,
+  buttonStyles = comboBoxButtonStyles,
+  popoverStyles = comboBoxPopoverStyles,
+  listBoxStyles = comboBoxListBoxStyles,
+  optionStyles = comboBoxOptionStyles,
+  tokens,
   ...props
 }: ComboBoxProps) {
+  const tokenClass = tokens?.className;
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
+      className={(renderProps) =>
+        join(
+          styles.className,
+          tokenClass,
+          typeof className === 'function' ? className(renderProps) : className,
+        )
+      }
+      data-part="root"
+      data-size={size}
+    >
+      <Label data-part="label" data-element="Label">
+        {label}
+      </Label>
+      <Group
+        data-part="field"
+        data-size={size}
+        className={fieldStyles.className}
+      >
+        <Input
+          data-part="input"
+          placeholder={placeholder}
+          className={inputStyles.className}
+        />
+        <Button
+          data-part="button"
+          data-size={size}
+          className={buttonStyles.className}
+        >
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
+        data-part="popover"
+        data-size={size}
+        offset={4}
+        maxHeight={280}
+        className={join(popoverStyles.className, tokenClass)}
+      >
+        <ListBox data-part="listbox" className={listBoxStyles.className}>
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
+            <ListBoxItem
+              id={item.id}
+              textValue={item.name}
+              data-part="option"
+              data-size={size}
+              className={optionStyles.className}
+            >
+              <CheckIcon data-part="check" data-element="Check" />
+              <span data-part="option-label" data-element="OptionLabel">
+                {item.name}
+              </span>
             </ListBoxItem>
           )}
         </ListBox>
@@ -76,3 +365,7 @@
     </AriaComboBox>
   );
 }
+
+function join(...classNames: (string | undefined)[]) {
+  return classNames.filter(Boolean).join(' ');
+}
```

```diff
--- a/tasty-zero.config.ts
+++ b/tasty-zero.config.ts
@@ -8,6 +8,28 @@
   states: {
     '@dark': '@media(prefers-color-scheme: dark)',
     '@high-contrast': '@media(prefers-contrast: more)',
+    '@reduced-motion': '@media(prefers-reduced-motion: reduce)',
+  },
+  tokens: {
+    ...colorTokens,
+    // Motion: every transition that names no duration takes `$transition`.
+    $transition: '150ms',
+    '$exit-transition': '100ms',
+  },
+  presets: {
+    // Body text: 14/20, weight 400 (600 with `/ strong`).
+    t3: {
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+    // Small text: 12/16, weight 400 (600 with `/ strong`).
+    t4: {
+      fontSize: '12px',
+      lineHeight: '16px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
   },
-  tokens: colorTokens,
 } satisfies TastyZeroConfig;
```

```diff
--- a/tasty.config.ts
+++ b/tasty.config.ts
@@ -8,6 +8,7 @@
 
 export default {
   setup: './tasty-zero.config.ts',
-  tokens: Object.keys(colorTokens),
-  states: ['@dark', '@high-contrast'],
+  tokens: [...Object.keys(colorTokens), '$transition', '$exit-transition'],
+  states: ['@dark', '@high-contrast', '@reduced-motion'],
+  presets: ['t3', 't4'],
 } satisfies TastyExtensionConfig & TastyValidationConfig;
```
