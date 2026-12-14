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
I styled the ComboBox with `tastyStatic()`, which generates its CSS at build time. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass with no warnings, and `pnpm screenshot` saved new screenshots. I also measured the built page in a browser. Field and button sizes, corner radii, padding, border and focus ring colors, popover position (including when it opens above the field), the 280px scroll limit, and option layout and states all match `SPEC.md`.

**Changes beyond `src/ComboBox.tsx`:**
- **Typography presets:** The lint rules reject raw font sizes, so I added two presets, `t2` (14/20) and `t3` (12/16), both with a 600 bold weight. They're in `tasty-zero.config.ts` and listed in `tasty.config.ts`.
- **Font:** These presets set the font family to Tasty's default sans-serif stack, so the ComboBox may render in a slightly different font from the page's `system-ui`.
- **Parts and props:** Each part now also carries a `data-element` attribute, which is how Tasty targets it. All `data-part` attributes, `offset`, `maxHeight` and the existing props are unchanged.

**One behavior to know:** React Aria marks the chevron button as pressed while the list is open, so the button keeps the `pressed` background then. You can see it in `open.png`.

## How a user customizes the ComboBox

The component exports two base styles and accepts two matching props:

- **`comboBoxStyles` → `styles` prop:** the root, plus Label, Field, Input, InputPlaceholder, Button, Icon, Description and Error.
- **`comboBoxPopoverStyles` → `popoverStyles` prop:** the popover, plus ListBox, Option, Check and OptionLabel. These need their own styles because React Aria renders the popover outside the root.

A user extends either one with `tastyStatic(base, { … })` and passes the result in:

```tsx
import { tastyStatic } from '@tenphi/tasty/static';
import { ComboBox, comboBoxStyles, comboBoxPopoverStyles } from './ComboBox';

const styles = tastyStatic(comboBoxStyles, {
  '#accent': '#brand',            // a color token, for this ComboBox only
  width: '100%',                  // the root
  Field: { border: { '@own(hovered)': '1bw solid #brand' } }, // one state of a part
});
const popoverStyles = tastyStatic(comboBoxPopoverStyles, {
  '#accent': '#brand',
  Option: { fill: { '@own(focused) | @own(hovered)': '#brand-soft' } },
});

<ComboBox styles={styles} popoverStyles={popoverStyles} … />
```

- **Changing one state:** A state map without a `''` key changes or adds only the states it names and keeps the rest. A map with `''` replaces the whole property.
- **States available:** On the root: `disabled`, `invalid`, `focused`, `open` and `size=small`. On a part: `@own(...)`, such as `@own(hovered)` on the Field or `@own(pressed)` on the Button. For the checkmark and option label: `@option-selected` and `@option-disabled`.
- **Color tokens:** A key like `'#accent'` changes the token for that one ComboBox. Set it in both style objects if the popover should change too.

I tested this by temporarily putting the example above in `CustomizedDemo.tsx`. The 400px width, round field and brand hover border all applied, and then I restored the file. It worked in `pnpm build`, but I didn't check it under `pnpm dev`. Extending a base from another file is a feature of Tasty's Babel plugin. It only works if `ComboBox.tsx` is processed first, and the user must import the base under its own name (`comboBoxStyles`, not an alias).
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
 22  /**
 23   * Styles of the ComboBox root and of the parts inside it: Label, Field,
 24   * Input, Button, Icon, Description and Error.
 25   *
 26   * Root-level states come from React Aria's data attributes on the root:
 27   * `disabled`, `invalid`, `focused` (the input has focus), `open`, and
 28   * `size=small`. A part's own states are `@own(...)`, such as
 29   * `@own(hovered)` on the Field or `@own(pressed)` on the Button.
 30   *
 31   * Extend it with `tastyStatic(comboBoxStyles, { … })` and pass the result as
 32   * the `styles` prop.
 33   */
 34  export const comboBoxStyles = tastyStatic({
 35    '@reduced-motion': '@media(prefers-reduced-motion: reduce)',
 36    $transition: { '': '150ms', '@reduced-motion': '0s' },
 37  
 38    display: 'flex',
 39    flow: 'column',
 40    gap: '.75x',
 41    width: '30x',
 42  
 43    Label: {
 44      preset: 't3 / strong',
 45      color: { '': '#text', disabled: '#text-disabled' },
 46    },
 47  
 48    Field: {
 49      display: 'flex',
 50      flow: 'row',
 51      alignItems: 'center',
 52      gap: '.5x',
 53      boxSizing: 'border-box',
 54      height: { '': '5x', 'size=small': '4x' },
 55      padding: {
 56        '': '1.5x left, .5x right',
 57        'size=small': '1.25x left, .5x right',
 58      },
 59      radius: { '': '1x', 'size=small': '1r' },
 60      fill: { '': '#field', disabled: '#field-disabled' },
 61      border: {
 62        '': '1bw solid #border',
 63        '@own(hovered)': '1bw solid #border-strong',
 64        focused: '1bw solid #accent',
 65        invalid: '1bw solid #danger',
 66        disabled: '1bw solid #border',
 67      },
 68      outline: {
 69        '': '0 solid #clear / 0',
 70        focused: '2bw solid #focus / 0',
 71        'invalid & focused': '2bw solid #danger-focus / 0',
 72        disabled: '0 solid #clear / 0',
 73      },
 74      transition: 'border $transition ease-out, outline $transition ease-out',
 75    },
 76  
 77    Input: {
 78      flexGrow: 1,
 79      width: 'min 0',
 80      height: '100%',
 81      margin: 0,
 82      padding: 0,
 83      border: 0,
 84      outline: 0,
 85      fill: '#clear',
 86      preset: 't2',
 87      color: { '': '#text', disabled: '#text-disabled' },
 88    },
 89  
 90    InputPlaceholder: {
 91      $: 'Input::placeholder',
 92      color: { '': '#text-soft', disabled: '#text-disabled' },
 93      opacity: 1,
 94    },
 95  
 96    Button: {
 97      display: 'grid',
 98      placeItems: 'center',
 99      flexShrink: 0,
100      width: { '': '4x', 'size=small': '3x' },
101      height: { '': '4x', 'size=small': '3x' },
102      margin: 0,
103      padding: 0,
104      border: 0,
105      outline: 0,
106      radius: { '': '1r', 'size=small': '.5x' },
107      fill: {
108        '': '#clear',
109        '@own(hovered)': '#hover',
110        '@own(pressed)': '#pressed',
111        disabled: '#clear',
112      },
113      transition: 'fill $transition ease-out',
114    },
115  
116    Icon: {
117      display: 'block',
118      flexShrink: 0,
119      color: { '': '#text-soft', disabled: '#text-disabled' },
120      rotate: { '': '0deg', open: '180deg' },
121      transition: 'rotate $transition ease-out',
122    },
123  
124    Description: {
125      preset: 't3',
126      color: '#text-soft',
127    },
128  
129    Error: {
130      preset: 't3',
131      color: '#danger-text',
132    },
133  });
134  
135  /**
136   * Styles of the popover and of the parts inside it: ListBox, Option, Check
137   * and OptionLabel. React Aria renders the popover outside the root, so it
138   * has its own styles.
139   *
140   * Root-level states come from the popover's data attributes: `size=small`,
141   * `placement=top`, `entering` and `exiting`. An option's states are
142   * `@own(focused)`, `@own(hovered)`, `@own(selected)` and `@own(disabled)` on
143   * the Option, and the `@option-selected` and `@option-disabled` aliases on
144   * the Check and the OptionLabel.
145   *
146   * Extend it with `tastyStatic(comboBoxPopoverStyles, { … })` and pass the
147   * result as the `popoverStyles` prop.
148   */
149  export const comboBoxPopoverStyles = tastyStatic({
150    '@reduced-motion': '@media(prefers-reduced-motion: reduce)',
151    '@option-selected': '@own(:is([data-selected] > *))',
152    '@option-disabled': '@own(:is([data-disabled] > *))',
153    '$enter-duration': { '': '150ms', '@reduced-motion': '0s' },
154    '$exit-duration': { '': '100ms', '@reduced-motion': '0s' },
155    $slide: { '': '-.5x', 'placement=top': '.5x' },
156  
157    display: 'flex',
158    flow: 'column',
159    boxSizing: 'border-box',
160    width: '$trigger-width',
161    padding: '.5x',
162    border: '1bw solid #border',
163    radius: { '': '1cr', 'size=small': '1x' },
164    fill: '#popover',
165    shadow: '0 1x 3x 0 #shadow',
166    outline: 0,
167    animation: {
168      '': 'none',
169      entering: 'combobox-popover-enter $enter-duration ease-out',
170      exiting: 'combobox-popover-exit $exit-duration ease-in forwards',
171      '@reduced-motion': 'none',
172    },
173    '@keyframes': {
174      'combobox-popover-enter': {
175        from: { opacity: 0, translate: '0 $slide' },
176      },
177      'combobox-popover-exit': {
178        to: { opacity: 0, translate: '0 $slide' },
179      },
180    },
181  
182    ListBox: {
183      display: 'flex',
184      flow: 'column',
185      flexGrow: 1,
186      height: 'min 0',
187      overflow: 'auto',
188      outline: 0,
189    },
190  
191    Option: {
192      display: 'flex',
193      flow: 'row',
194      alignItems: 'center',
195      gap: '1x',
196      flexShrink: 0,
197      boxSizing: 'border-box',
198      height: { '': '4x', 'size=small': '3.5x' },
199      padding: '1x left, 1x right',
200      radius: { '': '1r', 'size=small': '.5x' },
201      fill: {
202        '': '#clear',
203        '@own(focused) | @own(hovered)': '#hover',
204        '@own(disabled)': '#clear',
205      },
206      outline: 0,
207      cursor: 'default',
208    },
209  
210    Check: {
211      display: 'block',
212      flexShrink: 0,
213      color: '#accent',
214      visibility: {
215        '': 'hidden',
216        '@option-selected': 'visible',
217        '@option-disabled': 'hidden',
218      },
219    },
220  
221    OptionLabel: {
222      width: 'min 0',
223      overflow: 'hidden',
224      whiteSpace: 'nowrap',
225      textOverflow: 'ellipsis',
226      preset: { '': 't2', '@option-selected': 't2 / strong' },
227      color: { '': '#text', '@option-disabled': '#text-disabled' },
228    },
229  });
230  
231  export interface ComboBoxItem {
232    id: string;
233    name: string;
234  }
235  
236  export interface ComboBoxProps extends Omit<
237    AriaComboBoxProps<ComboBoxItem>,
238    'children' | 'items'
239  > {
240    items: ComboBoxItem[];
241    label: string;
242    placeholder?: string;
243    description?: string;
244    errorMessage?: string;
245    size?: 'small' | 'medium';
246    /**
247     * Styles of the root and its parts, in place of `comboBoxStyles`. Make them
248     * with `tastyStatic(comboBoxStyles, { … })`.
249     */
250    styles?: StaticStyle;
251    /**
252     * Styles of the popover and its parts, in place of `comboBoxPopoverStyles`.
253     * Make them with `tastyStatic(comboBoxPopoverStyles, { … })`.
254     */
255    popoverStyles?: StaticStyle;
256  }
257  
258  /**
259   * A ComboBox built on React Aria Components, styled with Tasty at build time.
260   *
261   * Every part carries a `data-part` attribute, and the root and the popover a
262   * `data-size` attribute. The parts also carry the `data-element` that their
263   * Tasty styles target.
264   */
265  export function ComboBox({
266    items,
267    label,
268    placeholder,
269    description,
270    errorMessage,
271    size = 'medium',
272    styles = comboBoxStyles,
273    popoverStyles = comboBoxPopoverStyles,
274    className,
275    ...props
276  }: ComboBoxProps) {
277    return (
278      <AriaComboBox
279        {...props}
280        className={(
281          renderProps: ComboBoxRenderProps & {
282            defaultClassName: string | undefined;
283          },
284        ) =>
285          joinClassNames(
286            styles.className,
287            typeof className === 'function' ? className(renderProps) : className,
288          )
289        }
290        items={items}
291        data-part="root"
292        data-size={size}
293      >
294        <Label data-part="label" data-element="Label">
295          {label}
296        </Label>
297        <Group data-part="field" data-element="Field">
298          <Input
299            data-part="input"
300            data-element="Input"
301            placeholder={placeholder}
302          />
303          <Button data-part="button" data-element="Button">
304            <ChevronIcon data-part="icon" data-element="Icon" />
305          </Button>
306        </Group>
307        {description && (
308          <Text
309            slot="description"
310            data-part="description"
311            data-element="Description"
312          >
313            {description}
314          </Text>
315        )}
316        {errorMessage && (
317          <FieldError data-part="error" data-element="Error">
318            {errorMessage}
319          </FieldError>
320        )}
321        <Popover
322          data-part="popover"
323          data-size={size}
324          className={popoverStyles.className}
325          offset={4}
326          maxHeight={280}
327        >
328          <ListBox data-part="listbox" data-element="ListBox">
329            {(item: ComboBoxItem) => (
330              <ListBoxItem
331                id={item.id}
332                textValue={item.name}
333                data-part="option"
334                data-element="Option"
335              >
336                <CheckIcon data-part="check" data-element="Check" />
337                <span data-part="option-label" data-element="OptionLabel">
338                  {item.name}
339                </span>
340              </ListBoxItem>
341            )}
342          </ListBox>
343        </Popover>
344      </AriaComboBox>
345    );
346  }
347  
348  function joinClassNames(...names: (string | undefined)[]) {
349    return names.filter(Boolean).join(' ');
350  }
```

### `tasty-zero.config.ts` (changed)

```ts
 1  // The app's Tasty config for build time: the Babel plugin in `vite.config.ts`
 2  // loads it, and Tasty's tools load it through `setup` in `tasty.config.ts`.
 3  import type { TastyZeroConfig } from '@tenphi/tasty/babel-plugin';
 4  
 5  import { colorTokens } from './src/tokens.tasty.ts';
 6  
 7  export default {
 8    states: {
 9      '@dark': '@media(prefers-color-scheme: dark)',
10      '@high-contrast': '@media(prefers-contrast: more)',
11    },
12    tokens: colorTokens,
13    // Typography presets: `preset: 't2'`, `preset: 't3 / strong'`.
14    presets: {
15      t2: {
16        fontSize: '14px',
17        lineHeight: '20px',
18        fontWeight: '400',
19        boldFontWeight: '600',
20      },
21      t3: {
22        fontSize: '12px',
23        lineHeight: '16px',
24        fontWeight: '400',
25        boldFontWeight: '600',
26      },
27    },
28  } satisfies TastyZeroConfig;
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
12    states: ['@dark', '@high-contrast'],
13    presets: ['t2', 't3'],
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
@@ -10,10 +12,222 @@
   Popover,
   Text,
 } from 'react-aria-components';
-import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
+import type {
+  ComboBoxProps as AriaComboBoxProps,
+  ComboBoxRenderProps,
+} from 'react-aria-components';
 
 import { CheckIcon, ChevronIcon } from './icons';
 
+/**
+ * Styles of the ComboBox root and of the parts inside it: Label, Field,
+ * Input, Button, Icon, Description and Error.
+ *
+ * Root-level states come from React Aria's data attributes on the root:
+ * `disabled`, `invalid`, `focused` (the input has focus), `open`, and
+ * `size=small`. A part's own states are `@own(...)`, such as
+ * `@own(hovered)` on the Field or `@own(pressed)` on the Button.
+ *
+ * Extend it with `tastyStatic(comboBoxStyles, { … })` and pass the result as
+ * the `styles` prop.
+ */
+export const comboBoxStyles = tastyStatic({
+  '@reduced-motion': '@media(prefers-reduced-motion: reduce)',
+  $transition: { '': '150ms', '@reduced-motion': '0s' },
+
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
+  Field: {
+    display: 'flex',
+    flow: 'row',
+    alignItems: 'center',
+    gap: '.5x',
+    boxSizing: 'border-box',
+    height: { '': '5x', 'size=small': '4x' },
+    padding: {
+      '': '1.5x left, .5x right',
+      'size=small': '1.25x left, .5x right',
+    },
+    radius: { '': '1x', 'size=small': '1r' },
+    fill: { '': '#field', disabled: '#field-disabled' },
+    border: {
+      '': '1bw solid #border',
+      '@own(hovered)': '1bw solid #border-strong',
+      focused: '1bw solid #accent',
+      invalid: '1bw solid #danger',
+      disabled: '1bw solid #border',
+    },
+    outline: {
+      '': '0 solid #clear / 0',
+      focused: '2bw solid #focus / 0',
+      'invalid & focused': '2bw solid #danger-focus / 0',
+      disabled: '0 solid #clear / 0',
+    },
+    transition: 'border $transition ease-out, outline $transition ease-out',
+  },
+
+  Input: {
+    flexGrow: 1,
+    width: 'min 0',
+    height: '100%',
+    margin: 0,
+    padding: 0,
+    border: 0,
+    outline: 0,
+    fill: '#clear',
+    preset: 't2',
+    color: { '': '#text', disabled: '#text-disabled' },
+  },
+
+  InputPlaceholder: {
+    $: 'Input::placeholder',
+    color: { '': '#text-soft', disabled: '#text-disabled' },
+    opacity: 1,
+  },
+
+  Button: {
+    display: 'grid',
+    placeItems: 'center',
+    flexShrink: 0,
+    width: { '': '4x', 'size=small': '3x' },
+    height: { '': '4x', 'size=small': '3x' },
+    margin: 0,
+    padding: 0,
+    border: 0,
+    outline: 0,
+    radius: { '': '1r', 'size=small': '.5x' },
+    fill: {
+      '': '#clear',
+      '@own(hovered)': '#hover',
+      '@own(pressed)': '#pressed',
+      disabled: '#clear',
+    },
+    transition: 'fill $transition ease-out',
+  },
+
+  Icon: {
+    display: 'block',
+    flexShrink: 0,
+    color: { '': '#text-soft', disabled: '#text-disabled' },
+    rotate: { '': '0deg', open: '180deg' },
+    transition: 'rotate $transition ease-out',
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
+/**
+ * Styles of the popover and of the parts inside it: ListBox, Option, Check
+ * and OptionLabel. React Aria renders the popover outside the root, so it
+ * has its own styles.
+ *
+ * Root-level states come from the popover's data attributes: `size=small`,
+ * `placement=top`, `entering` and `exiting`. An option's states are
+ * `@own(focused)`, `@own(hovered)`, `@own(selected)` and `@own(disabled)` on
+ * the Option, and the `@option-selected` and `@option-disabled` aliases on
+ * the Check and the OptionLabel.
+ *
+ * Extend it with `tastyStatic(comboBoxPopoverStyles, { … })` and pass the
+ * result as the `popoverStyles` prop.
+ */
+export const comboBoxPopoverStyles = tastyStatic({
+  '@reduced-motion': '@media(prefers-reduced-motion: reduce)',
+  '@option-selected': '@own(:is([data-selected] > *))',
+  '@option-disabled': '@own(:is([data-disabled] > *))',
+  '$enter-duration': { '': '150ms', '@reduced-motion': '0s' },
+  '$exit-duration': { '': '100ms', '@reduced-motion': '0s' },
+  $slide: { '': '-.5x', 'placement=top': '.5x' },
+
+  display: 'flex',
+  flow: 'column',
+  boxSizing: 'border-box',
+  width: '$trigger-width',
+  padding: '.5x',
+  border: '1bw solid #border',
+  radius: { '': '1cr', 'size=small': '1x' },
+  fill: '#popover',
+  shadow: '0 1x 3x 0 #shadow',
+  outline: 0,
+  animation: {
+    '': 'none',
+    entering: 'combobox-popover-enter $enter-duration ease-out',
+    exiting: 'combobox-popover-exit $exit-duration ease-in forwards',
+    '@reduced-motion': 'none',
+  },
+  '@keyframes': {
+    'combobox-popover-enter': {
+      from: { opacity: 0, translate: '0 $slide' },
+    },
+    'combobox-popover-exit': {
+      to: { opacity: 0, translate: '0 $slide' },
+    },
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
+
+  Option: {
+    display: 'flex',
+    flow: 'row',
+    alignItems: 'center',
+    gap: '1x',
+    flexShrink: 0,
+    boxSizing: 'border-box',
+    height: { '': '4x', 'size=small': '3.5x' },
+    padding: '1x left, 1x right',
+    radius: { '': '1r', 'size=small': '.5x' },
+    fill: {
+      '': '#clear',
+      '@own(focused) | @own(hovered)': '#hover',
+      '@own(disabled)': '#clear',
+    },
+    outline: 0,
+    cursor: 'default',
+  },
+
+  Check: {
+    display: 'block',
+    flexShrink: 0,
+    color: '#accent',
+    visibility: {
+      '': 'hidden',
+      '@option-selected': 'visible',
+      '@option-disabled': 'hidden',
+    },
+  },
+
+  OptionLabel: {
+    width: 'min 0',
+    overflow: 'hidden',
+    whiteSpace: 'nowrap',
+    textOverflow: 'ellipsis',
+    preset: { '': 't2', '@option-selected': 't2 / strong' },
+    color: { '': '#text', '@option-disabled': '#text-disabled' },
+  },
+});
+
 export interface ComboBoxItem {
   id: string;
   name: string;
@@ -29,13 +243,24 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /**
+   * Styles of the root and its parts, in place of `comboBoxStyles`. Make them
+   * with `tastyStatic(comboBoxStyles, { … })`.
+   */
+  styles?: StaticStyle;
+  /**
+   * Styles of the popover and its parts, in place of `comboBoxPopoverStyles`.
+   * Make them with `tastyStatic(comboBoxPopoverStyles, { … })`.
+   */
+  popoverStyles?: StaticStyle;
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Tasty at build time.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * `data-size` attribute. The parts also carry the `data-element` that their
+ * Tasty styles target.
  */
 export function ComboBox({
   items,
@@ -44,31 +269,74 @@
   description,
   errorMessage,
   size = 'medium',
+  styles = comboBoxStyles,
+  popoverStyles = comboBoxPopoverStyles,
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
+      className={(
+        renderProps: ComboBoxRenderProps & {
+          defaultClassName: string | undefined;
+        },
+      ) =>
+        joinClassNames(
+          styles.className,
+          typeof className === 'function' ? className(renderProps) : className,
+        )
+      }
+      items={items}
+      data-part="root"
+      data-size={size}
+    >
+      <Label data-part="label" data-element="Label">
+        {label}
+      </Label>
+      <Group data-part="field" data-element="Field">
+        <Input
+          data-part="input"
+          data-element="Input"
+          placeholder={placeholder}
+        />
+        <Button data-part="button" data-element="Button">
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
+        className={popoverStyles.className}
+        offset={4}
+        maxHeight={280}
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
+              data-element="Option"
+            >
+              <CheckIcon data-part="check" data-element="Check" />
+              <span data-part="option-label" data-element="OptionLabel">
+                {item.name}
+              </span>
             </ListBoxItem>
           )}
         </ListBox>
@@ -76,3 +344,7 @@
     </AriaComboBox>
   );
 }
+
+function joinClassNames(...names: (string | undefined)[]) {
+  return names.filter(Boolean).join(' ');
+}
```

```diff
--- a/tasty-zero.config.ts
+++ b/tasty-zero.config.ts
@@ -10,4 +10,19 @@
     '@high-contrast': '@media(prefers-contrast: more)',
   },
   tokens: colorTokens,
+  // Typography presets: `preset: 't2'`, `preset: 't3 / strong'`.
+  presets: {
+    t2: {
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+    t3: {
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
@@ -10,4 +10,5 @@
   setup: './tasty-zero.config.ts',
   tokens: Object.keys(colorTokens),
   states: ['@dark', '@high-contrast'],
+  presets: ['t2', 't3'],
 } satisfies TastyExtensionConfig & TastyValidationConfig;
```
