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

```md
The ComboBox in `src/ComboBox.tsx` is now styled with Tasty to match `SPEC.md`. `pnpm typecheck`, `pnpm lint`, `pnpm build` and `tasty:config-sync` pass, and `pnpm screenshot` ran. I looked at `page.png` and `open.png`, and they match the spec at a glance. I did not measure pixel sizes, check the hover, focus-ring and open/close animations, or view `open-custom.png`.

**Two choices to check**
- **Button pressed state:** React Aria marks the button as pressed whenever the list is open. I used `:active` for the pressed background so an open list doesn't look pressed. This means keyboard presses don't show the pressed fill.
- **`src/tasty-setup.ts` and `tasty.config.ts`:** I changed both. I added the `@reduced-motion` state, the `body` and `caption` text presets, and a `$transition` of 150ms.

**How to customize it**
Every customization works without editing `src/ComboBox.tsx`. Wrap the component with `tasty(ComboBox, {...})`, or pass the props below directly to `<ComboBox>`.

| Prop | What it styles |
| --- | --- |
| `styles` | The root. Its sub-elements are `Label`, `Description` and `Error`. |
| `fieldStyles` | The field. |
| `inputStyles` | The input. |
| `buttonStyles` | The button. Its sub-element is `Icon`. |
| `popoverStyles` | The popover. |
| `listBoxStyles` | The list. |
| `optionStyles` | An option. Its sub-elements are `Check` and `OptionLabel`. |
| `tokens` | Color token values, such as `{ '#field': ... }`, for that one ComboBox and its popover. |

Styles you pass merge into the defaults. A state map without a `''` key changes only the states you list. For example, `fieldStyles={{ border: { hovered: '1bw #accent' } }}` changes only the hovered border.
```

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `src/ComboBox.tsx` (changed)

```tsx
  1  import {
  2    Button as AriaButton,
  3    ComboBox as AriaComboBox,
  4    FieldError as AriaFieldError,
  5    Group as AriaGroup,
  6    Input as AriaInput,
  7    Label as AriaLabel,
  8    ListBox as AriaListBox,
  9    ListBoxItem as AriaListBoxItem,
 10    Popover as AriaPopover,
 11    Text as AriaText,
 12  } from 'react-aria-components';
 13  import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 14  import { tasty } from '@tenphi/tasty';
 15  import type { Styles, Tokens } from '@tenphi/tasty';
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
 26    'children' | 'items' | 'className' | 'style'
 27  > {
 28    items: ComboBoxItem[];
 29    label: string;
 30    placeholder?: string;
 31    description?: string;
 32    errorMessage?: string;
 33    size?: 'small' | 'medium';
 34    /**
 35     * Styles of the root. The label, the description and the error are its
 36     * sub-elements: `Label`, `Description` and `Error`.
 37     */
 38    styles?: Styles;
 39    /** Styles of the field. */
 40    fieldStyles?: Styles;
 41    /** Styles of the input. */
 42    inputStyles?: Styles;
 43    /** Styles of the button. The icon is its sub-element: `Icon`. */
 44    buttonStyles?: Styles;
 45    /** Styles of the popover. */
 46    popoverStyles?: Styles;
 47    /** Styles of the list. */
 48    listBoxStyles?: Styles;
 49    /**
 50     * Styles of an option. The checkmark and the text are its sub-elements:
 51     * `Check` and `OptionLabel`.
 52     */
 53    optionStyles?: Styles;
 54    /** Tokens (such as `'#field'`) for this ComboBox and its popover. */
 55    tokens?: Tokens;
 56  }
 57  
 58  const Root = tasty({
 59    as: AriaComboBox<ComboBoxItem>,
 60    modProps: { size: ['small', 'medium'] as const },
 61    styles: {
 62      display: 'flex',
 63      flow: 'column',
 64      gap: '.75x',
 65      width: '30x',
 66  
 67      Label: {
 68        preset: 'caption / strong',
 69        color: { '': '#text', disabled: '#text-disabled' },
 70      },
 71      Description: { preset: 'caption', color: '#text-soft' },
 72      Error: { preset: 'caption', color: '#danger-text' },
 73    },
 74  });
 75  
 76  const Field = tasty({
 77    as: AriaGroup,
 78    modProps: { size: ['small', 'medium'] as const },
 79    styles: {
 80      display: 'flex',
 81      flow: 'row',
 82      placeItems: 'center',
 83      gap: '.5x',
 84      height: { '': '5x', 'size=small': '4x' },
 85      radius: { '': '1x', 'size=small': '1r' },
 86      padding: { '': '0 .5x 0 1.5x', 'size=small': '0 .5x 0 1.25x' },
 87      border: {
 88        '': '1bw #border',
 89        hovered: '1bw #border-strong',
 90        'focus-within': '1bw #accent',
 91        invalid: '1bw #danger',
 92        disabled: '1bw #border',
 93      },
 94      fill: { '': '#field', disabled: '#field-disabled' },
 95      outline: {
 96        '': '.25x #clear / 0',
 97        'focus-within': '.25x #focus / 0',
 98        'invalid & focus-within': '.25x #danger-focus / 0',
 99        disabled: '.25x #clear / 0',
100      },
101      transition: {
102        '': 'border ease-out, outline ease-out',
103        '@reduced-motion': 'none',
104      },
105    },
106  });
107  
108  const Input = tasty({
109    as: AriaInput,
110    styles: {
111      flexGrow: 1,
112      flexShrink: 1,
113      width: '0 auto initial',
114      padding: 0,
115      margin: 0,
116      border: 0,
117      outline: 0,
118      fill: '#clear',
119      preset: 'body',
120      color: { '': '#text', disabled: '#text-disabled' },
121      '&::placeholder': {
122        color: { '': '#text-soft', disabled: '#text-disabled' },
123      },
124    },
125  });
126  
127  const Button = tasty({
128    as: AriaButton,
129    modProps: { size: ['small', 'medium'] as const },
130    styles: {
131      display: 'flex',
132      placeContent: 'center',
133      placeItems: 'center',
134      flexShrink: 0,
135      width: { '': '4x', 'size=small': '3x' },
136      height: { '': '4x', 'size=small': '3x' },
137      padding: 0,
138      border: 0,
139      radius: { '': '1r', 'size=small': '.5x' },
140      fill: {
141        '': '#clear',
142        hovered: '#hover',
143        ':active': '#pressed',
144        disabled: '#clear',
145      },
146      transition: {
147        '': 'fill ease-out',
148        '@reduced-motion': 'none',
149      },
150      Icon: {
151        display: 'block',
152        color: { '': '#text-soft', disabled: '#text-disabled' },
153        rotate: { '': '0deg', '[aria-expanded="true"]': '180deg' },
154        transition: {
155          '': 'rotate ease-out',
156          '@reduced-motion': 'none',
157        },
158      },
159    },
160  });
161  
162  const Popover = tasty({
163    as: AriaPopover,
164    modProps: { size: ['small', 'medium'] as const },
165    styles: {
166      display: 'flex',
167      flow: 'column',
168      width: '$trigger-width',
169      padding: '.5x',
170      border: '1bw #border',
171      radius: { '': '1cr', 'size=small': '1x' },
172      fill: '#popover',
173      shadow: '0 1x 3x #shadow',
174      '$opacity-transition': { '': '150ms', exiting: '100ms' },
175      '$translate-transition': { '': '150ms', exiting: '100ms' },
176      opacity: { '': '1', 'entering | exiting': '0' },
177      translate: {
178        '': '0 0',
179        'entering | exiting': '0 -.5x',
180        'placement=top & (entering | exiting)': '0 .5x',
181      },
182      transition: {
183        '': 'opacity ease-out, translate ease-out',
184        exiting: 'opacity ease-in, translate ease-in',
185        '@reduced-motion': 'none',
186      },
187    },
188  });
189  
190  const ListBox = tasty({
191    as: AriaListBox<ComboBoxItem>,
192    styles: {
193      display: 'block',
194      flexShrink: 1,
195      height: '0 auto initial',
196      overflow: 'auto',
197      outline: 0,
198    },
199  });
200  
201  const Option = tasty({
202    as: AriaListBoxItem<ComboBoxItem>,
203    modProps: { size: ['small', 'medium'] as const },
204    styles: {
205      display: 'flex',
206      flow: 'row',
207      placeItems: 'center',
208      gap: '1x',
209      padding: '0 1x',
210      height: { '': '4x', 'size=small': '3.5x' },
211      radius: { '': '1r', 'size=small': '.5x' },
212      cursor: 'default',
213      outline: 0,
214      fill: {
215        '': '#clear',
216        'hovered | focused': '#hover',
217        disabled: '#clear',
218      },
219      Check: {
220        flexShrink: 0,
221        color: '#accent',
222        opacity: { '': '0', selected: '1', disabled: '0' },
223      },
224      OptionLabel: {
225        preset: { '': 'body', selected: 'body / strong' },
226        color: { '': '#text', disabled: '#text-disabled' },
227      },
228    },
229  });
230  
231  /**
232   * A ComboBox built on React Aria Components, styled with Tasty.
233   *
234   * Every part carries a `data-part` attribute, and the root and the popover a
235   * `data-size` attribute.
236   *
237   * Customize it like any Tasty component, from outside:
238   *
239   * - `styles` restyles the root, with `Label`, `Description` and `Error`
240   *   sub-elements;
241   * - `fieldStyles`, `inputStyles`, `buttonStyles` (with `Icon`),
242   *   `popoverStyles`, `listBoxStyles` and `optionStyles` (with `Check` and
243   *   `OptionLabel`) restyle the other parts;
244   * - `tokens` sets color tokens such as `'#field'` for this ComboBox and its
245   *   popover.
246   *
247   * They merge into the defaults, so a state map without `''` changes only its
248   * states: `tasty(ComboBox, { fieldStyles: { border: { hovered: '1bw #accent' } } })`.
249   */
250  export function ComboBox({
251    items,
252    label,
253    placeholder,
254    description,
255    errorMessage,
256    size = 'medium',
257    styles,
258    fieldStyles,
259    inputStyles,
260    buttonStyles,
261    popoverStyles,
262    listBoxStyles,
263    optionStyles,
264    tokens,
265    ...props
266  }: ComboBoxProps) {
267    return (
268      <Root
269        {...props}
270        items={items}
271        styles={styles}
272        tokens={tokens}
273        size={size}
274        data-part="root"
275        data-size={size}
276      >
277        <AriaLabel data-part="label" data-element="Label">
278          {label}
279        </AriaLabel>
280        <Field styles={fieldStyles} tokens={tokens} size={size} data-part="field">
281          <Input
282            styles={inputStyles}
283            data-part="input"
284            placeholder={placeholder}
285          />
286          <Button
287            styles={buttonStyles}
288            tokens={tokens}
289            size={size}
290            data-part="button"
291          >
292            <ChevronIcon data-part="icon" data-element="Icon" />
293          </Button>
294        </Field>
295        {description && (
296          <AriaText
297            slot="description"
298            data-part="description"
299            data-element="Description"
300          >
301            {description}
302          </AriaText>
303        )}
304        {errorMessage && (
305          <AriaFieldError data-part="error" data-element="Error">
306            {errorMessage}
307          </AriaFieldError>
308        )}
309        <Popover
310          styles={popoverStyles}
311          tokens={tokens}
312          size={size}
313          data-part="popover"
314          data-size={size}
315          offset={4}
316          maxHeight={280}
317        >
318          <ListBox styles={listBoxStyles} data-part="listbox">
319            {(item: ComboBoxItem) => (
320              <Option
321                styles={optionStyles}
322                size={size}
323                id={item.id}
324                textValue={item.name}
325                data-part="option"
326              >
327                <CheckIcon data-part="check" data-element="Check" />
328                <span data-part="option-label" data-element="OptionLabel">
329                  {item.name}
330                </span>
331              </Option>
332            )}
333          </ListBox>
334        </Popover>
335      </Root>
336    );
337  }
```

### `src/tasty-setup.ts` (changed)

```ts
 1  // The app's Tasty config. `src/main.tsx` imports it before anything renders,
 2  // and Tasty's tools load it through `setup` in `tasty.config.ts`.
 3  import { configure } from '@tenphi/tasty';
 4  
 5  import { colorTokens } from './tokens.tasty';
 6  
 7  configure({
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
20      body: {
21        fontSize: '14px',
22        lineHeight: '20px',
23        fontWeight: '400',
24        boldFontWeight: '600',
25      },
26      caption: {
27        fontSize: '12px',
28        lineHeight: '16px',
29        fontWeight: '400',
30        boldFontWeight: '600',
31      },
32    },
33    tokens: {
34      ...colorTokens,
35      $transition: '150ms',
36    },
37  });
```

### `tasty.config.ts` (changed)

```ts
 1  // The names the app's Tasty config defines, for the ESLint plugin and the
 2  // editor. `setup` is the module that calls configure(): Tasty's tools load it.
 3  import type { TastyValidationConfig } from '@tenphi/eslint-plugin-tasty';
 4  import type { TastyExtensionConfig } from '@tenphi/tasty';
 5  
 6  import { colorTokens } from './src/tokens.tasty';
 7  
 8  export default {
 9    setup: './src/tasty-setup.ts',
10    tokens: Object.keys(colorTokens),
11    states: ['@dark', '@high-contrast', '@reduced-motion'],
12    presets: ['default', 'body', 'caption'],
13  } satisfies TastyExtensionConfig & TastyValidationConfig;
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -1,16 +1,18 @@
 import {
-  Button,
+  Button as AriaButton,
   ComboBox as AriaComboBox,
-  FieldError,
-  Group,
-  Input,
-  Label,
-  ListBox,
-  ListBoxItem,
-  Popover,
-  Text,
+  FieldError as AriaFieldError,
+  Group as AriaGroup,
+  Input as AriaInput,
+  Label as AriaLabel,
+  ListBox as AriaListBox,
+  ListBoxItem as AriaListBoxItem,
+  Popover as AriaPopover,
+  Text as AriaText,
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
+import { tasty } from '@tenphi/tasty';
+import type { Styles, Tokens } from '@tenphi/tasty';
 
 import { CheckIcon, ChevronIcon } from './icons';
 
@@ -21,7 +23,7 @@
 
 export interface ComboBoxProps extends Omit<
   AriaComboBoxProps<ComboBoxItem>,
-  'children' | 'items'
+  'children' | 'items' | 'className' | 'style'
 > {
   items: ComboBoxItem[];
   label: string;
@@ -29,13 +31,221 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /**
+   * Styles of the root. The label, the description and the error are its
+   * sub-elements: `Label`, `Description` and `Error`.
+   */
+  styles?: Styles;
+  /** Styles of the field. */
+  fieldStyles?: Styles;
+  /** Styles of the input. */
+  inputStyles?: Styles;
+  /** Styles of the button. The icon is its sub-element: `Icon`. */
+  buttonStyles?: Styles;
+  /** Styles of the popover. */
+  popoverStyles?: Styles;
+  /** Styles of the list. */
+  listBoxStyles?: Styles;
+  /**
+   * Styles of an option. The checkmark and the text are its sub-elements:
+   * `Check` and `OptionLabel`.
+   */
+  optionStyles?: Styles;
+  /** Tokens (such as `'#field'`) for this ComboBox and its popover. */
+  tokens?: Tokens;
 }
 
+const Root = tasty({
+  as: AriaComboBox<ComboBoxItem>,
+  modProps: { size: ['small', 'medium'] as const },
+  styles: {
+    display: 'flex',
+    flow: 'column',
+    gap: '.75x',
+    width: '30x',
+
+    Label: {
+      preset: 'caption / strong',
+      color: { '': '#text', disabled: '#text-disabled' },
+    },
+    Description: { preset: 'caption', color: '#text-soft' },
+    Error: { preset: 'caption', color: '#danger-text' },
+  },
+});
+
+const Field = tasty({
+  as: AriaGroup,
+  modProps: { size: ['small', 'medium'] as const },
+  styles: {
+    display: 'flex',
+    flow: 'row',
+    placeItems: 'center',
+    gap: '.5x',
+    height: { '': '5x', 'size=small': '4x' },
+    radius: { '': '1x', 'size=small': '1r' },
+    padding: { '': '0 .5x 0 1.5x', 'size=small': '0 .5x 0 1.25x' },
+    border: {
+      '': '1bw #border',
+      hovered: '1bw #border-strong',
+      'focus-within': '1bw #accent',
+      invalid: '1bw #danger',
+      disabled: '1bw #border',
+    },
+    fill: { '': '#field', disabled: '#field-disabled' },
+    outline: {
+      '': '.25x #clear / 0',
+      'focus-within': '.25x #focus / 0',
+      'invalid & focus-within': '.25x #danger-focus / 0',
+      disabled: '.25x #clear / 0',
+    },
+    transition: {
+      '': 'border ease-out, outline ease-out',
+      '@reduced-motion': 'none',
+    },
+  },
+});
+
+const Input = tasty({
+  as: AriaInput,
+  styles: {
+    flexGrow: 1,
+    flexShrink: 1,
+    width: '0 auto initial',
+    padding: 0,
+    margin: 0,
+    border: 0,
+    outline: 0,
+    fill: '#clear',
+    preset: 'body',
+    color: { '': '#text', disabled: '#text-disabled' },
+    '&::placeholder': {
+      color: { '': '#text-soft', disabled: '#text-disabled' },
+    },
+  },
+});
+
+const Button = tasty({
+  as: AriaButton,
+  modProps: { size: ['small', 'medium'] as const },
+  styles: {
+    display: 'flex',
+    placeContent: 'center',
+    placeItems: 'center',
+    flexShrink: 0,
+    width: { '': '4x', 'size=small': '3x' },
+    height: { '': '4x', 'size=small': '3x' },
+    padding: 0,
+    border: 0,
+    radius: { '': '1r', 'size=small': '.5x' },
+    fill: {
+      '': '#clear',
+      hovered: '#hover',
+      ':active': '#pressed',
+      disabled: '#clear',
+    },
+    transition: {
+      '': 'fill ease-out',
+      '@reduced-motion': 'none',
+    },
+    Icon: {
+      display: 'block',
+      color: { '': '#text-soft', disabled: '#text-disabled' },
+      rotate: { '': '0deg', '[aria-expanded="true"]': '180deg' },
+      transition: {
+        '': 'rotate ease-out',
+        '@reduced-motion': 'none',
+      },
+    },
+  },
+});
+
+const Popover = tasty({
+  as: AriaPopover,
+  modProps: { size: ['small', 'medium'] as const },
+  styles: {
+    display: 'flex',
+    flow: 'column',
+    width: '$trigger-width',
+    padding: '.5x',
+    border: '1bw #border',
+    radius: { '': '1cr', 'size=small': '1x' },
+    fill: '#popover',
+    shadow: '0 1x 3x #shadow',
+    '$opacity-transition': { '': '150ms', exiting: '100ms' },
+    '$translate-transition': { '': '150ms', exiting: '100ms' },
+    opacity: { '': '1', 'entering | exiting': '0' },
+    translate: {
+      '': '0 0',
+      'entering | exiting': '0 -.5x',
+      'placement=top & (entering | exiting)': '0 .5x',
+    },
+    transition: {
+      '': 'opacity ease-out, translate ease-out',
+      exiting: 'opacity ease-in, translate ease-in',
+      '@reduced-motion': 'none',
+    },
+  },
+});
+
+const ListBox = tasty({
+  as: AriaListBox<ComboBoxItem>,
+  styles: {
+    display: 'block',
+    flexShrink: 1,
+    height: '0 auto initial',
+    overflow: 'auto',
+    outline: 0,
+  },
+});
+
+const Option = tasty({
+  as: AriaListBoxItem<ComboBoxItem>,
+  modProps: { size: ['small', 'medium'] as const },
+  styles: {
+    display: 'flex',
+    flow: 'row',
+    placeItems: 'center',
+    gap: '1x',
+    padding: '0 1x',
+    height: { '': '4x', 'size=small': '3.5x' },
+    radius: { '': '1r', 'size=small': '.5x' },
+    cursor: 'default',
+    outline: 0,
+    fill: {
+      '': '#clear',
+      'hovered | focused': '#hover',
+      disabled: '#clear',
+    },
+    Check: {
+      flexShrink: 0,
+      color: '#accent',
+      opacity: { '': '0', selected: '1', disabled: '0' },
+    },
+    OptionLabel: {
+      preset: { '': 'body', selected: 'body / strong' },
+      color: { '': '#text', disabled: '#text-disabled' },
+    },
+  },
+});
+
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Tasty.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * `data-size` attribute.
+ *
+ * Customize it like any Tasty component, from outside:
+ *
+ * - `styles` restyles the root, with `Label`, `Description` and `Error`
+ *   sub-elements;
+ * - `fieldStyles`, `inputStyles`, `buttonStyles` (with `Icon`),
+ *   `popoverStyles`, `listBoxStyles` and `optionStyles` (with `Check` and
+ *   `OptionLabel`) restyle the other parts;
+ * - `tokens` sets color tokens such as `'#field'` for this ComboBox and its
+ *   popover.
+ *
+ * They merge into the defaults, so a state map without `''` changes only its
+ * states: `tasty(ComboBox, { fieldStyles: { border: { hovered: '1bw #accent' } } })`.
  */
 export function ComboBox({
   items,
@@ -44,35 +254,84 @@
   description,
   errorMessage,
   size = 'medium',
+  styles,
+  fieldStyles,
+  inputStyles,
+  buttonStyles,
+  popoverStyles,
+  listBoxStyles,
+  optionStyles,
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
+    <Root
+      {...props}
+      items={items}
+      styles={styles}
+      tokens={tokens}
+      size={size}
+      data-part="root"
+      data-size={size}
+    >
+      <AriaLabel data-part="label" data-element="Label">
+        {label}
+      </AriaLabel>
+      <Field styles={fieldStyles} tokens={tokens} size={size} data-part="field">
+        <Input
+          styles={inputStyles}
+          data-part="input"
+          placeholder={placeholder}
+        />
+        <Button
+          styles={buttonStyles}
+          tokens={tokens}
+          size={size}
+          data-part="button"
+        >
+          <ChevronIcon data-part="icon" data-element="Icon" />
         </Button>
-      </Group>
+      </Field>
       {description && (
-        <Text slot="description" data-part="description">
+        <AriaText
+          slot="description"
+          data-part="description"
+          data-element="Description"
+        >
           {description}
-        </Text>
+        </AriaText>
       )}
       {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
+        <AriaFieldError data-part="error" data-element="Error">
+          {errorMessage}
+        </AriaFieldError>
       )}
-      <Popover data-part="popover" data-size={size} offset={4} maxHeight={280}>
-        <ListBox data-part="listbox">
+      <Popover
+        styles={popoverStyles}
+        tokens={tokens}
+        size={size}
+        data-part="popover"
+        data-size={size}
+        offset={4}
+        maxHeight={280}
+      >
+        <ListBox styles={listBoxStyles} data-part="listbox">
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
-            </ListBoxItem>
+            <Option
+              styles={optionStyles}
+              size={size}
+              id={item.id}
+              textValue={item.name}
+              data-part="option"
+            >
+              <CheckIcon data-part="check" data-element="Check" />
+              <span data-part="option-label" data-element="OptionLabel">
+                {item.name}
+              </span>
+            </Option>
           )}
         </ListBox>
       </Popover>
-    </AriaComboBox>
+    </Root>
   );
 }
```

```diff
--- a/src/tasty-setup.ts
+++ b/src/tasty-setup.ts
@@ -8,6 +8,30 @@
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
+    $transition: '150ms',
   },
-  tokens: colorTokens,
 });
```

```diff
--- a/tasty.config.ts
+++ b/tasty.config.ts
@@ -8,5 +8,6 @@
 export default {
   setup: './src/tasty-setup.ts',
   tokens: Object.keys(colorTokens),
-  states: ['@dark', '@high-contrast'],
+  states: ['@dark', '@high-contrast', '@reduced-motion'],
+  presets: ['default', 'body', 'caption'],
 } satisfies TastyExtensionConfig & TastyValidationConfig;
```
