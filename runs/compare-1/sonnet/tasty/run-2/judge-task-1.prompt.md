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
The ComboBox is now styled with Tasty to match `SPEC.md`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `tasty:config-sync` all pass, and `pnpm screenshot` saved its images.

I only looked at two of the screenshots, `page.png` and `open.png`, not `open-custom.png`. Those two look right: sizes, invalid and disabled fields, and the open list with the selected checkmark and the rotated chevron. I did not check hover, press, the opening/closing animation, the top placement or reduced motion in a browser.

I also added to the Tasty setup, since the spec's values weren't there: two typography presets (`default`, `caption`), a 150ms `$transition` and a 100ms `$close-transition`, and a `@reduced-motion` state. Both `src/tasty-setup.ts` and `tasty.config.ts` list them. I also removed `className` and `style` from `ComboBoxProps`, because Tasty now owns them; `pnpm typecheck` still passes with the demo and gallery.

## How to customize it

Each part is its own `tasty()` component with a matching `*Styles` prop on `ComboBox`.

- **Props:**
  - `styles` — the root.
  - `labelStyles`, `fieldStyles`, `inputStyles`, `buttonStyles`, `iconStyles`, `descriptionStyles`, `errorStyles` — the parts above the popover.
  - `popoverStyles`, `listboxStyles`, `optionStyles`, `checkStyles`, `optionLabelStyles` — the popover and its list.
- **Wrapping:** `tasty(ComboBox, { fieldStyles: {…}, tokens: {…} })` merges your styles with the defaults.
- **One state:** a state map without a `''` key changes only the states you list. For example, `fieldStyles: { border: { hovered: '1bw solid #brand' } }` changes just the hover border.
- **Tokens:** the `tokens` prop, for example `tokens={{ '#accent': '#brand' }}`, changes the color tokens for that one ComboBox. It is also passed to the popover, which renders in a portal.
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
  6    FieldError as AriaFieldError,
  7    Group,
  8    Input as AriaInput,
  9    Label as AriaLabel,
 10    ListBox as AriaListBox,
 11    ListBoxItem,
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
 34    /** Styles of the root. Capitalized keys style sub-elements of the root. */
 35    styles?: Styles;
 36    labelStyles?: Styles;
 37    fieldStyles?: Styles;
 38    inputStyles?: Styles;
 39    buttonStyles?: Styles;
 40    iconStyles?: Styles;
 41    descriptionStyles?: Styles;
 42    errorStyles?: Styles;
 43    popoverStyles?: Styles;
 44    listboxStyles?: Styles;
 45    optionStyles?: Styles;
 46    checkStyles?: Styles;
 47    optionLabelStyles?: Styles;
 48    /** Token values (`'#accent'`, ...) for this ComboBox and its popover. */
 49    tokens?: Tokens;
 50  }
 51  
 52  // The root: a vertical stack. React Aria sets `data-disabled`, `data-invalid`,
 53  // `data-open` and `data-focused` on it; the parts read them with `@parent()`.
 54  const Root = tasty({
 55    as: AriaComboBox<ComboBoxItem>,
 56    styles: {
 57      display: 'flex',
 58      flow: 'column',
 59      gap: '1r',
 60      width: '30x',
 61    },
 62  });
 63  
 64  const Label = tasty({
 65    as: AriaLabel,
 66    styles: {
 67      preset: 'caption / strong',
 68      color: { '': '#text', '@parent(disabled)': '#text-disabled' },
 69    },
 70  });
 71  
 72  const Field = tasty({
 73    as: Group,
 74    styles: {
 75      display: 'flex',
 76      flow: 'row',
 77      placeItems: 'center stretch',
 78      gap: '.5x',
 79      height: { '': '5x', 'size=small': '4x' },
 80      padding: { '': '0 .5x 0 1.5x', 'size=small': '0 .5x 0 1.25x' },
 81      radius: { '': '1x', 'size=small': '1r' },
 82      fill: { '': '#field', disabled: '#field-disabled' },
 83      border: {
 84        '': '1bw solid #border',
 85        hovered: '1bw solid #border-strong',
 86        'focus-within': '1bw solid #accent',
 87        invalid: '1bw solid #danger',
 88        disabled: '1bw solid #border',
 89      },
 90      outline: {
 91        '': '.25x solid #clear / 0',
 92        'focus-within': '.25x solid #focus / 0',
 93        'focus-within & invalid': '.25x solid #danger-focus / 0',
 94        disabled: '.25x solid #clear / 0',
 95      },
 96      transition: {
 97        '': 'border ease-out, outline ease-out',
 98        '@reduced-motion': 'none',
 99      },
100    },
101  });
102  
103  const Input = tasty({
104    as: AriaInput,
105    styles: {
106      preset: 'default',
107      flexGrow: 1,
108      width: 'min 0',
109      padding: 0,
110      border: 'none',
111      outline: 'none',
112      fill: '#clear',
113      color: { '': '#text', disabled: '#text-disabled' },
114      Placeholder: {
115        $: '&::placeholder',
116        color: { '': '#text-soft', '@parent(disabled)': '#text-disabled' },
117      },
118    },
119  });
120  
121  const Button = tasty({
122    as: AriaButton,
123    styles: {
124      display: 'grid',
125      placeItems: 'center',
126      flexShrink: 0,
127      width: { '': '4x', 'size=small': '3x' },
128      height: { '': '4x', 'size=small': '3x' },
129      padding: 0,
130      border: 'none',
131      radius: { '': '1r', 'size=small': '.5x' },
132      fill: {
133        '': '#clear',
134        hovered: '#hover',
135        pressed: '#pressed',
136        disabled: '#clear',
137      },
138      transition: { '': 'fill ease-out', '@reduced-motion': 'none' },
139    },
140  });
141  
142  const Icon = tasty({
143    as: ChevronIcon,
144    styles: {
145      color: { '': '#text-soft', '@parent(disabled)': '#text-disabled' },
146      rotate: { '': '0deg', '@parent(open)': '180deg' },
147      transition: { '': 'rotate ease-out', '@reduced-motion': 'none' },
148    },
149  });
150  
151  const Description = tasty({
152    as: Text,
153    styles: { preset: 'caption', color: '#text-soft' },
154  });
155  
156  const Error = tasty({
157    as: AriaFieldError,
158    styles: { preset: 'caption', color: '#danger-text' },
159  });
160  
161  // The popover renders in a portal: it doesn't see the root's states or
162  // tokens, so it gets `size` as a mod and the root's `tokens` as a prop.
163  const Popover = tasty({
164    as: AriaPopover,
165    styles: {
166      display: 'flex',
167      flow: 'column',
168      width: '$trigger-width',
169      padding: '.5x',
170      border: '1bw solid #border',
171      radius: { '': '1cr', 'size=small': '1x' },
172      fill: '#popover',
173      shadow: '0 1x 3x #shadow',
174      opacity: { '': 1, 'entering | exiting': 0 },
175      translate: {
176        '': '0 0',
177        'entering | exiting': '0 -.5x',
178        'placement=top & (entering | exiting)': '0 .5x',
179      },
180      transition: {
181        '': 'opacity ease-out, translate ease-out',
182        exiting:
183          'opacity $close-transition ease-in, translate $close-transition ease-in',
184        '@reduced-motion': 'none',
185      },
186    },
187  });
188  
189  const ListBox = tasty({
190    as: AriaListBox<ComboBoxItem>,
191    styles: {
192      display: 'flex',
193      flow: 'column',
194      height: 'min 0',
195      overflow: 'auto',
196      outline: 'none',
197    },
198  });
199  
200  const Option = tasty({
201    as: ListBoxItem<ComboBoxItem>,
202    styles: {
203      display: 'flex',
204      flow: 'row',
205      placeItems: 'center stretch',
206      gap: '1x',
207      flexShrink: 0,
208      height: { '': '4x', 'size=small': '3.5x' },
209      padding: '0 1x',
210      radius: { '': '1r', 'size=small': '.5x' },
211      outline: 'none',
212      cursor: 'default',
213      fill: { '': '#clear', 'focused | hovered': '#hover', disabled: '#clear' },
214    },
215  });
216  
217  const Check = tasty({
218    as: CheckIcon,
219    styles: {
220      flexShrink: 0,
221      color: '#accent',
222      visibility: {
223        '': 'hidden',
224        '@parent(selected)': 'visible',
225        '@parent(disabled)': 'hidden',
226      },
227    },
228  });
229  
230  const OptionLabel = tasty({
231    as: 'span',
232    styles: {
233      preset: { '': 'default', '@parent(selected)': 'default / strong' },
234      color: { '': '#text', '@parent(disabled)': '#text-disabled' },
235    },
236  });
237  
238  /**
239   * A ComboBox built on React Aria Components, styled with Tasty.
240   *
241   * Every part carries a `data-part` attribute, and the root and the popover a
242   * `data-size` attribute. Customize with `styles` (root) and one `<part>Styles`
243   * prop per part, and with `tokens`; for example
244   * `tasty(ComboBox, { fieldStyles: { border: { hovered: '1bw solid #brand' } } })`.
245   */
246  export function ComboBox({
247    items,
248    label,
249    placeholder,
250    description,
251    errorMessage,
252    size = 'medium',
253    styles,
254    labelStyles,
255    fieldStyles,
256    inputStyles,
257    buttonStyles,
258    iconStyles,
259    descriptionStyles,
260    errorStyles,
261    popoverStyles,
262    listboxStyles,
263    optionStyles,
264    checkStyles,
265    optionLabelStyles,
266    tokens,
267    ...props
268  }: ComboBoxProps) {
269    const mods = { size };
270  
271    return (
272      <Root
273        {...props}
274        items={items}
275        styles={styles}
276        tokens={tokens}
277        data-part="root"
278        data-size={size}
279      >
280        <Label data-part="label" styles={labelStyles} mods={mods}>
281          {label}
282        </Label>
283        <Field data-part="field" styles={fieldStyles} mods={mods}>
284          <Input
285            data-part="input"
286            placeholder={placeholder}
287            styles={inputStyles}
288            mods={mods}
289          />
290          <Button data-part="button" styles={buttonStyles} mods={mods}>
291            <Icon data-part="icon" styles={iconStyles} mods={mods} />
292          </Button>
293        </Field>
294        {description && (
295          <Description
296            slot="description"
297            data-part="description"
298            styles={descriptionStyles}
299            mods={mods}
300          >
301            {description}
302          </Description>
303        )}
304        {errorMessage && (
305          <Error data-part="error" styles={errorStyles} mods={mods}>
306            {errorMessage}
307          </Error>
308        )}
309        <Popover
310          data-part="popover"
311          data-size={size}
312          offset={4}
313          maxHeight={280}
314          styles={popoverStyles}
315          tokens={tokens}
316          mods={mods}
317        >
318          <ListBox data-part="listbox" styles={listboxStyles} mods={mods}>
319            {(item: ComboBoxItem) => (
320              <Option
321                id={item.id}
322                textValue={item.name}
323                data-part="option"
324                styles={optionStyles}
325                mods={mods}
326              >
327                <Check data-part="check" styles={checkStyles} mods={mods} />
328                <OptionLabel
329                  data-part="option-label"
330                  styles={optionLabelStyles}
331                  mods={mods}
332                >
333                  {item.name}
334                </OptionLabel>
335              </Option>
336            )}
337          </ListBox>
338        </Popover>
339      </Root>
340    );
341  }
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
20      caption: {
21        fontSize: '12px',
22        lineHeight: '16px',
23        fontWeight: '400',
24        boldFontWeight: '600',
25      },
26    },
27    tokens: {
28      ...colorTokens,
29      $transition: '150ms',
30      '$close-transition': '100ms',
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
10    tokens: [...Object.keys(colorTokens), '$close-transition'],
11    states: ['@dark', '@high-contrast', '@reduced-motion'],
12    presets: ['default', 'caption'],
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
-  FieldError,
+  FieldError as AriaFieldError,
   Group,
-  Input,
-  Label,
-  ListBox,
+  Input as AriaInput,
+  Label as AriaLabel,
+  ListBox as AriaListBox,
   ListBoxItem,
-  Popover,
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
@@ -29,13 +31,217 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** Styles of the root. Capitalized keys style sub-elements of the root. */
+  styles?: Styles;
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
+  /** Token values (`'#accent'`, ...) for this ComboBox and its popover. */
+  tokens?: Tokens;
 }
 
+// The root: a vertical stack. React Aria sets `data-disabled`, `data-invalid`,
+// `data-open` and `data-focused` on it; the parts read them with `@parent()`.
+const Root = tasty({
+  as: AriaComboBox<ComboBoxItem>,
+  styles: {
+    display: 'flex',
+    flow: 'column',
+    gap: '1r',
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
+  as: Group,
+  styles: {
+    display: 'flex',
+    flow: 'row',
+    placeItems: 'center stretch',
+    gap: '.5x',
+    height: { '': '5x', 'size=small': '4x' },
+    padding: { '': '0 .5x 0 1.5x', 'size=small': '0 .5x 0 1.25x' },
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
+      '': '.25x solid #clear / 0',
+      'focus-within': '.25x solid #focus / 0',
+      'focus-within & invalid': '.25x solid #danger-focus / 0',
+      disabled: '.25x solid #clear / 0',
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
+    preset: 'default',
+    flexGrow: 1,
+    width: 'min 0',
+    padding: 0,
+    border: 'none',
+    outline: 'none',
+    fill: '#clear',
+    color: { '': '#text', disabled: '#text-disabled' },
+    Placeholder: {
+      $: '&::placeholder',
+      color: { '': '#text-soft', '@parent(disabled)': '#text-disabled' },
+    },
+  },
+});
+
+const Button = tasty({
+  as: AriaButton,
+  styles: {
+    display: 'grid',
+    placeItems: 'center',
+    flexShrink: 0,
+    width: { '': '4x', 'size=small': '3x' },
+    height: { '': '4x', 'size=small': '3x' },
+    padding: 0,
+    border: 'none',
+    radius: { '': '1r', 'size=small': '.5x' },
+    fill: {
+      '': '#clear',
+      hovered: '#hover',
+      pressed: '#pressed',
+      disabled: '#clear',
+    },
+    transition: { '': 'fill ease-out', '@reduced-motion': 'none' },
+  },
+});
+
+const Icon = tasty({
+  as: ChevronIcon,
+  styles: {
+    color: { '': '#text-soft', '@parent(disabled)': '#text-disabled' },
+    rotate: { '': '0deg', '@parent(open)': '180deg' },
+    transition: { '': 'rotate ease-out', '@reduced-motion': 'none' },
+  },
+});
+
+const Description = tasty({
+  as: Text,
+  styles: { preset: 'caption', color: '#text-soft' },
+});
+
+const Error = tasty({
+  as: AriaFieldError,
+  styles: { preset: 'caption', color: '#danger-text' },
+});
+
+// The popover renders in a portal: it doesn't see the root's states or
+// tokens, so it gets `size` as a mod and the root's `tokens` as a prop.
+const Popover = tasty({
+  as: AriaPopover,
+  styles: {
+    display: 'flex',
+    flow: 'column',
+    width: '$trigger-width',
+    padding: '.5x',
+    border: '1bw solid #border',
+    radius: { '': '1cr', 'size=small': '1x' },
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
+        'opacity $close-transition ease-in, translate $close-transition ease-in',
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
+    height: 'min 0',
+    overflow: 'auto',
+    outline: 'none',
+  },
+});
+
+const Option = tasty({
+  as: ListBoxItem<ComboBoxItem>,
+  styles: {
+    display: 'flex',
+    flow: 'row',
+    placeItems: 'center stretch',
+    gap: '1x',
+    flexShrink: 0,
+    height: { '': '4x', 'size=small': '3.5x' },
+    padding: '0 1x',
+    radius: { '': '1r', 'size=small': '.5x' },
+    outline: 'none',
+    cursor: 'default',
+    fill: { '': '#clear', 'focused | hovered': '#hover', disabled: '#clear' },
+  },
+});
+
+const Check = tasty({
+  as: CheckIcon,
+  styles: {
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
+ * A ComboBox built on React Aria Components, styled with Tasty.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * `data-size` attribute. Customize with `styles` (root) and one `<part>Styles`
+ * prop per part, and with `tokens`; for example
+ * `tasty(ComboBox, { fieldStyles: { border: { hovered: '1bw solid #brand' } } })`.
  */
 export function ComboBox({
   items,
@@ -44,35 +250,92 @@
   description,
   errorMessage,
   size = 'medium',
+  styles,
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
+  tokens,
   ...props
 }: ComboBoxProps) {
+  const mods = { size };
+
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
+      <Label data-part="label" styles={labelStyles} mods={mods}>
+        {label}
+      </Label>
+      <Field data-part="field" styles={fieldStyles} mods={mods}>
+        <Input
+          data-part="input"
+          placeholder={placeholder}
+          styles={inputStyles}
+          mods={mods}
+        />
+        <Button data-part="button" styles={buttonStyles} mods={mods}>
+          <Icon data-part="icon" styles={iconStyles} mods={mods} />
         </Button>
-      </Group>
+      </Field>
       {description && (
-        <Text slot="description" data-part="description">
+        <Description
+          slot="description"
+          data-part="description"
+          styles={descriptionStyles}
+          mods={mods}
+        >
           {description}
-        </Text>
+        </Description>
       )}
       {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
+        <Error data-part="error" styles={errorStyles} mods={mods}>
+          {errorMessage}
+        </Error>
       )}
-      <Popover data-part="popover" data-size={size} offset={4} maxHeight={280}>
-        <ListBox data-part="listbox">
+      <Popover
+        data-part="popover"
+        data-size={size}
+        offset={4}
+        maxHeight={280}
+        styles={popoverStyles}
+        tokens={tokens}
+        mods={mods}
+      >
+        <ListBox data-part="listbox" styles={listboxStyles} mods={mods}>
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
+              mods={mods}
+            >
+              <Check data-part="check" styles={checkStyles} mods={mods} />
+              <OptionLabel
+                data-part="option-label"
+                styles={optionLabelStyles}
+                mods={mods}
+              >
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
+  },
+  tokens: {
+    ...colorTokens,
+    $transition: '150ms',
+    '$close-transition': '100ms',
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
+  tokens: [...Object.keys(colorTokens), '$close-transition'],
+  states: ['@dark', '@high-contrast', '@reduced-motion'],
+  presets: ['default', 'caption'],
 } satisfies TastyExtensionConfig & TastyValidationConfig;
```
