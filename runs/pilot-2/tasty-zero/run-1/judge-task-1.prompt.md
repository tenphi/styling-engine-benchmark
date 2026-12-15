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
The ComboBox in `src/ComboBox.tsx` is now styled with `tastyStatic()` and follows `SPEC.md`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass.

I checked the result in the browser as well as in the screenshots:
- The medium field is 40px tall with an 8px radius, and the input text starts 12px from the border.
- The focus ring is a 2px outline at offset 0, and border and ring colors change over 150ms ease-out.
- The popover is 240px wide, sits 4px under the field and opens above it near the bottom of the page.
- In an option, the label text starts 32px from the left edge.

The props, the popover's `offset` and `maxHeight`, and every `data-part` attribute are unchanged. I added `data-size` to the parts that change with size (field, input, button, option).

**Changes outside the component:**
- In `tasty-zero.config.ts` I added two text presets, `t2` (14/20) and `t3` (12/16), both with a bold weight of 600. I also added a `@reduced-motion` state alias. `tasty.config.ts` lists them, and `tasty:config-sync` reports the two files in sync. The color tokens are unchanged.
- I didn't edit any of the files you listed as off-limits.

**A Tasty bug I worked around:** the build drops the `@starting-style` wrapper, which Tasty's own `tasty:styles` tool keeps. With it, the popover stayed invisible after opening. The popover now uses keyframe animations on React Aria's `entering` and `exiting` states.

**Two things to know:**
- The popover's presets set a font family, so the component's text uses Tasty's default sans-serif fonts rather than the page's font. The spec doesn't specify a font.
- Lint is clean with the project's settings. Tasty's strict preset gives one warning, for `$trigger-width`, a size React Aria sets on the popover at runtime.

## How a user customizes the ComboBox

Every part has a default style exported from `ComboBox.tsx` and a matching prop:

| Part | Default style | Prop |
| --- | --- | --- |
| Root | `comboBoxStyles` | `styles` |
| Label | `comboBoxLabelStyles` | `labelStyles` |
| Field | `comboBoxFieldStyles` | `fieldStyles` |
| Input | `comboBoxInputStyles` | `inputStyles` |
| Button | `comboBoxButtonStyles` | `buttonStyles` |
| Icon | `comboBoxIconStyles` | `iconStyles` |
| Description | `comboBoxDescriptionStyles` | `descriptionStyles` |
| Error | `comboBoxErrorStyles` | `errorStyles` |
| Popover | `comboBoxPopoverStyles` | `popoverStyles` |
| List | `comboBoxListBoxStyles` | `listBoxStyles` |
| Option | `comboBoxOptionStyles` | `optionStyles` |
| Checkmark | `comboBoxCheckStyles` | `checkStyles` |
| Option label | `comboBoxOptionLabelStyles` | `optionLabelStyles` |

To change a part, extend its default with Tasty's `tastyStatic(base, styles)` and pass the result to the prop. For token values, pass a style that sets tokens to the `tokens` prop:

```tsx
const root   = tastyStatic(comboBoxStyles, { width: '100%' });
const field  = tastyStatic(comboBoxFieldStyles, { border: { hovered: '1bw #brand' } });
const tokens = tastyStatic({ '#accent': '#brand', '#focus': '#brand-focus' });

<ComboBox styles={root} fieldStyles={field} tokens={tokens} … />
```

- **One state only:** a state map without a `''` key adds to the part's existing states. The example above changes only the hovered border; the focused, invalid and disabled borders stay as they are.
- **Token values for one ComboBox:** `tokens` is applied to the root and to the popover, so the change reaches the list too, even though it renders elsewhere on the page. Other ComboBoxes keep the default colors.

I tested this exact example in `CustomizedDemo.tsx` with a full build: the hover rule and the token override came out in the CSS as expected. I then restored the file, so it is unchanged.
````

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `src/ComboBox.tsx` (changed)

````tsx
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
 20   * The styles of each part, one `tastyStatic()` call each. The Babel plugin
 21   * turns them into class names at build time. They are exported so that a user
 22   * extends them with `tastyStatic(base, styles)` and passes the result to the
 23   * part's `*Styles` prop (see `ComboBoxProps`).
 24   *
 25   * Sizes come from `data-size` on each part that changes with the size
 26   * (`size=small`), and states from React Aria's `data-*` attributes.
 27   */
 28  
 29  /** The root: a vertical stack of the label, the field and the help text. */
 30  export const comboBoxStyles = tastyStatic({
 31    display: 'flex',
 32    flow: 'column',
 33    gap: '.75x',
 34    width: '30x',
 35  });
 36  
 37  export const comboBoxLabelStyles = tastyStatic({
 38    preset: 't3 / strong',
 39    color: { '': '#text', '@parent(disabled)': '#text-disabled' },
 40  });
 41  
 42  export const comboBoxFieldStyles = tastyStatic({
 43    $transition: { '': '150ms', '@reduced-motion': '0s' },
 44    display: 'flex',
 45    flow: 'row',
 46    placeItems: 'center',
 47    gap: '.5x',
 48    height: { '': '5x', 'size=small': '4x' },
 49    padding: '.5x right',
 50    radius: { '': '1x', 'size=small': '1r' },
 51    fill: { '': '#field', disabled: '#field-disabled' },
 52    border: {
 53      '': '1bw #border',
 54      hovered: '1bw #border-strong',
 55      'focus-within': '1bw #accent',
 56      invalid: '1bw #danger',
 57      disabled: '1bw #border',
 58    },
 59    outline: {
 60      '': '2bw #clear / 0',
 61      'focus-within': '2bw #focus / 0',
 62      'invalid & focus-within': '2bw #danger-focus / 0',
 63      disabled: '2bw #clear / 0',
 64    },
 65    transition: {
 66      '': 'border ease-out, outline ease-out',
 67      '@reduced-motion': 'none',
 68    },
 69  });
 70  
 71  export const comboBoxInputStyles = tastyStatic({
 72    flexGrow: 1,
 73    width: 'min 0',
 74    height: '100%',
 75    margin: 0,
 76    padding: { '': '1.5x left', 'size=small': '1.25x left' },
 77    border: 0,
 78    outline: 0,
 79    fill: '#clear',
 80    preset: 't2',
 81    color: { '': '#text', disabled: '#text-disabled' },
 82    Placeholder: {
 83      $: '&::placeholder',
 84      color: { '': '#text-soft', disabled: '#text-disabled' },
 85    },
 86  });
 87  
 88  export const comboBoxButtonStyles = tastyStatic({
 89    $transition: { '': '150ms', '@reduced-motion': '0s' },
 90    display: 'grid',
 91    placeContent: 'center',
 92    flexShrink: 0,
 93    width: { '': '4x', 'size=small': '3x' },
 94    height: { '': '4x', 'size=small': '3x' },
 95    padding: 0,
 96    border: 0,
 97    radius: { '': '1r', 'size=small': '.5x' },
 98    fill: {
 99      '': '#clear',
100      hovered: '#hover',
101      pressed: '#pressed',
102      disabled: '#clear',
103    },
104    transition: { '': 'fill ease-out', '@reduced-motion': 'none' },
105  });
106  
107  export const comboBoxIconStyles = tastyStatic({
108    $transition: { '': '150ms', '@reduced-motion': '0s' },
109    display: 'block',
110    color: { '': '#text-soft', '@parent(disabled)': '#text-disabled' },
111    rotate: { '': '0deg', '@parent(open)': '180deg' },
112    transition: { '': 'rotate ease-out', '@reduced-motion': 'none' },
113  });
114  
115  export const comboBoxDescriptionStyles = tastyStatic({
116    preset: 't3',
117    color: '#text-soft',
118  });
119  
120  export const comboBoxErrorStyles = tastyStatic({
121    preset: 't3',
122    color: '#danger-text',
123  });
124  
125  /**
126   * The popover renders in a portal, outside the root: it reads the size from
127   * its own `data-size`. It animates in and out with React Aria's `entering`
128   * and `exiting` states.
129   */
130  export const comboBoxPopoverStyles = tastyStatic({
131    '$popover-duration': { '': '150ms', exiting: '100ms' },
132    '$popover-shift': { '': '-.5x', 'placement=top': '.5x' },
133    '@keyframes': {
134      'popover-in': { from: { opacity: 0, translate: '0 $popover-shift' } },
135      'popover-out': { to: { opacity: 0, translate: '0 $popover-shift' } },
136    },
137    display: 'flex',
138    flow: 'column',
139    width: '$trigger-width',
140    padding: '.5x',
141    border: '1bw #border',
142    radius: { '': '1cr', 'size=small': '1x' },
143    fill: '#popover',
144    shadow: '0 1x 3x #shadow',
145    outline: 0,
146    animation: {
147      '': 'none',
148      entering: 'popover-in $popover-duration ease-out',
149      exiting: 'popover-out $popover-duration ease-in forwards',
150      '@reduced-motion': 'none',
151    },
152  });
153  
154  /** The list scrolls inside the popover when the options don't fit. */
155  export const comboBoxListBoxStyles = tastyStatic({
156    display: 'flex',
157    flow: 'column',
158    flexGrow: 1,
159    height: 'min 0',
160    overflow: 'auto',
161    outline: 0,
162  });
163  
164  export const comboBoxOptionStyles = tastyStatic({
165    display: 'flex',
166    flow: 'row',
167    placeItems: 'center',
168    gap: '1x',
169    flexShrink: 0,
170    height: { '': '4x', 'size=small': '3.5x' },
171    padding: '1x left',
172    radius: { '': '1r', 'size=small': '.5x' },
173    outline: 0,
174    cursor: 'default',
175    fill: {
176      '': '#clear',
177      'focused | hovered': '#hover',
178      disabled: '#clear',
179    },
180  });
181  
182  export const comboBoxCheckStyles = tastyStatic({
183    display: 'block',
184    flexShrink: 0,
185    color: '#accent',
186    opacity: {
187      '': '0',
188      '@parent(selected)': '1',
189      '@parent(disabled)': '0',
190    },
191  });
192  
193  export const comboBoxOptionLabelStyles = tastyStatic({
194    preset: { '': 't2', '@parent(selected)': 't2 / strong' },
195    color: { '': '#text', '@parent(disabled)': '#text-disabled' },
196  });
197  
198  export interface ComboBoxItem {
199    id: string;
200    name: string;
201  }
202  
203  /**
204   * Each `*Styles` prop takes the `StaticStyle` of one part and replaces its
205   * default. Extend the default to change only some styles:
206   *
207   * ```tsx
208   * const fieldStyles = tastyStatic(comboBoxFieldStyles, {
209   *   border: { hovered: '1bw #brand' },
210   * });
211   * <ComboBox fieldStyles={fieldStyles} … />
212   * ```
213   *
214   * `tokens` takes a `StaticStyle` that sets color tokens, such as
215   * `tastyStatic({ '#accent': '#brand' })`. It applies to the root and to the
216   * popover, which renders in a portal, so it changes this ComboBox only.
217   */
218  export interface ComboBoxProps extends Omit<
219    AriaComboBoxProps<ComboBoxItem>,
220    'children' | 'items'
221  > {
222    items: ComboBoxItem[];
223    label: string;
224    placeholder?: string;
225    description?: string;
226    errorMessage?: string;
227    size?: 'small' | 'medium';
228    /** The color tokens of this ComboBox and its popover. */
229    tokens?: StaticStyle;
230    /** The root. */
231    styles?: StaticStyle;
232    labelStyles?: StaticStyle;
233    fieldStyles?: StaticStyle;
234    inputStyles?: StaticStyle;
235    buttonStyles?: StaticStyle;
236    iconStyles?: StaticStyle;
237    descriptionStyles?: StaticStyle;
238    errorStyles?: StaticStyle;
239    popoverStyles?: StaticStyle;
240    listBoxStyles?: StaticStyle;
241    optionStyles?: StaticStyle;
242    checkStyles?: StaticStyle;
243    optionLabelStyles?: StaticStyle;
244  }
245  
246  /** Joins the class names of a part's styles and the tokens. */
247  function cx(...styles: (StaticStyle | undefined)[]) {
248    return styles
249      .filter(Boolean)
250      .map((style) => style!.className)
251      .join(' ');
252  }
253  
254  /** Adds the root's class names to the `className` a user passes. */
255  function rootClassName(
256    base: string,
257    className: AriaComboBoxProps<ComboBoxItem>['className'],
258  ): AriaComboBoxProps<ComboBoxItem>['className'] {
259    if (!className) return base;
260    if (typeof className === 'string') return `${base} ${className}`;
261    return (renderProps) => `${base} ${className(renderProps)}`;
262  }
263  
264  /**
265   * A ComboBox built on React Aria Components, styled with Tasty at build time.
266   *
267   * Every part carries a `data-part` attribute, and the parts whose styles
268   * change with the size a `data-size` attribute.
269   */
270  export function ComboBox({
271    items,
272    label,
273    placeholder,
274    description,
275    errorMessage,
276    size = 'medium',
277    tokens,
278    styles = comboBoxStyles,
279    labelStyles = comboBoxLabelStyles,
280    fieldStyles = comboBoxFieldStyles,
281    inputStyles = comboBoxInputStyles,
282    buttonStyles = comboBoxButtonStyles,
283    iconStyles = comboBoxIconStyles,
284    descriptionStyles = comboBoxDescriptionStyles,
285    errorStyles = comboBoxErrorStyles,
286    popoverStyles = comboBoxPopoverStyles,
287    listBoxStyles = comboBoxListBoxStyles,
288    optionStyles = comboBoxOptionStyles,
289    checkStyles = comboBoxCheckStyles,
290    optionLabelStyles = comboBoxOptionLabelStyles,
291    className,
292    ...props
293  }: ComboBoxProps) {
294    return (
295      <AriaComboBox
296        {...props}
297        items={items}
298        className={rootClassName(cx(styles, tokens), className)}
299        data-part="root"
300        data-size={size}
301      >
302        <Label className={cx(labelStyles)} data-part="label">
303          {label}
304        </Label>
305        <Group className={cx(fieldStyles)} data-part="field" data-size={size}>
306          <Input
307            className={cx(inputStyles)}
308            data-part="input"
309            data-size={size}
310            placeholder={placeholder}
311          />
312          <Button
313            className={cx(buttonStyles)}
314            data-part="button"
315            data-size={size}
316          >
317            <ChevronIcon className={cx(iconStyles)} data-part="icon" />
318          </Button>
319        </Group>
320        {description && (
321          <Text
322            slot="description"
323            className={cx(descriptionStyles)}
324            data-part="description"
325          >
326            {description}
327          </Text>
328        )}
329        {errorMessage && (
330          <FieldError className={cx(errorStyles)} data-part="error">
331            {errorMessage}
332          </FieldError>
333        )}
334        <Popover
335          className={cx(popoverStyles, tokens)}
336          data-part="popover"
337          data-size={size}
338          offset={4}
339          maxHeight={280}
340        >
341          <ListBox className={cx(listBoxStyles)} data-part="listbox">
342            {(item: ComboBoxItem) => (
343              <ListBoxItem
344                id={item.id}
345                textValue={item.name}
346                className={cx(optionStyles)}
347                data-part="option"
348                data-size={size}
349              >
350                <CheckIcon className={cx(checkStyles)} data-part="check" />
351                <span className={cx(optionLabelStyles)} data-part="option-label">
352                  {item.name}
353                </span>
354              </ListBoxItem>
355            )}
356          </ListBox>
357        </Popover>
358      </AriaComboBox>
359    );
360  }
````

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
14      // 14/20, the field's and the options' text.
15      t2: {
16        fontSize: '14px',
17        lineHeight: '20px',
18        fontWeight: '400',
19        boldFontWeight: '600',
20      },
21      // 12/16, the label, the description and the error.
22      t3: {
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
13    presets: ['t2', 't3'],
14  } satisfies TastyExtensionConfig & TastyValidationConfig;
```

## The change

The same files as a diff from the unstyled fixture.

````diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -1,3 +1,5 @@
+import { tastyStatic } from '@tenphi/tasty/static';
+import type { StaticStyle } from '@tenphi/tasty/static';
 import {
   Button,
   ComboBox as AriaComboBox,
@@ -14,11 +16,205 @@
 
 import { CheckIcon, ChevronIcon } from './icons';
 
+/*
+ * The styles of each part, one `tastyStatic()` call each. The Babel plugin
+ * turns them into class names at build time. They are exported so that a user
+ * extends them with `tastyStatic(base, styles)` and passes the result to the
+ * part's `*Styles` prop (see `ComboBoxProps`).
+ *
+ * Sizes come from `data-size` on each part that changes with the size
+ * (`size=small`), and states from React Aria's `data-*` attributes.
+ */
+
+/** The root: a vertical stack of the label, the field and the help text. */
+export const comboBoxStyles = tastyStatic({
+  display: 'flex',
+  flow: 'column',
+  gap: '.75x',
+  width: '30x',
+});
+
+export const comboBoxLabelStyles = tastyStatic({
+  preset: 't3 / strong',
+  color: { '': '#text', '@parent(disabled)': '#text-disabled' },
+});
+
+export const comboBoxFieldStyles = tastyStatic({
+  $transition: { '': '150ms', '@reduced-motion': '0s' },
+  display: 'flex',
+  flow: 'row',
+  placeItems: 'center',
+  gap: '.5x',
+  height: { '': '5x', 'size=small': '4x' },
+  padding: '.5x right',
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
+  height: '100%',
+  margin: 0,
+  padding: { '': '1.5x left', 'size=small': '1.25x left' },
+  border: 0,
+  outline: 0,
+  fill: '#clear',
+  preset: 't2',
+  color: { '': '#text', disabled: '#text-disabled' },
+  Placeholder: {
+    $: '&::placeholder',
+    color: { '': '#text-soft', disabled: '#text-disabled' },
+  },
+});
+
+export const comboBoxButtonStyles = tastyStatic({
+  $transition: { '': '150ms', '@reduced-motion': '0s' },
+  display: 'grid',
+  placeContent: 'center',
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
+  transition: { '': 'fill ease-out', '@reduced-motion': 'none' },
+});
+
+export const comboBoxIconStyles = tastyStatic({
+  $transition: { '': '150ms', '@reduced-motion': '0s' },
+  display: 'block',
+  color: { '': '#text-soft', '@parent(disabled)': '#text-disabled' },
+  rotate: { '': '0deg', '@parent(open)': '180deg' },
+  transition: { '': 'rotate ease-out', '@reduced-motion': 'none' },
+});
+
+export const comboBoxDescriptionStyles = tastyStatic({
+  preset: 't3',
+  color: '#text-soft',
+});
+
+export const comboBoxErrorStyles = tastyStatic({
+  preset: 't3',
+  color: '#danger-text',
+});
+
+/**
+ * The popover renders in a portal, outside the root: it reads the size from
+ * its own `data-size`. It animates in and out with React Aria's `entering`
+ * and `exiting` states.
+ */
+export const comboBoxPopoverStyles = tastyStatic({
+  '$popover-duration': { '': '150ms', exiting: '100ms' },
+  '$popover-shift': { '': '-.5x', 'placement=top': '.5x' },
+  '@keyframes': {
+    'popover-in': { from: { opacity: 0, translate: '0 $popover-shift' } },
+    'popover-out': { to: { opacity: 0, translate: '0 $popover-shift' } },
+  },
+  display: 'flex',
+  flow: 'column',
+  width: '$trigger-width',
+  padding: '.5x',
+  border: '1bw #border',
+  radius: { '': '1cr', 'size=small': '1x' },
+  fill: '#popover',
+  shadow: '0 1x 3x #shadow',
+  outline: 0,
+  animation: {
+    '': 'none',
+    entering: 'popover-in $popover-duration ease-out',
+    exiting: 'popover-out $popover-duration ease-in forwards',
+    '@reduced-motion': 'none',
+  },
+});
+
+/** The list scrolls inside the popover when the options don't fit. */
+export const comboBoxListBoxStyles = tastyStatic({
+  display: 'flex',
+  flow: 'column',
+  flexGrow: 1,
+  height: 'min 0',
+  overflow: 'auto',
+  outline: 0,
+});
+
+export const comboBoxOptionStyles = tastyStatic({
+  display: 'flex',
+  flow: 'row',
+  placeItems: 'center',
+  gap: '1x',
+  flexShrink: 0,
+  height: { '': '4x', 'size=small': '3.5x' },
+  padding: '1x left',
+  radius: { '': '1r', 'size=small': '.5x' },
+  outline: 0,
+  cursor: 'default',
+  fill: {
+    '': '#clear',
+    'focused | hovered': '#hover',
+    disabled: '#clear',
+  },
+});
+
+export const comboBoxCheckStyles = tastyStatic({
+  display: 'block',
+  flexShrink: 0,
+  color: '#accent',
+  opacity: {
+    '': '0',
+    '@parent(selected)': '1',
+    '@parent(disabled)': '0',
+  },
+});
+
+export const comboBoxOptionLabelStyles = tastyStatic({
+  preset: { '': 't2', '@parent(selected)': 't2 / strong' },
+  color: { '': '#text', '@parent(disabled)': '#text-disabled' },
+});
+
 export interface ComboBoxItem {
   id: string;
   name: string;
 }
 
+/**
+ * Each `*Styles` prop takes the `StaticStyle` of one part and replaces its
+ * default. Extend the default to change only some styles:
+ *
+ * ```tsx
+ * const fieldStyles = tastyStatic(comboBoxFieldStyles, {
+ *   border: { hovered: '1bw #brand' },
+ * });
+ * <ComboBox fieldStyles={fieldStyles} … />
+ * ```
+ *
+ * `tokens` takes a `StaticStyle` that sets color tokens, such as
+ * `tastyStatic({ '#accent': '#brand' })`. It applies to the root and to the
+ * popover, which renders in a portal, so it changes this ComboBox only.
+ */
 export interface ComboBoxProps extends Omit<
   AriaComboBoxProps<ComboBoxItem>,
   'children' | 'items'
@@ -29,13 +225,47 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** The color tokens of this ComboBox and its popover. */
+  tokens?: StaticStyle;
+  /** The root. */
+  styles?: StaticStyle;
+  labelStyles?: StaticStyle;
+  fieldStyles?: StaticStyle;
+  inputStyles?: StaticStyle;
+  buttonStyles?: StaticStyle;
+  iconStyles?: StaticStyle;
+  descriptionStyles?: StaticStyle;
+  errorStyles?: StaticStyle;
+  popoverStyles?: StaticStyle;
+  listBoxStyles?: StaticStyle;
+  optionStyles?: StaticStyle;
+  checkStyles?: StaticStyle;
+  optionLabelStyles?: StaticStyle;
+}
+
+/** Joins the class names of a part's styles and the tokens. */
+function cx(...styles: (StaticStyle | undefined)[]) {
+  return styles
+    .filter(Boolean)
+    .map((style) => style!.className)
+    .join(' ');
+}
+
+/** Adds the root's class names to the `className` a user passes. */
+function rootClassName(
+  base: string,
+  className: AriaComboBoxProps<ComboBoxItem>['className'],
+): AriaComboBoxProps<ComboBoxItem>['className'] {
+  if (!className) return base;
+  if (typeof className === 'string') return `${base} ${className}`;
+  return (renderProps) => `${base} ${className(renderProps)}`;
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Tasty at build time.
  *
- * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * Every part carries a `data-part` attribute, and the parts whose styles
+ * change with the size a `data-size` attribute.
  */
 export function ComboBox({
   items,
@@ -44,31 +274,83 @@
   description,
   errorMessage,
   size = 'medium',
+  tokens,
+  styles = comboBoxStyles,
+  labelStyles = comboBoxLabelStyles,
+  fieldStyles = comboBoxFieldStyles,
+  inputStyles = comboBoxInputStyles,
+  buttonStyles = comboBoxButtonStyles,
+  iconStyles = comboBoxIconStyles,
+  descriptionStyles = comboBoxDescriptionStyles,
+  errorStyles = comboBoxErrorStyles,
+  popoverStyles = comboBoxPopoverStyles,
+  listBoxStyles = comboBoxListBoxStyles,
+  optionStyles = comboBoxOptionStyles,
+  checkStyles = comboBoxCheckStyles,
+  optionLabelStyles = comboBoxOptionLabelStyles,
+  className,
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
+      className={rootClassName(cx(styles, tokens), className)}
+      data-part="root"
+      data-size={size}
+    >
+      <Label className={cx(labelStyles)} data-part="label">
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
+          <ChevronIcon className={cx(iconStyles)} data-part="icon" />
         </Button>
       </Group>
       {description && (
-        <Text slot="description" data-part="description">
+        <Text
+          slot="description"
+          className={cx(descriptionStyles)}
+          data-part="description"
+        >
           {description}
         </Text>
       )}
       {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
+        <FieldError className={cx(errorStyles)} data-part="error">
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
+        <ListBox className={cx(listBoxStyles)} data-part="listbox">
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
+              <CheckIcon className={cx(checkStyles)} data-part="check" />
+              <span className={cx(optionLabelStyles)} data-part="option-label">
+                {item.name}
+              </span>
             </ListBoxItem>
           )}
         </ListBox>
````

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
+    // 14/20, the field's and the options' text.
+    t2: {
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+    // 12/16, the label, the description and the error.
+    t3: {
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
+  presets: ['t2', 't3'],
 } satisfies TastyExtensionConfig & TastyValidationConfig;
```
