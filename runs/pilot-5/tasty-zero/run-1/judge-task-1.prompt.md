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
The ComboBox in `src/ComboBox.tsx` is now styled to match `SPEC.md`, using `tastyStatic()` at build time. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass, and the screenshots match the spec.

I also measured the built page in a browser. Sizes, colors, state combinations, the popover's position, width and flip, the scrolling list, the chevron turning 180°, the transitions and the option layout all match the spec. To test customization I temporarily edited `src/CustomizedDemo.tsx`, confirmed that per-part restyling, a hover-only border change and token overrides all work, then reverted it. That file and the other fixture files are unchanged.

I also changed two config files:
- **`tasty-zero.config.ts`** now has typography presets (`body` at 14/20 and `caption` at 12/16, bold weight 600) and an `@reduced-motion` state.
- **`tasty.config.ts`** lists those names, and `tasty:config-sync` reports them in sync.
- The presets give the ComboBox text Tasty's default sans font rather than the gallery's `system-ui`. Fonts aren't in the spec.

## How a user customizes the ComboBox

`ComboBox.tsx` exports one base style for each part that has states of its own or renders in a portal. The simpler parts are sub-elements inside one of these bases:

| Base | Prop | Sub-elements |
| --- | --- | --- |
| `comboBoxStyles` (root) | `styles` | `Label`, `Description`, `Error` |
| `comboBoxFieldStyles` | `fieldStyles` | `Input`, `Placeholder` |
| `comboBoxButtonStyles` | `buttonStyles` | `Icon` |
| `comboBoxPopoverStyles` | `popoverStyles` | |
| `comboBoxListBoxStyles` | `listBoxStyles` | |
| `comboBoxOptionStyles` | `optionStyles` | `Check`, `Label` |

To restyle a part, extend its base with `tastyStatic(base, styles)` and pass the result to the matching prop. A state map without a `''` key adds to the base's states instead of replacing them, so you can change a single state. Color tokens for one ComboBox go in the `tokens` prop, which applies them to the root and to the popover (it renders outside the root, in a portal):

```tsx
const field = tastyStatic(comboBoxFieldStyles, { border: { hovered: '1bw #brand' } });
const root = tastyStatic(comboBoxStyles, { width: '100%', Label: { color: '#brand' } });
const tokens = tastyStatic({ '#accent': '#brand', '#focus': '#brand-focus' });

<ComboBox styles={root} fieldStyles={field} tokens={tokens} {...props} />
```

If you pass a style that wasn't built from the base, it replaces the part's styles entirely, so always extend the base. No props switch a look on or off, and the existing props, `offset`, `maxHeight` and `data-part` attributes are all kept. A `className` passed in is still added to the root.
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
 15  import type {
 16    ComboBoxProps as AriaComboBoxProps,
 17    ComboBoxRenderProps,
 18  } from 'react-aria-components';
 19  
 20  import { CheckIcon, ChevronIcon } from './icons';
 21  
 22  /*
 23   * Styles, one `tastyStatic()` base per part that has states of its own or
 24   * renders in a portal. The simple parts are sub-elements of their part:
 25   *
 26   * | Base                     | Part     | Sub-elements                  |
 27   * | ------------------------ | -------- | ----------------------------- |
 28   * | `comboBoxStyles`         | root     | `Label`, `Description`, `Error` |
 29   * | `comboBoxFieldStyles`    | field    | `Input`, `Placeholder`        |
 30   * | `comboBoxButtonStyles`   | button   | `Icon`                        |
 31   * | `comboBoxPopoverStyles`  | popover  |                               |
 32   * | `comboBoxListBoxStyles`  | listbox  |                               |
 33   * | `comboBoxOptionStyles`   | option   | `Check`, `Label`              |
 34   *
 35   * To restyle a part, extend its base with `tastyStatic(base, styles)` and pass
 36   * the result to the matching prop (`styles`, `fieldStyles`, …). To change
 37   * color tokens for one ComboBox, pass `tokens={tastyStatic({ '#accent':
 38   * '#brand' })}`: they apply to the root and to the popover in its portal.
 39   */
 40  
 41  /** The root: a vertical stack of the label, the field and the help text. */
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
 65  /** The field: the box around the input and the button. */
 66  export const comboBoxFieldStyles = tastyStatic({
 67    '$field-transition': '150ms',
 68  
 69    display: 'flex',
 70    alignItems: 'center',
 71    gap: '.5x',
 72    boxSizing: 'border-box',
 73    height: { '': '5x', 'size=small': '4x' },
 74    padding: '.5x right',
 75    radius: { '': '1x', 'size=small': '.75x' },
 76    fill: { '': '#field', disabled: '#field-disabled' },
 77    border: {
 78      '': '1bw #border',
 79      hovered: '1bw #border-strong',
 80      'focus-within': '1bw #accent',
 81      invalid: '1bw #danger',
 82      disabled: '1bw #border',
 83    },
 84    outline: {
 85      '': '2bw #clear / 0',
 86      'focus-within': '2bw #focus / 0',
 87      'focus-within & invalid': '2bw #danger-focus / 0',
 88      disabled: '2bw #clear / 0',
 89    },
 90    transition: {
 91      '': 'border $field-transition ease-out, outline $field-transition ease-out',
 92      '@reduced-motion': 'none',
 93    },
 94  
 95    Input: {
 96      $: '>',
 97      flexGrow: 1,
 98      alignSelf: 'stretch',
 99      width: 'min 0',
100      margin: 0,
101      padding: { '': '1.5x left', 'size=small': '1.25x left' },
102      border: 'none',
103      outline: 'none',
104      fill: '#clear',
105      preset: 'body',
106      color: { '': '#text', disabled: '#text-disabled' },
107    },
108    Placeholder: {
109      $: '>Input::placeholder',
110      color: { '': '#text-soft', disabled: '#text-disabled' },
111      opacity: 1,
112    },
113  });
114  
115  /** The button that opens the list, with the chevron icon. */
116  export const comboBoxButtonStyles = tastyStatic({
117    '$button-transition': '150ms',
118  
119    display: 'grid',
120    placeItems: 'center',
121    flexShrink: 0,
122    boxSizing: 'border-box',
123    width: { '': '4x', 'size=small': '3x' },
124    height: { '': '4x', 'size=small': '3x' },
125    margin: 0,
126    padding: 0,
127    border: 'none',
128    outline: 'none',
129    radius: { '': '1r', 'size=small': '.5x' },
130    fill: {
131      '': '#clear',
132      hovered: '#hover',
133      pressed: '#pressed',
134      disabled: '#clear',
135    },
136    transition: {
137      '': 'fill $button-transition ease-out',
138      '@reduced-motion': 'none',
139    },
140  
141    Icon: {
142      $: '>',
143      display: 'block',
144      color: { '': '#text-soft', disabled: '#text-disabled' },
145      rotate: { '': '0deg', '@parent(open)': '180deg' },
146      transition: {
147        '': 'rotate $button-transition ease-out',
148        '@reduced-motion': 'none',
149      },
150    },
151  });
152  
153  /** The floating box with the list. It renders in a portal. */
154  export const comboBoxPopoverStyles = tastyStatic({
155    '$enter-duration': '150ms',
156    '$exit-duration': '100ms',
157  
158    display: 'flex',
159    flow: 'column',
160    boxSizing: 'border-box',
161    width: '$trigger-width',
162    overflow: 'hidden',
163    outline: 'none',
164    border: '1bw #border',
165    radius: { '': '1cr', 'size=small': '1x' },
166    fill: '#popover',
167    shadow: '0 1x 3x 0 #shadow',
168    opacity: { '': 1, 'entering | exiting': 0 },
169    translate: {
170      '': '0',
171      'entering | exiting': '0 -.5x',
172      '(entering | exiting) & placement=top': '0 .5x',
173    },
174    transition: {
175      '': 'opacity $enter-duration ease-out, translate $enter-duration ease-out',
176      exiting: 'opacity $exit-duration ease-in, translate $exit-duration ease-in',
177      '@reduced-motion': 'none',
178    },
179  });
180  
181  /** The list inside the popover. It scrolls when the options don't fit. */
182  export const comboBoxListBoxStyles = tastyStatic({
183    display: 'flex',
184    flow: 'column',
185    flexGrow: 1,
186    boxSizing: 'border-box',
187    height: 'min 0',
188    padding: '.5x',
189    overflow: 'auto',
190    outline: 'none',
191  });
192  
193  /** One row of the list: the checkmark and the label. */
194  export const comboBoxOptionStyles = tastyStatic({
195    display: 'flex',
196    alignItems: 'center',
197    gap: '1x',
198    flexShrink: 0,
199    boxSizing: 'border-box',
200    height: { '': '4x', 'size=small': '3.5x' },
201    padding: '1x left, 1x right',
202    radius: { '': '1r', 'size=small': '.5x' },
203    outline: 'none',
204    cursor: 'default',
205    fill: { '': '#clear', 'hovered | focused': '#hover', disabled: '#clear' },
206  
207    Check: {
208      $: '>',
209      display: 'block',
210      flexShrink: 0,
211      color: '#accent',
212      visibility: { '': 'hidden', selected: 'visible', disabled: 'hidden' },
213    },
214    Label: {
215      $: '>',
216      flexGrow: 1,
217      width: 'min 0',
218      textOverflow: 'ellipsis',
219      whiteSpace: 'nowrap',
220      preset: { '': 'body', selected: 'body / strong' },
221      color: { '': '#text', disabled: '#text-disabled' },
222    },
223  });
224  
225  export interface ComboBoxItem {
226    id: string;
227    name: string;
228  }
229  
230  export interface ComboBoxProps extends Omit<
231    AriaComboBoxProps<ComboBoxItem>,
232    'children' | 'items'
233  > {
234    items: ComboBoxItem[];
235    label: string;
236    placeholder?: string;
237    description?: string;
238    errorMessage?: string;
239    size?: 'small' | 'medium';
240    /** The root's styles, with `Label`, `Description` and `Error`: extend `comboBoxStyles`. */
241    styles?: StaticStyle;
242    /** The field's styles, with `Input` and `Placeholder`: extend `comboBoxFieldStyles`. */
243    fieldStyles?: StaticStyle;
244    /** The button's styles, with `Icon`: extend `comboBoxButtonStyles`. */
245    buttonStyles?: StaticStyle;
246    /** The popover's styles: extend `comboBoxPopoverStyles`. */
247    popoverStyles?: StaticStyle;
248    /** The list's styles: extend `comboBoxListBoxStyles`. */
249    listBoxStyles?: StaticStyle;
250    /** An option's styles, with `Check` and `Label`: extend `comboBoxOptionStyles`. */
251    optionStyles?: StaticStyle;
252    /**
253     * Token values for this ComboBox, such as `tastyStatic({ '#accent': '#brand' })`.
254     * They apply to the root and to the popover.
255     */
256    tokens?: StaticStyle;
257  }
258  
259  function classNames(...names: (string | undefined)[]) {
260    return names.filter(Boolean).join(' ');
261  }
262  
263  /**
264   * A ComboBox built on React Aria Components, styled with Tasty at build time.
265   *
266   * Every part carries a `data-part` attribute, and the parts whose styles
267   * depend on the size a `data-size` attribute.
268   */
269  export function ComboBox({
270    items,
271    label,
272    placeholder,
273    description,
274    errorMessage,
275    size = 'medium',
276    className,
277    styles = comboBoxStyles,
278    fieldStyles = comboBoxFieldStyles,
279    buttonStyles = comboBoxButtonStyles,
280    popoverStyles = comboBoxPopoverStyles,
281    listBoxStyles = comboBoxListBoxStyles,
282    optionStyles = comboBoxOptionStyles,
283    tokens,
284    ...props
285  }: ComboBoxProps) {
286    const rootClassName = classNames(styles.className, tokens?.className);
287  
288    return (
289      <AriaComboBox
290        {...props}
291        items={items}
292        className={(
293          renderProps: ComboBoxRenderProps & {
294            defaultClassName: string | undefined;
295          },
296        ) =>
297          classNames(
298            rootClassName,
299            typeof className === 'function' ? className(renderProps) : className,
300          )
301        }
302        data-part="root"
303        data-size={size}
304      >
305        <Label data-part="label" data-element="Label">
306          {label}
307        </Label>
308        <Group
309          data-part="field"
310          data-size={size}
311          className={fieldStyles.className}
312        >
313          <Input
314            data-part="input"
315            data-element="Input"
316            placeholder={placeholder}
317          />
318          <Button
319            data-part="button"
320            data-size={size}
321            className={buttonStyles.className}
322          >
323            <ChevronIcon data-part="icon" data-element="Icon" />
324          </Button>
325        </Group>
326        {description && (
327          <Text
328            slot="description"
329            data-part="description"
330            data-element="Description"
331          >
332            {description}
333          </Text>
334        )}
335        {errorMessage && (
336          <FieldError data-part="error" data-element="Error">
337            {errorMessage}
338          </FieldError>
339        )}
340        <Popover
341          data-part="popover"
342          data-size={size}
343          offset={4}
344          maxHeight={280}
345          className={classNames(popoverStyles.className, tokens?.className)}
346        >
347          <ListBox data-part="listbox" className={listBoxStyles.className}>
348            {(item: ComboBoxItem) => (
349              <ListBoxItem
350                id={item.id}
351                textValue={item.name}
352                data-part="option"
353                data-size={size}
354                className={optionStyles.className}
355              >
356                <CheckIcon data-part="check" data-element="Check" />
357                <span data-part="option-label" data-element="Label">
358                  {item.name}
359                </span>
360              </ListBoxItem>
361            )}
362          </ListBox>
363        </Popover>
364      </AriaComboBox>
365    );
366  }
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
14      default: {
15        fontSize: '14px',
16        lineHeight: '20px',
17        fontWeight: '400',
18        boldFontWeight: '600',
19      },
20      // Body text: the input, an option's label.
21      body: { fontSize: '14px', lineHeight: '20px', fontWeight: '400' },
22      // Small text: the label, the description, the error message.
23      caption: { fontSize: '12px', lineHeight: '16px', fontWeight: '400' },
24    },
25    tokens: colorTokens,
26  } satisfies TastyZeroConfig;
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
@@ -1,3 +1,5 @@
+import { tastyStatic } from '@tenphi/tasty/static';
+import type { StaticStyle } from '@tenphi/tasty/static';
 import {
   Button,
   ComboBox as AriaComboBox,
@@ -10,10 +12,216 @@
   Popover,
   Text,
 } from 'react-aria-components';
-import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
+import type {
+  ComboBoxProps as AriaComboBoxProps,
+  ComboBoxRenderProps,
+} from 'react-aria-components';
 
 import { CheckIcon, ChevronIcon } from './icons';
 
+/*
+ * Styles, one `tastyStatic()` base per part that has states of its own or
+ * renders in a portal. The simple parts are sub-elements of their part:
+ *
+ * | Base                     | Part     | Sub-elements                  |
+ * | ------------------------ | -------- | ----------------------------- |
+ * | `comboBoxStyles`         | root     | `Label`, `Description`, `Error` |
+ * | `comboBoxFieldStyles`    | field    | `Input`, `Placeholder`        |
+ * | `comboBoxButtonStyles`   | button   | `Icon`                        |
+ * | `comboBoxPopoverStyles`  | popover  |                               |
+ * | `comboBoxListBoxStyles`  | listbox  |                               |
+ * | `comboBoxOptionStyles`   | option   | `Check`, `Label`              |
+ *
+ * To restyle a part, extend its base with `tastyStatic(base, styles)` and pass
+ * the result to the matching prop (`styles`, `fieldStyles`, …). To change
+ * color tokens for one ComboBox, pass `tokens={tastyStatic({ '#accent':
+ * '#brand' })}`: they apply to the root and to the popover in its portal.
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
+/** The field: the box around the input and the button. */
+export const comboBoxFieldStyles = tastyStatic({
+  '$field-transition': '150ms',
+
+  display: 'flex',
+  alignItems: 'center',
+  gap: '.5x',
+  boxSizing: 'border-box',
+  height: { '': '5x', 'size=small': '4x' },
+  padding: '.5x right',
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
+    'focus-within & invalid': '2bw #danger-focus / 0',
+    disabled: '2bw #clear / 0',
+  },
+  transition: {
+    '': 'border $field-transition ease-out, outline $field-transition ease-out',
+    '@reduced-motion': 'none',
+  },
+
+  Input: {
+    $: '>',
+    flexGrow: 1,
+    alignSelf: 'stretch',
+    width: 'min 0',
+    margin: 0,
+    padding: { '': '1.5x left', 'size=small': '1.25x left' },
+    border: 'none',
+    outline: 'none',
+    fill: '#clear',
+    preset: 'body',
+    color: { '': '#text', disabled: '#text-disabled' },
+  },
+  Placeholder: {
+    $: '>Input::placeholder',
+    color: { '': '#text-soft', disabled: '#text-disabled' },
+    opacity: 1,
+  },
+});
+
+/** The button that opens the list, with the chevron icon. */
+export const comboBoxButtonStyles = tastyStatic({
+  '$button-transition': '150ms',
+
+  display: 'grid',
+  placeItems: 'center',
+  flexShrink: 0,
+  boxSizing: 'border-box',
+  width: { '': '4x', 'size=small': '3x' },
+  height: { '': '4x', 'size=small': '3x' },
+  margin: 0,
+  padding: 0,
+  border: 'none',
+  outline: 'none',
+  radius: { '': '1r', 'size=small': '.5x' },
+  fill: {
+    '': '#clear',
+    hovered: '#hover',
+    pressed: '#pressed',
+    disabled: '#clear',
+  },
+  transition: {
+    '': 'fill $button-transition ease-out',
+    '@reduced-motion': 'none',
+  },
+
+  Icon: {
+    $: '>',
+    display: 'block',
+    color: { '': '#text-soft', disabled: '#text-disabled' },
+    rotate: { '': '0deg', '@parent(open)': '180deg' },
+    transition: {
+      '': 'rotate $button-transition ease-out',
+      '@reduced-motion': 'none',
+    },
+  },
+});
+
+/** The floating box with the list. It renders in a portal. */
+export const comboBoxPopoverStyles = tastyStatic({
+  '$enter-duration': '150ms',
+  '$exit-duration': '100ms',
+
+  display: 'flex',
+  flow: 'column',
+  boxSizing: 'border-box',
+  width: '$trigger-width',
+  overflow: 'hidden',
+  outline: 'none',
+  border: '1bw #border',
+  radius: { '': '1cr', 'size=small': '1x' },
+  fill: '#popover',
+  shadow: '0 1x 3x 0 #shadow',
+  opacity: { '': 1, 'entering | exiting': 0 },
+  translate: {
+    '': '0',
+    'entering | exiting': '0 -.5x',
+    '(entering | exiting) & placement=top': '0 .5x',
+  },
+  transition: {
+    '': 'opacity $enter-duration ease-out, translate $enter-duration ease-out',
+    exiting: 'opacity $exit-duration ease-in, translate $exit-duration ease-in',
+    '@reduced-motion': 'none',
+  },
+});
+
+/** The list inside the popover. It scrolls when the options don't fit. */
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
+/** One row of the list: the checkmark and the label. */
+export const comboBoxOptionStyles = tastyStatic({
+  display: 'flex',
+  alignItems: 'center',
+  gap: '1x',
+  flexShrink: 0,
+  boxSizing: 'border-box',
+  height: { '': '4x', 'size=small': '3.5x' },
+  padding: '1x left, 1x right',
+  radius: { '': '1r', 'size=small': '.5x' },
+  outline: 'none',
+  cursor: 'default',
+  fill: { '': '#clear', 'hovered | focused': '#hover', disabled: '#clear' },
+
+  Check: {
+    $: '>',
+    display: 'block',
+    flexShrink: 0,
+    color: '#accent',
+    visibility: { '': 'hidden', selected: 'visible', disabled: 'hidden' },
+  },
+  Label: {
+    $: '>',
+    flexGrow: 1,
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
@@ -29,13 +237,34 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** The root's styles, with `Label`, `Description` and `Error`: extend `comboBoxStyles`. */
+  styles?: StaticStyle;
+  /** The field's styles, with `Input` and `Placeholder`: extend `comboBoxFieldStyles`. */
+  fieldStyles?: StaticStyle;
+  /** The button's styles, with `Icon`: extend `comboBoxButtonStyles`. */
+  buttonStyles?: StaticStyle;
+  /** The popover's styles: extend `comboBoxPopoverStyles`. */
+  popoverStyles?: StaticStyle;
+  /** The list's styles: extend `comboBoxListBoxStyles`. */
+  listBoxStyles?: StaticStyle;
+  /** An option's styles, with `Check` and `Label`: extend `comboBoxOptionStyles`. */
+  optionStyles?: StaticStyle;
+  /**
+   * Token values for this ComboBox, such as `tastyStatic({ '#accent': '#brand' })`.
+   * They apply to the root and to the popover.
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
+ * Every part carries a `data-part` attribute, and the parts whose styles
+ * depend on the size a `data-size` attribute.
  */
 export function ComboBox({
   items,
@@ -44,31 +273,90 @@
   description,
   errorMessage,
   size = 'medium',
+  className,
+  styles = comboBoxStyles,
+  fieldStyles = comboBoxFieldStyles,
+  buttonStyles = comboBoxButtonStyles,
+  popoverStyles = comboBoxPopoverStyles,
+  listBoxStyles = comboBoxListBoxStyles,
+  optionStyles = comboBoxOptionStyles,
+  tokens,
   ...props
 }: ComboBoxProps) {
+  const rootClassName = classNames(styles.className, tokens?.className);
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
+      className={(
+        renderProps: ComboBoxRenderProps & {
+          defaultClassName: string | undefined;
+        },
+      ) =>
+        classNames(
+          rootClassName,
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
+        className={classNames(popoverStyles.className, tokens?.className)}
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
@@ -8,6 +8,19 @@
   states: {
     '@dark': '@media(prefers-color-scheme: dark)',
     '@high-contrast': '@media(prefers-contrast: more)',
+    '@reduced-motion': '@media(prefers-reduced-motion: reduce)',
+  },
+  presets: {
+    default: {
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+    // Body text: the input, an option's label.
+    body: { fontSize: '14px', lineHeight: '20px', fontWeight: '400' },
+    // Small text: the label, the description, the error message.
+    caption: { fontSize: '12px', lineHeight: '16px', fontWeight: '400' },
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
+  presets: ['default', 'body', 'caption'],
 } satisfies TastyExtensionConfig & TastyValidationConfig;
```
