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
I styled the ComboBox in `src/ComboBox.tsx` with Tasty, following `SPEC.md`. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` saved its images. I looked at `page.png` and `open.png` and they look right. I did not measure pixel sizes in the browser, and I did not run the hover, pressed, popover-opens-above, animation or reduced-motion states.

I read two spec lines this way:
- The 12px (small: 10px) gap from the field's border to the input text is measured from the border's inner edge.
- The popover's 150ms/100ms open and close timing and its 4px slide sit in the popover's styles. The `exiting` transition uses a new `$exit-duration` token.

To support the styles I also edited `src/tasty-setup.ts` and `tasty.config.ts`. They add two presets (`default`, `caption`), a `@reduced-motion` state, and the `$transition` (150ms) and `$exit-duration` (100ms) tokens.

## How to customize it

Each part is a Tasty component, so every part has a style prop on `ComboBox`.

- **Parts:**
  - `styles` styles the root.
  - `labelStyles`, `fieldStyles`, `inputStyles`, `buttonStyles` and `iconStyles` style the label, field, input, button and icon.
  - `descriptionStyles`, `errorStyles`, `popoverStyles`, `listboxStyles`, `optionStyles`, `checkStyles` and `optionLabelStyles` style the rest.
- **One state:** a state map without `''` merges into the part's existing states. For example, `fieldStyles={{ border: { hovered: '1bw solid #accent' } }}` changes only the hovered border.
- **Wrapping:** `tasty(ComboBox, { fieldStyles: … })` works too.
- **Color tokens:** the `tokens` prop sets them for one ComboBox, for example `tokens={{ '#field': '#white', '#accent': '#brand' }}`. It is applied to the root and to the popover, because the popover renders in a portal.
- **Size and state:** the `size` prop reaches the sized parts as `size=small` in their state maps. The icon, check and option label read the state of the part that contains them, for example `@parent(open)` or `@parent(selected)`.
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
 34    /** Styles of the root. */
 35    styles?: Styles;
 36    /** Token values (`#field`, `#border`, …) for this ComboBox and its popover. */
 37    tokens?: Tokens;
 38    labelStyles?: Styles;
 39    fieldStyles?: Styles;
 40    inputStyles?: Styles;
 41    buttonStyles?: Styles;
 42    iconStyles?: Styles;
 43    descriptionStyles?: Styles;
 44    errorStyles?: Styles;
 45    popoverStyles?: Styles;
 46    listboxStyles?: Styles;
 47    optionStyles?: Styles;
 48    checkStyles?: Styles;
 49    optionLabelStyles?: Styles;
 50  }
 51  
 52  const Root = tasty({
 53    as: AriaComboBox<ComboBoxItem>,
 54    styles: {
 55      display: 'flex',
 56      flow: 'column',
 57      gap: '.75x',
 58      width: '30x',
 59    },
 60  });
 61  
 62  const Label = tasty({
 63    as: AriaLabel,
 64    styles: {
 65      preset: 'caption / strong',
 66      color: { '': '#text', '@parent(disabled)': '#text-disabled' },
 67    },
 68  });
 69  
 70  const Field = tasty({
 71    as: AriaGroup,
 72    styles: {
 73      display: 'flex',
 74      flow: 'row',
 75      align: 'center',
 76      gap: '.5x',
 77      boxSizing: 'border-box',
 78      height: { '': '5x', 'size=small': '4x' },
 79      radius: { '': '1x', 'size=small': '.75x' },
 80      padding: { '': '0 .5x 0 1.5x', 'size=small': '0 .5x 0 1.25x' },
 81      fill: { '': '#field', disabled: '#field-disabled' },
 82      border: {
 83        '': '1bw solid #border',
 84        hovered: '1bw solid #border-strong',
 85        'focus-within': '1bw solid #accent',
 86        invalid: '1bw solid #danger',
 87        disabled: '1bw solid #border',
 88      },
 89      outline: {
 90        '': '2bw solid #clear / 0',
 91        'focus-within': '2bw solid #focus / 0',
 92        'focus-within & invalid': '2bw solid #danger-focus / 0',
 93        disabled: '2bw solid #clear / 0',
 94      },
 95      transition: { '': 'border, outline', '@reduced-motion': 'none' },
 96    },
 97  });
 98  
 99  const Input = tasty({
100    as: AriaInput,
101    styles: {
102      preset: 'default',
103      color: { '': '#text', disabled: '#text-disabled' },
104      flexGrow: 1,
105      flexShrink: 1,
106      width: 'min 0',
107      padding: 0,
108      margin: 0,
109      border: 'none',
110      fill: '#clear',
111      outline: 'none',
112      '&::placeholder': {
113        color: { '': '#text-soft', disabled: '#text-disabled' },
114        opacity: 1,
115      },
116    },
117  });
118  
119  const Button = tasty({
120    as: AriaButton,
121    styles: {
122      display: 'flex',
123      placeContent: 'center',
124      align: 'center',
125      flexShrink: 0,
126      boxSizing: 'border-box',
127      width: { '': '4x', 'size=small': '3x' },
128      height: { '': '4x', 'size=small': '3x' },
129      radius: { '': '1r', 'size=small': '.5x' },
130      padding: 0,
131      border: 'none',
132      outline: 'none',
133      fill: {
134        '': '#clear',
135        hovered: '#hover',
136        pressed: '#pressed',
137        disabled: '#clear',
138      },
139      transition: { '': 'fill', '@reduced-motion': 'none' },
140    },
141  });
142  
143  const Icon = tasty({
144    as: ChevronIcon,
145    styles: {
146      display: 'block',
147      color: { '': '#text-soft', '@parent(disabled)': '#text-disabled' },
148      rotate: { '': '0deg', '@parent(open)': '180deg' },
149      transition: { '': 'rotate ease-out', '@reduced-motion': 'none' },
150    },
151  });
152  
153  const Description = tasty({
154    as: AriaText,
155    styles: {
156      preset: 'caption',
157      color: '#text-soft',
158    },
159  });
160  
161  const ErrorMessage = tasty({
162    as: AriaFieldError,
163    styles: {
164      preset: 'caption',
165      color: '#danger-text',
166    },
167  });
168  
169  const Popover = tasty({
170    as: AriaPopover,
171    styles: {
172      display: 'flex',
173      flow: 'column',
174      boxSizing: 'border-box',
175      width: '$trigger-width',
176      padding: '.5x',
177      border: '1bw solid #border',
178      radius: { '': '1cr', 'size=small': '1x' },
179      fill: '#popover',
180      shadow: '0 1x 3x #shadow',
181      opacity: { '': 1, 'entering | exiting': 0 },
182      translate: {
183        '': '0 0',
184        entering: '0 -.5x',
185        exiting: '0 -.5x',
186        'placement=top & entering': '0 .5x',
187        'placement=top & exiting': '0 .5x',
188      },
189      transition: {
190        '': 'opacity ease-out, translate ease-out',
191        exiting:
192          'opacity $exit-duration ease-in, translate $exit-duration ease-in',
193        '@reduced-motion': 'none',
194      },
195    },
196  });
197  
198  const ListBox = tasty({
199    as: AriaListBox<ComboBoxItem>,
200    styles: {
201      display: 'flex',
202      flow: 'column',
203      flexGrow: 1,
204      height: 'min 0',
205      overflow: 'auto',
206      outline: 'none',
207    },
208  });
209  
210  const Option = tasty({
211    as: AriaListBoxItem<ComboBoxItem>,
212    styles: {
213      display: 'flex',
214      flow: 'row',
215      align: 'center',
216      flexShrink: 0,
217      gap: '1x',
218      boxSizing: 'border-box',
219      height: { '': '4x', 'size=small': '3.5x' },
220      padding: '0 1x',
221      radius: { '': '1r', 'size=small': '.5x' },
222      outline: 'none',
223      cursor: { '': 'pointer', disabled: 'default' },
224      fill: {
225        '': '#clear',
226        'hovered | focused': '#hover',
227        disabled: '#clear',
228      },
229    },
230  });
231  
232  const Check = tasty({
233    as: CheckIcon,
234    styles: {
235      display: 'block',
236      flexShrink: 0,
237      color: '#accent',
238      visibility: {
239        '': 'hidden',
240        '@parent(selected)': 'visible',
241        '@parent(disabled)': 'hidden',
242      },
243    },
244  });
245  
246  const OptionLabel = tasty({
247    as: 'span',
248    styles: {
249      preset: { '': 'default', '@parent(selected)': 'default / strong' },
250      color: { '': '#text', '@parent(disabled)': '#text-disabled' },
251    },
252  });
253  
254  /**
255   * A ComboBox built on React Aria Components and styled with Tasty.
256   *
257   * Every part is a Tasty component, so each has a `styles` prop: `styles` for
258   * the root and `<part>Styles` for the others. Each takes a style object, and a
259   * state map without `''` changes only that state. `tokens` sets color tokens
260   * for this ComboBox and its popover.
261   */
262  export function ComboBox({
263    items,
264    label,
265    placeholder,
266    description,
267    errorMessage,
268    size = 'medium',
269    styles,
270    tokens,
271    labelStyles,
272    fieldStyles,
273    inputStyles,
274    buttonStyles,
275    iconStyles,
276    descriptionStyles,
277    errorStyles,
278    popoverStyles,
279    listboxStyles,
280    optionStyles,
281    checkStyles,
282    optionLabelStyles,
283    ...props
284  }: ComboBoxProps) {
285    const mods = { size };
286    return (
287      <Root
288        {...props}
289        items={items}
290        data-part="root"
291        mods={mods}
292        styles={styles}
293        tokens={tokens}
294      >
295        <Label data-part="label" styles={labelStyles}>
296          {label}
297        </Label>
298        <Field data-part="field" mods={mods} styles={fieldStyles}>
299          <Input
300            data-part="input"
301            placeholder={placeholder}
302            styles={inputStyles}
303          />
304          <Button data-part="button" mods={mods} styles={buttonStyles}>
305            <Icon data-part="icon" styles={iconStyles} />
306          </Button>
307        </Field>
308        {description && (
309          <Description
310            slot="description"
311            data-part="description"
312            styles={descriptionStyles}
313          >
314            {description}
315          </Description>
316        )}
317        {errorMessage && (
318          <ErrorMessage data-part="error" styles={errorStyles}>
319            {errorMessage}
320          </ErrorMessage>
321        )}
322        <Popover
323          data-part="popover"
324          mods={mods}
325          styles={popoverStyles}
326          tokens={tokens}
327          offset={4}
328          maxHeight={280}
329        >
330          <ListBox data-part="listbox" styles={listboxStyles}>
331            {(item: ComboBoxItem) => (
332              <Option
333                id={item.id}
334                textValue={item.name}
335                data-part="option"
336                mods={mods}
337                styles={optionStyles}
338              >
339                <Check data-part="check" styles={checkStyles} />
340                <OptionLabel data-part="option-label" styles={optionLabelStyles}>
341                  {item.name}
342                </OptionLabel>
343              </Option>
344            )}
345          </ListBox>
346        </Popover>
347      </Root>
348    );
349  }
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
13    tokens: {
14      ...colorTokens,
15      $transition: '150ms',
16      '$exit-duration': '100ms',
17    },
18    presets: {
19      default: {
20        fontSize: '14px',
21        lineHeight: '20px',
22        fontWeight: '400',
23        boldFontWeight: '600',
24      },
25      caption: {
26        fontSize: '12px',
27        lineHeight: '16px',
28        fontWeight: '400',
29        boldFontWeight: '600',
30      },
31    },
32  });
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
10    tokens: [...Object.keys(colorTokens), '$transition', '$exit-duration'],
11    states: ['@dark', '@high-contrast', '@reduced-motion'],
12    presets: ['default', 'caption'],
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
@@ -29,13 +31,233 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** Styles of the root. */
+  styles?: Styles;
+  /** Token values (`#field`, `#border`, …) for this ComboBox and its popover. */
+  tokens?: Tokens;
+  labelStyles?: Styles;
+  fieldStyles?: Styles;
+  inputStyles?: Styles;
+  buttonStyles?: Styles;
+  iconStyles?: Styles;
+  descriptionStyles?: Styles;
+  errorStyles?: Styles;
+  popoverStyles?: Styles;
+  listboxStyles?: Styles;
+  optionStyles?: Styles;
+  checkStyles?: Styles;
+  optionLabelStyles?: Styles;
 }
 
+const Root = tasty({
+  as: AriaComboBox<ComboBoxItem>,
+  styles: {
+    display: 'flex',
+    flow: 'column',
+    gap: '.75x',
+    width: '30x',
+  },
+});
+
+const Label = tasty({
+  as: AriaLabel,
+  styles: {
+    preset: 'caption / strong',
+    color: { '': '#text', '@parent(disabled)': '#text-disabled' },
+  },
+});
+
+const Field = tasty({
+  as: AriaGroup,
+  styles: {
+    display: 'flex',
+    flow: 'row',
+    align: 'center',
+    gap: '.5x',
+    boxSizing: 'border-box',
+    height: { '': '5x', 'size=small': '4x' },
+    radius: { '': '1x', 'size=small': '.75x' },
+    padding: { '': '0 .5x 0 1.5x', 'size=small': '0 .5x 0 1.25x' },
+    fill: { '': '#field', disabled: '#field-disabled' },
+    border: {
+      '': '1bw solid #border',
+      hovered: '1bw solid #border-strong',
+      'focus-within': '1bw solid #accent',
+      invalid: '1bw solid #danger',
+      disabled: '1bw solid #border',
+    },
+    outline: {
+      '': '2bw solid #clear / 0',
+      'focus-within': '2bw solid #focus / 0',
+      'focus-within & invalid': '2bw solid #danger-focus / 0',
+      disabled: '2bw solid #clear / 0',
+    },
+    transition: { '': 'border, outline', '@reduced-motion': 'none' },
+  },
+});
+
+const Input = tasty({
+  as: AriaInput,
+  styles: {
+    preset: 'default',
+    color: { '': '#text', disabled: '#text-disabled' },
+    flexGrow: 1,
+    flexShrink: 1,
+    width: 'min 0',
+    padding: 0,
+    margin: 0,
+    border: 'none',
+    fill: '#clear',
+    outline: 'none',
+    '&::placeholder': {
+      color: { '': '#text-soft', disabled: '#text-disabled' },
+      opacity: 1,
+    },
+  },
+});
+
+const Button = tasty({
+  as: AriaButton,
+  styles: {
+    display: 'flex',
+    placeContent: 'center',
+    align: 'center',
+    flexShrink: 0,
+    boxSizing: 'border-box',
+    width: { '': '4x', 'size=small': '3x' },
+    height: { '': '4x', 'size=small': '3x' },
+    radius: { '': '1r', 'size=small': '.5x' },
+    padding: 0,
+    border: 'none',
+    outline: 'none',
+    fill: {
+      '': '#clear',
+      hovered: '#hover',
+      pressed: '#pressed',
+      disabled: '#clear',
+    },
+    transition: { '': 'fill', '@reduced-motion': 'none' },
+  },
+});
+
+const Icon = tasty({
+  as: ChevronIcon,
+  styles: {
+    display: 'block',
+    color: { '': '#text-soft', '@parent(disabled)': '#text-disabled' },
+    rotate: { '': '0deg', '@parent(open)': '180deg' },
+    transition: { '': 'rotate ease-out', '@reduced-motion': 'none' },
+  },
+});
+
+const Description = tasty({
+  as: AriaText,
+  styles: {
+    preset: 'caption',
+    color: '#text-soft',
+  },
+});
+
+const ErrorMessage = tasty({
+  as: AriaFieldError,
+  styles: {
+    preset: 'caption',
+    color: '#danger-text',
+  },
+});
+
+const Popover = tasty({
+  as: AriaPopover,
+  styles: {
+    display: 'flex',
+    flow: 'column',
+    boxSizing: 'border-box',
+    width: '$trigger-width',
+    padding: '.5x',
+    border: '1bw solid #border',
+    radius: { '': '1cr', 'size=small': '1x' },
+    fill: '#popover',
+    shadow: '0 1x 3x #shadow',
+    opacity: { '': 1, 'entering | exiting': 0 },
+    translate: {
+      '': '0 0',
+      entering: '0 -.5x',
+      exiting: '0 -.5x',
+      'placement=top & entering': '0 .5x',
+      'placement=top & exiting': '0 .5x',
+    },
+    transition: {
+      '': 'opacity ease-out, translate ease-out',
+      exiting:
+        'opacity $exit-duration ease-in, translate $exit-duration ease-in',
+      '@reduced-motion': 'none',
+    },
+  },
+});
+
+const ListBox = tasty({
+  as: AriaListBox<ComboBoxItem>,
+  styles: {
+    display: 'flex',
+    flow: 'column',
+    flexGrow: 1,
+    height: 'min 0',
+    overflow: 'auto',
+    outline: 'none',
+  },
+});
+
+const Option = tasty({
+  as: AriaListBoxItem<ComboBoxItem>,
+  styles: {
+    display: 'flex',
+    flow: 'row',
+    align: 'center',
+    flexShrink: 0,
+    gap: '1x',
+    boxSizing: 'border-box',
+    height: { '': '4x', 'size=small': '3.5x' },
+    padding: '0 1x',
+    radius: { '': '1r', 'size=small': '.5x' },
+    outline: 'none',
+    cursor: { '': 'pointer', disabled: 'default' },
+    fill: {
+      '': '#clear',
+      'hovered | focused': '#hover',
+      disabled: '#clear',
+    },
+  },
+});
+
+const Check = tasty({
+  as: CheckIcon,
+  styles: {
+    display: 'block',
+    flexShrink: 0,
+    color: '#accent',
+    visibility: {
+      '': 'hidden',
+      '@parent(selected)': 'visible',
+      '@parent(disabled)': 'hidden',
+    },
+  },
+});
+
+const OptionLabel = tasty({
+  as: 'span',
+  styles: {
+    preset: { '': 'default', '@parent(selected)': 'default / strong' },
+    color: { '': '#text', '@parent(disabled)': '#text-disabled' },
+  },
+});
+
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components and styled with Tasty.
  *
- * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * Every part is a Tasty component, so each has a `styles` prop: `styles` for
+ * the root and `<part>Styles` for the others. Each takes a style object, and a
+ * state map without `''` changes only that state. `tokens` sets color tokens
+ * for this ComboBox and its popover.
  */
 export function ComboBox({
   items,
@@ -44,35 +266,84 @@
   description,
   errorMessage,
   size = 'medium',
+  styles,
+  tokens,
+  labelStyles,
+  fieldStyles,
+  inputStyles,
+  buttonStyles,
+  iconStyles,
+  descriptionStyles,
+  errorStyles,
+  popoverStyles,
+  listboxStyles,
+  optionStyles,
+  checkStyles,
+  optionLabelStyles,
   ...props
 }: ComboBoxProps) {
+  const mods = { size };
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
+      mods={mods}
+      styles={styles}
+      tokens={tokens}
+    >
+      <Label data-part="label" styles={labelStyles}>
+        {label}
+      </Label>
+      <Field data-part="field" mods={mods} styles={fieldStyles}>
+        <Input
+          data-part="input"
+          placeholder={placeholder}
+          styles={inputStyles}
+        />
+        <Button data-part="button" mods={mods} styles={buttonStyles}>
+          <Icon data-part="icon" styles={iconStyles} />
         </Button>
-      </Group>
+      </Field>
       {description && (
-        <Text slot="description" data-part="description">
+        <Description
+          slot="description"
+          data-part="description"
+          styles={descriptionStyles}
+        >
           {description}
-        </Text>
+        </Description>
       )}
       {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
+        <ErrorMessage data-part="error" styles={errorStyles}>
+          {errorMessage}
+        </ErrorMessage>
       )}
-      <Popover data-part="popover" data-size={size} offset={4} maxHeight={280}>
-        <ListBox data-part="listbox">
+      <Popover
+        data-part="popover"
+        mods={mods}
+        styles={popoverStyles}
+        tokens={tokens}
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
+              mods={mods}
+              styles={optionStyles}
+            >
+              <Check data-part="check" styles={checkStyles} />
+              <OptionLabel data-part="option-label" styles={optionLabelStyles}>
+                {item.name}
+              </OptionLabel>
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
@@ -8,6 +8,25 @@
   states: {
     '@dark': '@media(prefers-color-scheme: dark)',
     '@high-contrast': '@media(prefers-contrast: more)',
+    '@reduced-motion': '@media(prefers-reduced-motion: reduce)',
+  },
+  tokens: {
+    ...colorTokens,
+    $transition: '150ms',
+    '$exit-duration': '100ms',
+  },
+  presets: {
+    default: {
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
+  tokens: [...Object.keys(colorTokens), '$transition', '$exit-duration'],
+  states: ['@dark', '@high-contrast', '@reduced-motion'],
+  presets: ['default', 'caption'],
 } satisfies TastyExtensionConfig & TastyValidationConfig;
```
