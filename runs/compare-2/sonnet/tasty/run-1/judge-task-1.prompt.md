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
The ComboBox in `src/ComboBox.tsx` is now styled with Tasty to match `SPEC.md`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `tasty-lint:check` all pass, and `pnpm screenshot` ran.

I looked at the page and open-list screenshots. The sizes, the invalid and disabled looks, the checkmark, the rotated chevron and the popover all look right. I didn't open the `many-items`, flip-above or reduced-motion cases, so I haven't checked list scrolling, the opening and closing animation, or the placement-top slide.

I also edited `src/tasty-setup.ts` and `tasty.config.ts`. They now define:
- the `body` and `caption` text presets
- a `@reduced-motion` state
- the `$transition` (150ms) and `$exit-transition` (100ms) tokens, both set to 0s under reduced motion

`tasty:config-sync` reports them in sync.

**How to customize it**

Every customization goes through Tasty's own props, with no edits to `src/ComboBox.tsx`. Each `*Styles` prop is a Tasty `Styles` object, and a state map without a `''` key merges into the default states instead of replacing them.

- **Root:** `styles`. It includes the `Label`, `Description` and `Error` sub-elements, for example `styles={{ width: '40x', Label: { color: '#brand' } }}`.
- **Parts that are their own components:** `fieldStyles`, `inputStyles`, `buttonStyles`, `popoverStyles`, `listboxStyles` and `optionStyles`.
- **Sub-elements of those parts:**
  - `Placeholder` in `inputStyles`
  - `Icon` in `buttonStyles`
  - `Check` and `OptionLabel` in `optionStyles`
- **One state of a part:** for example `fieldStyles={{ border: { hovered: '1bw #brand' } }}` changes only the hovered border.
- **Color tokens for one ComboBox:** `tokens={{ '#field': '#brand-soft' }}`. The popover gets the same tokens, so they reach it even though it renders in a portal.

Sizing and states are driven by `size`, React Aria's `data-*` states and the root's `data-open`, so no on/off look props were added. All `data-part` attributes are on the same elements as before. I also added `data-element` next to them so the sub-element keys match.

I removed `className` and `style` from `ComboBoxProps`, because Tasty owns them on its components.
```

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `src/ComboBox.tsx` (changed)

```tsx
  1  import {
  2    Button as AriaButton,
  3    ComboBox as AriaComboBox,
  4    FieldError,
  5    Group as AriaGroup,
  6    Input as AriaInput,
  7    Label,
  8    ListBox as AriaListBox,
  9    ListBoxItem as AriaListBoxItem,
 10    Popover as AriaPopover,
 11    Text,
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
 24  /** The root: a stack of label, field and description or error. */
 25  const Root = tasty({
 26    as: AriaComboBox<ComboBoxItem>,
 27    styles: {
 28      display: 'flex',
 29      flow: 'column',
 30      gap: '.75x',
 31      width: '30x',
 32      Label: {
 33        preset: 'caption / strong',
 34        color: { '': '#text', disabled: '#text-disabled' },
 35      },
 36      Description: { preset: 'caption', color: '#text-soft' },
 37      Error: { preset: 'caption', color: '#danger-text' },
 38    },
 39  });
 40  
 41  /** The box that holds the input and the button. */
 42  const Field = tasty({
 43    as: AriaGroup,
 44    modProps: { size: ['small', 'medium'] as const },
 45    styles: {
 46      display: 'flex',
 47      flow: 'row',
 48      placeItems: 'center',
 49      gap: '.5x',
 50      height: { '': '5x', 'size=small': '4x' },
 51      radius: { '': '1x', 'size=small': '.75x' },
 52      padding: {
 53        '': '1.5x left, .5x right',
 54        'size=small': '1.25x left, .5x right',
 55      },
 56      fill: { '': '#field', disabled: '#field-disabled' },
 57      border: {
 58        '': '1bw #border',
 59        hovered: '1bw #border-strong',
 60        'focus-within': '1bw #accent',
 61        invalid: '1bw #danger',
 62        disabled: '1bw #border',
 63      },
 64      outline: {
 65        '': '.25x #clear / 0',
 66        'focus-within': '.25x #focus / 0',
 67        'invalid & focus-within': '.25x #danger-focus / 0',
 68        disabled: '.25x #clear / 0',
 69      },
 70      transition: 'border ease-out, outline ease-out',
 71    },
 72  });
 73  
 74  /** The text input. */
 75  const Input = tasty({
 76    as: AriaInput,
 77    styles: {
 78      flexGrow: 1,
 79      width: 0,
 80      preset: 'body',
 81      color: { '': '#text', disabled: '#text-disabled' },
 82      fill: '#clear',
 83      border: '0',
 84      outline: '0',
 85      padding: '0',
 86      Placeholder: {
 87        $: '&::placeholder',
 88        color: { '': '#text-soft', disabled: '#text-disabled' },
 89      },
 90    },
 91  });
 92  
 93  /** The button that opens the list. */
 94  const Button = tasty({
 95    as: AriaButton,
 96    modProps: { size: ['small', 'medium'] as const },
 97    styles: {
 98      display: 'grid',
 99      placeItems: 'center',
100      flexShrink: 0,
101      width: { '': '4x', 'size=small': '3x' },
102      height: { '': '4x', 'size=small': '3x' },
103      radius: { '': '1r', 'size=small': '.5x' },
104      border: '0',
105      padding: '0',
106      fill: {
107        '': '#clear',
108        hovered: '#hover',
109        pressed: '#pressed',
110        disabled: '#clear',
111      },
112      transition: 'fill ease-out',
113      Icon: {
114        display: 'block',
115        color: { '': '#text-soft', disabled: '#text-disabled' },
116        rotate: { '': '0deg', '[aria-expanded="true"]': '180deg' },
117        transition: 'rotate ease-out',
118      },
119    },
120  });
121  
122  /** The floating box with the list. It renders in a portal. */
123  const Popover = tasty({
124    as: AriaPopover,
125    modProps: { size: ['small', 'medium'] as const },
126    styles: {
127      display: 'flex',
128      flow: 'column',
129      width: '$trigger-width',
130      padding: '.5x',
131      radius: { '': '1cr', 'size=small': '1x' },
132      border: '1bw #border',
133      fill: '#popover',
134      shadow: '0 1x 3x #shadow',
135      opacity: { '': 1, 'entering | exiting': 0 },
136      translate: {
137        '': '0 0',
138        'entering | exiting': '0 -.5x',
139        'placement=top & (entering | exiting)': '0 .5x',
140      },
141      transition: {
142        '': 'opacity ease-out, translate ease-out',
143        exiting:
144          'opacity $exit-transition ease-in, translate $exit-transition ease-in',
145      },
146    },
147  });
148  
149  /** The list inside the popover. It scrolls when the options don't fit. */
150  const ListBox = tasty({
151    as: AriaListBox<ComboBoxItem>,
152    styles: {
153      display: 'flex',
154      flow: 'column',
155      overflow: 'auto',
156      height: 'min 0',
157      flexShrink: 1,
158      outline: '0',
159    },
160  });
161  
162  /** One row of the list. */
163  const Option = tasty({
164    as: AriaListBoxItem<ComboBoxItem>,
165    modProps: { size: ['small', 'medium'] as const },
166    styles: {
167      display: 'flex',
168      placeItems: 'center start',
169      flexShrink: 0,
170      gap: '1x',
171      padding: '0 1x',
172      height: { '': '4x', 'size=small': '3.5x' },
173      radius: { '': '1r', 'size=small': '.5x' },
174      cursor: { '': 'pointer', disabled: 'default' },
175      outline: '0',
176      fill: {
177        '': '#clear',
178        'hovered | focused': '#hover',
179        disabled: '#clear',
180      },
181      Check: {
182        display: 'block',
183        flexShrink: 0,
184        color: { '': '#accent', disabled: '#text-disabled' },
185        opacity: { '': 0, selected: 1, disabled: 0 },
186      },
187      OptionLabel: {
188        preset: { '': 'body', selected: 'body / strong' },
189        color: { '': '#text', disabled: '#text-disabled' },
190      },
191    },
192  });
193  
194  export interface ComboBoxProps extends Omit<
195    AriaComboBoxProps<ComboBoxItem>,
196    'children' | 'items' | 'className' | 'style'
197  > {
198    items: ComboBoxItem[];
199    label: string;
200    placeholder?: string;
201    description?: string;
202    errorMessage?: string;
203    size?: 'small' | 'medium';
204    /**
205     * Styles of the root. Its sub-elements `Label`, `Description` and `Error`
206     * are the label, the description and the error message.
207     */
208    styles?: Styles;
209    /** Styles of the field. */
210    fieldStyles?: Styles;
211    /** Styles of the input. Its sub-element `Placeholder` is the placeholder. */
212    inputStyles?: Styles;
213    /** Styles of the button. Its sub-element `Icon` is the chevron. */
214    buttonStyles?: Styles;
215    /** Styles of the popover. */
216    popoverStyles?: Styles;
217    /** Styles of the list. */
218    listboxStyles?: Styles;
219    /**
220     * Styles of an option. Its sub-elements `Check` and `OptionLabel` are the
221     * checkmark and the text.
222     */
223    optionStyles?: Styles;
224    /** Tokens (such as `'#field'`) for this ComboBox and its popover. */
225    tokens?: Tokens;
226  }
227  
228  /**
229   * A ComboBox built on React Aria Components, styled with Tasty.
230   *
231   * Every part carries a `data-part` attribute, and the root and the popover a
232   * `data-size` attribute. Keep the `data-part` attributes on the same elements.
233   */
234  export function ComboBox({
235    items,
236    label,
237    placeholder,
238    description,
239    errorMessage,
240    size = 'medium',
241    styles,
242    fieldStyles,
243    inputStyles,
244    buttonStyles,
245    popoverStyles,
246    listboxStyles,
247    optionStyles,
248    tokens,
249    ...props
250  }: ComboBoxProps) {
251    return (
252      <Root
253        {...props}
254        items={items}
255        styles={styles}
256        tokens={tokens}
257        data-part="root"
258        data-size={size}
259      >
260        <Label data-part="label" data-element="Label">
261          {label}
262        </Label>
263        <Field data-part="field" size={size} styles={fieldStyles}>
264          <Input
265            data-part="input"
266            placeholder={placeholder}
267            styles={inputStyles}
268          />
269          <Button data-part="button" size={size} styles={buttonStyles}>
270            <ChevronIcon data-part="icon" data-element="Icon" />
271          </Button>
272        </Field>
273        {description && (
274          <Text
275            slot="description"
276            data-part="description"
277            data-element="Description"
278          >
279            {description}
280          </Text>
281        )}
282        {errorMessage && (
283          <FieldError data-part="error" data-element="Error">
284            {errorMessage}
285          </FieldError>
286        )}
287        <Popover
288          data-part="popover"
289          size={size}
290          offset={4}
291          maxHeight={280}
292          styles={popoverStyles}
293          tokens={tokens}
294        >
295          <ListBox data-part="listbox" styles={listboxStyles}>
296            {(item: ComboBoxItem) => (
297              <Option
298                id={item.id}
299                textValue={item.name}
300                size={size}
301                data-part="option"
302                styles={optionStyles}
303              >
304                <CheckIcon data-part="check" data-element="Check" />
305                <span data-part="option-label" data-element="OptionLabel">
306                  {item.name}
307                </span>
308              </Option>
309            )}
310          </ListBox>
311        </Popover>
312      </Root>
313    );
314  }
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
35      $transition: { '': '150ms', '@reduced-motion': '0s' },
36      '$exit-transition': { '': '100ms', '@reduced-motion': '0s' },
37    },
38  });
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
10    tokens: [...Object.keys(colorTokens), '$exit-transition'],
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
   FieldError,
-  Group,
-  Input,
+  Group as AriaGroup,
+  Input as AriaInput,
   Label,
-  ListBox,
-  ListBoxItem,
-  Popover,
+  ListBox as AriaListBox,
+  ListBoxItem as AriaListBoxItem,
+  Popover as AriaPopover,
   Text,
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
+import { tasty } from '@tenphi/tasty';
+import type { Styles, Tokens } from '@tenphi/tasty';
 
 import { CheckIcon, ChevronIcon } from './icons';
 
@@ -19,9 +21,179 @@
   name: string;
 }
 
+/** The root: a stack of label, field and description or error. */
+const Root = tasty({
+  as: AriaComboBox<ComboBoxItem>,
+  styles: {
+    display: 'flex',
+    flow: 'column',
+    gap: '.75x',
+    width: '30x',
+    Label: {
+      preset: 'caption / strong',
+      color: { '': '#text', disabled: '#text-disabled' },
+    },
+    Description: { preset: 'caption', color: '#text-soft' },
+    Error: { preset: 'caption', color: '#danger-text' },
+  },
+});
+
+/** The box that holds the input and the button. */
+const Field = tasty({
+  as: AriaGroup,
+  modProps: { size: ['small', 'medium'] as const },
+  styles: {
+    display: 'flex',
+    flow: 'row',
+    placeItems: 'center',
+    gap: '.5x',
+    height: { '': '5x', 'size=small': '4x' },
+    radius: { '': '1x', 'size=small': '.75x' },
+    padding: {
+      '': '1.5x left, .5x right',
+      'size=small': '1.25x left, .5x right',
+    },
+    fill: { '': '#field', disabled: '#field-disabled' },
+    border: {
+      '': '1bw #border',
+      hovered: '1bw #border-strong',
+      'focus-within': '1bw #accent',
+      invalid: '1bw #danger',
+      disabled: '1bw #border',
+    },
+    outline: {
+      '': '.25x #clear / 0',
+      'focus-within': '.25x #focus / 0',
+      'invalid & focus-within': '.25x #danger-focus / 0',
+      disabled: '.25x #clear / 0',
+    },
+    transition: 'border ease-out, outline ease-out',
+  },
+});
+
+/** The text input. */
+const Input = tasty({
+  as: AriaInput,
+  styles: {
+    flexGrow: 1,
+    width: 0,
+    preset: 'body',
+    color: { '': '#text', disabled: '#text-disabled' },
+    fill: '#clear',
+    border: '0',
+    outline: '0',
+    padding: '0',
+    Placeholder: {
+      $: '&::placeholder',
+      color: { '': '#text-soft', disabled: '#text-disabled' },
+    },
+  },
+});
+
+/** The button that opens the list. */
+const Button = tasty({
+  as: AriaButton,
+  modProps: { size: ['small', 'medium'] as const },
+  styles: {
+    display: 'grid',
+    placeItems: 'center',
+    flexShrink: 0,
+    width: { '': '4x', 'size=small': '3x' },
+    height: { '': '4x', 'size=small': '3x' },
+    radius: { '': '1r', 'size=small': '.5x' },
+    border: '0',
+    padding: '0',
+    fill: {
+      '': '#clear',
+      hovered: '#hover',
+      pressed: '#pressed',
+      disabled: '#clear',
+    },
+    transition: 'fill ease-out',
+    Icon: {
+      display: 'block',
+      color: { '': '#text-soft', disabled: '#text-disabled' },
+      rotate: { '': '0deg', '[aria-expanded="true"]': '180deg' },
+      transition: 'rotate ease-out',
+    },
+  },
+});
+
+/** The floating box with the list. It renders in a portal. */
+const Popover = tasty({
+  as: AriaPopover,
+  modProps: { size: ['small', 'medium'] as const },
+  styles: {
+    display: 'flex',
+    flow: 'column',
+    width: '$trigger-width',
+    padding: '.5x',
+    radius: { '': '1cr', 'size=small': '1x' },
+    border: '1bw #border',
+    fill: '#popover',
+    shadow: '0 1x 3x #shadow',
+    opacity: { '': 1, 'entering | exiting': 0 },
+    translate: {
+      '': '0 0',
+      'entering | exiting': '0 -.5x',
+      'placement=top & (entering | exiting)': '0 .5x',
+    },
+    transition: {
+      '': 'opacity ease-out, translate ease-out',
+      exiting:
+        'opacity $exit-transition ease-in, translate $exit-transition ease-in',
+    },
+  },
+});
+
+/** The list inside the popover. It scrolls when the options don't fit. */
+const ListBox = tasty({
+  as: AriaListBox<ComboBoxItem>,
+  styles: {
+    display: 'flex',
+    flow: 'column',
+    overflow: 'auto',
+    height: 'min 0',
+    flexShrink: 1,
+    outline: '0',
+  },
+});
+
+/** One row of the list. */
+const Option = tasty({
+  as: AriaListBoxItem<ComboBoxItem>,
+  modProps: { size: ['small', 'medium'] as const },
+  styles: {
+    display: 'flex',
+    placeItems: 'center start',
+    flexShrink: 0,
+    gap: '1x',
+    padding: '0 1x',
+    height: { '': '4x', 'size=small': '3.5x' },
+    radius: { '': '1r', 'size=small': '.5x' },
+    cursor: { '': 'pointer', disabled: 'default' },
+    outline: '0',
+    fill: {
+      '': '#clear',
+      'hovered | focused': '#hover',
+      disabled: '#clear',
+    },
+    Check: {
+      display: 'block',
+      flexShrink: 0,
+      color: { '': '#accent', disabled: '#text-disabled' },
+      opacity: { '': 0, selected: 1, disabled: 0 },
+    },
+    OptionLabel: {
+      preset: { '': 'body', selected: 'body / strong' },
+      color: { '': '#text', disabled: '#text-disabled' },
+    },
+  },
+});
+
 export interface ComboBoxProps extends Omit<
   AriaComboBoxProps<ComboBoxItem>,
-  'children' | 'items'
+  'children' | 'items' | 'className' | 'style'
 > {
   items: ComboBoxItem[];
   label: string;
@@ -29,10 +201,32 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /**
+   * Styles of the root. Its sub-elements `Label`, `Description` and `Error`
+   * are the label, the description and the error message.
+   */
+  styles?: Styles;
+  /** Styles of the field. */
+  fieldStyles?: Styles;
+  /** Styles of the input. Its sub-element `Placeholder` is the placeholder. */
+  inputStyles?: Styles;
+  /** Styles of the button. Its sub-element `Icon` is the chevron. */
+  buttonStyles?: Styles;
+  /** Styles of the popover. */
+  popoverStyles?: Styles;
+  /** Styles of the list. */
+  listboxStyles?: Styles;
+  /**
+   * Styles of an option. Its sub-elements `Check` and `OptionLabel` are the
+   * checkmark and the text.
+   */
+  optionStyles?: Styles;
+  /** Tokens (such as `'#field'`) for this ComboBox and its popover. */
+  tokens?: Tokens;
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Tasty.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
  * `data-size` attribute. Keep the `data-part` attributes on the same elements.
@@ -44,35 +238,77 @@
   description,
   errorMessage,
   size = 'medium',
+  styles,
+  fieldStyles,
+  inputStyles,
+  buttonStyles,
+  popoverStyles,
+  listboxStyles,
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
+      data-part="root"
+      data-size={size}
+    >
+      <Label data-part="label" data-element="Label">
+        {label}
+      </Label>
+      <Field data-part="field" size={size} styles={fieldStyles}>
+        <Input
+          data-part="input"
+          placeholder={placeholder}
+          styles={inputStyles}
+        />
+        <Button data-part="button" size={size} styles={buttonStyles}>
+          <ChevronIcon data-part="icon" data-element="Icon" />
         </Button>
-      </Group>
+      </Field>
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
+        size={size}
+        offset={4}
+        maxHeight={280}
+        styles={popoverStyles}
+        tokens={tokens}
+      >
+        <ListBox data-part="listbox" styles={listboxStyles}>
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
-            </ListBoxItem>
+            <Option
+              id={item.id}
+              textValue={item.name}
+              size={size}
+              data-part="option"
+              styles={optionStyles}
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
@@ -8,6 +8,31 @@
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
+    $transition: { '': '150ms', '@reduced-motion': '0s' },
+    '$exit-transition': { '': '100ms', '@reduced-motion': '0s' },
   },
-  tokens: colorTokens,
 });
```

```diff
--- a/tasty.config.ts
+++ b/tasty.config.ts
@@ -7,6 +7,7 @@
 
 export default {
   setup: './src/tasty-setup.ts',
-  tokens: Object.keys(colorTokens),
-  states: ['@dark', '@high-contrast'],
+  tokens: [...Object.keys(colorTokens), '$exit-transition'],
+  states: ['@dark', '@high-contrast', '@reduced-motion'],
+  presets: ['default', 'body', 'caption'],
 } satisfies TastyExtensionConfig & TastyValidationConfig;
```
