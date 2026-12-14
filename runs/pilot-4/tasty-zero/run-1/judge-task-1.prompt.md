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
I've styled the ComboBox in `src/ComboBox.tsx` with `tastyStatic()` from `@tenphi/tasty/static`, so all of its CSS is generated at build time. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass, and the screenshots match the spec in every gallery case.

I also measured the open list in a real browser:
- **Position:** the popover has the field's width (240px) and left edge, and sits 4px below the field. In the `flip` case it opens 4px above.
- **Scrolling:** with many items the popover stops at 280px and the list scrolls.
- **Options:** they are 32px tall at medium size and 28px at small.
- **Field states:** hovered gives the `border-strong` border; focused gives the `accent` border and a 2px focus ring with no offset.

Besides the component, I changed two config files, and left the color tokens alone:
- **`tasty-zero.config.ts`:** two text styles (`text` is 14/20, `caption` is 12/16, bold 600 in both), durations of 150ms (`$transition`) and 100ms (`$exit-transition`), and a `@reduced-motion` state.
- **`tasty.config.ts`:** lists those new names for the linter. Tasty's config check reports it in sync.

## How a user customizes the ComboBox

The component exports one base style per part, and each has a matching prop:

| Prop | Base to extend | Covers |
| --- | --- | --- |
| `styles` | `comboBoxStyles` | root, plus `Label`, `Description`, `Error` |
| `fieldStyles` | `comboBoxFieldStyles` | field |
| `inputStyles` | `comboBoxInputStyles` | input, plus `Placeholder` |
| `buttonStyles` | `comboBoxButtonStyles` | button, plus `Icon` |
| `popoverStyles` | `comboBoxPopoverStyles` | popover, plus `List` (the listbox) |
| `optionStyles` | `comboBoxOptionStyles` | option, plus `Check` and `Label` (the option's text) |

The user extends a base with `tastyStatic(base, overrides)` and passes the result to the prop. A state map without a `''` key adds to the base's states instead of replacing them, so you can change one state alone:

```tsx
const field = tastyStatic(comboBoxFieldStyles, {
  radius: 'round',
  border: { hovered: '1bw #brand' }, // only the hovered border changes
});
const option = tastyStatic(comboBoxOptionStyles, {
  Check: { color: '#brand' },
});
const brand = tastyStatic({ '#accent': '#brand', '#focus': '#brand-focus' });

<ComboBox fieldStyles={field} optionStyles={option} tokens={brand} … />
```

- **States:** these are React Aria's own `hovered`, `pressed`, `focus-within`, `focused`, `selected`, `invalid` and `disabled`. Every part also has `size=small`, the button has `open` while the list is open, and the popover has `entering`, `exiting` and `placement=top`.
- **Token values:** the `tokens` prop takes a `tastyStatic()` style that only sets tokens. It is applied to the root and to the popover, which renders outside the ComboBox on the page, so the new values reach every part of that one ComboBox.

There are no on/off look props such as `isRounded`.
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
 19  /*
 20   * The styles of each part. They are exported so that a user can extend them
 21   * with `tastyStatic(base, styles)` and pass the result to the matching
 22   * `*Styles` prop. Simple parts are sub-elements (capitalized keys) of the
 23   * part that holds them:
 24   *
 25   * | Style                   | Parts                                     |
 26   * | ----------------------- | ----------------------------------------- |
 27   * | `comboBoxStyles`        | root, `Label`, `Description`, `Error`     |
 28   * | `comboBoxFieldStyles`   | field                                     |
 29   * | `comboBoxInputStyles`   | input, `Placeholder` (its ::placeholder)  |
 30   * | `comboBoxButtonStyles`  | button, `Icon`                            |
 31   * | `comboBoxPopoverStyles` | popover, `List` (the listbox)             |
 32   * | `comboBoxOptionStyles`  | option, `Check`, `Label` (option label)   |
 33   *
 34   * States: the root, the field, the input, the button and the option read
 35   * React Aria's `data-*` states (`hovered`, `pressed`, `focused`,
 36   * `focus-within`, `selected`, `invalid`, `disabled`, …), and every part has
 37   * `size=small`. The button has `open` while the list is open; the popover has
 38   * `entering`, `exiting` and `placement=top`.
 39   */
 40  
 41  /** The root, with the label, the description and the error message. */
 42  export const comboBoxStyles = tastyStatic({
 43    display: 'flex',
 44    flow: 'column',
 45    gap: '.75x',
 46    width: '30x',
 47  
 48    Label: {
 49      $: '>',
 50      preset: 'caption / strong',
 51      color: { '': '#text', disabled: '#text-disabled' },
 52    },
 53    Description: {
 54      $: '>',
 55      preset: 'caption',
 56      color: '#text-soft',
 57    },
 58    Error: {
 59      $: '>',
 60      preset: 'caption',
 61      color: '#danger-text',
 62    },
 63  });
 64  
 65  /** The box that holds the input and the button. */
 66  export const comboBoxFieldStyles = tastyStatic({
 67    display: 'flex',
 68    alignItems: 'center',
 69    gap: '.5x',
 70    height: { '': '5x', 'size=small': '4x' },
 71    padding: {
 72      '': '1.5x left, .5x right',
 73      'size=small': '1.25x left, .5x right',
 74    },
 75    radius: { '': '1x', 'size=small': '1r' },
 76    border: {
 77      '': '1bw #border',
 78      hovered: '1bw #border-strong',
 79      'focus-within': '1bw #accent',
 80      invalid: '1bw #danger',
 81      disabled: '1bw #border',
 82    },
 83    outline: {
 84      '': '0 #clear',
 85      'focus-within': '2bw #focus / 0',
 86      'invalid & focus-within': '2bw #danger-focus / 0',
 87      disabled: '0 #clear',
 88    },
 89    fill: { '': '#field', disabled: '#field-disabled' },
 90    transition: {
 91      '': 'border ease-out, outline ease-out',
 92      '@reduced-motion': 'none',
 93    },
 94  });
 95  
 96  /** The text input. */
 97  export const comboBoxInputStyles = tastyStatic({
 98    flexGrow: 1,
 99    width: 'min 0',
100    margin: 0,
101    padding: 0,
102    border: 'none',
103    outline: 0,
104    fill: '#clear',
105    preset: 'text',
106    color: { '': '#text', disabled: '#text-disabled' },
107  
108    Placeholder: {
109      $: '&::placeholder',
110      color: { '': '#text-soft', disabled: '#text-disabled' },
111    },
112  });
113  
114  /** The button that opens the list, with its chevron icon. */
115  export const comboBoxButtonStyles = tastyStatic({
116    display: 'grid',
117    placeItems: 'center',
118    flexShrink: 0,
119    width: { '': 'fixed 4x', 'size=small': 'fixed 3x' },
120    height: { '': 'fixed 4x', 'size=small': 'fixed 3x' },
121    margin: 0,
122    padding: 0,
123    border: 'none',
124    outline: 0,
125    radius: { '': '1r', 'size=small': '.5x' },
126    fill: {
127      '': '#clear',
128      hovered: '#hover',
129      pressed: '#pressed',
130      disabled: '#clear',
131    },
132    cursor: 'default',
133    transition: { '': 'fill ease-out', '@reduced-motion': 'none' },
134  
135    Icon: {
136      display: 'block',
137      color: { '': '#text-soft', disabled: '#text-disabled' },
138      rotate: { '': '0deg', open: '180deg' },
139      transition: { '': 'rotate ease-out', '@reduced-motion': 'none' },
140    },
141  });
142  
143  /** The floating box, with the list inside it. */
144  export const comboBoxPopoverStyles = tastyStatic({
145    display: 'flex',
146    flow: 'column',
147    width: '$trigger-width',
148    border: '1bw #border',
149    radius: { '': '1cr', 'size=small': '1x' },
150    fill: '#popover',
151    shadow: '0 1x 3x 0 #shadow',
152    outline: 0,
153    opacity: { '': 1, 'entering | exiting': 0 },
154    translate: {
155      '': '0 0',
156      'entering | exiting': '0 -.5x',
157      '(entering | exiting) & placement=top': '0 .5x',
158    },
159    transition: {
160      '': 'opacity ease-out, translate ease-out',
161      exiting:
162        'opacity $exit-transition ease-in, translate $exit-transition ease-in',
163      '@reduced-motion': 'none',
164    },
165  
166    List: {
167      $: '>',
168      display: 'flex',
169      flow: 'column',
170      height: 'min 0',
171      flexGrow: 1,
172      padding: '.5x',
173      overflow: 'auto',
174      outline: 0,
175    },
176  });
177  
178  /** One row of the list, with its checkmark and its label. */
179  export const comboBoxOptionStyles = tastyStatic({
180    display: 'flex',
181    alignItems: 'center',
182    gap: '1x',
183    flexShrink: 0,
184    height: { '': '4x', 'size=small': '3.5x' },
185    padding: '1x left',
186    radius: { '': '1r', 'size=small': '.5x' },
187    fill: { '': '#clear', 'focused | hovered': '#hover', disabled: '#clear' },
188    outline: 0,
189    cursor: 'default',
190  
191    Check: {
192      display: 'block',
193      flexShrink: 0,
194      color: '#accent',
195      visibility: { '': 'hidden', selected: 'visible', disabled: 'hidden' },
196    },
197    Label: {
198      preset: { '': 'text', selected: 'text / strong' },
199      color: { '': '#text', disabled: '#text-disabled' },
200    },
201  });
202  
203  export interface ComboBoxItem {
204    id: string;
205    name: string;
206  }
207  
208  export interface ComboBoxProps extends Omit<
209    AriaComboBoxProps<ComboBoxItem>,
210    'children' | 'items' | 'className'
211  > {
212    items: ComboBoxItem[];
213    label: string;
214    placeholder?: string;
215    description?: string;
216    errorMessage?: string;
217    size?: 'small' | 'medium';
218    /** The root's styles, with `Label`, `Description` and `Error`. Extend `comboBoxStyles`. */
219    styles?: StaticStyle;
220    /** The field's styles. Extend `comboBoxFieldStyles`. */
221    fieldStyles?: StaticStyle;
222    /** The input's styles, with `Placeholder`. Extend `comboBoxInputStyles`. */
223    inputStyles?: StaticStyle;
224    /** The button's styles, with `Icon`. Extend `comboBoxButtonStyles`. */
225    buttonStyles?: StaticStyle;
226    /** The popover's styles, with `List`. Extend `comboBoxPopoverStyles`. */
227    popoverStyles?: StaticStyle;
228    /** The option's styles, with `Check` and `Label`. Extend `comboBoxOptionStyles`. */
229    optionStyles?: StaticStyle;
230    /**
231     * Token values for this ComboBox, such as `{ '#accent': '#brand' }`, made
232     * with `tastyStatic()`. They apply to the root and to the popover, which
233     * renders in a portal.
234     */
235    tokens?: StaticStyle;
236  }
237  
238  function classNames(...styles: (StaticStyle | undefined)[]) {
239    return styles
240      .filter(Boolean)
241      .map((style) => style!.className)
242      .join(' ');
243  }
244  
245  /**
246   * A ComboBox built on React Aria Components, styled with Tasty at build time.
247   *
248   * Every part carries a `data-part` attribute, and the root and the popover a
249   * `data-size` attribute. Each part's styles can be replaced through its
250   * `*Styles` prop, and the color tokens through `tokens`.
251   */
252  export function ComboBox({
253    items,
254    label,
255    placeholder,
256    description,
257    errorMessage,
258    size = 'medium',
259    styles = comboBoxStyles,
260    fieldStyles = comboBoxFieldStyles,
261    inputStyles = comboBoxInputStyles,
262    buttonStyles = comboBoxButtonStyles,
263    popoverStyles = comboBoxPopoverStyles,
264    optionStyles = comboBoxOptionStyles,
265    tokens,
266    ...props
267  }: ComboBoxProps) {
268    return (
269      <AriaComboBox
270        {...props}
271        items={items}
272        className={classNames(styles, tokens)}
273        data-part="root"
274        data-size={size}
275      >
276        {({ isOpen }) => (
277          <>
278            <Label data-part="label" data-element="Label">
279              {label}
280            </Label>
281            <Group
282              className={fieldStyles.className}
283              data-part="field"
284              data-size={size}
285            >
286              <Input
287                className={inputStyles.className}
288                data-part="input"
289                data-size={size}
290                placeholder={placeholder}
291              />
292              <Button
293                className={buttonStyles.className}
294                data-part="button"
295                data-size={size}
296                data-open={isOpen || undefined}
297              >
298                <ChevronIcon data-part="icon" data-element="Icon" />
299              </Button>
300            </Group>
301            {description && (
302              <Text
303                slot="description"
304                data-part="description"
305                data-element="Description"
306              >
307                {description}
308              </Text>
309            )}
310            {errorMessage && (
311              <FieldError data-part="error" data-element="Error">
312                {errorMessage}
313              </FieldError>
314            )}
315            <Popover
316              className={classNames(popoverStyles, tokens)}
317              data-part="popover"
318              data-size={size}
319              offset={4}
320              maxHeight={280}
321            >
322              <ListBox data-part="listbox" data-element="List">
323                {(item: ComboBoxItem) => (
324                  <ListBoxItem
325                    id={item.id}
326                    textValue={item.name}
327                    className={optionStyles.className}
328                    data-part="option"
329                    data-size={size}
330                  >
331                    <CheckIcon data-part="check" data-element="Check" />
332                    <span data-part="option-label" data-element="Label">
333                      {item.name}
334                    </span>
335                  </ListBoxItem>
336                )}
337              </ListBox>
338            </Popover>
339          </>
340        )}
341      </AriaComboBox>
342    );
343  }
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
15      // Motion: `$transition` is the default duration of every transition.
16      $transition: '150ms',
17      '$exit-transition': '100ms',
18    },
19    presets: {
20      // Body text: 14/20, regular, bold is 600.
21      text: {
22        fontSize: '14px',
23        lineHeight: '20px',
24        fontWeight: '400',
25        boldFontWeight: '600',
26      },
27      // Small text: 12/16, regular, bold is 600.
28      caption: {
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
13    presets: ['text', 'caption'],
14  } satisfies TastyExtensionConfig & TastyValidationConfig;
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
@@ -14,6 +16,190 @@
 
 import { CheckIcon, ChevronIcon } from './icons';
 
+/*
+ * The styles of each part. They are exported so that a user can extend them
+ * with `tastyStatic(base, styles)` and pass the result to the matching
+ * `*Styles` prop. Simple parts are sub-elements (capitalized keys) of the
+ * part that holds them:
+ *
+ * | Style                   | Parts                                     |
+ * | ----------------------- | ----------------------------------------- |
+ * | `comboBoxStyles`        | root, `Label`, `Description`, `Error`     |
+ * | `comboBoxFieldStyles`   | field                                     |
+ * | `comboBoxInputStyles`   | input, `Placeholder` (its ::placeholder)  |
+ * | `comboBoxButtonStyles`  | button, `Icon`                            |
+ * | `comboBoxPopoverStyles` | popover, `List` (the listbox)             |
+ * | `comboBoxOptionStyles`  | option, `Check`, `Label` (option label)   |
+ *
+ * States: the root, the field, the input, the button and the option read
+ * React Aria's `data-*` states (`hovered`, `pressed`, `focused`,
+ * `focus-within`, `selected`, `invalid`, `disabled`, …), and every part has
+ * `size=small`. The button has `open` while the list is open; the popover has
+ * `entering`, `exiting` and `placement=top`.
+ */
+
+/** The root, with the label, the description and the error message. */
+export const comboBoxStyles = tastyStatic({
+  display: 'flex',
+  flow: 'column',
+  gap: '.75x',
+  width: '30x',
+
+  Label: {
+    $: '>',
+    preset: 'caption / strong',
+    color: { '': '#text', disabled: '#text-disabled' },
+  },
+  Description: {
+    $: '>',
+    preset: 'caption',
+    color: '#text-soft',
+  },
+  Error: {
+    $: '>',
+    preset: 'caption',
+    color: '#danger-text',
+  },
+});
+
+/** The box that holds the input and the button. */
+export const comboBoxFieldStyles = tastyStatic({
+  display: 'flex',
+  alignItems: 'center',
+  gap: '.5x',
+  height: { '': '5x', 'size=small': '4x' },
+  padding: {
+    '': '1.5x left, .5x right',
+    'size=small': '1.25x left, .5x right',
+  },
+  radius: { '': '1x', 'size=small': '1r' },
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
+  fill: { '': '#field', disabled: '#field-disabled' },
+  transition: {
+    '': 'border ease-out, outline ease-out',
+    '@reduced-motion': 'none',
+  },
+});
+
+/** The text input. */
+export const comboBoxInputStyles = tastyStatic({
+  flexGrow: 1,
+  width: 'min 0',
+  margin: 0,
+  padding: 0,
+  border: 'none',
+  outline: 0,
+  fill: '#clear',
+  preset: 'text',
+  color: { '': '#text', disabled: '#text-disabled' },
+
+  Placeholder: {
+    $: '&::placeholder',
+    color: { '': '#text-soft', disabled: '#text-disabled' },
+  },
+});
+
+/** The button that opens the list, with its chevron icon. */
+export const comboBoxButtonStyles = tastyStatic({
+  display: 'grid',
+  placeItems: 'center',
+  flexShrink: 0,
+  width: { '': 'fixed 4x', 'size=small': 'fixed 3x' },
+  height: { '': 'fixed 4x', 'size=small': 'fixed 3x' },
+  margin: 0,
+  padding: 0,
+  border: 'none',
+  outline: 0,
+  radius: { '': '1r', 'size=small': '.5x' },
+  fill: {
+    '': '#clear',
+    hovered: '#hover',
+    pressed: '#pressed',
+    disabled: '#clear',
+  },
+  cursor: 'default',
+  transition: { '': 'fill ease-out', '@reduced-motion': 'none' },
+
+  Icon: {
+    display: 'block',
+    color: { '': '#text-soft', disabled: '#text-disabled' },
+    rotate: { '': '0deg', open: '180deg' },
+    transition: { '': 'rotate ease-out', '@reduced-motion': 'none' },
+  },
+});
+
+/** The floating box, with the list inside it. */
+export const comboBoxPopoverStyles = tastyStatic({
+  display: 'flex',
+  flow: 'column',
+  width: '$trigger-width',
+  border: '1bw #border',
+  radius: { '': '1cr', 'size=small': '1x' },
+  fill: '#popover',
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
+  List: {
+    $: '>',
+    display: 'flex',
+    flow: 'column',
+    height: 'min 0',
+    flexGrow: 1,
+    padding: '.5x',
+    overflow: 'auto',
+    outline: 0,
+  },
+});
+
+/** One row of the list, with its checkmark and its label. */
+export const comboBoxOptionStyles = tastyStatic({
+  display: 'flex',
+  alignItems: 'center',
+  gap: '1x',
+  flexShrink: 0,
+  height: { '': '4x', 'size=small': '3.5x' },
+  padding: '1x left',
+  radius: { '': '1r', 'size=small': '.5x' },
+  fill: { '': '#clear', 'focused | hovered': '#hover', disabled: '#clear' },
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
+    preset: { '': 'text', selected: 'text / strong' },
+    color: { '': '#text', disabled: '#text-disabled' },
+  },
+});
+
 export interface ComboBoxItem {
   id: string;
   name: string;
@@ -21,7 +207,7 @@
 
 export interface ComboBoxProps extends Omit<
   AriaComboBoxProps<ComboBoxItem>,
-  'children' | 'items'
+  'children' | 'items' | 'className'
 > {
   items: ComboBoxItem[];
   label: string;
@@ -29,13 +215,39 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** The root's styles, with `Label`, `Description` and `Error`. Extend `comboBoxStyles`. */
+  styles?: StaticStyle;
+  /** The field's styles. Extend `comboBoxFieldStyles`. */
+  fieldStyles?: StaticStyle;
+  /** The input's styles, with `Placeholder`. Extend `comboBoxInputStyles`. */
+  inputStyles?: StaticStyle;
+  /** The button's styles, with `Icon`. Extend `comboBoxButtonStyles`. */
+  buttonStyles?: StaticStyle;
+  /** The popover's styles, with `List`. Extend `comboBoxPopoverStyles`. */
+  popoverStyles?: StaticStyle;
+  /** The option's styles, with `Check` and `Label`. Extend `comboBoxOptionStyles`. */
+  optionStyles?: StaticStyle;
+  /**
+   * Token values for this ComboBox, such as `{ '#accent': '#brand' }`, made
+   * with `tastyStatic()`. They apply to the root and to the popover, which
+   * renders in a portal.
+   */
+  tokens?: StaticStyle;
+}
+
+function classNames(...styles: (StaticStyle | undefined)[]) {
+  return styles
+    .filter(Boolean)
+    .map((style) => style!.className)
+    .join(' ');
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Tasty at build time.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * `data-size` attribute. Each part's styles can be replaced through its
+ * `*Styles` prop, and the color tokens through `tokens`.
  */
 export function ComboBox({
   items,
@@ -44,35 +256,88 @@
   description,
   errorMessage,
   size = 'medium',
+  styles = comboBoxStyles,
+  fieldStyles = comboBoxFieldStyles,
+  inputStyles = comboBoxInputStyles,
+  buttonStyles = comboBoxButtonStyles,
+  popoverStyles = comboBoxPopoverStyles,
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
-        </Button>
-      </Group>
-      {description && (
-        <Text slot="description" data-part="description">
-          {description}
-        </Text>
-      )}
-      {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
-      )}
-      <Popover data-part="popover" data-size={size} offset={4} maxHeight={280}>
-        <ListBox data-part="listbox">
-          {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
-            </ListBoxItem>
+    <AriaComboBox
+      {...props}
+      items={items}
+      className={classNames(styles, tokens)}
+      data-part="root"
+      data-size={size}
+    >
+      {({ isOpen }) => (
+        <>
+          <Label data-part="label" data-element="Label">
+            {label}
+          </Label>
+          <Group
+            className={fieldStyles.className}
+            data-part="field"
+            data-size={size}
+          >
+            <Input
+              className={inputStyles.className}
+              data-part="input"
+              data-size={size}
+              placeholder={placeholder}
+            />
+            <Button
+              className={buttonStyles.className}
+              data-part="button"
+              data-size={size}
+              data-open={isOpen || undefined}
+            >
+              <ChevronIcon data-part="icon" data-element="Icon" />
+            </Button>
+          </Group>
+          {description && (
+            <Text
+              slot="description"
+              data-part="description"
+              data-element="Description"
+            >
+              {description}
+            </Text>
           )}
-        </ListBox>
-      </Popover>
+          {errorMessage && (
+            <FieldError data-part="error" data-element="Error">
+              {errorMessage}
+            </FieldError>
+          )}
+          <Popover
+            className={classNames(popoverStyles, tokens)}
+            data-part="popover"
+            data-size={size}
+            offset={4}
+            maxHeight={280}
+          >
+            <ListBox data-part="listbox" data-element="List">
+              {(item: ComboBoxItem) => (
+                <ListBoxItem
+                  id={item.id}
+                  textValue={item.name}
+                  className={optionStyles.className}
+                  data-part="option"
+                  data-size={size}
+                >
+                  <CheckIcon data-part="check" data-element="Check" />
+                  <span data-part="option-label" data-element="Label">
+                    {item.name}
+                  </span>
+                </ListBoxItem>
+              )}
+            </ListBox>
+          </Popover>
+        </>
+      )}
     </AriaComboBox>
   );
 }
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
+    // Motion: `$transition` is the default duration of every transition.
+    $transition: '150ms',
+    '$exit-transition': '100ms',
+  },
+  presets: {
+    // Body text: 14/20, regular, bold is 600.
+    text: {
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+    // Small text: 12/16, regular, bold is 600.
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
+  presets: ['text', 'caption'],
 } satisfies TastyExtensionConfig & TastyValidationConfig;
```
