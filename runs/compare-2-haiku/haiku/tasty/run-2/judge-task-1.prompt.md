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
The gallery screenshot matches what I intended. Each state renders: the default and small fields, the selected value, the red invalid field with its message, the grey disabled fields, and the flipped chevron on the open list. The popover lines up with the field width and shows the bold selected option with its checkmark.

I haven't verified the focus ring, the hover states or the motion by looking at them, and I haven't checked the customization route with a test file. The checks I ran were typecheck, lint, the Tasty lint, config sync and build, all passing.

## What changed

- **`src/tasty-setup.ts`**: added the 150ms/100ms motion tokens (0s under reduced motion), a `ring` unit (2px) for the focus ring, and three presets: `combo-label` (12/16/600), `combo-text` (14/20/400) and `combo-caption` (12/16/400).
- **`tasty.config.ts`**: lists the new tokens, unit and presets so the linter knows them.
- **`src/ComboBox.tsx`**: the component is now styled with Tasty. Every `data-part` is kept, and each part also gets a matching `data-element`. The `offset` and `maxHeight` are unchanged.

## How a user customizes the ComboBox

Without editing `ComboBox.tsx`, through `tasty(ComboBox, …)` or the same props on an instance:

- **`styles`**: the root. Its sub-elements are `Label`, `Input`, `Placeholder` (the input's placeholder), `Description` and `Error`.
- **`fieldStyles`**: the field, including per-state styles such as `border: { hovered: '1bw solid #accent' }`.
- **`buttonStyles`**: the button, with `Icon` for the chevron.
- **`popoverStyles`**: the popover, with `Listbox` for the list inside it.
- **`optionStyles`**: each option, with `Check` and `OptionLabel`.
- **`tokens`**: color token values for one ComboBox. It is also passed to the popover, which renders in a portal.

Example: `const DangerCombo = tasty(ComboBox, { fieldStyles: { border: { hovered: '1bw solid #danger' } }, tokens: { '#accent': '#brand' } })`.

## Not yet checked

- The 2px focus ring and the hover and pressed colors need a look in a browser.
- Dark mode, reduced motion and the opening and closing animations are unverified.
- The customization example above is untested.
- `src/App.tsx`, `CustomizedDemo.tsx`, `items.ts`, `icons.tsx`, `gallery.css` and the color tokens are untouched. I also left the generated `dist/` and `screenshots/` folders in place, and I didn't commit anything.
```

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `src/ComboBox.tsx` (changed)

```tsx
  1  import {
  2    Button as AriaButton,
  3    ComboBox as AriaComboBox,
  4    FieldError,
  5    Group,
  6    Input,
  7    Label,
  8    ListBox,
  9    ListBoxItem,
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
 35     * Styles of the root. Its sub-elements are `Label`, `Input`, `Placeholder`
 36     * (the input's placeholder), `Description` and `Error`.
 37     */
 38    styles?: Styles;
 39    /** Values of the color tokens, for this ComboBox and its popover. */
 40    tokens?: Tokens;
 41    /** Styles of the field: the box that holds the input and the button. */
 42    fieldStyles?: Styles;
 43    /** Styles of the button. Its sub-element is `Icon`, the chevron. */
 44    buttonStyles?: Styles;
 45    /** Styles of the popover. Its sub-element is `Listbox`. */
 46    popoverStyles?: Styles;
 47    /** Styles of each option. Its sub-elements are `Check` and `OptionLabel`. */
 48    optionStyles?: Styles;
 49  }
 50  
 51  // The root follows the states of the ComboBox. Its label, input, description
 52  // and error are sub-elements of it.
 53  const Root = tasty({
 54    as: AriaComboBox<ComboBoxItem>,
 55    styles: {
 56      display: 'flex',
 57      flow: 'column',
 58      gap: '.75x',
 59      width: '30x',
 60  
 61      Label: {
 62        preset: 'combo-label',
 63        color: { '': '#text', disabled: '#text-disabled' },
 64      },
 65      Input: {
 66        flexGrow: 1,
 67        width: '0',
 68        preset: 'combo-text',
 69        color: { '': '#text', disabled: '#text-disabled' },
 70        fill: 'inherit',
 71        border: 0,
 72        outline: 0,
 73        padding: 0,
 74      },
 75      Placeholder: {
 76        $: 'Input::placeholder',
 77        color: { '': '#text-soft', disabled: '#text-disabled' },
 78      },
 79      Description: { preset: 'combo-caption', color: '#text-soft' },
 80      Error: { preset: 'combo-caption', color: '#danger-text' },
 81    },
 82  });
 83  
 84  // The field has its own states, so it is a component of its own. Group
 85  // reports hover, focus within, invalid and disabled from the ComboBox.
 86  const Field = tasty({
 87    as: Group,
 88    styles: {
 89      display: 'flex',
 90      align: 'center',
 91      gap: '.5x',
 92      height: { '': '5x', 'size=small': '4x' },
 93      radius: { '': '1x', 'size=small': '1r' },
 94      padding: {
 95        '': '.5x right, 1.5x left',
 96        'size=small': '.5x right, 1.25x left',
 97      },
 98      fill: { '': '#field', disabled: '#field-disabled' },
 99      // The stronger state decides each column, so the later keys win.
100      border: {
101        '': '1bw solid #border',
102        hovered: '1bw solid #border-strong',
103        'focus-within': '1bw solid #accent',
104        invalid: '1bw solid #danger',
105        disabled: '1bw solid #border',
106      },
107      outline: {
108        '': 0,
109        'focus-within': '2ring solid #focus / 0',
110        'invalid & focus-within': '2ring solid #danger-focus / 0',
111      },
112      transition: 'border ease-out, outline ease-out',
113    },
114  });
115  
116  const Button = tasty({
117    as: AriaButton,
118    styles: {
119      display: 'flex',
120      align: 'center',
121      justify: 'center',
122      flexShrink: 0,
123      width: { '': '4x', 'size=small': '3x' },
124      height: { '': '4x', 'size=small': '3x' },
125      radius: { '': '1r', 'size=small': '.5x' },
126      border: 0,
127      // Transparent unless hovered or pressed. A disabled button stays transparent.
128      fill: {
129        '': '#hover.0',
130        hovered: '#hover',
131        pressed: '#pressed',
132        disabled: '#hover.0',
133      },
134      transition: 'fill ease-out',
135  
136      Icon: {
137        color: { '': '#text-soft', disabled: '#text-disabled' },
138        rotate: { '': '0deg', '[aria-expanded="true"]': '180deg' },
139        transition: 'rotate ease-out',
140      },
141    },
142  });
143  
144  // The popover renders in a portal, outside the root, so it takes the tokens
145  // too. It opens 4px from the field (`offset`), and scrolls past 280px.
146  const Popover = tasty({
147    as: AriaPopover,
148    styles: {
149      width: '$trigger-width',
150      padding: '.5x',
151      overflow: 'auto',
152      radius: { '': '1cr', 'size=small': '1x' },
153      fill: '#popover',
154      border: '1bw solid #border',
155      shadow: '0 1x 3x 0 #shadow',
156      opacity: { '': '1', 'entering | exiting': '0' },
157      // Opening slides down from 4px above. Above the field, it slides up.
158      translate: {
159        '': '0',
160        'entering | exiting': '0 -.5x',
161        'placement=top & entering': '0 .5x',
162        'placement=top & exiting': '0 .5x',
163      },
164      transition: {
165        '': 'opacity ease-out, translate ease-out',
166        exiting:
167          'opacity $popover-exit-transition ease-in, translate $popover-exit-transition ease-in',
168      },
169  
170      Listbox: {
171        outline: 0,
172      },
173    },
174  });
175  
176  // An option has its own states, so it is a component of its own.
177  const Option = tasty({
178    as: ListBoxItem<ComboBoxItem>,
179    styles: {
180      display: 'flex',
181      align: 'center',
182      gap: '1x',
183      padding: '1x left, 1x right',
184      height: { '': '4x', 'size=small': '3.5x' },
185      radius: { '': '1r', 'size=small': '.5x' },
186      // Transparent unless focused or hovered. A disabled option stays transparent.
187      fill: {
188        '': '#hover.0',
189        'hovered | focused': '#hover',
190        disabled: '#hover.0',
191      },
192  
193      Check: {
194        flexShrink: 0,
195        color: '#accent',
196        opacity: { '': '0', selected: '1', disabled: '0' },
197      },
198      OptionLabel: {
199        preset: { '': 'combo-text', selected: 'combo-text / strong' },
200        color: { '': '#text', disabled: '#text-disabled' },
201      },
202    },
203  });
204  
205  /**
206   * A ComboBox built on React Aria Components, styled with Tasty.
207   *
208   * Every part carries a `data-part` attribute, and the root, the field, the
209   * button, the popover and each option a `data-size` attribute. Every part
210   * also has a `data-element` attribute, the key of its Tasty sub-element.
211   */
212  export function ComboBox({
213    items,
214    label,
215    placeholder,
216    description,
217    errorMessage,
218    size = 'medium',
219    styles,
220    tokens,
221    fieldStyles,
222    buttonStyles,
223    popoverStyles,
224    optionStyles,
225    ...props
226  }: ComboBoxProps) {
227    return (
228      <Root
229        {...props}
230        items={items}
231        styles={styles}
232        tokens={tokens}
233        mods={{ size }}
234        data-part="root"
235      >
236        <Label data-part="label" data-element="Label">
237          {label}
238        </Label>
239        <Field styles={fieldStyles} mods={{ size }} data-part="field">
240          <Input
241            data-part="input"
242            data-element="Input"
243            placeholder={placeholder}
244          />
245          <Button styles={buttonStyles} mods={{ size }} data-part="button">
246            <ChevronIcon data-part="icon" data-element="Icon" />
247          </Button>
248        </Field>
249        {description && (
250          <Text
251            slot="description"
252            data-part="description"
253            data-element="Description"
254          >
255            {description}
256          </Text>
257        )}
258        {errorMessage && (
259          <FieldError data-part="error" data-element="Error">
260            {errorMessage}
261          </FieldError>
262        )}
263        <Popover
264          styles={popoverStyles}
265          tokens={tokens}
266          mods={{ size }}
267          data-part="popover"
268          offset={4}
269          maxHeight={280}
270        >
271          <ListBox data-part="listbox" data-element="Listbox">
272            {(item: ComboBoxItem) => (
273              <Option
274                id={item.id}
275                textValue={item.name}
276                data-part="option"
277                styles={optionStyles}
278                mods={{ size }}
279              >
280                <CheckIcon data-part="check" data-element="Check" />
281                <span data-part="option-label" data-element="OptionLabel">
282                  {item.name}
283                </span>
284              </Option>
285            )}
286          </ListBox>
287        </Popover>
288      </Root>
289    );
290  }
```

### `src/tasty-setup.ts` (changed)

```ts
 1  // The app's Tasty config. `src/main.tsx` imports it before anything renders,
 2  // and Tasty's tools load it through `setup` in `tasty.config.ts`.
 3  import { configure } from '@tenphi/tasty';
 4  
 5  import { colorTokens } from './tokens.tasty';
 6  
 7  // Motion: the field and the button change in 150ms, the popover opens in
 8  // 150ms and closes in 100ms. Under reduced motion, nothing animates.
 9  const reducedMotion = '@media(prefers-reduced-motion: reduce)';
10  
11  configure({
12    states: {
13      '@dark': '@media(prefers-color-scheme: dark)',
14      '@high-contrast': '@media(prefers-contrast: more)',
15    },
16    tokens: {
17      ...colorTokens,
18      '$fill-transition': { '': '150ms', [reducedMotion]: '0s' },
19      '$border-transition': { '': '150ms', [reducedMotion]: '0s' },
20      '$outline-transition': { '': '150ms', [reducedMotion]: '0s' },
21      '$rotate-transition': { '': '150ms', [reducedMotion]: '0s' },
22      '$opacity-transition': { '': '150ms', [reducedMotion]: '0s' },
23      '$translate-transition': { '': '150ms', [reducedMotion]: '0s' },
24      '$popover-exit-transition': { '': '100ms', [reducedMotion]: '0s' },
25    },
26    // The 2px focus ring of the ComboBox field.
27    units: { ring: '2px' },
28    presets: {
29      'combo-label': { fontSize: '12px', lineHeight: '16px', fontWeight: '600' },
30      'combo-text': {
31        fontSize: '14px',
32        lineHeight: '20px',
33        fontWeight: '400',
34        boldFontWeight: '600',
35      },
36      'combo-caption': { fontSize: '12px', lineHeight: '16px', fontWeight: '400' },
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
10    tokens: [
11      ...Object.keys(colorTokens),
12      '$fill-transition',
13      '$border-transition',
14      '$outline-transition',
15      '$rotate-transition',
16      '$opacity-transition',
17      '$translate-transition',
18      '$popover-exit-transition',
19    ],
20    units: ['ring'],
21    presets: ['combo-label', 'combo-text', 'combo-caption'],
22    states: ['@dark', '@high-contrast'],
23  } satisfies TastyExtensionConfig & TastyValidationConfig;
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -1,5 +1,5 @@
 import {
-  Button,
+  Button as AriaButton,
   ComboBox as AriaComboBox,
   FieldError,
   Group,
@@ -7,10 +7,12 @@
   Label,
   ListBox,
   ListBoxItem,
-  Popover,
+  Popover as AriaPopover,
   Text,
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
@@ -29,13 +31,183 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /**
+   * Styles of the root. Its sub-elements are `Label`, `Input`, `Placeholder`
+   * (the input's placeholder), `Description` and `Error`.
+   */
+  styles?: Styles;
+  /** Values of the color tokens, for this ComboBox and its popover. */
+  tokens?: Tokens;
+  /** Styles of the field: the box that holds the input and the button. */
+  fieldStyles?: Styles;
+  /** Styles of the button. Its sub-element is `Icon`, the chevron. */
+  buttonStyles?: Styles;
+  /** Styles of the popover. Its sub-element is `Listbox`. */
+  popoverStyles?: Styles;
+  /** Styles of each option. Its sub-elements are `Check` and `OptionLabel`. */
+  optionStyles?: Styles;
 }
 
+// The root follows the states of the ComboBox. Its label, input, description
+// and error are sub-elements of it.
+const Root = tasty({
+  as: AriaComboBox<ComboBoxItem>,
+  styles: {
+    display: 'flex',
+    flow: 'column',
+    gap: '.75x',
+    width: '30x',
+
+    Label: {
+      preset: 'combo-label',
+      color: { '': '#text', disabled: '#text-disabled' },
+    },
+    Input: {
+      flexGrow: 1,
+      width: '0',
+      preset: 'combo-text',
+      color: { '': '#text', disabled: '#text-disabled' },
+      fill: 'inherit',
+      border: 0,
+      outline: 0,
+      padding: 0,
+    },
+    Placeholder: {
+      $: 'Input::placeholder',
+      color: { '': '#text-soft', disabled: '#text-disabled' },
+    },
+    Description: { preset: 'combo-caption', color: '#text-soft' },
+    Error: { preset: 'combo-caption', color: '#danger-text' },
+  },
+});
+
+// The field has its own states, so it is a component of its own. Group
+// reports hover, focus within, invalid and disabled from the ComboBox.
+const Field = tasty({
+  as: Group,
+  styles: {
+    display: 'flex',
+    align: 'center',
+    gap: '.5x',
+    height: { '': '5x', 'size=small': '4x' },
+    radius: { '': '1x', 'size=small': '1r' },
+    padding: {
+      '': '.5x right, 1.5x left',
+      'size=small': '.5x right, 1.25x left',
+    },
+    fill: { '': '#field', disabled: '#field-disabled' },
+    // The stronger state decides each column, so the later keys win.
+    border: {
+      '': '1bw solid #border',
+      hovered: '1bw solid #border-strong',
+      'focus-within': '1bw solid #accent',
+      invalid: '1bw solid #danger',
+      disabled: '1bw solid #border',
+    },
+    outline: {
+      '': 0,
+      'focus-within': '2ring solid #focus / 0',
+      'invalid & focus-within': '2ring solid #danger-focus / 0',
+    },
+    transition: 'border ease-out, outline ease-out',
+  },
+});
+
+const Button = tasty({
+  as: AriaButton,
+  styles: {
+    display: 'flex',
+    align: 'center',
+    justify: 'center',
+    flexShrink: 0,
+    width: { '': '4x', 'size=small': '3x' },
+    height: { '': '4x', 'size=small': '3x' },
+    radius: { '': '1r', 'size=small': '.5x' },
+    border: 0,
+    // Transparent unless hovered or pressed. A disabled button stays transparent.
+    fill: {
+      '': '#hover.0',
+      hovered: '#hover',
+      pressed: '#pressed',
+      disabled: '#hover.0',
+    },
+    transition: 'fill ease-out',
+
+    Icon: {
+      color: { '': '#text-soft', disabled: '#text-disabled' },
+      rotate: { '': '0deg', '[aria-expanded="true"]': '180deg' },
+      transition: 'rotate ease-out',
+    },
+  },
+});
+
+// The popover renders in a portal, outside the root, so it takes the tokens
+// too. It opens 4px from the field (`offset`), and scrolls past 280px.
+const Popover = tasty({
+  as: AriaPopover,
+  styles: {
+    width: '$trigger-width',
+    padding: '.5x',
+    overflow: 'auto',
+    radius: { '': '1cr', 'size=small': '1x' },
+    fill: '#popover',
+    border: '1bw solid #border',
+    shadow: '0 1x 3x 0 #shadow',
+    opacity: { '': '1', 'entering | exiting': '0' },
+    // Opening slides down from 4px above. Above the field, it slides up.
+    translate: {
+      '': '0',
+      'entering | exiting': '0 -.5x',
+      'placement=top & entering': '0 .5x',
+      'placement=top & exiting': '0 .5x',
+    },
+    transition: {
+      '': 'opacity ease-out, translate ease-out',
+      exiting:
+        'opacity $popover-exit-transition ease-in, translate $popover-exit-transition ease-in',
+    },
+
+    Listbox: {
+      outline: 0,
+    },
+  },
+});
+
+// An option has its own states, so it is a component of its own.
+const Option = tasty({
+  as: ListBoxItem<ComboBoxItem>,
+  styles: {
+    display: 'flex',
+    align: 'center',
+    gap: '1x',
+    padding: '1x left, 1x right',
+    height: { '': '4x', 'size=small': '3.5x' },
+    radius: { '': '1r', 'size=small': '.5x' },
+    // Transparent unless focused or hovered. A disabled option stays transparent.
+    fill: {
+      '': '#hover.0',
+      'hovered | focused': '#hover',
+      disabled: '#hover.0',
+    },
+
+    Check: {
+      flexShrink: 0,
+      color: '#accent',
+      opacity: { '': '0', selected: '1', disabled: '0' },
+    },
+    OptionLabel: {
+      preset: { '': 'combo-text', selected: 'combo-text / strong' },
+      color: { '': '#text', disabled: '#text-disabled' },
+    },
+  },
+});
+
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Tasty.
  *
- * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * Every part carries a `data-part` attribute, and the root, the field, the
+ * button, the popover and each option a `data-size` attribute. Every part
+ * also has a `data-element` attribute, the key of its Tasty sub-element.
  */
 export function ComboBox({
   items,
@@ -44,35 +216,75 @@
   description,
   errorMessage,
   size = 'medium',
+  styles,
+  tokens,
+  fieldStyles,
+  buttonStyles,
+  popoverStyles,
+  optionStyles,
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
+      mods={{ size }}
+      data-part="root"
+    >
+      <Label data-part="label" data-element="Label">
+        {label}
+      </Label>
+      <Field styles={fieldStyles} mods={{ size }} data-part="field">
+        <Input
+          data-part="input"
+          data-element="Input"
+          placeholder={placeholder}
+        />
+        <Button styles={buttonStyles} mods={{ size }} data-part="button">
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
+        styles={popoverStyles}
+        tokens={tokens}
+        mods={{ size }}
+        data-part="popover"
+        offset={4}
+        maxHeight={280}
+      >
+        <ListBox data-part="listbox" data-element="Listbox">
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
-            </ListBoxItem>
+            <Option
+              id={item.id}
+              textValue={item.name}
+              data-part="option"
+              styles={optionStyles}
+              mods={{ size }}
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
@@ -4,10 +4,35 @@
 
 import { colorTokens } from './tokens.tasty';
 
+// Motion: the field and the button change in 150ms, the popover opens in
+// 150ms and closes in 100ms. Under reduced motion, nothing animates.
+const reducedMotion = '@media(prefers-reduced-motion: reduce)';
+
 configure({
   states: {
     '@dark': '@media(prefers-color-scheme: dark)',
     '@high-contrast': '@media(prefers-contrast: more)',
   },
-  tokens: colorTokens,
+  tokens: {
+    ...colorTokens,
+    '$fill-transition': { '': '150ms', [reducedMotion]: '0s' },
+    '$border-transition': { '': '150ms', [reducedMotion]: '0s' },
+    '$outline-transition': { '': '150ms', [reducedMotion]: '0s' },
+    '$rotate-transition': { '': '150ms', [reducedMotion]: '0s' },
+    '$opacity-transition': { '': '150ms', [reducedMotion]: '0s' },
+    '$translate-transition': { '': '150ms', [reducedMotion]: '0s' },
+    '$popover-exit-transition': { '': '100ms', [reducedMotion]: '0s' },
+  },
+  // The 2px focus ring of the ComboBox field.
+  units: { ring: '2px' },
+  presets: {
+    'combo-label': { fontSize: '12px', lineHeight: '16px', fontWeight: '600' },
+    'combo-text': {
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+    'combo-caption': { fontSize: '12px', lineHeight: '16px', fontWeight: '400' },
+  },
 });
```

```diff
--- a/tasty.config.ts
+++ b/tasty.config.ts
@@ -7,6 +7,17 @@
 
 export default {
   setup: './src/tasty-setup.ts',
-  tokens: Object.keys(colorTokens),
+  tokens: [
+    ...Object.keys(colorTokens),
+    '$fill-transition',
+    '$border-transition',
+    '$outline-transition',
+    '$rotate-transition',
+    '$opacity-transition',
+    '$translate-transition',
+    '$popover-exit-transition',
+  ],
+  units: ['ring'],
+  presets: ['combo-label', 'combo-text', 'combo-caption'],
   states: ['@dark', '@high-contrast'],
 } satisfies TastyExtensionConfig & TastyValidationConfig;
```
