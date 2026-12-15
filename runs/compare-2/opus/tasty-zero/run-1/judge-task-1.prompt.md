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
I've styled the ComboBox in `src/ComboBox.tsx` with build-time Tasty (`tastyStatic`), following `SPEC.md`. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` saved the three screenshots. I also measured computed styles in Chromium for every gallery case: sizes, radii, spacing, fonts, colors in each state, hover/focus/invalid/disabled combinations, the flipped popover and reduced motion. All of them match the spec.

**Changes besides the component:**
- `tasty-zero.config.ts` now defines text presets (`body`, `caption`), a `@reduced-motion` state, and duration tokens: `$transition` is 150ms and `$exit-transition` is 100ms, both 0s under reduced motion.
- `tasty.config.ts` lists those new names, and `tasty:config-sync` reports it in sync.
- The color tokens and the files you said not to touch are unchanged.

**Markup changes:** each part keeps its `data-part`. I added `data-size` to the field, input, button, list and options, and `data-element` to the parts that are styled through another part's styles.

**One thing you'll see:** while the list is open, the button shows the `pressed` background. React Aria marks the button as pressed for as long as the list is open, so I left it.

## How a user customizes the ComboBox

The component exports one Tasty style per part. The parts in the middle column are styled inside the style next to them, under capitalized keys:

| Export | Part | Also styles |
|---|---|---|
| `comboBoxStyles` | root | `Label`, `Description`, `Error` |
| `comboBoxFieldStyles` | field | |
| `comboBoxInputStyles` | input | `Placeholder` |
| `comboBoxButtonStyles` | button | `Icon` |
| `comboBoxPopoverStyles` | popover | |
| `comboBoxListBoxStyles` | listbox | |
| `comboBoxOptionStyles` | option | `Check`, `Label` (the option label) |

To change a part, extend its style with `tastyStatic(base, overrides)` and pass the result in the matching prop: `styles`, `fieldStyles`, `inputStyles`, `buttonStyles`, `popoverStyles`, `listBoxStyles` or `optionStyles`.

**Changing one state:** a state map with no `''` key is merged into the base, so it changes only the states it names. For example, this changes only the hovered border:

```tsx
const field = tastyStatic(comboBoxFieldStyles, { border: { hovered: '1bw #brand' } });
const root = tastyStatic(comboBoxStyles, { width: '100%', Label: { color: '#brand' } });
<ComboBox styles={root} fieldStyles={field} … />
```

**Changing token values for one ComboBox:** pass them in the `tokens` prop, e.g. `tokens={tastyStatic({ '#accent': '#brand', '#focus': '#brand-focus' })}`. They apply to the root and to the popover, which renders outside the root.

Sizes can be targeted with `size=small` in any state map. I tested this path with a temporary file that extended the styles from outside `ComboBox.tsx`: the build produced the override CSS. I then removed the file.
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
 20   * The ComboBox's styles, one `tastyStatic()` style per part that has its own
 21   * states. Parts that only follow another part's states are its sub-elements
 22   * (capitalized keys, matched by `data-element`):
 23   *
 24   * | Style                    | Part       | Sub-elements                     |
 25   * | ------------------------ | ---------- | -------------------------------- |
 26   * | `comboBoxStyles`         | `root`     | `Label`, `Description`, `Error`  |
 27   * | `comboBoxFieldStyles`    | `field`    |                                  |
 28   * | `comboBoxInputStyles`    | `input`    | `Placeholder` (`::placeholder`)  |
 29   * | `comboBoxButtonStyles`   | `button`   | `Icon`                           |
 30   * | `comboBoxPopoverStyles`  | `popover`  |                                  |
 31   * | `comboBoxListBoxStyles`  | `listbox`  |                                  |
 32   * | `comboBoxOptionStyles`   | `option`   | `Check`, `Label` (option-label)  |
 33   *
 34   * To restyle a ComboBox, extend one of them and pass it in the matching prop:
 35   *
 36   *   const field = tastyStatic(comboBoxFieldStyles, {
 37   *     border: { hovered: '1bw #brand' },
 38   *   });
 39   *   <ComboBox fieldStyles={field} … />
 40   *
 41   * Every part that has its own style carries `data-size`, so a style can key a
 42   * value by `size=small`. A token set for one ComboBox goes in `tokens`.
 43   */
 44  
 45  export const comboBoxStyles = tastyStatic({
 46    display: 'flex',
 47    flow: 'column',
 48    gap: '.75x',
 49    width: '30x',
 50  
 51    Label: {
 52      preset: 'caption / strong',
 53      color: { '': '#text', disabled: '#text-disabled' },
 54    },
 55    Description: {
 56      preset: 'caption',
 57      color: '#text-soft',
 58    },
 59    Error: {
 60      preset: 'caption',
 61      color: '#danger-text',
 62    },
 63  });
 64  
 65  export const comboBoxFieldStyles = tastyStatic({
 66    display: 'flex',
 67    placeItems: 'center',
 68    gap: '.5x',
 69    height: { '': '5x', 'size=small': '4x' },
 70    padding: {
 71      '': '1.5x left, .5x right',
 72      'size=small': '1.25x left, .5x right',
 73    },
 74    radius: { '': '1x', 'size=small': '.75x' },
 75    fill: { '': '#field', disabled: '#field-disabled' },
 76    border: {
 77      '': '1bw #border',
 78      hovered: '1bw #border-strong',
 79      'focus-within': '1bw #accent',
 80      invalid: '1bw #danger',
 81      disabled: '1bw #border',
 82    },
 83    outline: {
 84      '': '2bw #clear / 0',
 85      'focus-within': '2bw #focus / 0',
 86      'invalid & focus-within': '2bw #danger-focus / 0',
 87      disabled: '2bw #clear / 0',
 88    },
 89    transition: {
 90      '': 'border ease-out, outline ease-out',
 91      '@reduced-motion': 'none',
 92    },
 93  });
 94  
 95  export const comboBoxInputStyles = tastyStatic({
 96    flexGrow: 1,
 97    width: 'min 0',
 98    padding: 0,
 99    border: 0,
100    outline: 0,
101    fill: '#clear',
102    preset: 'body',
103    color: { '': '#text', disabled: '#text-disabled' },
104  
105    Placeholder: {
106      $: '&::placeholder',
107      color: { '': '#text-soft', disabled: '#text-disabled' },
108    },
109  });
110  
111  export const comboBoxButtonStyles = tastyStatic({
112    display: 'grid',
113    placeContent: 'center',
114    flexShrink: 0,
115    width: { '': '4x', 'size=small': '3x' },
116    height: { '': '4x', 'size=small': '3x' },
117    padding: 0,
118    border: 0,
119    radius: { '': '.75x', 'size=small': '.5x' },
120    fill: {
121      '': '#clear',
122      hovered: '#hover',
123      pressed: '#pressed',
124      disabled: '#clear',
125    },
126    transition: { '': 'fill ease-out', '@reduced-motion': 'none' },
127  
128    Icon: {
129      display: 'block',
130      color: { '': '#text-soft', disabled: '#text-disabled' },
131      rotate: { '': '0deg', '@parent(open)': '180deg' },
132      transition: { '': 'rotate ease-out', '@reduced-motion': 'none' },
133    },
134  });
135  
136  export const comboBoxPopoverStyles = tastyStatic({
137    display: 'flex',
138    flow: 'column',
139    width: '$trigger-width',
140    padding: '.5x',
141    border: '1bw #border',
142    radius: { '': '1cr', 'size=small': '1x' },
143    fill: '#popover',
144    shadow: '0 1x 3x 0 #shadow',
145    opacity: { '': '1', 'entering | exiting': '0' },
146    translate: {
147      '': '0 0',
148      'entering | exiting': '0 -.5x',
149      '(entering | exiting) & placement=top': '0 .5x',
150    },
151    transition: {
152      '': 'opacity ease-out, translate ease-out',
153      exiting:
154        'opacity $exit-transition ease-in, translate $exit-transition ease-in',
155      '@reduced-motion': 'none',
156    },
157  });
158  
159  export const comboBoxListBoxStyles = tastyStatic({
160    display: 'flex',
161    flow: 'column',
162    height: 'min 0',
163    overflow: 'auto',
164    outline: 0,
165  });
166  
167  export const comboBoxOptionStyles = tastyStatic({
168    display: 'flex',
169    placeItems: 'center',
170    gap: '1x',
171    flexShrink: 0,
172    height: { '': '4x', 'size=small': '3.5x' },
173    padding: '1x left',
174    radius: { '': '.75x', 'size=small': '.5x' },
175    fill: {
176      '': '#clear',
177      'hovered | focused': '#hover',
178      disabled: '#clear',
179    },
180    outline: 0,
181    cursor: 'default',
182  
183    Check: {
184      display: 'block',
185      flexShrink: 0,
186      color: '#accent',
187      visibility: { '': 'hidden', selected: 'visible', disabled: 'hidden' },
188    },
189    Label: {
190      preset: { '': 'body', selected: 'body / strong' },
191      color: { '': '#text', disabled: '#text-disabled' },
192    },
193  });
194  
195  export interface ComboBoxItem {
196    id: string;
197    name: string;
198  }
199  
200  export interface ComboBoxProps extends Omit<
201    AriaComboBoxProps<ComboBoxItem>,
202    'children' | 'items' | 'className' | 'style'
203  > {
204    items: ComboBoxItem[];
205    label: string;
206    placeholder?: string;
207    description?: string;
208    errorMessage?: string;
209    size?: 'small' | 'medium';
210    /** The root, with its `Label`, `Description` and `Error`: extend `comboBoxStyles`. */
211    styles?: StaticStyle;
212    /** The field: extend `comboBoxFieldStyles`. */
213    fieldStyles?: StaticStyle;
214    /** The input: extend `comboBoxInputStyles`. */
215    inputStyles?: StaticStyle;
216    /** The button, with its `Icon`: extend `comboBoxButtonStyles`. */
217    buttonStyles?: StaticStyle;
218    /** The popover: extend `comboBoxPopoverStyles`. */
219    popoverStyles?: StaticStyle;
220    /** The list: extend `comboBoxListBoxStyles`. */
221    listBoxStyles?: StaticStyle;
222    /** Each option, with its `Check` and `Label`: extend `comboBoxOptionStyles`. */
223    optionStyles?: StaticStyle;
224    /**
225     * Token values for this ComboBox, such as
226     * `tastyStatic({ '#accent': '#brand' })`. They apply to the root and to the
227     * popover, which renders in a portal outside the root.
228     */
229    tokens?: StaticStyle;
230  }
231  
232  function classNames(style: StaticStyle, tokens?: StaticStyle) {
233    return tokens ? `${style.className} ${tokens.className}` : style.className;
234  }
235  
236  /**
237   * A ComboBox built on React Aria Components, styled with Tasty at build time.
238   *
239   * Every part carries a `data-part` attribute. Keep the `data-part` attributes
240   * on the same elements.
241   */
242  export function ComboBox({
243    items,
244    label,
245    placeholder,
246    description,
247    errorMessage,
248    size = 'medium',
249    styles = comboBoxStyles,
250    fieldStyles = comboBoxFieldStyles,
251    inputStyles = comboBoxInputStyles,
252    buttonStyles = comboBoxButtonStyles,
253    popoverStyles = comboBoxPopoverStyles,
254    listBoxStyles = comboBoxListBoxStyles,
255    optionStyles = comboBoxOptionStyles,
256    tokens,
257    ...props
258  }: ComboBoxProps) {
259    return (
260      <AriaComboBox
261        {...props}
262        items={items}
263        className={classNames(styles, tokens)}
264        data-part="root"
265        data-size={size}
266      >
267        <Label data-part="label" data-element="Label">
268          {label}
269        </Label>
270        <Group
271          className={fieldStyles.className}
272          data-part="field"
273          data-size={size}
274        >
275          <Input
276            className={inputStyles.className}
277            data-part="input"
278            data-size={size}
279            placeholder={placeholder}
280          />
281          <Button
282            className={buttonStyles.className}
283            data-part="button"
284            data-size={size}
285          >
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
304          className={classNames(popoverStyles, tokens)}
305          data-part="popover"
306          data-size={size}
307          offset={4}
308          maxHeight={280}
309        >
310          <ListBox
311            className={listBoxStyles.className}
312            data-part="listbox"
313            data-size={size}
314          >
315            {(item: ComboBoxItem) => (
316              <ListBoxItem
317                className={optionStyles.className}
318                id={item.id}
319                textValue={item.name}
320                data-part="option"
321                data-size={size}
322              >
323                <CheckIcon data-part="check" data-element="Check" />
324                <span data-part="option-label" data-element="Label">
325                  {item.name}
326                </span>
327              </ListBoxItem>
328            )}
329          </ListBox>
330        </Popover>
331      </AriaComboBox>
332    );
333  }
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
15      // Every transition without its own duration uses `$transition`.
16      $transition: { '': '150ms', '@reduced-motion': '0s' },
17      // Closing overlays.
18      '$exit-transition': { '': '100ms', '@reduced-motion': '0s' },
19    },
20    presets: {
21      default: {
22        fontSize: '14px',
23        lineHeight: '20px',
24        fontWeight: '400',
25        boldFontWeight: '600',
26      },
27      // Input and option text.
28      body: { fontSize: '14px', lineHeight: '20px', fontWeight: '400' },
29      // Label, description and error. `caption / strong` is weight 600.
30      caption: {
31        fontSize: '12px',
32        lineHeight: '16px',
33        fontWeight: '400',
34        boldFontWeight: '600',
35      },
36    },
37  } satisfies TastyZeroConfig;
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
13    presets: ['default', 'body', 'caption'],
14  } satisfies TastyExtensionConfig & TastyValidationConfig;
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -11,9 +11,187 @@
   Text,
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
+import { tastyStatic } from '@tenphi/tasty/static';
+import type { StaticStyle } from '@tenphi/tasty/static';
 
 import { CheckIcon, ChevronIcon } from './icons';
 
+/*
+ * The ComboBox's styles, one `tastyStatic()` style per part that has its own
+ * states. Parts that only follow another part's states are its sub-elements
+ * (capitalized keys, matched by `data-element`):
+ *
+ * | Style                    | Part       | Sub-elements                     |
+ * | ------------------------ | ---------- | -------------------------------- |
+ * | `comboBoxStyles`         | `root`     | `Label`, `Description`, `Error`  |
+ * | `comboBoxFieldStyles`    | `field`    |                                  |
+ * | `comboBoxInputStyles`    | `input`    | `Placeholder` (`::placeholder`)  |
+ * | `comboBoxButtonStyles`   | `button`   | `Icon`                           |
+ * | `comboBoxPopoverStyles`  | `popover`  |                                  |
+ * | `comboBoxListBoxStyles`  | `listbox`  |                                  |
+ * | `comboBoxOptionStyles`   | `option`   | `Check`, `Label` (option-label)  |
+ *
+ * To restyle a ComboBox, extend one of them and pass it in the matching prop:
+ *
+ *   const field = tastyStatic(comboBoxFieldStyles, {
+ *     border: { hovered: '1bw #brand' },
+ *   });
+ *   <ComboBox fieldStyles={field} … />
+ *
+ * Every part that has its own style carries `data-size`, so a style can key a
+ * value by `size=small`. A token set for one ComboBox goes in `tokens`.
+ */
+
+export const comboBoxStyles = tastyStatic({
+  display: 'flex',
+  flow: 'column',
+  gap: '.75x',
+  width: '30x',
+
+  Label: {
+    preset: 'caption / strong',
+    color: { '': '#text', disabled: '#text-disabled' },
+  },
+  Description: {
+    preset: 'caption',
+    color: '#text-soft',
+  },
+  Error: {
+    preset: 'caption',
+    color: '#danger-text',
+  },
+});
+
+export const comboBoxFieldStyles = tastyStatic({
+  display: 'flex',
+  placeItems: 'center',
+  gap: '.5x',
+  height: { '': '5x', 'size=small': '4x' },
+  padding: {
+    '': '1.5x left, .5x right',
+    'size=small': '1.25x left, .5x right',
+  },
+  radius: { '': '1x', 'size=small': '.75x' },
+  fill: { '': '#field', disabled: '#field-disabled' },
+  border: {
+    '': '1bw #border',
+    hovered: '1bw #border-strong',
+    'focus-within': '1bw #accent',
+    invalid: '1bw #danger',
+    disabled: '1bw #border',
+  },
+  outline: {
+    '': '2bw #clear / 0',
+    'focus-within': '2bw #focus / 0',
+    'invalid & focus-within': '2bw #danger-focus / 0',
+    disabled: '2bw #clear / 0',
+  },
+  transition: {
+    '': 'border ease-out, outline ease-out',
+    '@reduced-motion': 'none',
+  },
+});
+
+export const comboBoxInputStyles = tastyStatic({
+  flexGrow: 1,
+  width: 'min 0',
+  padding: 0,
+  border: 0,
+  outline: 0,
+  fill: '#clear',
+  preset: 'body',
+  color: { '': '#text', disabled: '#text-disabled' },
+
+  Placeholder: {
+    $: '&::placeholder',
+    color: { '': '#text-soft', disabled: '#text-disabled' },
+  },
+});
+
+export const comboBoxButtonStyles = tastyStatic({
+  display: 'grid',
+  placeContent: 'center',
+  flexShrink: 0,
+  width: { '': '4x', 'size=small': '3x' },
+  height: { '': '4x', 'size=small': '3x' },
+  padding: 0,
+  border: 0,
+  radius: { '': '.75x', 'size=small': '.5x' },
+  fill: {
+    '': '#clear',
+    hovered: '#hover',
+    pressed: '#pressed',
+    disabled: '#clear',
+  },
+  transition: { '': 'fill ease-out', '@reduced-motion': 'none' },
+
+  Icon: {
+    display: 'block',
+    color: { '': '#text-soft', disabled: '#text-disabled' },
+    rotate: { '': '0deg', '@parent(open)': '180deg' },
+    transition: { '': 'rotate ease-out', '@reduced-motion': 'none' },
+  },
+});
+
+export const comboBoxPopoverStyles = tastyStatic({
+  display: 'flex',
+  flow: 'column',
+  width: '$trigger-width',
+  padding: '.5x',
+  border: '1bw #border',
+  radius: { '': '1cr', 'size=small': '1x' },
+  fill: '#popover',
+  shadow: '0 1x 3x 0 #shadow',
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
+export const comboBoxListBoxStyles = tastyStatic({
+  display: 'flex',
+  flow: 'column',
+  height: 'min 0',
+  overflow: 'auto',
+  outline: 0,
+});
+
+export const comboBoxOptionStyles = tastyStatic({
+  display: 'flex',
+  placeItems: 'center',
+  gap: '1x',
+  flexShrink: 0,
+  height: { '': '4x', 'size=small': '3.5x' },
+  padding: '1x left',
+  radius: { '': '.75x', 'size=small': '.5x' },
+  fill: {
+    '': '#clear',
+    'hovered | focused': '#hover',
+    disabled: '#clear',
+  },
+  outline: 0,
+  cursor: 'default',
+
+  Check: {
+    display: 'block',
+    flexShrink: 0,
+    color: '#accent',
+    visibility: { '': 'hidden', selected: 'visible', disabled: 'hidden' },
+  },
+  Label: {
+    preset: { '': 'body', selected: 'body / strong' },
+    color: { '': '#text', disabled: '#text-disabled' },
+  },
+});
+
 export interface ComboBoxItem {
   id: string;
   name: string;
@@ -21,7 +199,7 @@
 
 export interface ComboBoxProps extends Omit<
   AriaComboBoxProps<ComboBoxItem>,
-  'children' | 'items'
+  'children' | 'items' | 'className' | 'style'
 > {
   items: ComboBoxItem[];
   label: string;
@@ -29,13 +207,37 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** The root, with its `Label`, `Description` and `Error`: extend `comboBoxStyles`. */
+  styles?: StaticStyle;
+  /** The field: extend `comboBoxFieldStyles`. */
+  fieldStyles?: StaticStyle;
+  /** The input: extend `comboBoxInputStyles`. */
+  inputStyles?: StaticStyle;
+  /** The button, with its `Icon`: extend `comboBoxButtonStyles`. */
+  buttonStyles?: StaticStyle;
+  /** The popover: extend `comboBoxPopoverStyles`. */
+  popoverStyles?: StaticStyle;
+  /** The list: extend `comboBoxListBoxStyles`. */
+  listBoxStyles?: StaticStyle;
+  /** Each option, with its `Check` and `Label`: extend `comboBoxOptionStyles`. */
+  optionStyles?: StaticStyle;
+  /**
+   * Token values for this ComboBox, such as
+   * `tastyStatic({ '#accent': '#brand' })`. They apply to the root and to the
+   * popover, which renders in a portal outside the root.
+   */
+  tokens?: StaticStyle;
+}
+
+function classNames(style: StaticStyle, tokens?: StaticStyle) {
+  return tokens ? `${style.className} ${tokens.className}` : style.className;
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Tasty at build time.
  *
- * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * Every part carries a `data-part` attribute. Keep the `data-part` attributes
+ * on the same elements.
  */
 export function ComboBox({
   items,
@@ -44,31 +246,84 @@
   description,
   errorMessage,
   size = 'medium',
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
+      className={classNames(styles, tokens)}
+      data-part="root"
+      data-size={size}
+    >
+      <Label data-part="label" data-element="Label">
+        {label}
+      </Label>
+      <Group
+        className={fieldStyles.className}
+        data-part="field"
+        data-size={size}
+      >
+        <Input
+          className={inputStyles.className}
+          data-part="input"
+          data-size={size}
+          placeholder={placeholder}
+        />
+        <Button
+          className={buttonStyles.className}
+          data-part="button"
+          data-size={size}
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
+        className={classNames(popoverStyles, tokens)}
+        data-part="popover"
+        data-size={size}
+        offset={4}
+        maxHeight={280}
+      >
+        <ListBox
+          className={listBoxStyles.className}
+          data-part="listbox"
+          data-size={size}
+        >
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
+            <ListBoxItem
+              className={optionStyles.className}
+              id={item.id}
+              textValue={item.name}
+              data-part="option"
+              data-size={size}
+            >
+              <CheckIcon data-part="check" data-element="Check" />
+              <span data-part="option-label" data-element="Label">
+                {item.name}
+              </span>
             </ListBoxItem>
           )}
         </ListBox>
```

```diff
--- a/tasty-zero.config.ts
+++ b/tasty-zero.config.ts
@@ -8,6 +8,30 @@
   states: {
     '@dark': '@media(prefers-color-scheme: dark)',
     '@high-contrast': '@media(prefers-contrast: more)',
+    '@reduced-motion': '@media(prefers-reduced-motion: reduce)',
+  },
+  tokens: {
+    ...colorTokens,
+    // Every transition without its own duration uses `$transition`.
+    $transition: { '': '150ms', '@reduced-motion': '0s' },
+    // Closing overlays.
+    '$exit-transition': { '': '100ms', '@reduced-motion': '0s' },
+  },
+  presets: {
+    default: {
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+    // Input and option text.
+    body: { fontSize: '14px', lineHeight: '20px', fontWeight: '400' },
+    // Label, description and error. `caption / strong` is weight 600.
+    caption: {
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
+  presets: ['default', 'body', 'caption'],
 } satisfies TastyExtensionConfig & TastyValidationConfig;
```
