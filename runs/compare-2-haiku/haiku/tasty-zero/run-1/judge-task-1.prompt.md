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
The ComboBox is now styled with Tasty at build time, and `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass. I did not test the customization path end to end: no user-side `tastyStatic(...)` extension is rendered anywhere, so that part is unverified.

**Changed files**
- `src/ComboBox.tsx`: the styles, two new props, and `data-element` attributes on each sub-element.
- `tasty-zero.config.ts`: three typography presets (`combo-label`, `combo-text`, `combo-caption`), needed because the config defined none.
- `tasty.config.ts`: the same three names, so `tasty:config-sync` passes.

Nothing else was touched. `App.tsx`, `CustomizedDemo.tsx`, the icons, the gallery CSS and the color tokens are unchanged.

**How a user customizes the ComboBox**

The component exports two static style objects, `comboBoxStyles` for the root and its parts and `comboBoxPopoverStyles` for the popover. A user extends one with `tastyStatic(base, {...})` from another file and passes the result as a prop:

```tsx
import { tastyStatic } from '@tenphi/tasty/static';
import { ComboBox, comboBoxStyles, comboBoxPopoverStyles } from './ComboBox';

const myRoot = tastyStatic(comboBoxStyles, {
  width: '40x',                                 // the root
  Field: { border: { '@own(hovered)': '1bw solid #accent' } }, // one state of a part
  '#accent': '#brand',                          // token value for this ComboBox
});
const myPopover = tastyStatic(comboBoxPopoverStyles, {
  '#accent': '#brand',                          // the popover is in a portal, so it needs its own tokens
});

<ComboBox rootStyles={myRoot} popoverStyles={myPopover} ... />
```

- **Root and parts:** a key named after a part (`Label`, `Field`, `Input`, `Button`, `Icon`, `Description`, `Error`) overrides that part. The popover parts are `Listbox`, `Option`, `Check` and `OptionLabel`.
- **One state:** use `@own(hovered)`, `@own(focus-within)`, `@own(pressed)` and so on, with the same key the base uses.
- **Tokens:** a `#token` key sets the value. It has to go in both `rootStyles` and `popoverStyles`, because the popover renders outside the root.
- **Props:** `rootStyles` and `popoverStyles` are the only additions. They are not on/off switches, and the existing props are unchanged.

**Choices I made**
- The styles are split into the root and popover objects because the popover renders in a portal and the root's sub-element selectors cannot reach it.
- Each option's checkmark and label carry their own `data-selected` and `data-disabled` attributes, from React Aria's render props. A parent-based selector did not compile to a working rule.
- The root's `className` is replaced by `rootStyles`, and any `className` the user passes is overridden. Tell me if you want the two merged.
- The 150 ms and 100 ms durations, and the reduced-motion override, live in a `$transition` token in each object, not in the global config.

**Checked in the screenshots**
- The selected option shows its checkmark and a bold label.
- The invalid field shows the danger border.
- The disabled field shows the disabled background.

I did not inspect the hover, focus-ring and open/close animation states in a browser, or the `custom-*` cases beyond a glance.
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
 24  export interface ComboBoxProps extends Omit<
 25    AriaComboBoxProps<ComboBoxItem>,
 26    'children' | 'items'
 27  > {
 28    items: ComboBoxItem[];
 29    label: string;
 30    placeholder?: string;
 31    description?: string;
 32    errorMessage?: string;
 33    size?: 'small' | 'medium';
 34    /**
 35     * The styles of the root and of its parts: the label, the field, the input,
 36     * the button, the icon, the description and the error. Extend
 37     * `comboBoxStyles` with `tastyStatic(comboBoxStyles, {...})`.
 38     */
 39    rootStyles?: StaticStyle;
 40    /**
 41     * The styles of the popover and of the list in it: the listbox, the options,
 42     * the checkmarks and the option labels. Extend `comboBoxPopoverStyles` with
 43     * `tastyStatic(comboBoxPopoverStyles, {...})`.
 44     */
 45    popoverStyles?: StaticStyle;
 46  }
 47  
 48  /**
 49   * The styles of the ComboBox root. Each part is a sub-element, named by its
 50   * `data-element` attribute. The states are the root's: `disabled`, `invalid`,
 51   * `open` and `size=small`. A part's own state is `@own(...)`.
 52   */
 53  export const comboBoxStyles = tastyStatic({
 54    display: 'flex',
 55    flow: 'column',
 56    gap: '0.75x',
 57    width: '30x',
 58    '$transition': {
 59      '': '150ms',
 60      '@media(prefers-reduced-motion: reduce)': '0s',
 61    },
 62  
 63    Label: {
 64      preset: 'combo-label',
 65      color: { '': '#text', disabled: '#text-disabled' },
 66    },
 67  
 68    Field: {
 69      display: 'flex',
 70      placeItems: 'center',
 71      gap: '0.5x',
 72      height: { '': '5x', 'size=small': '4x' },
 73      padding: {
 74        '': '1.5x left, 0.5x right',
 75        'size=small': '1.25x left, 0.5x right',
 76      },
 77      radius: { '': '1x', 'size=small': '1r' },
 78      fill: { '': '#field', disabled: '#field-disabled' },
 79      border: {
 80        '': '1bw solid #border',
 81        '@own(hovered)': '1bw solid #border-strong',
 82        '@own(focus-within)': '1bw solid #accent',
 83        invalid: '1bw solid #danger',
 84        disabled: '1bw solid #border',
 85      },
 86      outline: {
 87        '': 'none',
 88        '@own(focus-within)': '2bw solid #focus',
 89        'invalid & @own(focus-within)': '2bw solid #danger-focus',
 90        disabled: 'none',
 91      },
 92      transition: 'border, outline ease-out',
 93    },
 94  
 95    Input: {
 96      flexGrow: 1,
 97      width: 'min 0',
 98      height: '100%',
 99      padding: 0,
100      preset: 'combo-text',
101      fill: '#clear',
102      border: 'none',
103      outline: 'none',
104      color: { '': '#text', disabled: '#text-disabled' },
105    },
106  
107    // The placeholder is the input's pseudo-element, so it is a tag selector.
108    Placeholder: {
109      $: 'input::placeholder',
110      color: { '': '#text-soft', disabled: '#text-disabled' },
111    },
112  
113    Button: {
114      display: 'flex',
115      placeItems: 'center',
116      flexShrink: 0,
117      width: { '': '4x', 'size=small': '3x' },
118      height: { '': '4x', 'size=small': '3x' },
119      radius: { '': '1r', 'size=small': '0.5x' },
120      fill: {
121        '': '#clear',
122        '@own(hovered)': '#hover',
123        '@own(pressed)': '#pressed',
124        disabled: '#clear',
125      },
126      transition: 'fill ease-out',
127    },
128  
129    Icon: {
130      color: { '': '#text-soft', disabled: '#text-disabled' },
131      rotate: { '': '0deg', open: '180deg' },
132      transition: 'rotate ease-out',
133    },
134  
135    Description: {
136      preset: 'combo-caption',
137      color: '#text-soft',
138    },
139  
140    Error: {
141      preset: 'combo-caption',
142      color: '#danger-text',
143    },
144  });
145  
146  /**
147   * The styles of the popover, which renders in a portal, outside the root. Its
148   * states are its own: `size=small`, `placement=top`, `entering` and `exiting`.
149   * Each option, its checkmark and its label have their own `@own(...)` states.
150   */
151  export const comboBoxPopoverStyles = tastyStatic({
152    '$transition': {
153      '': '150ms',
154      exiting: '100ms',
155      '@media(prefers-reduced-motion: reduce)': '0s',
156    },
157    width: '$trigger-width',
158    overflow: 'auto',
159    padding: '0.5x',
160    fill: '#popover',
161    border: '1bw solid #border',
162    radius: { '': '1cr', 'size=small': '1x' },
163    shadow: '0 1x 3x #shadow',
164    opacity: { '': 1, 'entering | exiting': 0 },
165    translate: {
166      '': '0 0',
167      'entering | exiting': '0 -0.5x',
168      'placement=top & entering': '0 0.5x',
169      'placement=top & exiting': '0 0.5x',
170    },
171    transition: {
172      '': 'opacity, translate ease-out',
173      exiting: 'opacity, translate ease-in',
174    },
175  
176    Listbox: {
177      display: 'flex',
178      flow: 'column',
179      outline: 'none',
180    },
181  
182    Option: {
183      display: 'flex',
184      placeItems: 'center',
185      gap: '1x',
186      padding: '1x',
187      height: { '': '4x', 'size=small': '3.5x' },
188      radius: { '': '1r', 'size=small': '0.5x' },
189      fill: {
190        '': '#clear',
191        '@own(focused | hovered)': '#hover',
192        '@own(disabled)': '#clear',
193      },
194    },
195  
196    Check: {
197      flexShrink: 0,
198      color: '#accent',
199      opacity: {
200        '': 0,
201        '@own(selected)': 1,
202        '@own(disabled)': 0,
203      },
204    },
205  
206    OptionLabel: {
207      flexGrow: 1,
208      preset: {
209        '': 'combo-text',
210        '@own(selected)': 'combo-text / strong',
211      },
212      color: {
213        '': '#text',
214        '@own(disabled)': '#text-disabled',
215      },
216    },
217  });
218  
219  /**
220   * A ComboBox built on React Aria Components, styled with Tasty at build time.
221   *
222   * Every part carries a `data-part` attribute, and the root and the popover a
223   * `data-size` attribute. Keep the `data-part` attributes on the same elements.
224   * Each sub-element also carries a `data-element` attribute, which the styles
225   * select.
226   */
227  export function ComboBox({
228    items,
229    label,
230    placeholder,
231    description,
232    errorMessage,
233    size = 'medium',
234    rootStyles = comboBoxStyles,
235    popoverStyles = comboBoxPopoverStyles,
236    ...props
237  }: ComboBoxProps) {
238    return (
239      <AriaComboBox
240        {...props}
241        items={items}
242        className={rootStyles.className}
243        data-part="root"
244        data-size={size}
245      >
246        <Label data-part="label" data-element="Label">
247          {label}
248        </Label>
249        <Group data-part="field" data-element="Field">
250          <Input
251            data-part="input"
252            data-element="Input"
253            placeholder={placeholder}
254          />
255          <Button data-part="button" data-element="Button">
256            <ChevronIcon data-part="icon" data-element="Icon" />
257          </Button>
258        </Group>
259        {description && (
260          <Text
261            slot="description"
262            data-part="description"
263            data-element="Description"
264          >
265            {description}
266          </Text>
267        )}
268        {errorMessage && (
269          <FieldError data-part="error" data-element="Error">
270            {errorMessage}
271          </FieldError>
272        )}
273        <Popover
274          data-part="popover"
275          data-size={size}
276          offset={4}
277          maxHeight={280}
278          className={popoverStyles.className}
279        >
280          <ListBox data-part="listbox" data-element="Listbox">
281            {(item: ComboBoxItem) => (
282              <ListBoxItem
283                id={item.id}
284                textValue={item.name}
285                data-part="option"
286                data-element="Option"
287              >
288                {({ isSelected, isDisabled }) => (
289                  <>
290                    <CheckIcon
291                      data-part="check"
292                      data-element="Check"
293                      data-selected={isSelected || undefined}
294                      data-disabled={isDisabled || undefined}
295                    />
296                    <span
297                      data-part="option-label"
298                      data-element="OptionLabel"
299                      data-selected={isSelected || undefined}
300                      data-disabled={isDisabled || undefined}
301                    >
302                      {item.name}
303                    </span>
304                  </>
305                )}
306              </ListBoxItem>
307            )}
308          </ListBox>
309        </Popover>
310      </AriaComboBox>
311    );
312  }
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
11    },
12    tokens: colorTokens,
13    // The ComboBox's type sizes (`src/ComboBox.tsx`).
14    presets: {
15      'combo-label': {
16        fontSize: '12px',
17        lineHeight: '16px',
18        fontWeight: '600',
19        boldFontWeight: '600',
20      },
21      'combo-text': {
22        fontSize: '14px',
23        lineHeight: '20px',
24        fontWeight: '400',
25        boldFontWeight: '600',
26      },
27      'combo-caption': {
28        fontSize: '12px',
29        lineHeight: '16px',
30        fontWeight: '400',
31        boldFontWeight: '600',
32      },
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
11    tokens: Object.keys(colorTokens),
12    states: ['@dark', '@high-contrast'],
13    presets: ['combo-label', 'combo-text', 'combo-caption'],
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
 
@@ -29,13 +31,198 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /**
+   * The styles of the root and of its parts: the label, the field, the input,
+   * the button, the icon, the description and the error. Extend
+   * `comboBoxStyles` with `tastyStatic(comboBoxStyles, {...})`.
+   */
+  rootStyles?: StaticStyle;
+  /**
+   * The styles of the popover and of the list in it: the listbox, the options,
+   * the checkmarks and the option labels. Extend `comboBoxPopoverStyles` with
+   * `tastyStatic(comboBoxPopoverStyles, {...})`.
+   */
+  popoverStyles?: StaticStyle;
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * The styles of the ComboBox root. Each part is a sub-element, named by its
+ * `data-element` attribute. The states are the root's: `disabled`, `invalid`,
+ * `open` and `size=small`. A part's own state is `@own(...)`.
+ */
+export const comboBoxStyles = tastyStatic({
+  display: 'flex',
+  flow: 'column',
+  gap: '0.75x',
+  width: '30x',
+  '$transition': {
+    '': '150ms',
+    '@media(prefers-reduced-motion: reduce)': '0s',
+  },
+
+  Label: {
+    preset: 'combo-label',
+    color: { '': '#text', disabled: '#text-disabled' },
+  },
+
+  Field: {
+    display: 'flex',
+    placeItems: 'center',
+    gap: '0.5x',
+    height: { '': '5x', 'size=small': '4x' },
+    padding: {
+      '': '1.5x left, 0.5x right',
+      'size=small': '1.25x left, 0.5x right',
+    },
+    radius: { '': '1x', 'size=small': '1r' },
+    fill: { '': '#field', disabled: '#field-disabled' },
+    border: {
+      '': '1bw solid #border',
+      '@own(hovered)': '1bw solid #border-strong',
+      '@own(focus-within)': '1bw solid #accent',
+      invalid: '1bw solid #danger',
+      disabled: '1bw solid #border',
+    },
+    outline: {
+      '': 'none',
+      '@own(focus-within)': '2bw solid #focus',
+      'invalid & @own(focus-within)': '2bw solid #danger-focus',
+      disabled: 'none',
+    },
+    transition: 'border, outline ease-out',
+  },
+
+  Input: {
+    flexGrow: 1,
+    width: 'min 0',
+    height: '100%',
+    padding: 0,
+    preset: 'combo-text',
+    fill: '#clear',
+    border: 'none',
+    outline: 'none',
+    color: { '': '#text', disabled: '#text-disabled' },
+  },
+
+  // The placeholder is the input's pseudo-element, so it is a tag selector.
+  Placeholder: {
+    $: 'input::placeholder',
+    color: { '': '#text-soft', disabled: '#text-disabled' },
+  },
+
+  Button: {
+    display: 'flex',
+    placeItems: 'center',
+    flexShrink: 0,
+    width: { '': '4x', 'size=small': '3x' },
+    height: { '': '4x', 'size=small': '3x' },
+    radius: { '': '1r', 'size=small': '0.5x' },
+    fill: {
+      '': '#clear',
+      '@own(hovered)': '#hover',
+      '@own(pressed)': '#pressed',
+      disabled: '#clear',
+    },
+    transition: 'fill ease-out',
+  },
+
+  Icon: {
+    color: { '': '#text-soft', disabled: '#text-disabled' },
+    rotate: { '': '0deg', open: '180deg' },
+    transition: 'rotate ease-out',
+  },
+
+  Description: {
+    preset: 'combo-caption',
+    color: '#text-soft',
+  },
+
+  Error: {
+    preset: 'combo-caption',
+    color: '#danger-text',
+  },
+});
+
+/**
+ * The styles of the popover, which renders in a portal, outside the root. Its
+ * states are its own: `size=small`, `placement=top`, `entering` and `exiting`.
+ * Each option, its checkmark and its label have their own `@own(...)` states.
+ */
+export const comboBoxPopoverStyles = tastyStatic({
+  '$transition': {
+    '': '150ms',
+    exiting: '100ms',
+    '@media(prefers-reduced-motion: reduce)': '0s',
+  },
+  width: '$trigger-width',
+  overflow: 'auto',
+  padding: '0.5x',
+  fill: '#popover',
+  border: '1bw solid #border',
+  radius: { '': '1cr', 'size=small': '1x' },
+  shadow: '0 1x 3x #shadow',
+  opacity: { '': 1, 'entering | exiting': 0 },
+  translate: {
+    '': '0 0',
+    'entering | exiting': '0 -0.5x',
+    'placement=top & entering': '0 0.5x',
+    'placement=top & exiting': '0 0.5x',
+  },
+  transition: {
+    '': 'opacity, translate ease-out',
+    exiting: 'opacity, translate ease-in',
+  },
+
+  Listbox: {
+    display: 'flex',
+    flow: 'column',
+    outline: 'none',
+  },
+
+  Option: {
+    display: 'flex',
+    placeItems: 'center',
+    gap: '1x',
+    padding: '1x',
+    height: { '': '4x', 'size=small': '3.5x' },
+    radius: { '': '1r', 'size=small': '0.5x' },
+    fill: {
+      '': '#clear',
+      '@own(focused | hovered)': '#hover',
+      '@own(disabled)': '#clear',
+    },
+  },
+
+  Check: {
+    flexShrink: 0,
+    color: '#accent',
+    opacity: {
+      '': 0,
+      '@own(selected)': 1,
+      '@own(disabled)': 0,
+    },
+  },
+
+  OptionLabel: {
+    flexGrow: 1,
+    preset: {
+      '': 'combo-text',
+      '@own(selected)': 'combo-text / strong',
+    },
+    color: {
+      '': '#text',
+      '@own(disabled)': '#text-disabled',
+    },
+  },
+});
+
+/**
+ * A ComboBox built on React Aria Components, styled with Tasty at build time.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
  * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * Each sub-element also carries a `data-element` attribute, which the styles
+ * select.
  */
 export function ComboBox({
   items,
@@ -44,31 +231,78 @@
   description,
   errorMessage,
   size = 'medium',
+  rootStyles = comboBoxStyles,
+  popoverStyles = comboBoxPopoverStyles,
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
+      className={rootStyles.className}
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
+        offset={4}
+        maxHeight={280}
+        className={popoverStyles.className}
+      >
+        <ListBox data-part="listbox" data-element="Listbox">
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
+              {({ isSelected, isDisabled }) => (
+                <>
+                  <CheckIcon
+                    data-part="check"
+                    data-element="Check"
+                    data-selected={isSelected || undefined}
+                    data-disabled={isDisabled || undefined}
+                  />
+                  <span
+                    data-part="option-label"
+                    data-element="OptionLabel"
+                    data-selected={isSelected || undefined}
+                    data-disabled={isDisabled || undefined}
+                  >
+                    {item.name}
+                  </span>
+                </>
+              )}
             </ListBoxItem>
           )}
         </ListBox>
```

```diff
--- a/tasty-zero.config.ts
+++ b/tasty-zero.config.ts
@@ -10,4 +10,25 @@
     '@high-contrast': '@media(prefers-contrast: more)',
   },
   tokens: colorTokens,
+  // The ComboBox's type sizes (`src/ComboBox.tsx`).
+  presets: {
+    'combo-label': {
+      fontSize: '12px',
+      lineHeight: '16px',
+      fontWeight: '600',
+      boldFontWeight: '600',
+    },
+    'combo-text': {
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+    'combo-caption': {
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
+  presets: ['combo-label', 'combo-text', 'combo-caption'],
 } satisfies TastyExtensionConfig & TastyValidationConfig;
```
