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
I've styled the ComboBox in `src/ComboBox.tsx` with build-time Tasty (`tastyStatic()`), following `SPEC.md`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass, and the page and open-list screenshots match the spec. I could only check hover, focus, the open/close animation, the upward flip and reduced motion by reading the generated CSS, because the screenshots show static states.

**Config changes.** I added two text presets, `body` (14/20) and `caption` (12/16), both with bold weight 600, and an `@reduced-motion` state to `tasty-zero.config.ts`. I listed the new names in `tasty.config.ts`; `tasty:config-sync` reports them in sync. The color tokens are unchanged.

**Markup changes.** Every part now carries `data-size`, so each style can have a `size=small` case. The label, description, error, icon, checkmark and option label also carry a `data-element` name. All `data-part` attributes, the popover's `offset` and `maxHeight`, and the existing props are unchanged.

## How a user customizes the ComboBox

The component exports one base style per part. A user extends one with `tastyStatic(base, styles)` and passes the result in the matching prop:

| Prop | Extend | Sub-elements inside it |
| --- | --- | --- |
| `styles` | `comboBoxStyles` (root) | `Label`, `Description`, `Error` |
| `fieldStyles` | `comboBoxFieldStyles` | |
| `inputStyles` | `comboBoxInputStyles` | `Placeholder` |
| `buttonStyles` | `comboBoxButtonStyles` | `Icon` |
| `popoverStyles` | `comboBoxPopoverStyles` | |
| `listBoxStyles` | `comboBoxListBoxStyles` | |
| `optionStyles` | `comboBoxOptionStyles` | `Check`, `OptionLabel` |

```tsx
import { tastyStatic } from '@tenphi/tasty/static';
import { ComboBox, comboBoxFieldStyles, comboBoxOptionStyles } from './ComboBox';

// Without '' the map merges into the base: only the hovered border changes.
const field = tastyStatic(comboBoxFieldStyles, { border: { hovered: '1bw solid #brand' } });
const option = tastyStatic(comboBoxOptionStyles, { Check: { color: '#brand' } });
const tokens = tastyStatic({ '#accent': '#brand', '#focus': '#brand-focus' });

<ComboBox fieldStyles={field} optionStyles={option} tokens={tokens} … />
```

- **One state:** a state map without `''` changes only that state and keeps the others. A map with `''` replaces all of them.
- **Color tokens for one ComboBox:** the `tokens` prop goes on the root and on the popover. The popover renders outside the root, so styles on the root alone would not reach it.
- **Base styles:** a passed style replaces the default for that part, so it should be built from the exported base.

I checked this with a temporary file that extended the field and option styles and set tokens. The build produced only the hovered-border rule, the checkmark color and the token override. I then deleted the file and undid the one-line import I had added to `src/main.tsx` for the test.

There are no on/off look props.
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
 20   * The styles of the ComboBox, one `StaticStyle` per part that has states of
 21   * its own. Simple parts are sub-elements (`data-element`) of the part they
 22   * belong to:
 23   *
 24   * | Style                   | Part       | Sub-elements                   |
 25   * | ----------------------- | ---------- | ------------------------------ |
 26   * | `comboBoxStyles`        | `root`     | `Label`, `Description`, `Error` |
 27   * | `comboBoxFieldStyles`   | `field`    |                                |
 28   * | `comboBoxInputStyles`   | `input`    | `Placeholder` (`::placeholder`) |
 29   * | `comboBoxButtonStyles`  | `button`   | `Icon`                         |
 30   * | `comboBoxPopoverStyles` | `popover`  |                                |
 31   * | `comboBoxListBoxStyles` | `listbox`  |                                |
 32   * | `comboBoxOptionStyles`  | `option`   | `Check`, `OptionLabel`          |
 33   *
 34   * To restyle a ComboBox, extend one with `tastyStatic(base, styles)` and pass
 35   * the result in the matching prop (`styles`, `fieldStyles`, …). A state map
 36   * without `''` merges into the base's states. To change color tokens for one
 37   * ComboBox, pass `tokens={tastyStatic({ '#accent': '#brand' })}`: it applies
 38   * to the root and to the popover, which renders in a portal.
 39   *
 40   * Every part, the popover included, carries `data-size` (`medium` or
 41   * `small`), so `size=small` works in each style.
 42   */
 43  
 44  export const comboBoxStyles = tastyStatic({
 45    display: 'flex',
 46    flow: 'column',
 47    gap: '.75x',
 48    width: '30x',
 49  
 50    Label: {
 51      preset: 'caption / strong',
 52      color: { '': '#text', disabled: '#text-disabled' },
 53    },
 54    Description: {
 55      preset: 'caption',
 56      color: '#text-soft',
 57    },
 58    Error: {
 59      preset: 'caption',
 60      color: '#danger-text',
 61    },
 62  });
 63  
 64  export const comboBoxFieldStyles = tastyStatic({
 65    display: 'flex',
 66    flow: 'row',
 67    placeItems: 'center',
 68    gap: '.5x',
 69    boxSizing: 'border-box',
 70    height: { '': '5x', 'size=small': '4x' },
 71    padding: {
 72      '': '1.5x left, .5x right',
 73      'size=small': '1.25x left, .5x right',
 74    },
 75    radius: { '': '1x', 'size=small': '1r' },
 76    border: {
 77      '': '1bw solid #border',
 78      hovered: '1bw solid #border-strong',
 79      'focus-within': '1bw solid #accent',
 80      invalid: '1bw solid #danger',
 81      disabled: '1bw solid #border',
 82    },
 83    outline: {
 84      '': '0 solid #clear',
 85      'focus-within': '2bw solid #focus / 0',
 86      'invalid & focus-within': '2bw solid #danger-focus / 0',
 87      disabled: '0 solid #clear',
 88    },
 89    fill: { '': '#field', disabled: '#field-disabled' },
 90    $transition: '150ms',
 91    transition: {
 92      '': 'border ease-out, outline ease-out',
 93      '@reduced-motion': 'none',
 94    },
 95  });
 96  
 97  export const comboBoxInputStyles = tastyStatic({
 98    flexGrow: 1,
 99    flexShrink: 1,
100    width: 'min 0',
101    margin: 0,
102    padding: 0,
103    border: 'none',
104    outline: 'none',
105    fill: '#clear',
106    preset: 'body',
107    color: { '': '#text', disabled: '#text-disabled' },
108  
109    Placeholder: {
110      $: '&::placeholder',
111      color: { '': '#text-soft', disabled: '#text-disabled' },
112      opacity: 1,
113    },
114  });
115  
116  export const comboBoxButtonStyles = tastyStatic({
117    display: 'grid',
118    placeContent: 'center',
119    flexShrink: 0,
120    boxSizing: 'border-box',
121    width: { '': '4x', 'size=small': '3x' },
122    height: { '': '4x', 'size=small': '3x' },
123    padding: 0,
124    margin: 0,
125    border: 'none',
126    outline: 'none',
127    radius: { '': '1r', 'size=small': '.5x' },
128    cursor: { '': 'pointer', disabled: 'default' },
129    fill: {
130      '': '#clear',
131      hovered: '#hover',
132      pressed: '#pressed',
133      disabled: '#clear',
134    },
135    $transition: '150ms',
136    transition: { '': 'fill ease-out', '@reduced-motion': 'none' },
137  
138    Icon: {
139      display: 'block',
140      color: { '': '#text-soft', disabled: '#text-disabled' },
141      rotate: { '': '0deg', '@parent(open)': '180deg' },
142      transition: { '': 'rotate ease-out', '@reduced-motion': 'none' },
143    },
144  });
145  
146  export const comboBoxPopoverStyles = tastyStatic({
147    display: 'flex',
148    flow: 'column',
149    boxSizing: 'border-box',
150    width: '$trigger-width',
151    border: '1bw solid #border',
152    radius: { '': '1cr', 'size=small': '1x' },
153    fill: '#popover',
154    shadow: '0 1x 3x 0 #shadow',
155    overflow: 'hidden',
156    outline: 'none',
157    opacity: { '': 1, 'entering | exiting': 0 },
158    translate: {
159      '': '0 0',
160      'entering | exiting': '0 -.5x',
161      '(entering | exiting) & placement=top': '0 .5x',
162    },
163    $transition: '150ms',
164    '$popover-exit-transition': '100ms',
165    transition: {
166      '': 'opacity ease-out, translate ease-out',
167      exiting:
168        'opacity $popover-exit-transition ease-in, translate $popover-exit-transition ease-in',
169      '@reduced-motion': 'none',
170    },
171  });
172  
173  export const comboBoxListBoxStyles = tastyStatic({
174    display: 'flex',
175    flow: 'column',
176    flexGrow: 1,
177    boxSizing: 'border-box',
178    height: 'min 0',
179    padding: '.5x',
180    overflow: 'auto',
181    outline: 'none',
182  });
183  
184  export const comboBoxOptionStyles = tastyStatic({
185    display: 'flex',
186    flow: 'row',
187    placeItems: 'center',
188    gap: '1x',
189    flexShrink: 0,
190    boxSizing: 'border-box',
191    height: { '': '4x', 'size=small': '3.5x' },
192    padding: '1x left, 1x right',
193    radius: { '': '1r', 'size=small': '.5x' },
194    outline: 'none',
195    cursor: { '': 'default' },
196    fill: {
197      '': '#clear',
198      'focused | hovered': '#hover',
199      disabled: '#clear',
200    },
201  
202    Check: {
203      display: 'block',
204      flexShrink: 0,
205      color: '#accent',
206      visibility: { '': 'hidden', 'selected & !disabled': 'visible' },
207    },
208    OptionLabel: {
209      flexGrow: 1,
210      flexShrink: 1,
211      width: 'min 0',
212      textOverflow: 'ellipsis',
213      whiteSpace: 'nowrap',
214      preset: { '': 'body', selected: 'body / strong' },
215      color: { '': '#text', disabled: '#text-disabled' },
216    },
217  });
218  
219  export interface ComboBoxItem {
220    id: string;
221    name: string;
222  }
223  
224  export interface ComboBoxProps extends Omit<
225    AriaComboBoxProps<ComboBoxItem>,
226    'children' | 'items' | 'className' | 'style'
227  > {
228    items: ComboBoxItem[];
229    label: string;
230    placeholder?: string;
231    description?: string;
232    errorMessage?: string;
233    size?: 'small' | 'medium';
234    /** The root's styles, with `Label`, `Description` and `Error`: extend `comboBoxStyles`. */
235    styles?: StaticStyle;
236    /** The field's styles: extend `comboBoxFieldStyles`. */
237    fieldStyles?: StaticStyle;
238    /** The input's styles, with `Placeholder`: extend `comboBoxInputStyles`. */
239    inputStyles?: StaticStyle;
240    /** The button's styles, with `Icon`: extend `comboBoxButtonStyles`. */
241    buttonStyles?: StaticStyle;
242    /** The popover's styles: extend `comboBoxPopoverStyles`. */
243    popoverStyles?: StaticStyle;
244    /** The list's styles: extend `comboBoxListBoxStyles`. */
245    listBoxStyles?: StaticStyle;
246    /** Each option's styles, with `Check` and `OptionLabel`: extend `comboBoxOptionStyles`. */
247    optionStyles?: StaticStyle;
248    /**
249     * Token values for this ComboBox, such as `tastyStatic({ '#accent': '#brand' })`.
250     * Applied to the root and to the popover.
251     */
252    tokens?: StaticStyle;
253  }
254  
255  function cx(...styles: (StaticStyle | undefined)[]) {
256    return styles
257      .filter(Boolean)
258      .map((style) => style!.className)
259      .join(' ');
260  }
261  
262  /**
263   * A ComboBox built on React Aria Components, styled with Tasty at build time.
264   *
265   * Every part carries a `data-part` attribute and a `data-size` attribute.
266   */
267  export function ComboBox({
268    items,
269    label,
270    placeholder,
271    description,
272    errorMessage,
273    size = 'medium',
274    styles = comboBoxStyles,
275    fieldStyles = comboBoxFieldStyles,
276    inputStyles = comboBoxInputStyles,
277    buttonStyles = comboBoxButtonStyles,
278    popoverStyles = comboBoxPopoverStyles,
279    listBoxStyles = comboBoxListBoxStyles,
280    optionStyles = comboBoxOptionStyles,
281    tokens,
282    ...props
283  }: ComboBoxProps) {
284    return (
285      <AriaComboBox
286        {...props}
287        items={items}
288        className={cx(styles, tokens)}
289        data-part="root"
290        data-size={size}
291      >
292        <Label data-part="label" data-element="Label">
293          {label}
294        </Label>
295        <Group className={cx(fieldStyles)} data-part="field" data-size={size}>
296          <Input
297            className={cx(inputStyles)}
298            data-part="input"
299            data-size={size}
300            placeholder={placeholder}
301          />
302          <Button
303            className={cx(buttonStyles)}
304            data-part="button"
305            data-size={size}
306          >
307            <ChevronIcon data-part="icon" data-element="Icon" />
308          </Button>
309        </Group>
310        {description && (
311          <Text
312            slot="description"
313            data-part="description"
314            data-element="Description"
315          >
316            {description}
317          </Text>
318        )}
319        {errorMessage && (
320          <FieldError data-part="error" data-element="Error">
321            {errorMessage}
322          </FieldError>
323        )}
324        <Popover
325          className={cx(popoverStyles, tokens)}
326          data-part="popover"
327          data-size={size}
328          offset={4}
329          maxHeight={280}
330        >
331          <ListBox
332            className={cx(listBoxStyles)}
333            data-part="listbox"
334            data-size={size}
335          >
336            {(item: ComboBoxItem) => (
337              <ListBoxItem
338                id={item.id}
339                textValue={item.name}
340                className={cx(optionStyles)}
341                data-part="option"
342                data-size={size}
343              >
344                <CheckIcon data-part="check" data-element="Check" />
345                <span data-part="option-label" data-element="OptionLabel">
346                  {item.name}
347                </span>
348              </ListBoxItem>
349            )}
350          </ListBox>
351        </Popover>
352      </AriaComboBox>
353    );
354  }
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
14      // Field and option text: 14/20, 400 (600 with `/ strong`).
15      body: {
16        fontSize: '14px',
17        lineHeight: '20px',
18        fontWeight: '400',
19        boldFontWeight: '600',
20      },
21      // Label, description and error text: 12/16, 400 (600 with `/ strong`).
22      caption: {
23        fontSize: '12px',
24        lineHeight: '16px',
25        fontWeight: '400',
26        boldFontWeight: '600',
27      },
28    },
29    tokens: colorTokens,
30  } satisfies TastyZeroConfig;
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
13    presets: ['body', 'caption'],
14  } satisfies TastyExtensionConfig & TastyValidationConfig;
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -11,9 +11,211 @@
   Text,
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
+import { tastyStatic } from '@tenphi/tasty/static';
+import type { StaticStyle } from '@tenphi/tasty/static';
 
 import { CheckIcon, ChevronIcon } from './icons';
 
+/*
+ * The styles of the ComboBox, one `StaticStyle` per part that has states of
+ * its own. Simple parts are sub-elements (`data-element`) of the part they
+ * belong to:
+ *
+ * | Style                   | Part       | Sub-elements                   |
+ * | ----------------------- | ---------- | ------------------------------ |
+ * | `comboBoxStyles`        | `root`     | `Label`, `Description`, `Error` |
+ * | `comboBoxFieldStyles`   | `field`    |                                |
+ * | `comboBoxInputStyles`   | `input`    | `Placeholder` (`::placeholder`) |
+ * | `comboBoxButtonStyles`  | `button`   | `Icon`                         |
+ * | `comboBoxPopoverStyles` | `popover`  |                                |
+ * | `comboBoxListBoxStyles` | `listbox`  |                                |
+ * | `comboBoxOptionStyles`  | `option`   | `Check`, `OptionLabel`          |
+ *
+ * To restyle a ComboBox, extend one with `tastyStatic(base, styles)` and pass
+ * the result in the matching prop (`styles`, `fieldStyles`, …). A state map
+ * without `''` merges into the base's states. To change color tokens for one
+ * ComboBox, pass `tokens={tastyStatic({ '#accent': '#brand' })}`: it applies
+ * to the root and to the popover, which renders in a portal.
+ *
+ * Every part, the popover included, carries `data-size` (`medium` or
+ * `small`), so `size=small` works in each style.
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
+  flow: 'row',
+  placeItems: 'center',
+  gap: '.5x',
+  boxSizing: 'border-box',
+  height: { '': '5x', 'size=small': '4x' },
+  padding: {
+    '': '1.5x left, .5x right',
+    'size=small': '1.25x left, .5x right',
+  },
+  radius: { '': '1x', 'size=small': '1r' },
+  border: {
+    '': '1bw solid #border',
+    hovered: '1bw solid #border-strong',
+    'focus-within': '1bw solid #accent',
+    invalid: '1bw solid #danger',
+    disabled: '1bw solid #border',
+  },
+  outline: {
+    '': '0 solid #clear',
+    'focus-within': '2bw solid #focus / 0',
+    'invalid & focus-within': '2bw solid #danger-focus / 0',
+    disabled: '0 solid #clear',
+  },
+  fill: { '': '#field', disabled: '#field-disabled' },
+  $transition: '150ms',
+  transition: {
+    '': 'border ease-out, outline ease-out',
+    '@reduced-motion': 'none',
+  },
+});
+
+export const comboBoxInputStyles = tastyStatic({
+  flexGrow: 1,
+  flexShrink: 1,
+  width: 'min 0',
+  margin: 0,
+  padding: 0,
+  border: 'none',
+  outline: 'none',
+  fill: '#clear',
+  preset: 'body',
+  color: { '': '#text', disabled: '#text-disabled' },
+
+  Placeholder: {
+    $: '&::placeholder',
+    color: { '': '#text-soft', disabled: '#text-disabled' },
+    opacity: 1,
+  },
+});
+
+export const comboBoxButtonStyles = tastyStatic({
+  display: 'grid',
+  placeContent: 'center',
+  flexShrink: 0,
+  boxSizing: 'border-box',
+  width: { '': '4x', 'size=small': '3x' },
+  height: { '': '4x', 'size=small': '3x' },
+  padding: 0,
+  margin: 0,
+  border: 'none',
+  outline: 'none',
+  radius: { '': '1r', 'size=small': '.5x' },
+  cursor: { '': 'pointer', disabled: 'default' },
+  fill: {
+    '': '#clear',
+    hovered: '#hover',
+    pressed: '#pressed',
+    disabled: '#clear',
+  },
+  $transition: '150ms',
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
+  boxSizing: 'border-box',
+  width: '$trigger-width',
+  border: '1bw solid #border',
+  radius: { '': '1cr', 'size=small': '1x' },
+  fill: '#popover',
+  shadow: '0 1x 3x 0 #shadow',
+  overflow: 'hidden',
+  outline: 'none',
+  opacity: { '': 1, 'entering | exiting': 0 },
+  translate: {
+    '': '0 0',
+    'entering | exiting': '0 -.5x',
+    '(entering | exiting) & placement=top': '0 .5x',
+  },
+  $transition: '150ms',
+  '$popover-exit-transition': '100ms',
+  transition: {
+    '': 'opacity ease-out, translate ease-out',
+    exiting:
+      'opacity $popover-exit-transition ease-in, translate $popover-exit-transition ease-in',
+    '@reduced-motion': 'none',
+  },
+});
+
+export const comboBoxListBoxStyles = tastyStatic({
+  display: 'flex',
+  flow: 'column',
+  flexGrow: 1,
+  boxSizing: 'border-box',
+  height: 'min 0',
+  padding: '.5x',
+  overflow: 'auto',
+  outline: 'none',
+});
+
+export const comboBoxOptionStyles = tastyStatic({
+  display: 'flex',
+  flow: 'row',
+  placeItems: 'center',
+  gap: '1x',
+  flexShrink: 0,
+  boxSizing: 'border-box',
+  height: { '': '4x', 'size=small': '3.5x' },
+  padding: '1x left, 1x right',
+  radius: { '': '1r', 'size=small': '.5x' },
+  outline: 'none',
+  cursor: { '': 'default' },
+  fill: {
+    '': '#clear',
+    'focused | hovered': '#hover',
+    disabled: '#clear',
+  },
+
+  Check: {
+    display: 'block',
+    flexShrink: 0,
+    color: '#accent',
+    visibility: { '': 'hidden', 'selected & !disabled': 'visible' },
+  },
+  OptionLabel: {
+    flexGrow: 1,
+    flexShrink: 1,
+    width: 'min 0',
+    textOverflow: 'ellipsis',
+    whiteSpace: 'nowrap',
+    preset: { '': 'body', selected: 'body / strong' },
+    color: { '': '#text', disabled: '#text-disabled' },
+  },
+});
+
 export interface ComboBoxItem {
   id: string;
   name: string;
@@ -21,7 +223,7 @@
 
 export interface ComboBoxProps extends Omit<
   AriaComboBoxProps<ComboBoxItem>,
-  'children' | 'items'
+  'children' | 'items' | 'className' | 'style'
 > {
   items: ComboBoxItem[];
   label: string;
@@ -29,13 +231,38 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** The root's styles, with `Label`, `Description` and `Error`: extend `comboBoxStyles`. */
+  styles?: StaticStyle;
+  /** The field's styles: extend `comboBoxFieldStyles`. */
+  fieldStyles?: StaticStyle;
+  /** The input's styles, with `Placeholder`: extend `comboBoxInputStyles`. */
+  inputStyles?: StaticStyle;
+  /** The button's styles, with `Icon`: extend `comboBoxButtonStyles`. */
+  buttonStyles?: StaticStyle;
+  /** The popover's styles: extend `comboBoxPopoverStyles`. */
+  popoverStyles?: StaticStyle;
+  /** The list's styles: extend `comboBoxListBoxStyles`. */
+  listBoxStyles?: StaticStyle;
+  /** Each option's styles, with `Check` and `OptionLabel`: extend `comboBoxOptionStyles`. */
+  optionStyles?: StaticStyle;
+  /**
+   * Token values for this ComboBox, such as `tastyStatic({ '#accent': '#brand' })`.
+   * Applied to the root and to the popover.
+   */
+  tokens?: StaticStyle;
+}
+
+function cx(...styles: (StaticStyle | undefined)[]) {
+  return styles
+    .filter(Boolean)
+    .map((style) => style!.className)
+    .join(' ');
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Tasty at build time.
  *
- * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * Every part carries a `data-part` attribute and a `data-size` attribute.
  */
 export function ComboBox({
   items,
@@ -44,31 +271,80 @@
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
+      className={cx(styles, tokens)}
+      data-part="root"
+      data-size={size}
+    >
+      <Label data-part="label" data-element="Label">
+        {label}
+      </Label>
+      <Group className={cx(fieldStyles)} data-part="field" data-size={size}>
+        <Input
+          className={cx(inputStyles)}
+          data-part="input"
+          data-size={size}
+          placeholder={placeholder}
+        />
+        <Button
+          className={cx(buttonStyles)}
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
+        className={cx(popoverStyles, tokens)}
+        data-part="popover"
+        data-size={size}
+        offset={4}
+        maxHeight={280}
+      >
+        <ListBox
+          className={cx(listBoxStyles)}
+          data-part="listbox"
+          data-size={size}
+        >
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
+            <ListBoxItem
+              id={item.id}
+              textValue={item.name}
+              className={cx(optionStyles)}
+              data-part="option"
+              data-size={size}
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
@@ -8,6 +8,23 @@
   states: {
     '@dark': '@media(prefers-color-scheme: dark)',
     '@high-contrast': '@media(prefers-contrast: more)',
+    '@reduced-motion': '@media(prefers-reduced-motion: reduce)',
+  },
+  presets: {
+    // Field and option text: 14/20, 400 (600 with `/ strong`).
+    body: {
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+    // Label, description and error text: 12/16, 400 (600 with `/ strong`).
+    caption: {
+      fontSize: '12px',
+      lineHeight: '16px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
   },
   tokens: colorTokens,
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
+  presets: ['body', 'caption'],
 } satisfies TastyExtensionConfig & TastyValidationConfig;
```
