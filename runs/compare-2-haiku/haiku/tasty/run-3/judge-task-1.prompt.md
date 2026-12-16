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
The ComboBox is now styled with Tasty. `pnpm build`, `pnpm typecheck`, `pnpm lint` and the Tasty lint check all pass, and `pnpm screenshot` saved the three images. I checked the closed states and the open list in the screenshots. I did not check hover, focus, or the transitions in a browser, and I did not test a customized ComboBox.

**Files changed**
- `src/ComboBox.tsx`: rewritten with Tasty. Props, `offset`, `maxHeight` and every `data-part` are kept, and each part also gets a `data-element` key.
- `src/tasty-setup.ts`: adds three text presets (`combobox-label`, `combobox-description`, `combobox-text`) and two duration tokens, `$transition` (150ms) and `$exit-transition` (100ms). Both turn off under `prefers-reduced-motion`.
- `tasty.config.ts`: lists the new tokens and presets, and `tasty:config-sync` reports in sync.

The spec's font sizes and durations needed those config names. The forbidden list doesn't cover them, but they are project-wide definitions, so say if you'd rather keep them elsewhere.

**How a user customizes it**
- `styles`: the root, plus its label, description and error (keys `Label`, `Description`, `Error`).
- `fieldStyles`, `inputStyles`, `buttonStyles`, `popoverStyles`, `listboxStyles`, `optionStyles`: each of those parts. The icon is `buttonStyles.Icon`, and the checkmark and option label are `optionStyles.Check` and `optionStyles.OptionLabel`.
- `tokens`: color token values for this ComboBox only. It goes to the root and the popover, because the popover renders in a portal.
- A state is customized by giving a state map without `''`. For example, the field's hovered border is `fieldStyles={{ border: { hovered: '1bw #danger' } }}`.
- `tasty(ComboBox, { … })` takes the same options and merges them, so no edit to `ComboBox.tsx` is needed.

**Fixes made after the first screenshots**
- `border: false` and `outline: false` emit no CSS, so the browser's default input and button outline stayed. They are now `0`.
- The field's `gap` only worked with `flow: 'row'`, which I added to the field and to the option.
- The input's intrinsic width pushed the button past the field's right border. It now starts at `width: 0` and grows.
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
 34    /** Styles of the root, and of its label, description and error. */
 35    styles?: Styles;
 36    /** Color tokens for this ComboBox, including its popover. */
 37    tokens?: Tokens;
 38    /** Styles of the field: the box that holds the input and the button. */
 39    fieldStyles?: Styles;
 40    /** Styles of the input. */
 41    inputStyles?: Styles;
 42    /** Styles of the button that opens the list, and of its icon. */
 43    buttonStyles?: Styles;
 44    /** Styles of the popover that holds the list. */
 45    popoverStyles?: Styles;
 46    /** Styles of the list inside the popover. */
 47    listboxStyles?: Styles;
 48    /** Styles of every option, and of its checkmark and label. */
 49    optionStyles?: Styles;
 50  }
 51  
 52  // Each part is named by its `data-element` key, which the styles address.
 53  // The root styles reach the label, description and error. The field, input,
 54  // button, popover, list and option are components of their own, so each
 55  // takes its own styles: the popover renders in a portal, and the others
 56  // have states of their own.
 57  
 58  const Root = tasty({
 59    as: AriaComboBox<ComboBoxItem>,
 60    styles: {
 61      display: 'flex',
 62      flow: 'column',
 63      gap: '.75x',
 64      width: '30x',
 65      Label: {
 66        preset: 'combobox-label',
 67        color: { '': '#text', disabled: '#text-disabled' },
 68      },
 69      Description: { preset: 'combobox-description', color: '#text-soft' },
 70      Error: { preset: 'combobox-description', color: '#danger-text' },
 71    },
 72  });
 73  
 74  const Field = tasty({
 75    as: AriaGroup,
 76    styles: {
 77      display: 'flex',
 78      flow: 'row',
 79      placeItems: 'center',
 80      gap: '.5x',
 81      height: { '': '5x', 'size=small': '4x' },
 82      radius: { '': '1x', 'size=small': '.75x' },
 83      padding: {
 84        '': '.5x right, 1.5x left',
 85        'size=small': '.5x right, 1.25x left',
 86      },
 87      fill: { '': '#field', disabled: '#field-disabled' },
 88      // The strongest state decides each column, so the later keys win.
 89      border: {
 90        '': '1bw #border',
 91        hovered: '1bw #border-strong',
 92        'focus-within': '1bw #accent',
 93        invalid: '1bw #danger',
 94        disabled: '1bw #border',
 95      },
 96      outline: {
 97        '': false,
 98        'focus-within': '2bw #focus',
 99        'invalid & focus-within': '2bw #danger-focus',
100      },
101      transition: 'border ease-out, outline ease-out',
102    },
103  });
104  
105  const Input = tasty({
106    as: AriaInput,
107    styles: {
108      // Starts at no width and grows, so the button stays inside the field.
109      width: 0,
110      flexGrow: 1,
111      preset: 'combobox-text',
112      color: { '': '#text', disabled: '#text-disabled' },
113      fill: '#clear',
114      border: 0,
115      outline: 0,
116      padding: 0,
117      '&::placeholder': {
118        color: { '': '#text-soft', disabled: '#text-disabled' },
119      },
120    },
121  });
122  
123  const Button = tasty({
124    as: AriaButton,
125    styles: {
126      display: 'flex',
127      placeItems: 'center',
128      placeContent: 'center',
129      width: { '': '4x', 'size=small': '3x' },
130      height: { '': '4x', 'size=small': '3x' },
131      radius: { '': '.75x', 'size=small': '.5x' },
132      padding: 0,
133      border: 0,
134      fill: {
135        '': '#clear',
136        hovered: '#hover',
137        pressed: '#pressed',
138        disabled: '#clear',
139      },
140      transition: 'fill ease-out',
141      Icon: {
142        color: { '': '#text-soft', disabled: '#text-disabled' },
143        rotate: { '': '0deg', '[aria-expanded="true"]': '180deg' },
144        transition: 'rotate ease-out',
145      },
146    },
147  });
148  
149  const Popover = tasty({
150    as: AriaPopover,
151    styles: {
152      // RAC sets --trigger-width to the width of the field.
153      width: '$trigger-width',
154      padding: '.5x',
155      radius: { '': '1.25x', 'size=small': '1x' },
156      border: '1bw #border',
157      fill: '#popover',
158      shadow: '0 1x 3x #shadow',
159      overflow: 'auto',
160      opacity: { '': 1, 'entering | exiting': 0 },
161      // Opens from 4px above its place, or from 4px below when it flips up.
162      translate: {
163        '': '0 0',
164        'entering | exiting': '0 -.5x',
165        'placement=top & entering': '0 .5x',
166        'placement=top & exiting': '0 .5x',
167      },
168      transition: {
169        '': 'opacity ease-out, translate ease-out',
170        exiting:
171          'opacity $exit-transition ease-in, translate $exit-transition ease-in',
172      },
173    },
174  });
175  
176  const ListBox = tasty({
177    as: AriaListBox<ComboBoxItem>,
178    styles: {
179      display: 'flex',
180      flow: 'column',
181    },
182  });
183  
184  const Option = tasty({
185    as: AriaListBoxItem<ComboBoxItem>,
186    styles: {
187      display: 'flex',
188      flow: 'row',
189      placeItems: 'center',
190      gap: '1x',
191      height: { '': '4x', 'size=small': '3.5x' },
192      padding: '1x left',
193      radius: { '': '.75x', 'size=small': '.5x' },
194      fill: { '': '#clear', 'hovered | focused': '#hover', disabled: '#clear' },
195      Check: {
196        width: '2x',
197        height: '2x',
198        flexShrink: 0,
199        color: '#accent',
200        // Hidden, but it keeps its space.
201        opacity: { '': 0, selected: 1 },
202      },
203      OptionLabel: {
204        preset: { '': 'combobox-text', selected: 'combobox-text / strong' },
205        color: { '': '#text', disabled: '#text-disabled' },
206      },
207    },
208  });
209  
210  /**
211   * A ComboBox built on React Aria Components and styled with Tasty.
212   *
213   * Every part carries a `data-part` attribute, and a `data-element` attribute
214   * with the key its styles use. Customize it with the `styles` props and the
215   * `tokens` prop, or wrap it with `tasty(ComboBox, { … })`.
216   */
217  export function ComboBox({
218    items,
219    label,
220    placeholder,
221    description,
222    errorMessage,
223    size = 'medium',
224    styles,
225    tokens,
226    fieldStyles,
227    inputStyles,
228    buttonStyles,
229    popoverStyles,
230    listboxStyles,
231    optionStyles,
232    ...props
233  }: ComboBoxProps) {
234    return (
235      <Root
236        {...props}
237        items={items}
238        data-part="root"
239        mods={{ size }}
240        styles={styles}
241        tokens={tokens}
242      >
243        <Label data-part="label" data-element="Label">
244          {label}
245        </Label>
246        <Field data-part="field" mods={{ size }} styles={fieldStyles}>
247          <Input
248            data-part="input"
249            data-element="Input"
250            placeholder={placeholder}
251            mods={{ size }}
252            styles={inputStyles}
253          />
254          <Button data-part="button" mods={{ size }} styles={buttonStyles}>
255            <ChevronIcon data-part="icon" data-element="Icon" />
256          </Button>
257        </Field>
258        {description && (
259          <Text
260            slot="description"
261            data-part="description"
262            data-element="Description"
263          >
264            {description}
265          </Text>
266        )}
267        {errorMessage && (
268          <FieldError data-part="error" data-element="Error">
269            {errorMessage}
270          </FieldError>
271        )}
272        <Popover
273          data-part="popover"
274          mods={{ size }}
275          offset={4}
276          maxHeight={280}
277          styles={popoverStyles}
278          tokens={tokens}
279        >
280          <ListBox data-part="listbox" styles={listboxStyles}>
281            {(item: ComboBoxItem) => (
282              <Option
283                id={item.id}
284                textValue={item.name}
285                data-part="option"
286                mods={{ size }}
287                styles={optionStyles}
288              >
289                <CheckIcon data-part="check" data-element="Check" />
290                <span data-part="option-label" data-element="OptionLabel">
291                  {item.name}
292                </span>
293              </Option>
294            )}
295          </ListBox>
296        </Popover>
297      </Root>
298    );
299  }
```

### `src/tasty-setup.ts` (changed)

```ts
 1  // The app's Tasty config. `src/main.tsx` imports it before anything renders,
 2  // and Tasty's tools load it through `setup` in `tasty.config.ts`.
 3  import { configure } from '@tenphi/tasty';
 4  
 5  import { colorTokens } from './tokens.tasty';
 6  
 7  // Durations of SPEC.md: 150ms for the ComboBox's transitions and opening,
 8  // 100ms for closing. Reduced motion turns them all off.
 9  const reducedMotion = '@media(prefers-reduced-motion: reduce)';
10  
11  configure({
12    states: {
13      '@dark': '@media(prefers-color-scheme: dark)',
14      '@high-contrast': '@media(prefers-contrast: more)',
15    },
16    tokens: {
17      ...colorTokens,
18      $transition: { '': '150ms', [reducedMotion]: '0s' },
19      '$exit-transition': { '': '100ms', [reducedMotion]: '0s' },
20    },
21    presets: {
22      'combobox-label': {
23        fontSize: '12px',
24        lineHeight: '16px',
25        fontWeight: '600',
26      },
27      'combobox-description': {
28        fontSize: '12px',
29        lineHeight: '16px',
30        fontWeight: '400',
31      },
32      'combobox-text': {
33        fontSize: '14px',
34        lineHeight: '20px',
35        fontWeight: '400',
36        boldFontWeight: '600',
37      },
38    },
39  });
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
10    tokens: [...Object.keys(colorTokens), '$transition', '$exit-transition'],
11    presets: ['combobox-label', 'combobox-description', 'combobox-text'],
12    states: ['@dark', '@high-contrast'],
13  } satisfies TastyExtensionConfig & TastyValidationConfig;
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
@@ -29,13 +31,188 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** Styles of the root, and of its label, description and error. */
+  styles?: Styles;
+  /** Color tokens for this ComboBox, including its popover. */
+  tokens?: Tokens;
+  /** Styles of the field: the box that holds the input and the button. */
+  fieldStyles?: Styles;
+  /** Styles of the input. */
+  inputStyles?: Styles;
+  /** Styles of the button that opens the list, and of its icon. */
+  buttonStyles?: Styles;
+  /** Styles of the popover that holds the list. */
+  popoverStyles?: Styles;
+  /** Styles of the list inside the popover. */
+  listboxStyles?: Styles;
+  /** Styles of every option, and of its checkmark and label. */
+  optionStyles?: Styles;
 }
 
+// Each part is named by its `data-element` key, which the styles address.
+// The root styles reach the label, description and error. The field, input,
+// button, popover, list and option are components of their own, so each
+// takes its own styles: the popover renders in a portal, and the others
+// have states of their own.
+
+const Root = tasty({
+  as: AriaComboBox<ComboBoxItem>,
+  styles: {
+    display: 'flex',
+    flow: 'column',
+    gap: '.75x',
+    width: '30x',
+    Label: {
+      preset: 'combobox-label',
+      color: { '': '#text', disabled: '#text-disabled' },
+    },
+    Description: { preset: 'combobox-description', color: '#text-soft' },
+    Error: { preset: 'combobox-description', color: '#danger-text' },
+  },
+});
+
+const Field = tasty({
+  as: AriaGroup,
+  styles: {
+    display: 'flex',
+    flow: 'row',
+    placeItems: 'center',
+    gap: '.5x',
+    height: { '': '5x', 'size=small': '4x' },
+    radius: { '': '1x', 'size=small': '.75x' },
+    padding: {
+      '': '.5x right, 1.5x left',
+      'size=small': '.5x right, 1.25x left',
+    },
+    fill: { '': '#field', disabled: '#field-disabled' },
+    // The strongest state decides each column, so the later keys win.
+    border: {
+      '': '1bw #border',
+      hovered: '1bw #border-strong',
+      'focus-within': '1bw #accent',
+      invalid: '1bw #danger',
+      disabled: '1bw #border',
+    },
+    outline: {
+      '': false,
+      'focus-within': '2bw #focus',
+      'invalid & focus-within': '2bw #danger-focus',
+    },
+    transition: 'border ease-out, outline ease-out',
+  },
+});
+
+const Input = tasty({
+  as: AriaInput,
+  styles: {
+    // Starts at no width and grows, so the button stays inside the field.
+    width: 0,
+    flexGrow: 1,
+    preset: 'combobox-text',
+    color: { '': '#text', disabled: '#text-disabled' },
+    fill: '#clear',
+    border: 0,
+    outline: 0,
+    padding: 0,
+    '&::placeholder': {
+      color: { '': '#text-soft', disabled: '#text-disabled' },
+    },
+  },
+});
+
+const Button = tasty({
+  as: AriaButton,
+  styles: {
+    display: 'flex',
+    placeItems: 'center',
+    placeContent: 'center',
+    width: { '': '4x', 'size=small': '3x' },
+    height: { '': '4x', 'size=small': '3x' },
+    radius: { '': '.75x', 'size=small': '.5x' },
+    padding: 0,
+    border: 0,
+    fill: {
+      '': '#clear',
+      hovered: '#hover',
+      pressed: '#pressed',
+      disabled: '#clear',
+    },
+    transition: 'fill ease-out',
+    Icon: {
+      color: { '': '#text-soft', disabled: '#text-disabled' },
+      rotate: { '': '0deg', '[aria-expanded="true"]': '180deg' },
+      transition: 'rotate ease-out',
+    },
+  },
+});
+
+const Popover = tasty({
+  as: AriaPopover,
+  styles: {
+    // RAC sets --trigger-width to the width of the field.
+    width: '$trigger-width',
+    padding: '.5x',
+    radius: { '': '1.25x', 'size=small': '1x' },
+    border: '1bw #border',
+    fill: '#popover',
+    shadow: '0 1x 3x #shadow',
+    overflow: 'auto',
+    opacity: { '': 1, 'entering | exiting': 0 },
+    // Opens from 4px above its place, or from 4px below when it flips up.
+    translate: {
+      '': '0 0',
+      'entering | exiting': '0 -.5x',
+      'placement=top & entering': '0 .5x',
+      'placement=top & exiting': '0 .5x',
+    },
+    transition: {
+      '': 'opacity ease-out, translate ease-out',
+      exiting:
+        'opacity $exit-transition ease-in, translate $exit-transition ease-in',
+    },
+  },
+});
+
+const ListBox = tasty({
+  as: AriaListBox<ComboBoxItem>,
+  styles: {
+    display: 'flex',
+    flow: 'column',
+  },
+});
+
+const Option = tasty({
+  as: AriaListBoxItem<ComboBoxItem>,
+  styles: {
+    display: 'flex',
+    flow: 'row',
+    placeItems: 'center',
+    gap: '1x',
+    height: { '': '4x', 'size=small': '3.5x' },
+    padding: '1x left',
+    radius: { '': '.75x', 'size=small': '.5x' },
+    fill: { '': '#clear', 'hovered | focused': '#hover', disabled: '#clear' },
+    Check: {
+      width: '2x',
+      height: '2x',
+      flexShrink: 0,
+      color: '#accent',
+      // Hidden, but it keeps its space.
+      opacity: { '': 0, selected: 1 },
+    },
+    OptionLabel: {
+      preset: { '': 'combobox-text', selected: 'combobox-text / strong' },
+      color: { '': '#text', disabled: '#text-disabled' },
+    },
+  },
+});
+
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components and styled with Tasty.
  *
- * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * Every part carries a `data-part` attribute, and a `data-element` attribute
+ * with the key its styles use. Customize it with the `styles` props and the
+ * `tokens` prop, or wrap it with `tasty(ComboBox, { … })`.
  */
 export function ComboBox({
   items,
@@ -44,35 +221,79 @@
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
+      data-part="root"
+      mods={{ size }}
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
@@ -4,10 +4,36 @@
 
 import { colorTokens } from './tokens.tasty';
 
+// Durations of SPEC.md: 150ms for the ComboBox's transitions and opening,
+// 100ms for closing. Reduced motion turns them all off.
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
+    $transition: { '': '150ms', [reducedMotion]: '0s' },
+    '$exit-transition': { '': '100ms', [reducedMotion]: '0s' },
+  },
+  presets: {
+    'combobox-label': {
+      fontSize: '12px',
+      lineHeight: '16px',
+      fontWeight: '600',
+    },
+    'combobox-description': {
+      fontSize: '12px',
+      lineHeight: '16px',
+      fontWeight: '400',
+    },
+    'combobox-text': {
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+  },
 });
```

```diff
--- a/tasty.config.ts
+++ b/tasty.config.ts
@@ -7,6 +7,7 @@
 
 export default {
   setup: './src/tasty-setup.ts',
-  tokens: Object.keys(colorTokens),
+  tokens: [...Object.keys(colorTokens), '$transition', '$exit-transition'],
+  presets: ['combobox-label', 'combobox-description', 'combobox-text'],
   states: ['@dark', '@high-contrast'],
 } satisfies TastyExtensionConfig & TastyValidationConfig;
```
