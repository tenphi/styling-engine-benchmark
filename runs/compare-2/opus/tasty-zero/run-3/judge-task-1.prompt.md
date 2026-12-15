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
I styled the ComboBox to the spec with build-time Tasty (`tastyStatic()`). `pnpm build`, `pnpm typecheck` and `pnpm lint` pass with no problems, and `pnpm screenshot` saved the page and both open lists.

I measured the gallery in the browser and the numbers match the spec:
- **Field:** 40px tall at `medium` and 32px at `small`, with the input text 12px (10px) inside the border.
- **Button:** 32px (24px) wide, sitting 4px from the field's right border.
- **Popover:** same left edge and width as the field, 4px below it. Options are 32px tall. The icon turns 180° when the list opens, and the focused field shows the `focus` ring.

**Changes outside `ComboBox.tsx`:** I added two text presets (`body` for 14/20 text, `caption` for 12/16) and a `@reduced-motion` state to `tasty-zero.config.ts`, and listed them in `tasty.config.ts`. `tasty:config-sync` reports the two files in sync. The task's no-touch files and the color tokens are unchanged.

## How a user customizes the ComboBox

`ComboBox.tsx` exports one default style per part that has its own states or renders in the popover. The simpler parts are sub-elements of one of these:

| Prop            | Default to extend       | Sub-elements                    |
| --------------- | ----------------------- | ------------------------------- |
| `styles` (root) | `comboBoxStyles`        | `Label`, `Description`, `Error` |
| `fieldStyles`   | `comboBoxFieldStyles`   |                                 |
| `inputStyles`   | `comboBoxInputStyles`   | `Placeholder`                   |
| `buttonStyles`  | `comboBoxButtonStyles`  | `Icon`                          |
| `popoverStyles` | `comboBoxPopoverStyles` | `ListBox`                       |
| `optionStyles`  | `comboBoxOptionStyles`  | `Check`, `OptionLabel`          |

A user extends a default with `tastyStatic(base, styles)` in their own file and passes the result to the matching prop:

```tsx
const root = tastyStatic(comboBoxStyles, {
  '#accent': '#brand',
  width: '100%',
  Label: { color: '#brand' },
});
const field = tastyStatic(comboBoxFieldStyles, {
  border: { hovered: '1bw #brand' },
});
const popover = tastyStatic(comboBoxPopoverStyles, { '#accent': '#brand' });

<ComboBox styles={root} fieldStyles={field} popoverStyles={popover} … />;
```

- **One state only:** a state map without a `''` key changes just the states it names. In the example, only the hovered border changes and the field's other states stay as they were.
- **Color tokens for one ComboBox:** set a token key such as `'#accent': '#brand'` in `styles`. The popover is rendered outside the ComboBox, so the same key also has to go in `popoverStyles`. If it's left out there, the open list keeps the default colors.
- **No on/off props:** nothing like `isRounded` or `isBordered` was added. `size` still picks between `medium` and `small`.

To check this, I temporarily wrote the example above into `CustomizedDemo.tsx`. The build emitted the extended styles, and the custom label and accent came out in the brand color. I then put `CustomizedDemo.tsx` back as it was, so the gallery's `custom-*` cases still show the default look.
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
 21   * its own or renders in a portal. The simple parts are sub-elements
 22   * (`data-element`) of the part whose states they follow:
 23   *
 24   * | Style                     | Element  | Sub-elements                         |
 25   * | ------------------------- | -------- | ------------------------------------ |
 26   * | `comboBoxStyles`          | root     | `Label`, `Description`, `Error`      |
 27   * | `comboBoxFieldStyles`     | field    |                                      |
 28   * | `comboBoxInputStyles`     | input    | `Placeholder` (its `::placeholder`)  |
 29   * | `comboBoxButtonStyles`    | button   | `Icon`                               |
 30   * | `comboBoxPopoverStyles`   | popover  | `ListBox`                            |
 31   * | `comboBoxOptionStyles`    | option   | `Check`, `OptionLabel`               |
 32   *
 33   * To customize a ComboBox, extend a style with `tastyStatic(base, styles)` and
 34   * pass the result to the matching prop (`styles`, `fieldStyles`, …). A state
 35   * map without `''` merges into the base's states. Color tokens are custom
 36   * properties: set `'#accent': '#brand'` in `styles` for the root and its
 37   * parts, and in `popoverStyles` for the list, which renders in a portal.
 38   */
 39  
 40  export const comboBoxStyles = tastyStatic({
 41    display: 'flex',
 42    flow: 'column',
 43    gap: '.75x',
 44    width: '30x',
 45  
 46    Label: {
 47      preset: 'caption / strong',
 48      color: { '': '#text', disabled: '#text-disabled' },
 49    },
 50    Description: {
 51      preset: 'caption',
 52      color: '#text-soft',
 53    },
 54    Error: {
 55      preset: 'caption',
 56      color: '#danger-text',
 57    },
 58  });
 59  
 60  export const comboBoxFieldStyles = tastyStatic({
 61    '$border-transition': '150ms',
 62    '$outline-transition': '150ms',
 63  
 64    display: 'flex',
 65    align: 'center',
 66    gap: '.5x',
 67    height: { '': '5x', 'size=small': '4x' },
 68    padding: {
 69      '': '1.5x left, .5x right',
 70      'size=small': '1.25x left, .5x right',
 71    },
 72    radius: { '': '1x', 'size=small': '1r' },
 73    fill: { '': '#field', disabled: '#field-disabled' },
 74    border: {
 75      '': '1bw #border',
 76      hovered: '1bw #border-strong',
 77      'focus-within': '1bw #accent',
 78      invalid: '1bw #danger',
 79      disabled: '1bw #border',
 80    },
 81    outline: {
 82      '': '2bw #clear / 0',
 83      'focus-within': '2bw #focus / 0',
 84      'focus-within & invalid': '2bw #danger-focus / 0',
 85      disabled: '2bw #clear / 0',
 86    },
 87    transition: {
 88      '': 'border ease-out, outline ease-out',
 89      '@reduced-motion': 'none',
 90    },
 91  });
 92  
 93  export const comboBoxInputStyles = tastyStatic({
 94    flexGrow: 1,
 95    width: 'min 0',
 96    height: 'auto',
 97    padding: 0,
 98    margin: 0,
 99    border: 'none',
100    outline: 'none',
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
112    '$fill-transition': '150ms',
113    '$rotate-transition': '150ms',
114  
115    display: 'grid',
116    place: 'center',
117    flexShrink: 0,
118    width: { '': '4x', 'size=small': '3x' },
119    height: { '': '4x', 'size=small': '3x' },
120    padding: 0,
121    margin: 0,
122    border: 'none',
123    outline: 'none',
124    radius: { '': '1r', 'size=small': '.5x' },
125    fill: {
126      '': '#clear',
127      hovered: '#hover',
128      pressed: '#pressed',
129      disabled: '#clear',
130    },
131    transition: { '': 'fill ease-out', '@reduced-motion': 'none' },
132  
133    Icon: {
134      display: 'block',
135      color: { '': '#text-soft', disabled: '#text-disabled' },
136      rotate: { '': '0deg', '@parent(open)': '180deg' },
137      transition: { '': 'rotate ease-out', '@reduced-motion': 'none' },
138    },
139  });
140  
141  export const comboBoxPopoverStyles = tastyStatic({
142    '$enter-transition': '150ms',
143    '$exit-transition': '100ms',
144  
145    display: 'flex',
146    flow: 'column',
147    width: '$trigger-width',
148    padding: '.5x',
149    border: '1bw #border',
150    radius: { '': '1cr', 'size=small': '1x' },
151    fill: '#popover',
152    shadow: '0 1x 3x #shadow',
153    outline: 'none',
154    opacity: { '': 1, 'entering | exiting': 0 },
155    translate: {
156      '': '0 0',
157      'entering | exiting': '0 -.5x',
158      '(entering | exiting) & placement=top': '0 .5x',
159    },
160    transition: {
161      '': 'opacity $enter-transition ease-out, translate $enter-transition ease-out',
162      exiting:
163        'opacity $exit-transition ease-in, translate $exit-transition ease-in',
164      '@reduced-motion': 'none',
165    },
166  
167    ListBox: {
168      display: 'flex',
169      flow: 'column',
170      flexGrow: 1,
171      height: 'min 0',
172      overflow: 'auto',
173      outline: 'none',
174    },
175  });
176  
177  export const comboBoxOptionStyles = tastyStatic({
178    display: 'flex',
179    align: 'center',
180    gap: '1x',
181    flexShrink: 0,
182    height: { '': '4x', 'size=small': '3.5x' },
183    padding: '0 1x',
184    radius: { '': '1r', 'size=small': '.5x' },
185    fill: {
186      '': '#clear',
187      'hovered | focused': '#hover',
188      disabled: '#clear',
189    },
190    outline: 'none',
191    cursor: { '': 'default', disabled: 'not-allowed' },
192  
193    Check: {
194      display: 'block',
195      flexShrink: 0,
196      color: '#accent',
197      visibility: { '': 'hidden', selected: 'visible', disabled: 'hidden' },
198    },
199    OptionLabel: {
200      flexGrow: 1,
201      width: 'min 0',
202      preset: { '': 'body', selected: 'body / strong' },
203      color: { '': '#text', disabled: '#text-disabled' },
204      textOverflow: 'ellipsis',
205    },
206  });
207  
208  export interface ComboBoxItem {
209    id: string;
210    name: string;
211  }
212  
213  export interface ComboBoxProps extends Omit<
214    AriaComboBoxProps<ComboBoxItem>,
215    'children' | 'items'
216  > {
217    items: ComboBoxItem[];
218    label: string;
219    placeholder?: string;
220    description?: string;
221    errorMessage?: string;
222    size?: 'small' | 'medium';
223    /** The root's styles and its `Label`, `Description` and `Error`: extend `comboBoxStyles`. */
224    styles?: StaticStyle;
225    /** The field's styles: extend `comboBoxFieldStyles`. */
226    fieldStyles?: StaticStyle;
227    /** The input's styles and its `Placeholder`: extend `comboBoxInputStyles`. */
228    inputStyles?: StaticStyle;
229    /** The button's styles and its `Icon`: extend `comboBoxButtonStyles`. */
230    buttonStyles?: StaticStyle;
231    /** The popover's styles and its `ListBox`: extend `comboBoxPopoverStyles`. */
232    popoverStyles?: StaticStyle;
233    /** An option's styles, its `Check` and `OptionLabel`: extend `comboBoxOptionStyles`. */
234    optionStyles?: StaticStyle;
235  }
236  
237  /**
238   * A ComboBox built on React Aria Components, styled with Tasty at build time.
239   *
240   * Every part carries a `data-part` attribute, and the root and the popover a
241   * `data-size` attribute. Keep the `data-part` attributes on the same elements.
242   */
243  export function ComboBox({
244    items,
245    label,
246    placeholder,
247    description,
248    errorMessage,
249    size = 'medium',
250    styles = comboBoxStyles,
251    fieldStyles = comboBoxFieldStyles,
252    inputStyles = comboBoxInputStyles,
253    buttonStyles = comboBoxButtonStyles,
254    popoverStyles = comboBoxPopoverStyles,
255    optionStyles = comboBoxOptionStyles,
256    ...props
257  }: ComboBoxProps) {
258    return (
259      <AriaComboBox
260        {...props}
261        className={styles.className}
262        items={items}
263        data-part="root"
264        data-size={size}
265      >
266        <Label data-part="label" data-element="Label">
267          {label}
268        </Label>
269        <Group
270          className={fieldStyles.className}
271          data-part="field"
272          data-size={size}
273        >
274          <Input
275            className={inputStyles.className}
276            data-part="input"
277            placeholder={placeholder}
278          />
279          <Button
280            className={buttonStyles.className}
281            data-part="button"
282            data-size={size}
283          >
284            <ChevronIcon data-part="icon" data-element="Icon" />
285          </Button>
286        </Group>
287        {description && (
288          <Text
289            slot="description"
290            data-part="description"
291            data-element="Description"
292          >
293            {description}
294          </Text>
295        )}
296        {errorMessage && (
297          <FieldError data-part="error" data-element="Error">
298            {errorMessage}
299          </FieldError>
300        )}
301        <Popover
302          className={popoverStyles.className}
303          data-part="popover"
304          data-size={size}
305          offset={4}
306          maxHeight={280}
307        >
308          <ListBox data-part="listbox" data-element="ListBox">
309            {(item: ComboBoxItem) => (
310              <ListBoxItem
311                className={optionStyles.className}
312                id={item.id}
313                textValue={item.name}
314                data-part="option"
315                data-size={size}
316              >
317                <CheckIcon data-part="check" data-element="Check" />
318                <span data-part="option-label" data-element="OptionLabel">
319                  {item.name}
320                </span>
321              </ListBoxItem>
322            )}
323          </ListBox>
324        </Popover>
325      </AriaComboBox>
326    );
327  }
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
13    tokens: colorTokens,
14    presets: {
15      // Inputs, options: 14/20, regular 400, strong 600.
16      body: {
17        fontSize: '14px',
18        lineHeight: '20px',
19        fontWeight: '400',
20        boldFontWeight: '600',
21      },
22      // Labels, descriptions, errors: 12/16, regular 400, strong 600.
23      caption: {
24        fontSize: '12px',
25        lineHeight: '16px',
26        fontWeight: '400',
27        boldFontWeight: '600',
28      },
29    },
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
@@ -11,9 +11,200 @@
   Text,
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
+import { tastyStatic } from '@tenphi/tasty/static';
+import type { StaticStyle } from '@tenphi/tasty/static';
 
 import { CheckIcon, ChevronIcon } from './icons';
 
+/*
+ * The styles of the ComboBox, one `StaticStyle` per part that has states of
+ * its own or renders in a portal. The simple parts are sub-elements
+ * (`data-element`) of the part whose states they follow:
+ *
+ * | Style                     | Element  | Sub-elements                         |
+ * | ------------------------- | -------- | ------------------------------------ |
+ * | `comboBoxStyles`          | root     | `Label`, `Description`, `Error`      |
+ * | `comboBoxFieldStyles`     | field    |                                      |
+ * | `comboBoxInputStyles`     | input    | `Placeholder` (its `::placeholder`)  |
+ * | `comboBoxButtonStyles`    | button   | `Icon`                               |
+ * | `comboBoxPopoverStyles`   | popover  | `ListBox`                            |
+ * | `comboBoxOptionStyles`    | option   | `Check`, `OptionLabel`               |
+ *
+ * To customize a ComboBox, extend a style with `tastyStatic(base, styles)` and
+ * pass the result to the matching prop (`styles`, `fieldStyles`, …). A state
+ * map without `''` merges into the base's states. Color tokens are custom
+ * properties: set `'#accent': '#brand'` in `styles` for the root and its
+ * parts, and in `popoverStyles` for the list, which renders in a portal.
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
+  '$border-transition': '150ms',
+  '$outline-transition': '150ms',
+
+  display: 'flex',
+  align: 'center',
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
+    '': '2bw #clear / 0',
+    'focus-within': '2bw #focus / 0',
+    'focus-within & invalid': '2bw #danger-focus / 0',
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
+  height: 'auto',
+  padding: 0,
+  margin: 0,
+  border: 'none',
+  outline: 'none',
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
+  '$fill-transition': '150ms',
+  '$rotate-transition': '150ms',
+
+  display: 'grid',
+  place: 'center',
+  flexShrink: 0,
+  width: { '': '4x', 'size=small': '3x' },
+  height: { '': '4x', 'size=small': '3x' },
+  padding: 0,
+  margin: 0,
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
+  '$enter-transition': '150ms',
+  '$exit-transition': '100ms',
+
+  display: 'flex',
+  flow: 'column',
+  width: '$trigger-width',
+  padding: '.5x',
+  border: '1bw #border',
+  radius: { '': '1cr', 'size=small': '1x' },
+  fill: '#popover',
+  shadow: '0 1x 3x #shadow',
+  outline: 'none',
+  opacity: { '': 1, 'entering | exiting': 0 },
+  translate: {
+    '': '0 0',
+    'entering | exiting': '0 -.5x',
+    '(entering | exiting) & placement=top': '0 .5x',
+  },
+  transition: {
+    '': 'opacity $enter-transition ease-out, translate $enter-transition ease-out',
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
+    outline: 'none',
+  },
+});
+
+export const comboBoxOptionStyles = tastyStatic({
+  display: 'flex',
+  align: 'center',
+  gap: '1x',
+  flexShrink: 0,
+  height: { '': '4x', 'size=small': '3.5x' },
+  padding: '0 1x',
+  radius: { '': '1r', 'size=small': '.5x' },
+  fill: {
+    '': '#clear',
+    'hovered | focused': '#hover',
+    disabled: '#clear',
+  },
+  outline: 'none',
+  cursor: { '': 'default', disabled: 'not-allowed' },
+
+  Check: {
+    display: 'block',
+    flexShrink: 0,
+    color: '#accent',
+    visibility: { '': 'hidden', selected: 'visible', disabled: 'hidden' },
+  },
+  OptionLabel: {
+    flexGrow: 1,
+    width: 'min 0',
+    preset: { '': 'body', selected: 'body / strong' },
+    color: { '': '#text', disabled: '#text-disabled' },
+    textOverflow: 'ellipsis',
+  },
+});
+
 export interface ComboBoxItem {
   id: string;
   name: string;
@@ -29,10 +220,22 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** The root's styles and its `Label`, `Description` and `Error`: extend `comboBoxStyles`. */
+  styles?: StaticStyle;
+  /** The field's styles: extend `comboBoxFieldStyles`. */
+  fieldStyles?: StaticStyle;
+  /** The input's styles and its `Placeholder`: extend `comboBoxInputStyles`. */
+  inputStyles?: StaticStyle;
+  /** The button's styles and its `Icon`: extend `comboBoxButtonStyles`. */
+  buttonStyles?: StaticStyle;
+  /** The popover's styles and its `ListBox`: extend `comboBoxPopoverStyles`. */
+  popoverStyles?: StaticStyle;
+  /** An option's styles, its `Check` and `OptionLabel`: extend `comboBoxOptionStyles`. */
+  optionStyles?: StaticStyle;
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Tasty at build time.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
  * `data-size` attribute. Keep the `data-part` attributes on the same elements.
@@ -44,31 +247,77 @@
   description,
   errorMessage,
   size = 'medium',
+  styles = comboBoxStyles,
+  fieldStyles = comboBoxFieldStyles,
+  inputStyles = comboBoxInputStyles,
+  buttonStyles = comboBoxButtonStyles,
+  popoverStyles = comboBoxPopoverStyles,
+  optionStyles = comboBoxOptionStyles,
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
+      className={styles.className}
+      items={items}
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
+        className={popoverStyles.className}
+        data-part="popover"
+        data-size={size}
+        offset={4}
+        maxHeight={280}
+      >
+        <ListBox data-part="listbox" data-element="ListBox">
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
   },
   tokens: colorTokens,
+  presets: {
+    // Inputs, options: 14/20, regular 400, strong 600.
+    body: {
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+    // Labels, descriptions, errors: 12/16, regular 400, strong 600.
+    caption: {
+      fontSize: '12px',
+      lineHeight: '16px',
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
-  states: ['@dark', '@high-contrast'],
+  states: ['@dark', '@high-contrast', '@reduced-motion'],
+  presets: ['body', 'caption'],
 } satisfies TastyExtensionConfig & TastyValidationConfig;
```
