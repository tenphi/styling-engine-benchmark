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
The ComboBox is now styled to `SPEC.md` with build-time `tastyStatic()`, and `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass. `tasty:config-sync` reports the config in sync.

**What I checked:** I measured the built page in the browser:
- Sizes and corner radii for both sizes.
- Field colors when default, hovered, invalid and focused, disabled, and disabled and invalid.
- Popover width, position, shadow and padding.
- Option heights, label position and colors, including the disabled option.
- The list opening above the field near the bottom of the page.

Everything matched. I didn't test the reduced-motion case or the open and close animations in the browser.

**Config changes:** In `tasty-zero.config.ts` I added two text presets (`t2` is 14/20, `t3` is 12/16, both bold at 600), the timing tokens `$transition` (150ms) and `$exit-transition` (100ms), and a `@reduced-motion` state. I registered them in `tasty.config.ts`. The color tokens are unchanged.

**How a user customizes it**

`src/ComboBox.tsx` exports one default style per part. You copy one with your changes using `tastyStatic(base, changes)`, then pass the result in the matching prop:

| Prop | Default style to extend | Parts it covers |
| --- | --- | --- |
| `styles` | `comboBoxStyles` | root, `Label`, `Description`, `Error` |
| `fieldStyles` | `comboBoxFieldStyles` | field |
| `inputStyles` | `comboBoxInputStyles` | input, `Placeholder` |
| `buttonStyles` | `comboBoxButtonStyles` | button, `Icon` |
| `popoverStyles` | `comboBoxPopoverStyles` | popover, `ListBox` |
| `optionStyles` | `comboBoxOptionStyles` | option, `Check`, `OptionLabel` |
| `tokens` | — | color tokens for this one ComboBox |

```tsx
const field = tastyStatic(comboBoxFieldStyles, {
  radius: 'round',
  border: { hovered: '1bw #brand' }, // no '' key: only the hover border changes
});
const root = tastyStatic(comboBoxStyles, { width: '100%', Label: { color: '#brand' } });
const brand = tastyStatic({ '#accent': '#brand', '#focus': '#brand-focus' });

<ComboBox styles={root} fieldStyles={field} tokens={brand} … />
```

- **One state:** leave out the `''` key and only the states you list change; the others are kept.
- **Colors for one ComboBox:** the `tokens` style goes on both the root and the popover, so it also reaches the list, which is rendered outside the component in a portal.

I tried this exact customization in `CustomizedDemo.tsx`: it built, passed lint, and the field and checkmark turned to the brand color. I then put the demo back as it was.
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
 20   * The styles of the ComboBox, one `tastyStatic()` base per part that has
 21   * states of its own. Simple parts are sub-elements of the part they follow:
 22   *
 23   * | Style                  | Part (`data-part`)       | Sub-elements                           |
 24   * | ---------------------- | ------------------------ | -------------------------------------- |
 25   * | `comboBoxStyles`       | `root`                   | `Label`, `Description`, `Error`        |
 26   * | `comboBoxFieldStyles`  | `field`                  |                                        |
 27   * | `comboBoxInputStyles`  | `input`                  | `Placeholder` (the `::placeholder`)    |
 28   * | `comboBoxButtonStyles` | `button`                 | `Icon`                                 |
 29   * | `comboBoxPopoverStyles`| `popover`                | `ListBox`                              |
 30   * | `comboBoxOptionStyles` | `option`                 | `Check`, `OptionLabel`                 |
 31   *
 32   * To customize, extend a base with `tastyStatic(base, styles)` and pass the
 33   * result in the matching `*Styles` prop. Change the color tokens of one
 34   * ComboBox with a `tastyStatic({ '#accent': '#brand' })` in `tokens`.
 35   */
 36  
 37  /** The root: a vertical stack of the label, the field and the help text. */
 38  export const comboBoxStyles = tastyStatic({
 39    display: 'flex',
 40    flow: 'column',
 41    gap: '.75x',
 42    width: '30x',
 43  
 44    Label: {
 45      preset: 't3 / strong',
 46      color: { '': '#text', disabled: '#text-disabled' },
 47    },
 48    Description: {
 49      preset: 't3',
 50      color: '#text-soft',
 51    },
 52    Error: {
 53      preset: 't3',
 54      color: '#danger-text',
 55    },
 56  });
 57  
 58  /** The box that holds the input and the button. */
 59  export const comboBoxFieldStyles = tastyStatic({
 60    display: 'flex',
 61    flow: 'row',
 62    placeItems: 'center',
 63    gap: '.5x',
 64    height: { '': '5x', 'size=small': '4x' },
 65    padding: '.5x right',
 66    radius: { '': '1x', 'size=small': '1r' },
 67    border: {
 68      '': '1bw #border',
 69      hovered: '1bw #border-strong',
 70      'focus-within': '1bw #accent',
 71      invalid: '1bw #danger',
 72      disabled: '1bw #border',
 73    },
 74    fill: { '': '#field', disabled: '#field-disabled' },
 75    outline: {
 76      '': '2bw #clear / 0',
 77      'focus-within': '2bw #focus / 0',
 78      invalid: '2bw #clear / 0',
 79      'invalid & focus-within': '2bw #danger-focus / 0',
 80      disabled: '2bw #clear / 0',
 81    },
 82    transition: {
 83      '': 'border ease-out, outline ease-out',
 84      '@reduced-motion': 'none',
 85    },
 86  });
 87  
 88  /** The text input. The field shows its states. */
 89  export const comboBoxInputStyles = tastyStatic({
 90    flexGrow: 1,
 91    flexShrink: 1,
 92    flexBasis: 0,
 93    width: 'min 0',
 94    height: '100%',
 95    padding: { '': '1.5x left', 'size=small': '1.25x left' },
 96    margin: 0,
 97    border: 'none',
 98    outline: 0,
 99    fill: '#clear',
100    preset: 't2',
101    color: { '': '#text', disabled: '#text-disabled' },
102  
103    Placeholder: {
104      $: '&::placeholder',
105      color: { '': '#text-soft', disabled: '#text-disabled' },
106    },
107  });
108  
109  /** The button that opens the list, with the chevron. */
110  export const comboBoxButtonStyles = tastyStatic({
111    display: 'grid',
112    placeItems: 'center',
113    flexShrink: 0,
114    width: { '': 'fixed 4x', 'size=small': 'fixed 3x' },
115    height: { '': '4x', 'size=small': '3x' },
116    padding: 0,
117    margin: 0,
118    border: 'none',
119    outline: 0,
120    radius: { '': '1r', 'size=small': '.5x' },
121    fill: {
122      '': '#clear',
123      hovered: '#hover',
124      pressed: '#pressed',
125      disabled: '#clear',
126    },
127    transition: { '': 'fill ease-out', '@reduced-motion': 'none' },
128  
129    Icon: {
130      display: 'block',
131      color: { '': '#text-soft', disabled: '#text-disabled' },
132      rotate: { '': '0deg', '@parent(open)': '180deg' },
133      transition: { '': 'rotate ease-out', '@reduced-motion': 'none' },
134    },
135  });
136  
137  /** The floating box with the list. It renders in a portal. */
138  export const comboBoxPopoverStyles = tastyStatic({
139    display: 'flex',
140    flow: 'column',
141    // React Aria sets `--trigger-width` to the width of the field.
142    width: '$trigger-width',
143    padding: '.5x',
144    border: '1bw #border',
145    radius: { '': '1cr', 'size=small': '1x' },
146    fill: '#popover',
147    shadow: '0 1x 3x 0 #shadow',
148    outline: 0,
149  
150    // Where the popover slides from: above its place, or below it when it
151    // opens above the field.
152    '$popover-shift': { '': '-.5x', 'placement=top': '.5x' },
153    '@keyframes': {
154      'popover-enter': {
155        from: { opacity: 0, translate: '0 $popover-shift' },
156      },
157      'popover-exit': {
158        to: { opacity: 0, translate: '0 $popover-shift' },
159      },
160    },
161    animation: {
162      '': 'none',
163      entering: 'popover-enter $transition ease-out',
164      exiting: 'popover-exit $exit-transition ease-in forwards',
165      '@reduced-motion': 'none',
166    },
167  
168    ListBox: {
169      display: 'flex',
170      flow: 'column',
171      flexGrow: 1,
172      height: 'min 0',
173      overflow: 'auto',
174      outline: 0,
175    },
176  });
177  
178  /** One row of the list. */
179  export const comboBoxOptionStyles = tastyStatic({
180    display: 'flex',
181    flow: 'row',
182    placeItems: 'center',
183    gap: '1x',
184    flexShrink: 0,
185    height: { '': '4x', 'size=small': '3.5x' },
186    padding: '1x left, 1x right',
187    radius: { '': '1r', 'size=small': '.5x' },
188    outline: 0,
189    cursor: { '': 'default', disabled: 'default' },
190    fill: {
191      '': '#clear',
192      'hovered | focused': '#hover',
193      disabled: '#clear',
194    },
195  
196    Check: {
197      display: 'block',
198      flexShrink: 0,
199      color: '#accent',
200      opacity: { '': 0, selected: 1, disabled: 0 },
201    },
202    OptionLabel: {
203      flexGrow: 1,
204      width: 'min 0',
205      textOverflow: 'ellipsis',
206      preset: { '': 't2', selected: 't2 / strong' },
207      color: { '': '#text', disabled: '#text-disabled' },
208    },
209  });
210  
211  export interface ComboBoxItem {
212    id: string;
213    name: string;
214  }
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
226    /** The root, and its `Label`, `Description` and `Error` sub-elements. Extend `comboBoxStyles`. */
227    styles?: StaticStyle;
228    /** The field. Extend `comboBoxFieldStyles`. */
229    fieldStyles?: StaticStyle;
230    /** The input and its `Placeholder`. Extend `comboBoxInputStyles`. */
231    inputStyles?: StaticStyle;
232    /** The button and its `Icon`. Extend `comboBoxButtonStyles`. */
233    buttonStyles?: StaticStyle;
234    /** The popover and its `ListBox`. Extend `comboBoxPopoverStyles`. */
235    popoverStyles?: StaticStyle;
236    /** Each option, its `Check` and its `OptionLabel`. Extend `comboBoxOptionStyles`. */
237    optionStyles?: StaticStyle;
238    /**
239     * Token values for this ComboBox only, such as
240     * `tastyStatic({ '#accent': '#brand' })`. Set on the root and on the
241     * popover, which renders in a portal.
242     */
243    tokens?: StaticStyle;
244  }
245  
246  function classNames(...names: (string | undefined)[]) {
247    return names.filter(Boolean).join(' ');
248  }
249  
250  /**
251   * A ComboBox built on React Aria Components, styled with Tasty at build time.
252   *
253   * Every part carries a `data-part` attribute, and the parts whose size
254   * changes a `data-size` attribute.
255   */
256  export function ComboBox({
257    items,
258    label,
259    placeholder,
260    description,
261    errorMessage,
262    size = 'medium',
263    styles = comboBoxStyles,
264    fieldStyles = comboBoxFieldStyles,
265    inputStyles = comboBoxInputStyles,
266    buttonStyles = comboBoxButtonStyles,
267    popoverStyles = comboBoxPopoverStyles,
268    optionStyles = comboBoxOptionStyles,
269    tokens,
270    className,
271    ...props
272  }: ComboBoxProps) {
273    return (
274      <AriaComboBox
275        {...props}
276        items={items}
277        data-part="root"
278        data-size={size}
279        className={(renderProps) =>
280          classNames(
281            styles.className,
282            tokens?.className,
283            typeof className === 'function' ? className(renderProps) : className,
284          )
285        }
286      >
287        <Label data-part="label" data-element="Label">
288          {label}
289        </Label>
290        <Group
291          data-part="field"
292          data-size={size}
293          className={fieldStyles.className}
294        >
295          <Input
296            data-part="input"
297            data-size={size}
298            placeholder={placeholder}
299            className={inputStyles.className}
300          />
301          <Button
302            data-part="button"
303            data-size={size}
304            className={buttonStyles.className}
305          >
306            <ChevronIcon data-part="icon" data-element="Icon" />
307          </Button>
308        </Group>
309        {description && (
310          <Text
311            slot="description"
312            data-part="description"
313            data-element="Description"
314          >
315            {description}
316          </Text>
317        )}
318        {errorMessage && (
319          <FieldError data-part="error" data-element="Error">
320            {errorMessage}
321          </FieldError>
322        )}
323        <Popover
324          data-part="popover"
325          data-size={size}
326          offset={4}
327          maxHeight={280}
328          className={classNames(popoverStyles.className, tokens?.className)}
329        >
330          <ListBox data-part="listbox" data-element="ListBox">
331            {(item: ComboBoxItem) => (
332              <ListBoxItem
333                id={item.id}
334                textValue={item.name}
335                data-part="option"
336                data-size={size}
337                className={optionStyles.className}
338              >
339                <CheckIcon data-part="check" data-element="Check" />
340                <span data-part="option-label" data-element="OptionLabel">
341                  {item.name}
342                </span>
343              </ListBoxItem>
344            )}
345          </ListBox>
346        </Popover>
347      </AriaComboBox>
348    );
349  }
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
15      // Motion: the default duration of every transition, and a shorter one
16      // for leaving.
17      $transition: '150ms',
18      '$exit-transition': '100ms',
19    },
20    presets: {
21      // 14/20, the text of the input and the options.
22      t2: {
23        fontSize: '14px',
24        lineHeight: '20px',
25        fontWeight: '400',
26        boldFontWeight: '600',
27      },
28      // 12/16, the label, the description and the error message.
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
12    presets: ['t2', 't3'],
13    states: ['@dark', '@high-contrast', '@reduced-motion'],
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
@@ -14,6 +16,198 @@
 
 import { CheckIcon, ChevronIcon } from './icons';
 
+/*
+ * The styles of the ComboBox, one `tastyStatic()` base per part that has
+ * states of its own. Simple parts are sub-elements of the part they follow:
+ *
+ * | Style                  | Part (`data-part`)       | Sub-elements                           |
+ * | ---------------------- | ------------------------ | -------------------------------------- |
+ * | `comboBoxStyles`       | `root`                   | `Label`, `Description`, `Error`        |
+ * | `comboBoxFieldStyles`  | `field`                  |                                        |
+ * | `comboBoxInputStyles`  | `input`                  | `Placeholder` (the `::placeholder`)    |
+ * | `comboBoxButtonStyles` | `button`                 | `Icon`                                 |
+ * | `comboBoxPopoverStyles`| `popover`                | `ListBox`                              |
+ * | `comboBoxOptionStyles` | `option`                 | `Check`, `OptionLabel`                 |
+ *
+ * To customize, extend a base with `tastyStatic(base, styles)` and pass the
+ * result in the matching `*Styles` prop. Change the color tokens of one
+ * ComboBox with a `tastyStatic({ '#accent': '#brand' })` in `tokens`.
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
+  Description: {
+    preset: 't3',
+    color: '#text-soft',
+  },
+  Error: {
+    preset: 't3',
+    color: '#danger-text',
+  },
+});
+
+/** The box that holds the input and the button. */
+export const comboBoxFieldStyles = tastyStatic({
+  display: 'flex',
+  flow: 'row',
+  placeItems: 'center',
+  gap: '.5x',
+  height: { '': '5x', 'size=small': '4x' },
+  padding: '.5x right',
+  radius: { '': '1x', 'size=small': '1r' },
+  border: {
+    '': '1bw #border',
+    hovered: '1bw #border-strong',
+    'focus-within': '1bw #accent',
+    invalid: '1bw #danger',
+    disabled: '1bw #border',
+  },
+  fill: { '': '#field', disabled: '#field-disabled' },
+  outline: {
+    '': '2bw #clear / 0',
+    'focus-within': '2bw #focus / 0',
+    invalid: '2bw #clear / 0',
+    'invalid & focus-within': '2bw #danger-focus / 0',
+    disabled: '2bw #clear / 0',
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
+  flexShrink: 1,
+  flexBasis: 0,
+  width: 'min 0',
+  height: '100%',
+  padding: { '': '1.5x left', 'size=small': '1.25x left' },
+  margin: 0,
+  border: 'none',
+  outline: 0,
+  fill: '#clear',
+  preset: 't2',
+  color: { '': '#text', disabled: '#text-disabled' },
+
+  Placeholder: {
+    $: '&::placeholder',
+    color: { '': '#text-soft', disabled: '#text-disabled' },
+  },
+});
+
+/** The button that opens the list, with the chevron. */
+export const comboBoxButtonStyles = tastyStatic({
+  display: 'grid',
+  placeItems: 'center',
+  flexShrink: 0,
+  width: { '': 'fixed 4x', 'size=small': 'fixed 3x' },
+  height: { '': '4x', 'size=small': '3x' },
+  padding: 0,
+  margin: 0,
+  border: 'none',
+  outline: 0,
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
+/** The floating box with the list. It renders in a portal. */
+export const comboBoxPopoverStyles = tastyStatic({
+  display: 'flex',
+  flow: 'column',
+  // React Aria sets `--trigger-width` to the width of the field.
+  width: '$trigger-width',
+  padding: '.5x',
+  border: '1bw #border',
+  radius: { '': '1cr', 'size=small': '1x' },
+  fill: '#popover',
+  shadow: '0 1x 3x 0 #shadow',
+  outline: 0,
+
+  // Where the popover slides from: above its place, or below it when it
+  // opens above the field.
+  '$popover-shift': { '': '-.5x', 'placement=top': '.5x' },
+  '@keyframes': {
+    'popover-enter': {
+      from: { opacity: 0, translate: '0 $popover-shift' },
+    },
+    'popover-exit': {
+      to: { opacity: 0, translate: '0 $popover-shift' },
+    },
+  },
+  animation: {
+    '': 'none',
+    entering: 'popover-enter $transition ease-out',
+    exiting: 'popover-exit $exit-transition ease-in forwards',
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
+  padding: '1x left, 1x right',
+  radius: { '': '1r', 'size=small': '.5x' },
+  outline: 0,
+  cursor: { '': 'default', disabled: 'default' },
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
+    opacity: { '': 0, selected: 1, disabled: 0 },
+  },
+  OptionLabel: {
+    flexGrow: 1,
+    width: 'min 0',
+    textOverflow: 'ellipsis',
+    preset: { '': 't2', selected: 't2 / strong' },
+    color: { '': '#text', disabled: '#text-disabled' },
+  },
+});
+
 export interface ComboBoxItem {
   id: string;
   name: string;
@@ -29,13 +223,35 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** The root, and its `Label`, `Description` and `Error` sub-elements. Extend `comboBoxStyles`. */
+  styles?: StaticStyle;
+  /** The field. Extend `comboBoxFieldStyles`. */
+  fieldStyles?: StaticStyle;
+  /** The input and its `Placeholder`. Extend `comboBoxInputStyles`. */
+  inputStyles?: StaticStyle;
+  /** The button and its `Icon`. Extend `comboBoxButtonStyles`. */
+  buttonStyles?: StaticStyle;
+  /** The popover and its `ListBox`. Extend `comboBoxPopoverStyles`. */
+  popoverStyles?: StaticStyle;
+  /** Each option, its `Check` and its `OptionLabel`. Extend `comboBoxOptionStyles`. */
+  optionStyles?: StaticStyle;
+  /**
+   * Token values for this ComboBox only, such as
+   * `tastyStatic({ '#accent': '#brand' })`. Set on the root and on the
+   * popover, which renders in a portal.
+   */
+  tokens?: StaticStyle;
+}
+
+function classNames(...names: (string | undefined)[]) {
+  return names.filter(Boolean).join(' ');
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Tasty at build time.
  *
- * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * Every part carries a `data-part` attribute, and the parts whose size
+ * changes a `data-size` attribute.
  */
 export function ComboBox({
   items,
@@ -44,31 +260,86 @@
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
+      data-part="root"
+      data-size={size}
+      className={(renderProps) =>
+        classNames(
+          styles.className,
+          tokens?.className,
+          typeof className === 'function' ? className(renderProps) : className,
+        )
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
+          data-size={size}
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
+        className={classNames(popoverStyles.className, tokens?.className)}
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
+    // Motion: the default duration of every transition, and a shorter one
+    // for leaving.
+    $transition: '150ms',
+    '$exit-transition': '100ms',
+  },
+  presets: {
+    // 14/20, the text of the input and the options.
+    t2: {
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+    // 12/16, the label, the description and the error message.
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
+  presets: ['t2', 't3'],
+  states: ['@dark', '@high-contrast', '@reduced-motion'],
 } satisfies TastyExtensionConfig & TastyValidationConfig;
```
