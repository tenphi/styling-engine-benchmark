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
The ComboBox is now styled to the spec, using build-time `tastyStatic()`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass, and the screenshots match the spec. I also measured every case in a browser: the sizes, the 12px/10px input inset, the popover sitting 4px below the field (and above it in `flip`), the 280px scrolling list, option states and focus rings all came out as specified.

## How a user customizes it

`src/ComboBox.tsx` exports one base style per part that has its own states. The simple parts are sub-elements (capitalized keys) of one of them:

| Prop | Extend this base | Sub-elements |
|---|---|---|
| `styles` | `comboBoxStyles` (root) | `Label`, `Description`, `Error` |
| `fieldStyles` | `comboBoxFieldStyles` | `Input`, `Placeholder` |
| `buttonStyles` | `comboBoxButtonStyles` | `Icon` |
| `popoverStyles` | `comboBoxPopoverStyles` | `ListBox` |
| `optionStyles` | `comboBoxOptionStyles` | `Check`, `OptionLabel` |
| `tokens` | a token-only `tastyStatic({...})` | goes on both the root and the popover |

To customize, extend a base with `tastyStatic(base, styles)` and pass the result in the matching prop:

```tsx
const field = tastyStatic(comboBoxFieldStyles, { border: { hovered: '1bw #brand' } });
const option = tastyStatic(comboBoxOptionStyles, { Check: { color: '#brand' } });
const brand = tastyStatic({ '#accent': '#brand', '#focus': '#brand-focus' });

<ComboBox fieldStyles={field} optionStyles={option} tokens={brand} … />
```

- **One state only:** a state map without `''` merges into the base's states, so the example above changes only the hovered border.
- **Token values:** the `tokens` style is applied to the popover as well as the root, because the popover renders outside the root.
- **Sizes:** the field, button, popover and options carry `data-size`, so custom styles can use `size=small`.

I checked this with a temporary file (since deleted) that extended the bases from outside the component: it built and typechecked, and the CSS showed only the hover border, check color and token values changing.

## Changes outside the component
- **`tasty-zero.config.ts`:** added two text presets (`t2` at 14/20 and `t3` at 12/16, bold weight 600), the duration tokens `$transition: 150ms` and `$exit-transition: 100ms`, and a `@reduced-motion` alias. The presets were needed because the project had none and the lint rules don't allow raw font sizes.
- **`tasty.config.ts`:** lists those new names; `tasty:config-sync` reports it in sync.
- No color tokens were changed, and the files you listed are untouched.

## Spec details to know about
- **Transparent backgrounds** use Tasty's built-in `#clear`, which compiles to `transparent`. It isn't in `TOKENS.md`, but it's how Tasty writes "transparent".
- **Focus ring:** when there's no focus the ring is 0 wide rather than a transparent 2px one, so it doesn't show up in forced-colors mode. As a result its width animates along with its color over the 150ms.
- **Button while open:** React Aria marks the button as pressed while the list is open, so it shows the `pressed` background then.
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
 13  import type {
 14    ComboBoxProps as AriaComboBoxProps,
 15    ComboBoxRenderProps,
 16  } from 'react-aria-components';
 17  import { tastyStatic } from '@tenphi/tasty/static';
 18  import type { StaticStyle } from '@tenphi/tasty/static';
 19  
 20  import { CheckIcon, ChevronIcon } from './icons';
 21  
 22  export interface ComboBoxItem {
 23    id: string;
 24    name: string;
 25  }
 26  
 27  /*
 28   * The styles of the ComboBox, one `StaticStyle` per part that has its own
 29   * states or renders on its own. The simple parts are sub-elements of one of
 30   * them (a capitalized key, matched by `data-element`):
 31   *
 32   * | Style                  | Element  | Sub-elements                      |
 33   * | ---------------------- | -------- | --------------------------------- |
 34   * | `comboBoxStyles`       | root     | `Label`, `Description`, `Error`   |
 35   * | `comboBoxFieldStyles`  | field    | `Input`, `Placeholder`            |
 36   * | `comboBoxButtonStyles` | button   | `Icon`                            |
 37   * | `comboBoxPopoverStyles`| popover  | `ListBox`                         |
 38   * | `comboBoxOptionStyles` | option   | `Check`, `OptionLabel`            |
 39   *
 40   * To restyle a ComboBox, extend one with `tastyStatic(base, styles)` and pass
 41   * the result in the matching prop (`styles`, `fieldStyles`, …). A state map
 42   * without `''` merges into the base's states.
 43   *
 44   * The field, the button, the popover and the option carry `data-size`, so
 45   * their styles read `size=small`.
 46   */
 47  
 48  /** The root: a vertical stack of the label, the field and the help text. */
 49  export const comboBoxStyles = tastyStatic({
 50    display: 'flex',
 51    flow: 'column',
 52    gap: '.75x',
 53    width: '30x',
 54  
 55    Label: {
 56      preset: 't3 / strong',
 57      color: { '': '#text', disabled: '#text-disabled' },
 58    },
 59  
 60    Description: {
 61      preset: 't3',
 62      color: '#text-soft',
 63    },
 64  
 65    Error: {
 66      preset: 't3',
 67      color: '#danger-text',
 68    },
 69  });
 70  
 71  /** The field: the box that holds the input and the button. */
 72  export const comboBoxFieldStyles = tastyStatic({
 73    display: 'flex',
 74    flow: 'row',
 75    placeItems: 'center',
 76    gap: '.5x',
 77    height: { '': '5x', 'size=small': '4x' },
 78    padding: {
 79      '': '1.5x left, .5x right',
 80      'size=small': '1.25x left, .5x right',
 81    },
 82    radius: { '': '1x', 'size=small': '1r' },
 83    fill: { '': '#field', disabled: '#field-disabled' },
 84    border: {
 85      '': '1bw #border',
 86      hovered: '1bw #border-strong',
 87      'focus-within': '1bw #accent',
 88      invalid: '1bw #danger',
 89      disabled: '1bw #border',
 90    },
 91    outline: {
 92      '': '0 #clear / 0',
 93      'focus-within': '2bw #focus / 0',
 94      'invalid & focus-within': '2bw #danger-focus / 0',
 95      disabled: '0 #clear / 0',
 96    },
 97    transition: {
 98      '': 'border ease-out, outline ease-out',
 99      '@reduced-motion': 'none',
100    },
101  
102    Input: {
103      flexGrow: 1,
104      width: 'min 0',
105      padding: 0,
106      margin: 0,
107      border: 0,
108      outline: 0,
109      fill: '#clear',
110      preset: 't2',
111      color: { '': '#text', disabled: '#text-disabled' },
112    },
113  
114    Placeholder: {
115      $: 'Input::placeholder',
116      color: { '': '#text-soft', disabled: '#text-disabled' },
117      opacity: 1,
118    },
119  });
120  
121  /** The button that opens the list, with the chevron icon. */
122  export const comboBoxButtonStyles = tastyStatic({
123    display: 'grid',
124    placeItems: 'center',
125    flexShrink: 0,
126    width: { '': '4x', 'size=small': '3x' },
127    height: { '': '4x', 'size=small': '3x' },
128    padding: 0,
129    border: 0,
130    radius: { '': '1r', 'size=small': '.5x' },
131    fill: {
132      '': '#clear',
133      hovered: '#hover',
134      pressed: '#pressed',
135      disabled: '#clear',
136    },
137    cursor: { '': 'default' },
138    transition: { '': 'fill ease-out', '@reduced-motion': 'none' },
139  
140    Icon: {
141      display: 'block',
142      color: { '': '#text-soft', disabled: '#text-disabled' },
143      rotate: { '': '0deg', '[aria-expanded="true"]': '180deg' },
144      transition: { '': 'rotate ease-out', '@reduced-motion': 'none' },
145    },
146  });
147  
148  /** The floating box with the list. */
149  export const comboBoxPopoverStyles = tastyStatic({
150    display: 'flex',
151    flow: 'column',
152    width: '$trigger-width',
153    padding: '.5x',
154    fill: '#popover',
155    border: '1bw #border',
156    radius: { '': '1cr', 'size=small': '1x' },
157    shadow: '0 1x 3x 0 #shadow',
158    outline: 0,
159    opacity: { '': 1, 'entering | exiting': 0 },
160    translate: {
161      '': '0 0',
162      'entering | exiting': '0 -.5x',
163      '(entering | exiting) & placement=top': '0 .5x',
164    },
165    transition: {
166      '': 'opacity ease-out, translate ease-out',
167      exiting:
168        'opacity $exit-transition ease-in, translate $exit-transition ease-in',
169      '@reduced-motion': 'none',
170    },
171  
172    ListBox: {
173      display: 'flex',
174      flow: 'column',
175      flexGrow: 1,
176      height: 'min 0',
177      overflow: 'auto',
178      outline: 0,
179    },
180  });
181  
182  /** One row of the list. */
183  export const comboBoxOptionStyles = tastyStatic({
184    display: 'flex',
185    flow: 'row',
186    placeItems: 'center',
187    gap: '1x',
188    flexShrink: 0,
189    height: { '': '4x', 'size=small': '3.5x' },
190    padding: '0 1x',
191    radius: { '': '1r', 'size=small': '.5x' },
192    fill: {
193      '': '#clear',
194      'focused | hovered': '#hover',
195      disabled: '#clear',
196    },
197    outline: 0,
198    cursor: { '': 'default' },
199  
200    Check: {
201      display: 'block',
202      flexShrink: 0,
203      color: '#accent',
204      visibility: { '': 'hidden', 'selected & !disabled': 'visible' },
205    },
206  
207    OptionLabel: {
208      flexGrow: 1,
209      width: 'min 0',
210      preset: { '': 't2', selected: 't2 / strong' },
211      color: { '': '#text', disabled: '#text-disabled' },
212      textOverflow: 'ellipsis',
213    },
214  });
215  
216  export interface ComboBoxProps extends Omit<
217    AriaComboBoxProps<ComboBoxItem>,
218    'children' | 'items'
219  > {
220    items: ComboBoxItem[];
221    label: string;
222    placeholder?: string;
223    description?: string;
224    errorMessage?: string;
225    size?: 'small' | 'medium';
226    /**
227     * The styles of the root and its `Label`, `Description` and `Error`:
228     * `tastyStatic(comboBoxStyles, { … })`.
229     */
230    styles?: StaticStyle;
231    /** The field and its `Input` and `Placeholder`: extend `comboBoxFieldStyles`. */
232    fieldStyles?: StaticStyle;
233    /** The button and its `Icon`: extend `comboBoxButtonStyles`. */
234    buttonStyles?: StaticStyle;
235    /** The popover and its `ListBox`: extend `comboBoxPopoverStyles`. */
236    popoverStyles?: StaticStyle;
237    /** Each option and its `Check` and `OptionLabel`: extend `comboBoxOptionStyles`. */
238    optionStyles?: StaticStyle;
239    /**
240     * Color token values for this ComboBox only, such as
241     * `tastyStatic({ '#accent': '#brand', '#focus': '#brand-focus' })`. They
242     * apply to the root and to the popover, which renders outside the root.
243     */
244    tokens?: StaticStyle;
245  }
246  
247  function joinClassNames(...names: (string | undefined)[]) {
248    return names.filter(Boolean).join(' ');
249  }
250  
251  /**
252   * A ComboBox built on React Aria Components, styled with Tasty at build time.
253   *
254   * Every part carries a `data-part` attribute; the root, the field, the button,
255   * the popover and each option a `data-size` attribute.
256   */
257  export function ComboBox({
258    items,
259    label,
260    placeholder,
261    description,
262    errorMessage,
263    size = 'medium',
264    styles = comboBoxStyles,
265    fieldStyles = comboBoxFieldStyles,
266    buttonStyles = comboBoxButtonStyles,
267    popoverStyles = comboBoxPopoverStyles,
268    optionStyles = comboBoxOptionStyles,
269    tokens,
270    className,
271    ...props
272  }: ComboBoxProps) {
273    const rootClassName = joinClassNames(styles.className, tokens?.className);
274    const popoverClassName = joinClassNames(
275      popoverStyles.className,
276      tokens?.className,
277    );
278  
279    return (
280      <AriaComboBox
281        {...props}
282        items={items}
283        data-part="root"
284        data-size={size}
285        className={
286          typeof className === 'function'
287            ? (
288                renderProps: ComboBoxRenderProps & {
289                  defaultClassName: string | undefined;
290                },
291              ) => joinClassNames(rootClassName, className(renderProps))
292            : joinClassNames(rootClassName, className)
293        }
294      >
295        <Label data-part="label" data-element="Label">
296          {label}
297        </Label>
298        <Group
299          data-part="field"
300          data-size={size}
301          className={fieldStyles.className}
302        >
303          <Input
304            data-part="input"
305            data-element="Input"
306            placeholder={placeholder}
307          />
308          <Button
309            data-part="button"
310            data-size={size}
311            className={buttonStyles.className}
312          >
313            <ChevronIcon data-part="icon" data-element="Icon" />
314          </Button>
315        </Group>
316        {description && (
317          <Text
318            slot="description"
319            data-part="description"
320            data-element="Description"
321          >
322            {description}
323          </Text>
324        )}
325        {errorMessage && (
326          <FieldError data-part="error" data-element="Error">
327            {errorMessage}
328          </FieldError>
329        )}
330        <Popover
331          data-part="popover"
332          data-size={size}
333          offset={4}
334          maxHeight={280}
335          className={popoverClassName}
336        >
337          <ListBox data-part="listbox" data-element="ListBox">
338            {(item: ComboBoxItem) => (
339              <ListBoxItem
340                id={item.id}
341                textValue={item.name}
342                data-part="option"
343                data-size={size}
344                className={optionStyles.className}
345              >
346                <CheckIcon data-part="check" data-element="Check" />
347                <span data-part="option-label" data-element="OptionLabel">
348                  {item.name}
349                </span>
350              </ListBoxItem>
351            )}
352          </ListBox>
353        </Popover>
354      </AriaComboBox>
355    );
356  }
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
15      // The duration of every transition that names no other duration.
16      $transition: '150ms',
17      // The duration of an overlay that closes.
18      '$exit-transition': '100ms',
19    },
20    presets: {
21      // Body text: inputs and options.
22      t2: {
23        fontSize: '14px',
24        lineHeight: '20px',
25        fontWeight: '400',
26        boldFontWeight: '600',
27      },
28      // Small text: labels, descriptions and error messages.
29      t3: {
30        fontSize: '12px',
31        lineHeight: '16px',
32        fontWeight: '400',
33        boldFontWeight: '600',
34      },
35    },
36  } satisfies TastyZeroConfig;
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
13    presets: ['t2', 't3'],
14  } satisfies TastyExtensionConfig & TastyValidationConfig;
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -10,7 +10,12 @@
   Popover,
   Text,
 } from 'react-aria-components';
-import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
+import type {
+  ComboBoxProps as AriaComboBoxProps,
+  ComboBoxRenderProps,
+} from 'react-aria-components';
+import { tastyStatic } from '@tenphi/tasty/static';
+import type { StaticStyle } from '@tenphi/tasty/static';
 
 import { CheckIcon, ChevronIcon } from './icons';
 
@@ -19,6 +24,195 @@
   name: string;
 }
 
+/*
+ * The styles of the ComboBox, one `StaticStyle` per part that has its own
+ * states or renders on its own. The simple parts are sub-elements of one of
+ * them (a capitalized key, matched by `data-element`):
+ *
+ * | Style                  | Element  | Sub-elements                      |
+ * | ---------------------- | -------- | --------------------------------- |
+ * | `comboBoxStyles`       | root     | `Label`, `Description`, `Error`   |
+ * | `comboBoxFieldStyles`  | field    | `Input`, `Placeholder`            |
+ * | `comboBoxButtonStyles` | button   | `Icon`                            |
+ * | `comboBoxPopoverStyles`| popover  | `ListBox`                         |
+ * | `comboBoxOptionStyles` | option   | `Check`, `OptionLabel`            |
+ *
+ * To restyle a ComboBox, extend one with `tastyStatic(base, styles)` and pass
+ * the result in the matching prop (`styles`, `fieldStyles`, …). A state map
+ * without `''` merges into the base's states.
+ *
+ * The field, the button, the popover and the option carry `data-size`, so
+ * their styles read `size=small`.
+ */
+
+/** The root: a vertical stack of the label, the field and the help text. */
+export const comboBoxStyles = tastyStatic({
+  display: 'flex',
+  flow: 'column',
+  gap: '.75x',
+  width: '30x',
+
+  Label: {
+    preset: 't3 / strong',
+    color: { '': '#text', disabled: '#text-disabled' },
+  },
+
+  Description: {
+    preset: 't3',
+    color: '#text-soft',
+  },
+
+  Error: {
+    preset: 't3',
+    color: '#danger-text',
+  },
+});
+
+/** The field: the box that holds the input and the button. */
+export const comboBoxFieldStyles = tastyStatic({
+  display: 'flex',
+  flow: 'row',
+  placeItems: 'center',
+  gap: '.5x',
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
+    '': '0 #clear / 0',
+    'focus-within': '2bw #focus / 0',
+    'invalid & focus-within': '2bw #danger-focus / 0',
+    disabled: '0 #clear / 0',
+  },
+  transition: {
+    '': 'border ease-out, outline ease-out',
+    '@reduced-motion': 'none',
+  },
+
+  Input: {
+    flexGrow: 1,
+    width: 'min 0',
+    padding: 0,
+    margin: 0,
+    border: 0,
+    outline: 0,
+    fill: '#clear',
+    preset: 't2',
+    color: { '': '#text', disabled: '#text-disabled' },
+  },
+
+  Placeholder: {
+    $: 'Input::placeholder',
+    color: { '': '#text-soft', disabled: '#text-disabled' },
+    opacity: 1,
+  },
+});
+
+/** The button that opens the list, with the chevron icon. */
+export const comboBoxButtonStyles = tastyStatic({
+  display: 'grid',
+  placeItems: 'center',
+  flexShrink: 0,
+  width: { '': '4x', 'size=small': '3x' },
+  height: { '': '4x', 'size=small': '3x' },
+  padding: 0,
+  border: 0,
+  radius: { '': '1r', 'size=small': '.5x' },
+  fill: {
+    '': '#clear',
+    hovered: '#hover',
+    pressed: '#pressed',
+    disabled: '#clear',
+  },
+  cursor: { '': 'default' },
+  transition: { '': 'fill ease-out', '@reduced-motion': 'none' },
+
+  Icon: {
+    display: 'block',
+    color: { '': '#text-soft', disabled: '#text-disabled' },
+    rotate: { '': '0deg', '[aria-expanded="true"]': '180deg' },
+    transition: { '': 'rotate ease-out', '@reduced-motion': 'none' },
+  },
+});
+
+/** The floating box with the list. */
+export const comboBoxPopoverStyles = tastyStatic({
+  display: 'flex',
+  flow: 'column',
+  width: '$trigger-width',
+  padding: '.5x',
+  fill: '#popover',
+  border: '1bw #border',
+  radius: { '': '1cr', 'size=small': '1x' },
+  shadow: '0 1x 3x 0 #shadow',
+  outline: 0,
+  opacity: { '': 1, 'entering | exiting': 0 },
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
+
+  ListBox: {
+    display: 'flex',
+    flow: 'column',
+    flexGrow: 1,
+    height: 'min 0',
+    overflow: 'auto',
+    outline: 0,
+  },
+});
+
+/** One row of the list. */
+export const comboBoxOptionStyles = tastyStatic({
+  display: 'flex',
+  flow: 'row',
+  placeItems: 'center',
+  gap: '1x',
+  flexShrink: 0,
+  height: { '': '4x', 'size=small': '3.5x' },
+  padding: '0 1x',
+  radius: { '': '1r', 'size=small': '.5x' },
+  fill: {
+    '': '#clear',
+    'focused | hovered': '#hover',
+    disabled: '#clear',
+  },
+  outline: 0,
+  cursor: { '': 'default' },
+
+  Check: {
+    display: 'block',
+    flexShrink: 0,
+    color: '#accent',
+    visibility: { '': 'hidden', 'selected & !disabled': 'visible' },
+  },
+
+  OptionLabel: {
+    flexGrow: 1,
+    width: 'min 0',
+    preset: { '': 't2', selected: 't2 / strong' },
+    color: { '': '#text', disabled: '#text-disabled' },
+    textOverflow: 'ellipsis',
+  },
+});
+
 export interface ComboBoxProps extends Omit<
   AriaComboBoxProps<ComboBoxItem>,
   'children' | 'items'
@@ -29,13 +223,36 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /**
+   * The styles of the root and its `Label`, `Description` and `Error`:
+   * `tastyStatic(comboBoxStyles, { … })`.
+   */
+  styles?: StaticStyle;
+  /** The field and its `Input` and `Placeholder`: extend `comboBoxFieldStyles`. */
+  fieldStyles?: StaticStyle;
+  /** The button and its `Icon`: extend `comboBoxButtonStyles`. */
+  buttonStyles?: StaticStyle;
+  /** The popover and its `ListBox`: extend `comboBoxPopoverStyles`. */
+  popoverStyles?: StaticStyle;
+  /** Each option and its `Check` and `OptionLabel`: extend `comboBoxOptionStyles`. */
+  optionStyles?: StaticStyle;
+  /**
+   * Color token values for this ComboBox only, such as
+   * `tastyStatic({ '#accent': '#brand', '#focus': '#brand-focus' })`. They
+   * apply to the root and to the popover, which renders outside the root.
+   */
+  tokens?: StaticStyle;
+}
+
+function joinClassNames(...names: (string | undefined)[]) {
+  return names.filter(Boolean).join(' ');
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Tasty at build time.
  *
- * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * Every part carries a `data-part` attribute; the root, the field, the button,
+ * the popover and each option a `data-size` attribute.
  */
 export function ComboBox({
   items,
@@ -44,31 +261,92 @@
   description,
   errorMessage,
   size = 'medium',
+  styles = comboBoxStyles,
+  fieldStyles = comboBoxFieldStyles,
+  buttonStyles = comboBoxButtonStyles,
+  popoverStyles = comboBoxPopoverStyles,
+  optionStyles = comboBoxOptionStyles,
+  tokens,
+  className,
   ...props
 }: ComboBoxProps) {
+  const rootClassName = joinClassNames(styles.className, tokens?.className);
+  const popoverClassName = joinClassNames(
+    popoverStyles.className,
+    tokens?.className,
+  );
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
+      className={
+        typeof className === 'function'
+          ? (
+              renderProps: ComboBoxRenderProps & {
+                defaultClassName: string | undefined;
+              },
+            ) => joinClassNames(rootClassName, className(renderProps))
+          : joinClassNames(rootClassName, className)
+      }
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
+          data-element="Input"
+          placeholder={placeholder}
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
+        className={popoverClassName}
+      >
+        <ListBox data-part="listbox" data-element="ListBox">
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
```

```diff
--- a/tasty-zero.config.ts
+++ b/tasty-zero.config.ts
@@ -8,6 +8,29 @@
   states: {
     '@dark': '@media(prefers-color-scheme: dark)',
     '@high-contrast': '@media(prefers-contrast: more)',
+    '@reduced-motion': '@media(prefers-reduced-motion: reduce)',
+  },
+  tokens: {
+    ...colorTokens,
+    // The duration of every transition that names no other duration.
+    $transition: '150ms',
+    // The duration of an overlay that closes.
+    '$exit-transition': '100ms',
+  },
+  presets: {
+    // Body text: inputs and options.
+    t2: {
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+    // Small text: labels, descriptions and error messages.
+    t3: {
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
+  presets: ['t2', 't3'],
 } satisfies TastyExtensionConfig & TastyValidationConfig;
```
