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
The ComboBox is now styled with Tasty to the spec. Typecheck, lint, `tasty:config-sync`, `pnpm build` and `pnpm screenshot` all pass.

**What changed**
- **`src/ComboBox.tsx`**: every visible part is styled. Root, field, input, button, popover, list and option are `tasty()` components. Label, description, error, chevron, checkmark and option label are sub-elements of their owners. All `data-part` attributes are kept, and `offset` and `maxHeight` are unchanged.
- **`src/tasty-setup.ts`**: adds two text presets (`body` 14/20/400, `caption` 12/16/400, both with a 600 bold weight) and seven duration tokens. Each duration is 150ms, or 100ms for the popover's close, and becomes 0s under `prefers-reduced-motion`.
- **`tasty.config.ts`**: lists the new token names so `tasty:config-sync` passes.
- The props type now omits `className` and `style`, since Tasty owns them. Nothing else in the props changed.

**How a user customizes it**
- **Root and its sub-elements:** `styles={{ width: '40x', Label: { color: '#accent' } }}`. `Label`, `Description` and `Error` are reached through `styles`.
- **Parts with their own states:** `fieldStyles`, `inputStyles`, `buttonStyles`, `popoverStyles`, `listboxStyles`, `optionStyles`. The chevron is `buttonStyles={{ Icon: {...} }}`. The checkmark and option label are `optionStyles={{ Check: {...}, OptionLabel: {...} }}`. The placeholder is `fieldStyles={{ Input: {...} }}`.
- **One state:** a map without `''` adds to the part's states, e.g. `fieldStyles={{ border: { hovered: '1bw solid #accent' } }}`.
- **Color tokens for one ComboBox:** `tokens={{ '#accent': '#danger' }}`. The popover gets the same tokens.
- **Whole-class override:** `tasty(ComboBox, { fieldStyles: {...} })` also works, since every `*Styles` prop is merged.

**Verified and not verified**
- Verified by screenshot: the default, invalid, disabled and open-list states look right, and the checkmark and selected label show.
- Not verified visually: hover, focus ring and the 180° chevron turn. These are written from the spec and the Tasty docs but I didn't capture them.
- I hit one real bug: `border: false` emits no CSS, so the browser's default input and button borders showed. I changed those to `border: '0'`, and the screenshot confirms the fix.
```

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `src/ComboBox.tsx` (changed)

```tsx
  1  import { tasty } from '@tenphi/tasty';
  2  import type { Styles, Tokens } from '@tenphi/tasty';
  3  import {
  4    Button as AriaButton,
  5    ComboBox as AriaComboBox,
  6    FieldError,
  7    Group as AriaGroup,
  8    Input as AriaInput,
  9    Label,
 10    ListBox as AriaListBox,
 11    ListBoxItem as AriaListBoxItem,
 12    Popover as AriaPopover,
 13    Text,
 14  } from 'react-aria-components';
 15  import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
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
 34    /** Styles of the root. Also takes `Label`, `Description` and `Error`. */
 35    styles?: Styles;
 36    /** Color token values for this ComboBox only, popover included. */
 37    tokens?: Tokens;
 38    /** Styles of the field: the box that holds the input and the button. */
 39    fieldStyles?: Styles;
 40    /** Styles of the input. */
 41    inputStyles?: Styles;
 42    /** Styles of the button. Also takes `Icon`. */
 43    buttonStyles?: Styles;
 44    /** Styles of the popover. */
 45    popoverStyles?: Styles;
 46    /** Styles of the list inside the popover. */
 47    listboxStyles?: Styles;
 48    /** Styles of each option. Also takes `Check` and `OptionLabel`. */
 49    optionStyles?: Styles;
 50  }
 51  
 52  const Root = tasty({
 53    as: AriaComboBox<ComboBoxItem>,
 54    styles: {
 55      display: 'flex',
 56      flow: 'column',
 57      gap: '.75x',
 58      width: '30x',
 59      Label: {
 60        preset: 'caption / strong',
 61        color: { '': '#text', disabled: '#text-disabled' },
 62      },
 63      Description: { preset: 'caption', color: '#text-soft' },
 64      Error: { preset: 'caption', color: '#danger-text' },
 65    },
 66  });
 67  
 68  const Field = tasty({
 69    as: AriaGroup,
 70    styles: {
 71      display: 'flex',
 72      align: 'center',
 73      gap: '.5x',
 74      height: { '': '5x', 'size=small': '4x' },
 75      padding: {
 76        '': '.5x right, 1.5x left',
 77        'size=small': '.5x right, 1.25x left',
 78      },
 79      radius: { '': '1x', 'size=small': '1r' },
 80      fill: { '': '#field', disabled: '#field-disabled' },
 81      border: {
 82        '': '1bw solid #border',
 83        hovered: '1bw solid #border-strong',
 84        'focus-within': '1bw solid #accent',
 85        invalid: '1bw solid #danger',
 86        disabled: '1bw solid #border',
 87      },
 88      outline: {
 89        '': '2bw #clear / 0',
 90        'focus-within': '2bw #focus / 0',
 91        'invalid & focus-within': '2bw #danger-focus / 0',
 92      },
 93      transition: 'border ease-out, outline ease-out',
 94      // The placeholder is a pseudo-element of the input: a sub-element's `$`.
 95      Input: {
 96        $: '@::placeholder',
 97        color: { '': '#text-soft', disabled: '#text-disabled' },
 98      },
 99    },
100  });
101  
102  const Input = tasty({
103    as: AriaInput,
104    styles: {
105      flexGrow: 1,
106      flexBasis: 0,
107      border: '0',
108      fill: '#clear',
109      outline: '#clear',
110      preset: 'body',
111      color: { '': '#text', disabled: '#text-disabled' },
112    },
113  });
114  
115  const Button = tasty({
116    as: AriaButton,
117    styles: {
118      display: 'flex',
119      align: 'center',
120      justify: 'center',
121      flexShrink: 0,
122      width: { '': '4x', 'size=small': '3x' },
123      height: { '': '4x', 'size=small': '3x' },
124      radius: { '': '1r', 'size=small': '.5x' },
125      border: '0',
126      padding: 0,
127      fill: {
128        '': '#clear',
129        hovered: '#hover',
130        pressed: '#pressed',
131        disabled: '#clear',
132      },
133      transition: 'fill ease-out',
134      Icon: {
135        color: { '': '#text-soft', disabled: '#text-disabled' },
136        rotate: { '': '0deg', '@parent(open)': '180deg' },
137        transition: 'rotate ease-out',
138      },
139    },
140  });
141  
142  const Popover = tasty({
143    as: AriaPopover,
144    styles: {
145      width: '$trigger-width',
146      padding: '.5x',
147      overflow: 'auto',
148      fill: '#popover',
149      border: '1bw solid #border',
150      radius: { '': '1cr', 'size=small': '1x' },
151      shadow: '0 1x 3x #shadow',
152      opacity: { '': '1', 'entering | exiting': '0' },
153      translate: {
154        '': '0 0',
155        'entering | exiting': '0 -.5x',
156        'placement=top & entering, placement=top & exiting': '0 .5x',
157      },
158      transition: {
159        '': 'opacity $opacity-transition ease-out, translate $translate-transition ease-out',
160        exiting:
161          'opacity $exit-transition ease-in, translate $exit-transition ease-in',
162      },
163    },
164  });
165  
166  const ListBox = tasty({
167    as: AriaListBox<ComboBoxItem>,
168    styles: {
169      flow: 'column',
170    },
171  });
172  
173  const Option = tasty({
174    as: AriaListBoxItem<ComboBoxItem>,
175    styles: {
176      display: 'flex',
177      align: 'center',
178      gap: '1x',
179      height: { '': '4x', 'size=small': '3.5x' },
180      padding: '0 1x',
181      radius: { '': '1r', 'size=small': '.5x' },
182      fill: { '': '#clear', 'focused, hovered': '#hover', disabled: '#clear' },
183      Check: {
184        flexShrink: 0,
185        color: '#accent',
186        opacity: { '': '0', 'selected & !disabled': '1' },
187      },
188      OptionLabel: {
189        flexGrow: 1,
190        preset: { '': 'body', selected: 'body / strong' },
191        color: { '': '#text', disabled: '#text-disabled' },
192      },
193    },
194  });
195  
196  /**
197   * A ComboBox built on React Aria Components, styled with Tasty.
198   *
199   * Every part carries a `data-part` attribute, and the root and the popover a
200   * `data-size` attribute. Keep the `data-part` attributes on the same elements.
201   *
202   * Customize it with the `*Styles` props, which take Tasty styles, and with
203   * `tokens`, which sets color tokens for this ComboBox only. Each part's styles
204   * can also target a state: `fieldStyles={{ border: { hovered: '1bw solid #accent' } }}`.
205   */
206  export function ComboBox({
207    items,
208    label,
209    placeholder,
210    description,
211    errorMessage,
212    size = 'medium',
213    styles,
214    tokens,
215    fieldStyles,
216    inputStyles,
217    buttonStyles,
218    popoverStyles,
219    listboxStyles,
220    optionStyles,
221    ...props
222  }: ComboBoxProps) {
223    return (
224      <Root
225        {...props}
226        items={items}
227        mods={{ size }}
228        data-part="root"
229        styles={styles}
230        tokens={tokens}
231      >
232        <Label data-part="label" data-element="Label">
233          {label}
234        </Label>
235        <Field data-part="field" mods={{ size }} styles={fieldStyles}>
236          <Input
237            data-part="input"
238            data-element="Input"
239            placeholder={placeholder}
240            mods={{ size }}
241            styles={inputStyles}
242          />
243          <Button data-part="button" mods={{ size }} styles={buttonStyles}>
244            <ChevronIcon data-part="icon" data-element="Icon" />
245          </Button>
246        </Field>
247        {description && (
248          <Text
249            slot="description"
250            data-part="description"
251            data-element="Description"
252          >
253            {description}
254          </Text>
255        )}
256        {errorMessage && (
257          <FieldError data-part="error" data-element="Error">
258            {errorMessage}
259          </FieldError>
260        )}
261        <Popover
262          data-part="popover"
263          mods={{ size }}
264          tokens={tokens}
265          styles={popoverStyles}
266          offset={4}
267          maxHeight={280}
268        >
269          <ListBox data-part="listbox" styles={listboxStyles}>
270            {(item: ComboBoxItem) => (
271              <Option
272                id={item.id}
273                textValue={item.name}
274                data-part="option"
275                mods={{ size }}
276                styles={optionStyles}
277              >
278                <CheckIcon data-part="check" data-element="Check" />
279                <span data-part="option-label" data-element="OptionLabel">
280                  {item.name}
281                </span>
282              </Option>
283            )}
284          </ListBox>
285        </Popover>
286      </Root>
287    );
288  }
```

### `src/tasty-setup.ts` (changed)

```ts
 1  // The app's Tasty config. `src/main.tsx` imports it before anything renders,
 2  // and Tasty's tools load it through `setup` in `tasty.config.ts`.
 3  import { configure } from '@tenphi/tasty';
 4  
 5  import { colorTokens } from './tokens.tasty';
 6  
 7  // Timing: each duration is a token, and reduced motion turns it off.
 8  const reducedMotion = '@media(prefers-reduced-motion: reduce)';
 9  const motionTokens = {
10    '$fill-transition': { '': '150ms', [reducedMotion]: '0s' },
11    '$border-transition': { '': '150ms', [reducedMotion]: '0s' },
12    '$outline-transition': { '': '150ms', [reducedMotion]: '0s' },
13    '$rotate-transition': { '': '150ms', [reducedMotion]: '0s' },
14    '$opacity-transition': { '': '150ms', [reducedMotion]: '0s' },
15    '$translate-transition': { '': '150ms', [reducedMotion]: '0s' },
16    '$exit-transition': { '': '100ms', [reducedMotion]: '0s' },
17  };
18  
19  configure({
20    states: {
21      '@dark': '@media(prefers-color-scheme: dark)',
22      '@high-contrast': '@media(prefers-contrast: more)',
23    },
24    tokens: { ...colorTokens, ...motionTokens },
25    presets: {
26      // The text of fields, inputs and options.
27      body: {
28        fontSize: '14px',
29        lineHeight: '20px',
30        fontWeight: '400',
31        boldFontWeight: '600',
32      },
33      // Labels, descriptions and error messages.
34      caption: {
35        fontSize: '12px',
36        lineHeight: '16px',
37        fontWeight: '400',
38        boldFontWeight: '600',
39      },
40    },
41  });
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
18      '$exit-transition',
19    ],
20    states: ['@dark', '@high-contrast'],
21  } satisfies TastyExtensionConfig & TastyValidationConfig;
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -1,13 +1,15 @@
+import { tasty } from '@tenphi/tasty';
+import type { Styles, Tokens } from '@tenphi/tasty';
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
@@ -21,7 +23,7 @@
 
 export interface ComboBoxProps extends Omit<
   AriaComboBoxProps<ComboBoxItem>,
-  'children' | 'items'
+  'children' | 'items' | 'className' | 'style'
 > {
   items: ComboBoxItem[];
   label: string;
@@ -29,13 +31,177 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** Styles of the root. Also takes `Label`, `Description` and `Error`. */
+  styles?: Styles;
+  /** Color token values for this ComboBox only, popover included. */
+  tokens?: Tokens;
+  /** Styles of the field: the box that holds the input and the button. */
+  fieldStyles?: Styles;
+  /** Styles of the input. */
+  inputStyles?: Styles;
+  /** Styles of the button. Also takes `Icon`. */
+  buttonStyles?: Styles;
+  /** Styles of the popover. */
+  popoverStyles?: Styles;
+  /** Styles of the list inside the popover. */
+  listboxStyles?: Styles;
+  /** Styles of each option. Also takes `Check` and `OptionLabel`. */
+  optionStyles?: Styles;
 }
 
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
+const Field = tasty({
+  as: AriaGroup,
+  styles: {
+    display: 'flex',
+    align: 'center',
+    gap: '.5x',
+    height: { '': '5x', 'size=small': '4x' },
+    padding: {
+      '': '.5x right, 1.5x left',
+      'size=small': '.5x right, 1.25x left',
+    },
+    radius: { '': '1x', 'size=small': '1r' },
+    fill: { '': '#field', disabled: '#field-disabled' },
+    border: {
+      '': '1bw solid #border',
+      hovered: '1bw solid #border-strong',
+      'focus-within': '1bw solid #accent',
+      invalid: '1bw solid #danger',
+      disabled: '1bw solid #border',
+    },
+    outline: {
+      '': '2bw #clear / 0',
+      'focus-within': '2bw #focus / 0',
+      'invalid & focus-within': '2bw #danger-focus / 0',
+    },
+    transition: 'border ease-out, outline ease-out',
+    // The placeholder is a pseudo-element of the input: a sub-element's `$`.
+    Input: {
+      $: '@::placeholder',
+      color: { '': '#text-soft', disabled: '#text-disabled' },
+    },
+  },
+});
+
+const Input = tasty({
+  as: AriaInput,
+  styles: {
+    flexGrow: 1,
+    flexBasis: 0,
+    border: '0',
+    fill: '#clear',
+    outline: '#clear',
+    preset: 'body',
+    color: { '': '#text', disabled: '#text-disabled' },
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
+    border: '0',
+    padding: 0,
+    fill: {
+      '': '#clear',
+      hovered: '#hover',
+      pressed: '#pressed',
+      disabled: '#clear',
+    },
+    transition: 'fill ease-out',
+    Icon: {
+      color: { '': '#text-soft', disabled: '#text-disabled' },
+      rotate: { '': '0deg', '@parent(open)': '180deg' },
+      transition: 'rotate ease-out',
+    },
+  },
+});
+
+const Popover = tasty({
+  as: AriaPopover,
+  styles: {
+    width: '$trigger-width',
+    padding: '.5x',
+    overflow: 'auto',
+    fill: '#popover',
+    border: '1bw solid #border',
+    radius: { '': '1cr', 'size=small': '1x' },
+    shadow: '0 1x 3x #shadow',
+    opacity: { '': '1', 'entering | exiting': '0' },
+    translate: {
+      '': '0 0',
+      'entering | exiting': '0 -.5x',
+      'placement=top & entering, placement=top & exiting': '0 .5x',
+    },
+    transition: {
+      '': 'opacity $opacity-transition ease-out, translate $translate-transition ease-out',
+      exiting:
+        'opacity $exit-transition ease-in, translate $exit-transition ease-in',
+    },
+  },
+});
+
+const ListBox = tasty({
+  as: AriaListBox<ComboBoxItem>,
+  styles: {
+    flow: 'column',
+  },
+});
+
+const Option = tasty({
+  as: AriaListBoxItem<ComboBoxItem>,
+  styles: {
+    display: 'flex',
+    align: 'center',
+    gap: '1x',
+    height: { '': '4x', 'size=small': '3.5x' },
+    padding: '0 1x',
+    radius: { '': '1r', 'size=small': '.5x' },
+    fill: { '': '#clear', 'focused, hovered': '#hover', disabled: '#clear' },
+    Check: {
+      flexShrink: 0,
+      color: '#accent',
+      opacity: { '': '0', 'selected & !disabled': '1' },
+    },
+    OptionLabel: {
+      flexGrow: 1,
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
  * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ *
+ * Customize it with the `*Styles` props, which take Tasty styles, and with
+ * `tokens`, which sets color tokens for this ComboBox only. Each part's styles
+ * can also target a state: `fieldStyles={{ border: { hovered: '1bw solid #accent' } }}`.
  */
 export function ComboBox({
   items,
@@ -44,35 +210,79 @@
   description,
   errorMessage,
   size = 'medium',
+  styles,
+  tokens,
+  fieldStyles,
+  inputStyles,
+  buttonStyles,
+  popoverStyles,
+  listboxStyles,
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
+      mods={{ size }}
+      data-part="root"
+      styles={styles}
+      tokens={tokens}
+    >
+      <Label data-part="label" data-element="Label">
+        {label}
+      </Label>
+      <Field data-part="field" mods={{ size }} styles={fieldStyles}>
+        <Input
+          data-part="input"
+          data-element="Input"
+          placeholder={placeholder}
+          mods={{ size }}
+          styles={inputStyles}
+        />
+        <Button data-part="button" mods={{ size }} styles={buttonStyles}>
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
+        mods={{ size }}
+        tokens={tokens}
+        styles={popoverStyles}
+        offset={4}
+        maxHeight={280}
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
+              data-part="option"
+              mods={{ size }}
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
@@ -4,10 +4,38 @@
 
 import { colorTokens } from './tokens.tasty';
 
+// Timing: each duration is a token, and reduced motion turns it off.
+const reducedMotion = '@media(prefers-reduced-motion: reduce)';
+const motionTokens = {
+  '$fill-transition': { '': '150ms', [reducedMotion]: '0s' },
+  '$border-transition': { '': '150ms', [reducedMotion]: '0s' },
+  '$outline-transition': { '': '150ms', [reducedMotion]: '0s' },
+  '$rotate-transition': { '': '150ms', [reducedMotion]: '0s' },
+  '$opacity-transition': { '': '150ms', [reducedMotion]: '0s' },
+  '$translate-transition': { '': '150ms', [reducedMotion]: '0s' },
+  '$exit-transition': { '': '100ms', [reducedMotion]: '0s' },
+};
+
 configure({
   states: {
     '@dark': '@media(prefers-color-scheme: dark)',
     '@high-contrast': '@media(prefers-contrast: more)',
   },
-  tokens: colorTokens,
+  tokens: { ...colorTokens, ...motionTokens },
+  presets: {
+    // The text of fields, inputs and options.
+    body: {
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+    // Labels, descriptions and error messages.
+    caption: {
+      fontSize: '12px',
+      lineHeight: '16px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+  },
 });
```

```diff
--- a/tasty.config.ts
+++ b/tasty.config.ts
@@ -7,6 +7,15 @@
 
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
+    '$exit-transition',
+  ],
   states: ['@dark', '@high-contrast'],
 } satisfies TastyExtensionConfig & TastyValidationConfig;
```
