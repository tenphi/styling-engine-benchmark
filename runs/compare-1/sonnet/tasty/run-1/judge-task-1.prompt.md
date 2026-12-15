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
The ComboBox is now styled with Tasty to match `SPEC.md`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `tasty:config-sync` pass, and the screenshots look right. I checked the page and open-list screenshots by eye only. Hover, press, the closing animation and reduced motion were not checked in a browser, and I didn't look at the third screenshot (`screenshots/open-custom.png`).

Most of the field and button sizes, the popover radii and the 6px root gap come out of Tasty units (`x`, `r`, `cr`). I didn't print the generated CSS to confirm the pixel values. The popover width reads React Aria's `--trigger-width`.

Besides `src/ComboBox.tsx`, I edited `src/tasty-setup.ts` and `tasty.config.ts`. They now add:
- A `@reduced-motion` state.
- `caption` and `body` text presets.
- `$motion-in` (150ms) and `$motion-out` (100ms) duration tokens.

**How to customize it**

Every part is its own `tasty()` component and gets its own styles prop on `ComboBox`:
- `styles` for the root.
- `labelStyles`, `fieldStyles`, `inputStyles`, `buttonStyles`, `iconStyles`, `descriptionStyles`, `errorStyles`, `popoverStyles`, `listboxStyles`, `optionStyles`, `checkStyles`, `optionLabelStyles`.
- `tokens` overrides color tokens (for example `{ '#accent': '#brand' }`) for that ComboBox and its popover. The popover renders in a portal, so `ComboBox` passes it the tokens itself.

You can pass these as props, or extend the component once:

```tsx
const BrandComboBox = tasty(ComboBox, {
  fieldStyles: { radius: 'round', border: { hovered: '1bw #brand' } },
  tokens: { '#accent': '#brand' },
});
```

A state map without a `''` key merges into the part's existing states. That example changes only the field's hover border and leaves the other border states alone.

The popover's state-dependent styles (size, placement, entering and exiting) can be changed the same way through `popoverStyles`.
````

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
  7    Group as AriaGroup,
  8    Input as AriaInput,
  9    Label as AriaLabel,
 10    ListBox as AriaListBox,
 11    ListBoxItem as AriaListBoxItem,
 12    Popover as AriaPopover,
 13    Text as AriaText,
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
 24  const Root = tasty({
 25    as: AriaComboBox<ComboBoxItem>,
 26    styles: {
 27      display: 'flex',
 28      flow: 'column',
 29      gap: '.75x',
 30      width: '30x',
 31    },
 32  });
 33  
 34  const Label = tasty({
 35    as: AriaLabel,
 36    styles: {
 37      preset: 'caption / strong',
 38      color: { '': '#text', '@parent(disabled)': '#text-disabled' },
 39    },
 40  });
 41  
 42  const Field = tasty({
 43    as: AriaGroup,
 44    styles: {
 45      display: 'flex',
 46      flow: 'row',
 47      placeItems: 'center stretch',
 48      gap: '.5x',
 49      height: { '': '5x', 'size=small': '4x' },
 50      radius: { '': '1x', 'size=small': '.75x' },
 51      padding: { '': '0 .5x 0 1.5x', 'size=small': '0 .5x 0 1.25x' },
 52      fill: { '': '#field', disabled: '#field-disabled' },
 53      border: {
 54        '': '1bw #border',
 55        hovered: '1bw #border-strong',
 56        'focus-within': '1bw #accent',
 57        invalid: '1bw #danger',
 58        disabled: '1bw #border',
 59      },
 60      outline: {
 61        '': '.25x #clear / 0',
 62        'focus-within': '.25x #focus / 0',
 63        'invalid & focus-within': '.25x #danger-focus / 0',
 64        disabled: '.25x #clear / 0',
 65      },
 66      transition: {
 67        '': 'border $motion-in ease-out, outline $motion-in ease-out',
 68        '@reduced-motion': 'none',
 69      },
 70    },
 71  });
 72  
 73  const Input = tasty({
 74    as: AriaInput,
 75    styles: {
 76      flexGrow: 1,
 77      flexShrink: 1,
 78      width: 'min 0',
 79      padding: 0,
 80      border: 'none',
 81      outline: 'none',
 82      fill: '#clear',
 83      preset: 'body',
 84      color: { '': '#text', disabled: '#text-disabled' },
 85      Placeholder: {
 86        $: '&::placeholder',
 87        color: { '': '#text-soft', disabled: '#text-disabled' },
 88        opacity: 1,
 89      },
 90    },
 91  });
 92  
 93  const Button = tasty({
 94    as: AriaButton,
 95    styles: {
 96      display: 'flex',
 97      placeContent: 'center',
 98      placeItems: 'center',
 99      flexShrink: 0,
100      width: { '': '4x', 'size=small': '3x' },
101      height: { '': '4x', 'size=small': '3x' },
102      radius: { '': '.75x', 'size=small': '.5x' },
103      padding: 0,
104      border: 'none',
105      outline: 'none',
106      cursor: 'pointer',
107      fill: {
108        '': '#clear',
109        hovered: '#hover',
110        pressed: '#pressed',
111        disabled: '#clear',
112      },
113      transition: {
114        '': 'fill $motion-in ease-out',
115        '@reduced-motion': 'none',
116      },
117    },
118  });
119  
120  const Icon = tasty({
121    as: ChevronIcon,
122    styles: {
123      flexShrink: 0,
124      color: { '': '#text-soft', '@parent(disabled)': '#text-disabled' },
125      rotate: {
126        '': '0deg',
127        '@parent([aria-expanded="true"])': '180deg',
128      },
129      transition: {
130        '': 'rotate $motion-in ease-out',
131        '@reduced-motion': 'none',
132      },
133    },
134  });
135  
136  const Description = tasty({
137    as: AriaText,
138    styles: {
139      preset: 'caption',
140      color: '#text-soft',
141    },
142  });
143  
144  const ErrorMessage = tasty({
145    as: AriaFieldError,
146    styles: {
147      preset: 'caption',
148      color: '#danger-text',
149    },
150  });
151  
152  // The popover renders in a portal, so it takes the root's `tokens` itself.
153  const Popover = tasty({
154    as: AriaPopover,
155    styles: {
156      display: 'flex',
157      flow: 'column',
158      width: '$trigger-width',
159      padding: '.5x',
160      border: '1bw #border',
161      radius: { '': '1cr', 'size=small': '1x' },
162      fill: '#popover',
163      shadow: '0 1x 3x #shadow',
164      opacity: { '': 1, 'entering | exiting': 0 },
165      translate: {
166        '': '0 0',
167        'entering | exiting': '0 -.5x',
168        'placement=top & (entering | exiting)': '0 .5x',
169      },
170      transition: {
171        '': 'opacity $motion-in ease-out, translate $motion-in ease-out',
172        exiting: 'opacity $motion-out ease-in, translate $motion-out ease-in',
173        '@reduced-motion': 'none',
174      },
175    },
176  });
177  
178  const Listbox = tasty({
179    as: AriaListBox<ComboBoxItem>,
180    styles: {
181      display: 'flex',
182      flow: 'column',
183      flexGrow: 1,
184      outline: 'none',
185      overflow: 'auto',
186    },
187  });
188  
189  const Option = tasty({
190    as: AriaListBoxItem<ComboBoxItem>,
191    styles: {
192      display: 'flex',
193      flow: 'row',
194      placeItems: 'center stretch',
195      flexShrink: 0,
196      gap: '1x',
197      height: { '': '4x', 'size=small': '3.5x' },
198      radius: { '': '.75x', 'size=small': '.5x' },
199      padding: '0 1x',
200      outline: 'none',
201      cursor: 'default',
202      fill: {
203        '': '#clear',
204        'hovered | focused': '#hover',
205        disabled: '#clear',
206      },
207    },
208  });
209  
210  const Check = tasty({
211    as: CheckIcon,
212    styles: {
213      flexShrink: 0,
214      color: '#accent',
215      opacity: {
216        '': 0,
217        '@parent(selected)': 1,
218        '@parent(disabled)': 0,
219      },
220    },
221  });
222  
223  const OptionLabel = tasty({
224    as: 'span',
225    styles: {
226      preset: { '': 'body', '@parent(selected)': 'body / strong' },
227      color: { '': '#text', '@parent(disabled)': '#text-disabled' },
228    },
229  });
230  
231  export interface ComboBoxProps extends Omit<
232    AriaComboBoxProps<ComboBoxItem>,
233    'children' | 'items' | 'className' | 'style'
234  > {
235    items: ComboBoxItem[];
236    label: string;
237    placeholder?: string;
238    description?: string;
239    errorMessage?: string;
240    size?: 'small' | 'medium';
241    /** Styles of the root. */
242    styles?: Styles;
243    labelStyles?: Styles;
244    fieldStyles?: Styles;
245    inputStyles?: Styles;
246    buttonStyles?: Styles;
247    iconStyles?: Styles;
248    descriptionStyles?: Styles;
249    errorStyles?: Styles;
250    popoverStyles?: Styles;
251    listboxStyles?: Styles;
252    optionStyles?: Styles;
253    checkStyles?: Styles;
254    optionLabelStyles?: Styles;
255    /** Token values for this ComboBox and its popover, such as `{ '#accent': '#brand' }`. */
256    tokens?: Tokens;
257  }
258  
259  /**
260   * A ComboBox built on React Aria Components and styled with Tasty.
261   *
262   * The root and every part take their own `Styles` prop, and `tokens` changes
263   * the color tokens for one ComboBox. Extend it with `tasty(ComboBox, {...})`.
264   * Every part carries a `data-part` attribute.
265   */
266  export function ComboBox({
267    items,
268    label,
269    placeholder,
270    description,
271    errorMessage,
272    size = 'medium',
273    styles,
274    labelStyles,
275    fieldStyles,
276    inputStyles,
277    buttonStyles,
278    iconStyles,
279    descriptionStyles,
280    errorStyles,
281    popoverStyles,
282    listboxStyles,
283    optionStyles,
284    checkStyles,
285    optionLabelStyles,
286    tokens,
287    ...props
288  }: ComboBoxProps) {
289    const mods = { size };
290  
291    return (
292      <Root
293        {...props}
294        items={items}
295        styles={styles}
296        tokens={tokens}
297        data-part="root"
298        data-size={size}
299      >
300        <Label data-part="label" styles={labelStyles}>
301          {label}
302        </Label>
303        <Field data-part="field" mods={mods} styles={fieldStyles}>
304          <Input
305            data-part="input"
306            placeholder={placeholder}
307            styles={inputStyles}
308          />
309          <Button data-part="button" mods={mods} styles={buttonStyles}>
310            <Icon data-part="icon" styles={iconStyles} />
311          </Button>
312        </Field>
313        {description && (
314          <Description
315            slot="description"
316            data-part="description"
317            styles={descriptionStyles}
318          >
319            {description}
320          </Description>
321        )}
322        {errorMessage && (
323          <ErrorMessage data-part="error" styles={errorStyles}>
324            {errorMessage}
325          </ErrorMessage>
326        )}
327        <Popover
328          data-part="popover"
329          mods={mods}
330          styles={popoverStyles}
331          tokens={tokens}
332          offset={4}
333          maxHeight={280}
334        >
335          <Listbox data-part="listbox" styles={listboxStyles}>
336            {(item: ComboBoxItem) => (
337              <Option
338                id={item.id}
339                textValue={item.name}
340                data-part="option"
341                mods={mods}
342                styles={optionStyles}
343              >
344                <Check data-part="check" styles={checkStyles} />
345                <OptionLabel data-part="option-label" styles={optionLabelStyles}>
346                  {item.name}
347                </OptionLabel>
348              </Option>
349            )}
350          </Listbox>
351        </Popover>
352      </Root>
353    );
354  }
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
14      caption: {
15        fontSize: '12px',
16        lineHeight: '16px',
17        fontWeight: '400',
18        boldFontWeight: '600',
19      },
20      body: {
21        fontSize: '14px',
22        lineHeight: '20px',
23        fontWeight: '400',
24        boldFontWeight: '600',
25      },
26    },
27    tokens: {
28      ...colorTokens,
29      '$motion-in': '150ms',
30      '$motion-out': '100ms',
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
10    tokens: [...Object.keys(colorTokens), '$motion-in', '$motion-out'],
11    states: ['@dark', '@high-contrast', '@reduced-motion'],
12    presets: ['caption', 'body'],
13  } satisfies TastyExtensionConfig & TastyValidationConfig;
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -1,14 +1,16 @@
+import { tasty } from '@tenphi/tasty';
+import type { Styles, Tokens } from '@tenphi/tasty';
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
 
@@ -19,9 +21,216 @@
   name: string;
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
+    placeItems: 'center stretch',
+    gap: '.5x',
+    height: { '': '5x', 'size=small': '4x' },
+    radius: { '': '1x', 'size=small': '.75x' },
+    padding: { '': '0 .5x 0 1.5x', 'size=small': '0 .5x 0 1.25x' },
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
+    transition: {
+      '': 'border $motion-in ease-out, outline $motion-in ease-out',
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
+    width: 'min 0',
+    padding: 0,
+    border: 'none',
+    outline: 'none',
+    fill: '#clear',
+    preset: 'body',
+    color: { '': '#text', disabled: '#text-disabled' },
+    Placeholder: {
+      $: '&::placeholder',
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
+    placeItems: 'center',
+    flexShrink: 0,
+    width: { '': '4x', 'size=small': '3x' },
+    height: { '': '4x', 'size=small': '3x' },
+    radius: { '': '.75x', 'size=small': '.5x' },
+    padding: 0,
+    border: 'none',
+    outline: 'none',
+    cursor: 'pointer',
+    fill: {
+      '': '#clear',
+      hovered: '#hover',
+      pressed: '#pressed',
+      disabled: '#clear',
+    },
+    transition: {
+      '': 'fill $motion-in ease-out',
+      '@reduced-motion': 'none',
+    },
+  },
+});
+
+const Icon = tasty({
+  as: ChevronIcon,
+  styles: {
+    flexShrink: 0,
+    color: { '': '#text-soft', '@parent(disabled)': '#text-disabled' },
+    rotate: {
+      '': '0deg',
+      '@parent([aria-expanded="true"])': '180deg',
+    },
+    transition: {
+      '': 'rotate $motion-in ease-out',
+      '@reduced-motion': 'none',
+    },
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
+// The popover renders in a portal, so it takes the root's `tokens` itself.
+const Popover = tasty({
+  as: AriaPopover,
+  styles: {
+    display: 'flex',
+    flow: 'column',
+    width: '$trigger-width',
+    padding: '.5x',
+    border: '1bw #border',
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
+      '': 'opacity $motion-in ease-out, translate $motion-in ease-out',
+      exiting: 'opacity $motion-out ease-in, translate $motion-out ease-in',
+      '@reduced-motion': 'none',
+    },
+  },
+});
+
+const Listbox = tasty({
+  as: AriaListBox<ComboBoxItem>,
+  styles: {
+    display: 'flex',
+    flow: 'column',
+    flexGrow: 1,
+    outline: 'none',
+    overflow: 'auto',
+  },
+});
+
+const Option = tasty({
+  as: AriaListBoxItem<ComboBoxItem>,
+  styles: {
+    display: 'flex',
+    flow: 'row',
+    placeItems: 'center stretch',
+    flexShrink: 0,
+    gap: '1x',
+    height: { '': '4x', 'size=small': '3.5x' },
+    radius: { '': '.75x', 'size=small': '.5x' },
+    padding: '0 1x',
+    outline: 'none',
+    cursor: 'default',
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
+    flexShrink: 0,
+    color: '#accent',
+    opacity: {
+      '': 0,
+      '@parent(selected)': 1,
+      '@parent(disabled)': 0,
+    },
+  },
+});
+
+const OptionLabel = tasty({
+  as: 'span',
+  styles: {
+    preset: { '': 'body', '@parent(selected)': 'body / strong' },
+    color: { '': '#text', '@parent(disabled)': '#text-disabled' },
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
@@ -29,13 +238,30 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** Styles of the root. */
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
+  /** Token values for this ComboBox and its popover, such as `{ '#accent': '#brand' }`. */
+  tokens?: Tokens;
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components and styled with Tasty.
  *
- * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * The root and every part take their own `Styles` prop, and `tokens` changes
+ * the color tokens for one ComboBox. Extend it with `tasty(ComboBox, {...})`.
+ * Every part carries a `data-part` attribute.
  */
 export function ComboBox({
   items,
@@ -44,35 +270,85 @@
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
+        <Listbox data-part="listbox" styles={listboxStyles}>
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
-        </ListBox>
+        </Listbox>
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
+    caption: {
+      fontSize: '12px',
+      lineHeight: '16px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+    body: {
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+  },
+  tokens: {
+    ...colorTokens,
+    '$motion-in': '150ms',
+    '$motion-out': '100ms',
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
+  tokens: [...Object.keys(colorTokens), '$motion-in', '$motion-out'],
+  states: ['@dark', '@high-contrast', '@reduced-motion'],
+  presets: ['caption', 'body'],
 } satisfies TastyExtensionConfig & TastyValidationConfig;
```
