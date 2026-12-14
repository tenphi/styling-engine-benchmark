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
The ComboBox in `src/ComboBox.tsx` is now styled to the spec, using build-time Tasty (`tastyStatic()`). `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` saved all three screenshots.

**Checks:**
- **Measured in the browser:** sizes match the spec in both sizes:
  - field height, corners and inner spacing
  - button size, popover width and position
  - option height, and the label starting 32px in
- **Colors and states measured:** the invalid and disabled field colors, the popover opening above the field near the page bottom, and the long list scrolling inside the 280px popover.
- **Checked on screen only, not measured:** hover, focus and pressed colors, the animations, and reduced motion.
- **Customization:** I edited `src/CustomizedDemo.tsx` for one build to try customizing from another file, then restored it, so that file and the other protected files are unchanged.

**Other changes:**
- **`tasty-zero.config.ts`:** added two type styles (`body` 14/20 and `caption` 12/16, both with a 600 bold), and two timing tokens (`$transition` 150ms and `$exit-transition` 100ms). Tasty's lint rules don't allow raw font sizes or raw durations. I also added an `@reduced-motion` state. The color tokens are unchanged.
- **`tasty.config.ts`:** lists the new names; `tasty:config-sync` reports it's in sync.
- **Markup:** parts that change with size now carry `data-size`, and the button gets `data-open` so the chevron can turn. Every `data-part` stays on the same element, and the props and the popover's `offset` and `maxHeight` are unchanged.

## How a user customizes the ComboBox

`src/ComboBox.tsx` exports one base style for each part that has its own states. Simple parts are sub-elements (capitalized keys) inside one of these:

| Prop | Extend | Sub-elements |
| --- | --- | --- |
| `styles` | `comboBoxStyles` (root) | `Label`, `Description`, `Error` |
| `fieldStyles` | `comboBoxFieldStyles` | `Input`, `Placeholder` |
| `buttonStyles` | `comboBoxButtonStyles` | `Icon` |
| `popoverStyles` | `comboBoxPopoverStyles` | `ListBox` |
| `optionStyles` | `comboBoxOptionStyles` | `Check`, `Label` (the option label) |
| `tokens` | (any style) | color token values, applied to the root and to the popover |

You extend a base style with `tastyStatic(base, overrides)` and pass the result in the matching prop:

```tsx
const field = tastyStatic(comboBoxFieldStyles, {
  border: { hovered: '1bw #brand' }, // no '' key: only the hover border changes
});
const tokens = tastyStatic({ '#accent': '#brand', '#focus': '#brand-focus' });

<ComboBox fieldStyles={field} tokens={tokens} {...props} />
```

- **One state:** an override with no `''` key adds to the existing state styles instead of replacing them, so the example changes only the hovered border.
- **Size-specific changes** use `size=small` as the state key.
- **Color tokens** passed in `tokens` apply to that one ComboBox, including its list. The list renders outside the root, which is why `tokens` is a separate prop and isn't set through `styles`.

I added no props that switch a look on or off.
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
 19  export interface ComboBoxItem {
 20    id: string;
 21    name: string;
 22  }
 23  
 24  /*
 25   * The styles of the ComboBox, one Tasty style per part that has states of its
 26   * own. The simple parts are sub-elements of the style of the part they belong
 27   * to (`data-element`):
 28   *
 29   * | Style                   | Part       | Sub-elements                     |
 30   * | ----------------------- | ---------- | -------------------------------- |
 31   * | `comboBoxStyles`        | `root`     | `Label`, `Description`, `Error`  |
 32   * | `comboBoxFieldStyles`   | `field`    | `Input`, `Placeholder`           |
 33   * | `comboBoxButtonStyles`  | `button`   | `Icon`                           |
 34   * | `comboBoxPopoverStyles` | `popover`  | `ListBox` (the `listbox` part)   |
 35   * | `comboBoxOptionStyles`  | `option`   | `Check`, `Label` (`option-label`)|
 36   *
 37   * Every part that depends on the size carries `data-size` (`size=small`).
 38   *
 39   * To restyle a ComboBox, extend a style with `tastyStatic(base, styles)` and
 40   * pass the result in the matching prop. To change color tokens for one
 41   * ComboBox, pass `tokens={tastyStatic({ '#accent': '#brand' })}`: it applies to
 42   * the root and to the popover, which renders in a portal.
 43   */
 44  
 45  /** The root: a vertical stack of the label, the field and the help text. */
 46  export const comboBoxStyles = tastyStatic({
 47    display: 'flex',
 48    flow: 'column',
 49    gap: '.75x',
 50    width: '30x',
 51  
 52    Label: {
 53      preset: 'caption / strong',
 54      color: { '': '#text', disabled: '#text-disabled' },
 55    },
 56    Description: {
 57      preset: 'caption',
 58      color: '#text-soft',
 59    },
 60    Error: {
 61      preset: 'caption',
 62      color: '#danger-text',
 63    },
 64  });
 65  
 66  /** The field: the box that holds the input and the button. */
 67  export const comboBoxFieldStyles = tastyStatic({
 68    display: 'flex',
 69    flow: 'row',
 70    align: 'center',
 71    gap: '.5x',
 72    height: { '': '5x', 'size=small': '4x' },
 73    padding: {
 74      '': '1.5x left, .5x right',
 75      'size=small': '1.25x left, .5x right',
 76    },
 77    radius: { '': '1x', 'size=small': '1r' },
 78    fill: { '': '#field', disabled: '#field-disabled' },
 79    border: {
 80      '': '1bw #border',
 81      hovered: '1bw #border-strong',
 82      'focus-within': '1bw #accent',
 83      invalid: '1bw #danger',
 84      disabled: '1bw #border',
 85    },
 86    outline: {
 87      '': '2bw #clear / 0',
 88      'focus-within': '2bw #focus / 0',
 89      'focus-within & invalid': '2bw #danger-focus / 0',
 90      disabled: '2bw #clear / 0',
 91    },
 92    transition: {
 93      '': 'border ease-out, outline ease-out',
 94      '@reduced-motion': 'none',
 95    },
 96  
 97    Input: {
 98      flexGrow: 1,
 99      width: 'min 0',
100      margin: 0,
101      padding: 0,
102      border: 'none',
103      outline: 'none',
104      fill: '#clear',
105      preset: 'body',
106      color: { '': '#text', disabled: '#text-disabled' },
107    },
108    Placeholder: {
109      $: 'Input::placeholder',
110      color: { '': '#text-soft', disabled: '#text-disabled' },
111    },
112  });
113  
114  /** The button that opens the list. */
115  export const comboBoxButtonStyles = tastyStatic({
116    display: 'grid',
117    place: 'center',
118    flexShrink: 0,
119    width: { '': '4x', 'size=small': '3x' },
120    height: { '': '4x', 'size=small': '3x' },
121    margin: 0,
122    padding: 0,
123    border: 'none',
124    outline: 'none',
125    radius: { '': '1r', 'size=small': '.5x' },
126    fill: {
127      '': '#clear',
128      hovered: '#hover',
129      pressed: '#pressed',
130      disabled: '#clear',
131    },
132    color: { '': '#text-soft', disabled: '#text-disabled' },
133    transition: { '': 'fill ease-out', '@reduced-motion': 'none' },
134  
135    Icon: {
136      display: 'block',
137      rotate: { '': '0deg', open: '180deg' },
138      transition: { '': 'rotate ease-out', '@reduced-motion': 'none' },
139    },
140  });
141  
142  /** The floating box with the list. */
143  export const comboBoxPopoverStyles = tastyStatic({
144    display: 'flex',
145    flow: 'column',
146    width: '$trigger-width',
147    padding: '.5x',
148    fill: '#popover',
149    border: '1bw #border',
150    radius: { '': '1cr', 'size=small': '1x' },
151    shadow: '0 1x 3x 0 #shadow',
152    outline: 'none',
153    opacity: { '': '1', 'entering | exiting': '0' },
154    translate: {
155      '': '0',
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
166    ListBox: {
167      display: 'flex',
168      flow: 'column',
169      gap: 0,
170      height: 'min 0',
171      overflow: 'auto',
172      outline: 'none',
173    },
174  });
175  
176  /** One row of the list. */
177  export const comboBoxOptionStyles = tastyStatic({
178    display: 'flex',
179    flow: 'row',
180    align: 'center',
181    gap: '1x',
182    flexShrink: 0,
183    height: { '': '4x', 'size=small': '3.5x' },
184    padding: '1x left',
185    radius: { '': '1r', 'size=small': '.5x' },
186    fill: {
187      '': '#clear',
188      'focused | hovered': '#hover',
189      disabled: '#clear',
190    },
191    outline: 'none',
192    cursor: { '': 'default', disabled: 'not-allowed' },
193  
194    Check: {
195      display: 'block',
196      flexShrink: 0,
197      color: '#accent',
198      visibility: { '': 'hidden', 'selected & !disabled': 'visible' },
199    },
200    Label: {
201      preset: { '': 'body', selected: 'body / strong' },
202      color: { '': '#text', disabled: '#text-disabled' },
203    },
204  });
205  
206  export interface ComboBoxProps extends Omit<
207    AriaComboBoxProps<ComboBoxItem>,
208    'children' | 'items'
209  > {
210    items: ComboBoxItem[];
211    label: string;
212    placeholder?: string;
213    description?: string;
214    errorMessage?: string;
215    size?: 'small' | 'medium';
216    /** The root's style: extend `comboBoxStyles`. */
217    styles?: StaticStyle;
218    /** The field's style: extend `comboBoxFieldStyles`. */
219    fieldStyles?: StaticStyle;
220    /** The button's style: extend `comboBoxButtonStyles`. */
221    buttonStyles?: StaticStyle;
222    /** The popover's style: extend `comboBoxPopoverStyles`. */
223    popoverStyles?: StaticStyle;
224    /** The option's style: extend `comboBoxOptionStyles`. */
225    optionStyles?: StaticStyle;
226    /**
227     * Token values for this ComboBox, such as
228     * `tastyStatic({ '#accent': '#brand' })`. Set on the root and the popover.
229     */
230    tokens?: StaticStyle;
231  }
232  
233  function classNames(...names: (string | undefined)[]) {
234    return names.filter(Boolean).join(' ');
235  }
236  
237  /**
238   * A ComboBox built on React Aria Components, styled with Tasty at build time.
239   *
240   * Every part carries a `data-part` attribute, and the parts whose look depends
241   * on the size a `data-size` attribute.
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
252    buttonStyles = comboBoxButtonStyles,
253    popoverStyles = comboBoxPopoverStyles,
254    optionStyles = comboBoxOptionStyles,
255    tokens,
256    className,
257    ...props
258  }: ComboBoxProps) {
259    return (
260      <AriaComboBox
261        {...props}
262        items={items}
263        data-part="root"
264        data-size={size}
265        className={(renderProps) =>
266          classNames(
267            styles.className,
268            tokens?.className,
269            typeof className === 'function' ? className(renderProps) : className,
270          )
271        }
272      >
273        {({ isOpen }) => (
274          <>
275            <Label data-part="label" data-element="Label">
276              {label}
277            </Label>
278            <Group
279              data-part="field"
280              data-size={size}
281              className={fieldStyles.className}
282            >
283              <Input
284                data-part="input"
285                data-element="Input"
286                placeholder={placeholder}
287              />
288              <Button
289                data-part="button"
290                data-size={size}
291                data-open={isOpen || undefined}
292                className={buttonStyles.className}
293              >
294                <ChevronIcon data-part="icon" data-element="Icon" />
295              </Button>
296            </Group>
297            {description && (
298              <Text
299                slot="description"
300                data-part="description"
301                data-element="Description"
302              >
303                {description}
304              </Text>
305            )}
306            {errorMessage && (
307              <FieldError data-part="error" data-element="Error">
308                {errorMessage}
309              </FieldError>
310            )}
311            <Popover
312              data-part="popover"
313              data-size={size}
314              offset={4}
315              maxHeight={280}
316              className={classNames(popoverStyles.className, tokens?.className)}
317            >
318              <ListBox data-part="listbox" data-element="ListBox">
319                {(item: ComboBoxItem) => (
320                  <ListBoxItem
321                    id={item.id}
322                    textValue={item.name}
323                    data-part="option"
324                    data-size={size}
325                    className={optionStyles.className}
326                  >
327                    <CheckIcon data-part="check" data-element="Check" />
328                    <span data-part="option-label" data-element="Label">
329                      {item.name}
330                    </span>
331                  </ListBoxItem>
332                )}
333              </ListBox>
334            </Popover>
335          </>
336        )}
337      </AriaComboBox>
338    );
339  }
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
14      body: {
15        fontSize: '14px',
16        lineHeight: '20px',
17        fontWeight: '400',
18        boldFontWeight: '600',
19      },
20      caption: {
21        fontSize: '12px',
22        lineHeight: '16px',
23        fontWeight: '400',
24        boldFontWeight: '600',
25      },
26    },
27    tokens: {
28      ...colorTokens,
29      // Motion: the default duration of every transition, and a shorter one
30      // for things that leave, such as a closing popover.
31      $transition: '150ms',
32      '$exit-transition': '100ms',
33    },
34  } satisfies TastyZeroConfig;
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
12    presets: ['body', 'caption'],
13    states: ['@dark', '@high-contrast', '@reduced-motion'],
14  } satisfies TastyExtensionConfig & TastyValidationConfig;
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -11,6 +11,8 @@
   Text,
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
+import { tastyStatic } from '@tenphi/tasty/static';
+import type { StaticStyle } from '@tenphi/tasty/static';
 
 import { CheckIcon, ChevronIcon } from './icons';
 
@@ -19,6 +21,188 @@
   name: string;
 }
 
+/*
+ * The styles of the ComboBox, one Tasty style per part that has states of its
+ * own. The simple parts are sub-elements of the style of the part they belong
+ * to (`data-element`):
+ *
+ * | Style                   | Part       | Sub-elements                     |
+ * | ----------------------- | ---------- | -------------------------------- |
+ * | `comboBoxStyles`        | `root`     | `Label`, `Description`, `Error`  |
+ * | `comboBoxFieldStyles`   | `field`    | `Input`, `Placeholder`           |
+ * | `comboBoxButtonStyles`  | `button`   | `Icon`                           |
+ * | `comboBoxPopoverStyles` | `popover`  | `ListBox` (the `listbox` part)   |
+ * | `comboBoxOptionStyles`  | `option`   | `Check`, `Label` (`option-label`)|
+ *
+ * Every part that depends on the size carries `data-size` (`size=small`).
+ *
+ * To restyle a ComboBox, extend a style with `tastyStatic(base, styles)` and
+ * pass the result in the matching prop. To change color tokens for one
+ * ComboBox, pass `tokens={tastyStatic({ '#accent': '#brand' })}`: it applies to
+ * the root and to the popover, which renders in a portal.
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
+/** The field: the box that holds the input and the button. */
+export const comboBoxFieldStyles = tastyStatic({
+  display: 'flex',
+  flow: 'row',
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
+
+  Input: {
+    flexGrow: 1,
+    width: 'min 0',
+    margin: 0,
+    padding: 0,
+    border: 'none',
+    outline: 'none',
+    fill: '#clear',
+    preset: 'body',
+    color: { '': '#text', disabled: '#text-disabled' },
+  },
+  Placeholder: {
+    $: 'Input::placeholder',
+    color: { '': '#text-soft', disabled: '#text-disabled' },
+  },
+});
+
+/** The button that opens the list. */
+export const comboBoxButtonStyles = tastyStatic({
+  display: 'grid',
+  place: 'center',
+  flexShrink: 0,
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
+  color: { '': '#text-soft', disabled: '#text-disabled' },
+  transition: { '': 'fill ease-out', '@reduced-motion': 'none' },
+
+  Icon: {
+    display: 'block',
+    rotate: { '': '0deg', open: '180deg' },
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
+  outline: 'none',
+  opacity: { '': '1', 'entering | exiting': '0' },
+  translate: {
+    '': '0',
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
+    gap: 0,
+    height: 'min 0',
+    overflow: 'auto',
+    outline: 'none',
+  },
+});
+
+/** One row of the list. */
+export const comboBoxOptionStyles = tastyStatic({
+  display: 'flex',
+  flow: 'row',
+  align: 'center',
+  gap: '1x',
+  flexShrink: 0,
+  height: { '': '4x', 'size=small': '3.5x' },
+  padding: '1x left',
+  radius: { '': '1r', 'size=small': '.5x' },
+  fill: {
+    '': '#clear',
+    'focused | hovered': '#hover',
+    disabled: '#clear',
+  },
+  outline: 'none',
+  cursor: { '': 'default', disabled: 'not-allowed' },
+
+  Check: {
+    display: 'block',
+    flexShrink: 0,
+    color: '#accent',
+    visibility: { '': 'hidden', 'selected & !disabled': 'visible' },
+  },
+  Label: {
+    preset: { '': 'body', selected: 'body / strong' },
+    color: { '': '#text', disabled: '#text-disabled' },
+  },
+});
+
 export interface ComboBoxProps extends Omit<
   AriaComboBoxProps<ComboBoxItem>,
   'children' | 'items'
@@ -29,13 +213,32 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** The root's style: extend `comboBoxStyles`. */
+  styles?: StaticStyle;
+  /** The field's style: extend `comboBoxFieldStyles`. */
+  fieldStyles?: StaticStyle;
+  /** The button's style: extend `comboBoxButtonStyles`. */
+  buttonStyles?: StaticStyle;
+  /** The popover's style: extend `comboBoxPopoverStyles`. */
+  popoverStyles?: StaticStyle;
+  /** The option's style: extend `comboBoxOptionStyles`. */
+  optionStyles?: StaticStyle;
+  /**
+   * Token values for this ComboBox, such as
+   * `tastyStatic({ '#accent': '#brand' })`. Set on the root and the popover.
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
+ * Every part carries a `data-part` attribute, and the parts whose look depends
+ * on the size a `data-size` attribute.
  */
 export function ComboBox({
   items,
@@ -44,35 +247,93 @@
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
+      {({ isOpen }) => (
+        <>
+          <Label data-part="label" data-element="Label">
+            {label}
+          </Label>
+          <Group
+            data-part="field"
+            data-size={size}
+            className={fieldStyles.className}
+          >
+            <Input
+              data-part="input"
+              data-element="Input"
+              placeholder={placeholder}
+            />
+            <Button
+              data-part="button"
+              data-size={size}
+              data-open={isOpen || undefined}
+              className={buttonStyles.className}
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
+            data-part="popover"
+            data-size={size}
+            offset={4}
+            maxHeight={280}
+            className={classNames(popoverStyles.className, tokens?.className)}
+          >
+            <ListBox data-part="listbox" data-element="ListBox">
+              {(item: ComboBoxItem) => (
+                <ListBoxItem
+                  id={item.id}
+                  textValue={item.name}
+                  data-part="option"
+                  data-size={size}
+                  className={optionStyles.className}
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
@@ -8,6 +8,27 @@
   states: {
     '@dark': '@media(prefers-color-scheme: dark)',
     '@high-contrast': '@media(prefers-contrast: more)',
+    '@reduced-motion': '@media(prefers-reduced-motion: reduce)',
+  },
+  presets: {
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
+    // Motion: the default duration of every transition, and a shorter one
+    // for things that leave, such as a closing popover.
+    $transition: '150ms',
+    '$exit-transition': '100ms',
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
+  presets: ['body', 'caption'],
+  states: ['@dark', '@high-contrast', '@reduced-motion'],
 } satisfies TastyExtensionConfig & TastyValidationConfig;
```
