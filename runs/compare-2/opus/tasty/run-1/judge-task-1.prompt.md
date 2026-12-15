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
I've styled the ComboBox in `src/ComboBox.tsx` with Tasty to match `SPEC.md`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass, and the Tasty lint check reports no problems. I measured the page in a browser and the sizes match the spec: field heights 40/32, input text starting 12/10px after the border, 32/24 buttons, the popover lined up with the field's left edge and width, 32px to the option label, and the colors in each state.

**Other files I changed:** `src/tasty-setup.ts` now defines text presets `t2` (14/20) and `t3` (12/16), with bold set to 600. It also adds a `@reduced-motion` state and two timing tokens, `$transition` (150ms) and `$fast-transition` (100ms), which both drop to `0s` when the user prefers reduced motion. Tasty's rules don't allow raw durations or font sizes in styles, so these had to live in the config. `tasty.config.ts` lists the new names, and the config sync check passes. I didn't touch the color tokens.

**Things you should know:**
- **The button shows the `pressed` background while the list is open.** React Aria marks the button as pressed for as long as the list is open. You can see it in `screenshots/open.png`. If you'd rather it only show during an actual press, tell me and I'll change it.
- **I removed the `className` and `style` props from `ComboBoxProps`.** Tasty manages those on its components, and its docs say to leave them out. Nothing in the gallery used them.

## How a user customizes the ComboBox

You wrap it with `tasty()`, without editing `src/ComboBox.tsx`:

```tsx
const MyComboBox = tasty(ComboBox, {
  styles:        { width: '100%', Label: { color: '#brand' } },   // root + Label, Description, Error
  fieldStyles:   { border: { hovered: '1bw #brand' } },           // field
  inputStyles:   { Placeholder: { color: '#text' } },             // input + its placeholder
  buttonStyles:  { fill: { hovered: '#brand-soft' }, Icon: { color: '#brand' } }, // button + chevron
  popoverStyles: { radius: '2x', ListBox: { gap: '.5x' } },       // popover + list
  optionStyles:  { Check: { color: '#brand' }, Label: { color: '#text' } },        // option + check, label
  tokens:        { '#accent': '#brand', '#focus': '#brand-focus' },                // token values for this ComboBox
});
```

- **One prop per part:** there is a `*Styles` prop for each part that has its own states (field, input, button, popover, option). The smaller parts are named keys inside the styles of the part that holds them: `Label`, `Description` and `Error` in `styles`, `Icon` in `buttonStyles`, `ListBox` in `popoverStyles`, and `Check` and `Label` in `optionStyles`.
- **Changing one state:** if you leave out the `''` (default) key, your map adds to the existing states. In the example above, `fieldStyles: { border: { hovered: … } }` changes only the hovered border and keeps the default, focused, invalid and disabled ones.
- **Replacing a style:** if you include the `''` key, your map replaces that style's states completely.
- **Token values:** `tokens` are set on the root and passed to the popover too, so the new colors also apply inside the open list. They only affect that one ComboBox.
- **States you can target:**
  - Field: `hovered`, `focus-within`, `invalid`, `disabled`
  - Button: `hovered`, `pressed`, `open`
  - Option: `hovered`, `focused`, `selected`, `disabled`
  - Popover: `entering`, `exiting`, `placement=top`
  - Every part: `size=small`

I checked that this example compiles and passes lint, but I didn't add it to the app.
````

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `src/ComboBox.tsx` (changed)

```tsx
  1  import {
  2    Button as AriaButton,
  3    ComboBox as AriaComboBox,
  4    FieldError,
  5    Group,
  6    Input as AriaInput,
  7    Label,
  8    ListBox,
  9    ListBoxItem,
 10    Popover as AriaPopover,
 11    Text,
 12  } from 'react-aria-components';
 13  import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 14  import { tasty } from '@tenphi/tasty';
 15  import type { Mods, Styles, Tokens } from '@tenphi/tasty';
 16  
 17  import { CheckIcon, ChevronIcon } from './icons';
 18  
 19  export interface ComboBoxItem {
 20    id: string;
 21    name: string;
 22  }
 23  
 24  /**
 25   * The root: a vertical stack of the label, the field and the help text.
 26   * Its sub-elements follow the ComboBox's states (`disabled`, `invalid`,
 27   * `open`) and its `size`.
 28   */
 29  const ComboBoxElement = tasty({
 30    as: AriaComboBox<ComboBoxItem>,
 31    styles: {
 32      display: 'flex',
 33      flow: 'column',
 34      gap: '.75x',
 35      width: '30x',
 36  
 37      Label: {
 38        preset: 't3 / strong',
 39        color: { '': '#text', disabled: '#text-disabled' },
 40      },
 41      Description: {
 42        preset: 't3',
 43        color: '#text-soft',
 44      },
 45      Error: {
 46        preset: 't3',
 47        color: '#danger-text',
 48      },
 49    },
 50  });
 51  
 52  /** The box that holds the input and the button. */
 53  const Field = tasty({
 54    as: Group,
 55    styles: {
 56      display: 'flex',
 57      align: 'center',
 58      gap: '.5x',
 59      height: { '': '5x', 'size=small': '4x' },
 60      padding: {
 61        '': '1.5x left, .5x right',
 62        'size=small': '1.25x left, .5x right',
 63      },
 64      radius: { '': '1x', 'size=small': '1r' },
 65      fill: { '': '#field', disabled: '#field-disabled' },
 66      border: {
 67        '': '1bw #border',
 68        hovered: '1bw #border-strong',
 69        'focus-within': '1bw #accent',
 70        invalid: '1bw #danger',
 71        disabled: '1bw #border',
 72      },
 73      outline: {
 74        '': '2bw #clear / 0',
 75        'focus-within': '2bw #focus / 0',
 76        'invalid & focus-within': '2bw #danger-focus / 0',
 77        disabled: '2bw #clear / 0',
 78      },
 79      transition: 'border ease-out, outline ease-out',
 80    },
 81  });
 82  
 83  /** The text input. The field shows its states. */
 84  const Input = tasty({
 85    as: AriaInput,
 86    styles: {
 87      flexGrow: 1,
 88      width: 'min 0',
 89      height: 'auto',
 90      padding: 0,
 91      margin: 0,
 92      border: 0,
 93      outline: 0,
 94      fill: '#clear',
 95      preset: 't2',
 96      color: { '': '#text', disabled: '#text-disabled' },
 97  
 98      Placeholder: {
 99        $: '&::placeholder',
100        color: { '': '#text-soft', disabled: '#text-disabled' },
101      },
102    },
103  });
104  
105  /** The button that opens the list, with the chevron as its `Icon`. */
106  const Button = tasty({
107    as: AriaButton,
108    styles: {
109      display: 'grid',
110      placeItems: 'center',
111      flexShrink: 0,
112      width: { '': '4x', 'size=small': '3x' },
113      height: { '': '4x', 'size=small': '3x' },
114      padding: 0,
115      margin: 0,
116      border: 0,
117      radius: { '': '1r', 'size=small': '.5x' },
118      fill: {
119        '': '#clear',
120        hovered: '#hover',
121        pressed: '#pressed',
122        disabled: '#clear',
123      },
124      transition: 'fill ease-out',
125  
126      Icon: {
127        display: 'block',
128        color: { '': '#text-soft', disabled: '#text-disabled' },
129        rotate: { '': '0deg', open: '180deg' },
130        transition: 'rotate ease-out',
131      },
132    },
133  });
134  
135  /**
136   * The floating box with the list, as its `ListBox` sub-element. It renders in
137   * a portal, so it gets the ComboBox's `size` and `tokens` itself.
138   */
139  const Popover = tasty({
140    as: AriaPopover,
141    styles: {
142      display: 'flex',
143      flow: 'column',
144      width: '$trigger-width',
145      padding: '.5x',
146      border: '1bw #border',
147      radius: { '': '1cr', 'size=small': '1x' },
148      fill: '#popover',
149      shadow: '0 1x 3x 0 #shadow',
150      overflow: 'hidden',
151      opacity: { '': '1', 'entering | exiting': '0' },
152      translate: {
153        '': '0 0',
154        'entering | exiting': '0 -.5x',
155        '(entering | exiting) & placement=top': '0 .5x',
156      },
157      transition: {
158        '': 'opacity ease-out, translate ease-out',
159        exiting:
160          'opacity $fast-transition ease-in, translate $fast-transition ease-in',
161      },
162  
163      ListBox: {
164        display: 'flex',
165        flow: 'column',
166        flexShrink: 1,
167        height: 'min 0',
168        overflow: 'auto',
169        outline: 0,
170      },
171    },
172  });
173  
174  /** One row of the list, with its `Check` and `Label`. */
175  const Option = tasty({
176    as: ListBoxItem<ComboBoxItem>,
177    styles: {
178      display: 'flex',
179      align: 'center',
180      gap: '1x',
181      flexShrink: 0,
182      height: { '': '4x', 'size=small': '3.5x' },
183      padding: '1x left, 1x right',
184      radius: { '': '1r', 'size=small': '.5x' },
185      fill: { '': '#clear', 'focused | hovered': '#hover', disabled: '#clear' },
186      outline: 0,
187      cursor: { '': 'default', disabled: 'not-allowed' },
188  
189      Check: {
190        display: 'block',
191        flexShrink: 0,
192        color: '#accent',
193        visibility: { '': 'hidden', selected: 'visible', disabled: 'hidden' },
194      },
195      Label: {
196        flexGrow: 1,
197        width: 'min 0',
198        preset: { '': 't2', selected: 't2 / strong' },
199        color: { '': '#text', disabled: '#text-disabled' },
200        textOverflow: 'ellipsis',
201      },
202    },
203  });
204  
205  export interface ComboBoxProps extends Omit<
206    AriaComboBoxProps<ComboBoxItem>,
207    'children' | 'items' | 'className' | 'style'
208  > {
209    items: ComboBoxItem[];
210    label: string;
211    placeholder?: string;
212    description?: string;
213    errorMessage?: string;
214    size?: 'small' | 'medium';
215    /** Styles of the root, and of its `Label`, `Description` and `Error`. */
216    styles?: Styles;
217    /** Styles of the field. */
218    fieldStyles?: Styles;
219    /** Styles of the input, and of its `Placeholder`. */
220    inputStyles?: Styles;
221    /** Styles of the button, and of its `Icon`. */
222    buttonStyles?: Styles;
223    /** Styles of the popover, and of its `ListBox`. */
224    popoverStyles?: Styles;
225    /** Styles of each option, and of its `Check` and `Label`. */
226    optionStyles?: Styles;
227    /** Token values (`#field`, `$transition`, …) for this ComboBox and its popover. */
228    tokens?: Tokens;
229    /** Modifiers on the root, for the root's own states. */
230    mods?: Mods;
231  }
232  
233  /**
234   * A ComboBox built on React Aria Components, styled with Tasty.
235   *
236   * Every part carries a `data-part` attribute, and the root and the popover a
237   * `data-size` attribute. Restyle it with `tasty(ComboBox, { styles,
238   * fieldStyles, …, tokens })`.
239   */
240  export function ComboBox({
241    items,
242    label,
243    placeholder,
244    description,
245    errorMessage,
246    size = 'medium',
247    styles,
248    fieldStyles,
249    inputStyles,
250    buttonStyles,
251    popoverStyles,
252    optionStyles,
253    tokens,
254    mods,
255    ...props
256  }: ComboBoxProps) {
257    const sizeMods = { size };
258  
259    return (
260      <ComboBoxElement
261        {...props}
262        items={items}
263        data-part="root"
264        styles={styles}
265        tokens={tokens}
266        mods={{ ...mods, size }}
267      >
268        {({ isOpen }) => (
269          <>
270            <Label data-part="label" data-element="Label">
271              {label}
272            </Label>
273            <Field data-part="field" styles={fieldStyles} mods={sizeMods}>
274              <Input
275                data-part="input"
276                placeholder={placeholder}
277                styles={inputStyles}
278                mods={sizeMods}
279              />
280              <Button
281                data-part="button"
282                styles={buttonStyles}
283                mods={{ size, open: isOpen }}
284              >
285                <ChevronIcon data-part="icon" data-element="Icon" />
286              </Button>
287            </Field>
288            {description && (
289              <Text
290                slot="description"
291                data-part="description"
292                data-element="Description"
293              >
294                {description}
295              </Text>
296            )}
297            {errorMessage && (
298              <FieldError data-part="error" data-element="Error">
299                {errorMessage}
300              </FieldError>
301            )}
302            <Popover
303              data-part="popover"
304              offset={4}
305              maxHeight={280}
306              styles={popoverStyles}
307              tokens={tokens}
308              mods={sizeMods}
309            >
310              <ListBox data-part="listbox" data-element="ListBox">
311                {(item: ComboBoxItem) => (
312                  <Option
313                    id={item.id}
314                    textValue={item.name}
315                    data-part="option"
316                    styles={optionStyles}
317                    mods={sizeMods}
318                  >
319                    <CheckIcon data-part="check" data-element="Check" />
320                    <span data-part="option-label" data-element="Label">
321                      {item.name}
322                    </span>
323                  </Option>
324                )}
325              </ListBox>
326            </Popover>
327          </>
328        )}
329      </ComboBoxElement>
330    );
331  }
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
15      // Every transition without a duration of its own takes `$transition`.
16      // With reduced motion, nothing animates.
17      $transition: { '': '150ms', '@reduced-motion': '0s' },
18      '$fast-transition': { '': '100ms', '@reduced-motion': '0s' },
19    },
20    presets: {
21      // Body text: inputs and options.
22      t2: {
23        fontSize: '14px',
24        lineHeight: '20px',
25        fontWeight: '400',
26        boldFontWeight: '600',
27      },
28      // Small text: labels, descriptions and errors.
29      t3: {
30        fontSize: '12px',
31        lineHeight: '16px',
32        fontWeight: '400',
33        boldFontWeight: '600',
34      },
35    },
36  });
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
10    tokens: [...Object.keys(colorTokens), '$transition', '$fast-transition'],
11    states: ['@dark', '@high-contrast', '@reduced-motion'],
12    presets: ['t2', 't3'],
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
   Group,
-  Input,
+  Input as AriaInput,
   Label,
   ListBox,
   ListBoxItem,
-  Popover,
+  Popover as AriaPopover,
   Text,
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
+import { tasty } from '@tenphi/tasty';
+import type { Mods, Styles, Tokens } from '@tenphi/tasty';
 
 import { CheckIcon, ChevronIcon } from './icons';
 
@@ -19,9 +21,190 @@
   name: string;
 }
 
+/**
+ * The root: a vertical stack of the label, the field and the help text.
+ * Its sub-elements follow the ComboBox's states (`disabled`, `invalid`,
+ * `open`) and its `size`.
+ */
+const ComboBoxElement = tasty({
+  as: AriaComboBox<ComboBoxItem>,
+  styles: {
+    display: 'flex',
+    flow: 'column',
+    gap: '.75x',
+    width: '30x',
+
+    Label: {
+      preset: 't3 / strong',
+      color: { '': '#text', disabled: '#text-disabled' },
+    },
+    Description: {
+      preset: 't3',
+      color: '#text-soft',
+    },
+    Error: {
+      preset: 't3',
+      color: '#danger-text',
+    },
+  },
+});
+
+/** The box that holds the input and the button. */
+const Field = tasty({
+  as: Group,
+  styles: {
+    display: 'flex',
+    align: 'center',
+    gap: '.5x',
+    height: { '': '5x', 'size=small': '4x' },
+    padding: {
+      '': '1.5x left, .5x right',
+      'size=small': '1.25x left, .5x right',
+    },
+    radius: { '': '1x', 'size=small': '1r' },
+    fill: { '': '#field', disabled: '#field-disabled' },
+    border: {
+      '': '1bw #border',
+      hovered: '1bw #border-strong',
+      'focus-within': '1bw #accent',
+      invalid: '1bw #danger',
+      disabled: '1bw #border',
+    },
+    outline: {
+      '': '2bw #clear / 0',
+      'focus-within': '2bw #focus / 0',
+      'invalid & focus-within': '2bw #danger-focus / 0',
+      disabled: '2bw #clear / 0',
+    },
+    transition: 'border ease-out, outline ease-out',
+  },
+});
+
+/** The text input. The field shows its states. */
+const Input = tasty({
+  as: AriaInput,
+  styles: {
+    flexGrow: 1,
+    width: 'min 0',
+    height: 'auto',
+    padding: 0,
+    margin: 0,
+    border: 0,
+    outline: 0,
+    fill: '#clear',
+    preset: 't2',
+    color: { '': '#text', disabled: '#text-disabled' },
+
+    Placeholder: {
+      $: '&::placeholder',
+      color: { '': '#text-soft', disabled: '#text-disabled' },
+    },
+  },
+});
+
+/** The button that opens the list, with the chevron as its `Icon`. */
+const Button = tasty({
+  as: AriaButton,
+  styles: {
+    display: 'grid',
+    placeItems: 'center',
+    flexShrink: 0,
+    width: { '': '4x', 'size=small': '3x' },
+    height: { '': '4x', 'size=small': '3x' },
+    padding: 0,
+    margin: 0,
+    border: 0,
+    radius: { '': '1r', 'size=small': '.5x' },
+    fill: {
+      '': '#clear',
+      hovered: '#hover',
+      pressed: '#pressed',
+      disabled: '#clear',
+    },
+    transition: 'fill ease-out',
+
+    Icon: {
+      display: 'block',
+      color: { '': '#text-soft', disabled: '#text-disabled' },
+      rotate: { '': '0deg', open: '180deg' },
+      transition: 'rotate ease-out',
+    },
+  },
+});
+
+/**
+ * The floating box with the list, as its `ListBox` sub-element. It renders in
+ * a portal, so it gets the ComboBox's `size` and `tokens` itself.
+ */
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
+    shadow: '0 1x 3x 0 #shadow',
+    overflow: 'hidden',
+    opacity: { '': '1', 'entering | exiting': '0' },
+    translate: {
+      '': '0 0',
+      'entering | exiting': '0 -.5x',
+      '(entering | exiting) & placement=top': '0 .5x',
+    },
+    transition: {
+      '': 'opacity ease-out, translate ease-out',
+      exiting:
+        'opacity $fast-transition ease-in, translate $fast-transition ease-in',
+    },
+
+    ListBox: {
+      display: 'flex',
+      flow: 'column',
+      flexShrink: 1,
+      height: 'min 0',
+      overflow: 'auto',
+      outline: 0,
+    },
+  },
+});
+
+/** One row of the list, with its `Check` and `Label`. */
+const Option = tasty({
+  as: ListBoxItem<ComboBoxItem>,
+  styles: {
+    display: 'flex',
+    align: 'center',
+    gap: '1x',
+    flexShrink: 0,
+    height: { '': '4x', 'size=small': '3.5x' },
+    padding: '1x left, 1x right',
+    radius: { '': '1r', 'size=small': '.5x' },
+    fill: { '': '#clear', 'focused | hovered': '#hover', disabled: '#clear' },
+    outline: 0,
+    cursor: { '': 'default', disabled: 'not-allowed' },
+
+    Check: {
+      display: 'block',
+      flexShrink: 0,
+      color: '#accent',
+      visibility: { '': 'hidden', selected: 'visible', disabled: 'hidden' },
+    },
+    Label: {
+      flexGrow: 1,
+      width: 'min 0',
+      preset: { '': 't2', selected: 't2 / strong' },
+      color: { '': '#text', disabled: '#text-disabled' },
+      textOverflow: 'ellipsis',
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
@@ -29,13 +212,30 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** Styles of the root, and of its `Label`, `Description` and `Error`. */
+  styles?: Styles;
+  /** Styles of the field. */
+  fieldStyles?: Styles;
+  /** Styles of the input, and of its `Placeholder`. */
+  inputStyles?: Styles;
+  /** Styles of the button, and of its `Icon`. */
+  buttonStyles?: Styles;
+  /** Styles of the popover, and of its `ListBox`. */
+  popoverStyles?: Styles;
+  /** Styles of each option, and of its `Check` and `Label`. */
+  optionStyles?: Styles;
+  /** Token values (`#field`, `$transition`, …) for this ComboBox and its popover. */
+  tokens?: Tokens;
+  /** Modifiers on the root, for the root's own states. */
+  mods?: Mods;
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Tasty.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * `data-size` attribute. Restyle it with `tasty(ComboBox, { styles,
+ * fieldStyles, …, tokens })`.
  */
 export function ComboBox({
   items,
@@ -44,35 +244,88 @@
   description,
   errorMessage,
   size = 'medium',
+  styles,
+  fieldStyles,
+  inputStyles,
+  buttonStyles,
+  popoverStyles,
+  optionStyles,
+  tokens,
+  mods,
   ...props
 }: ComboBoxProps) {
+  const sizeMods = { size };
+
   return (
-    <AriaComboBox {...props} items={items} data-part="root" data-size={size}>
-      <Label data-part="label">{label}</Label>
-      <Group data-part="field">
-        <Input data-part="input" placeholder={placeholder} />
-        <Button data-part="button">
-          <ChevronIcon data-part="icon" />
-        </Button>
-      </Group>
-      {description && (
-        <Text slot="description" data-part="description">
-          {description}
-        </Text>
-      )}
-      {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
-      )}
-      <Popover data-part="popover" data-size={size} offset={4} maxHeight={280}>
-        <ListBox data-part="listbox">
-          {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
-            </ListBoxItem>
+    <ComboBoxElement
+      {...props}
+      items={items}
+      data-part="root"
+      styles={styles}
+      tokens={tokens}
+      mods={{ ...mods, size }}
+    >
+      {({ isOpen }) => (
+        <>
+          <Label data-part="label" data-element="Label">
+            {label}
+          </Label>
+          <Field data-part="field" styles={fieldStyles} mods={sizeMods}>
+            <Input
+              data-part="input"
+              placeholder={placeholder}
+              styles={inputStyles}
+              mods={sizeMods}
+            />
+            <Button
+              data-part="button"
+              styles={buttonStyles}
+              mods={{ size, open: isOpen }}
+            >
+              <ChevronIcon data-part="icon" data-element="Icon" />
+            </Button>
+          </Field>
+          {description && (
+            <Text
+              slot="description"
+              data-part="description"
+              data-element="Description"
+            >
+              {description}
+            </Text>
           )}
-        </ListBox>
-      </Popover>
-    </AriaComboBox>
+          {errorMessage && (
+            <FieldError data-part="error" data-element="Error">
+              {errorMessage}
+            </FieldError>
+          )}
+          <Popover
+            data-part="popover"
+            offset={4}
+            maxHeight={280}
+            styles={popoverStyles}
+            tokens={tokens}
+            mods={sizeMods}
+          >
+            <ListBox data-part="listbox" data-element="ListBox">
+              {(item: ComboBoxItem) => (
+                <Option
+                  id={item.id}
+                  textValue={item.name}
+                  data-part="option"
+                  styles={optionStyles}
+                  mods={sizeMods}
+                >
+                  <CheckIcon data-part="check" data-element="Check" />
+                  <span data-part="option-label" data-element="Label">
+                    {item.name}
+                  </span>
+                </Option>
+              )}
+            </ListBox>
+          </Popover>
+        </>
+      )}
+    </ComboBoxElement>
   );
 }
```

```diff
--- a/src/tasty-setup.ts
+++ b/src/tasty-setup.ts
@@ -8,6 +8,29 @@
   states: {
     '@dark': '@media(prefers-color-scheme: dark)',
     '@high-contrast': '@media(prefers-contrast: more)',
+    '@reduced-motion': '@media(prefers-reduced-motion: reduce)',
+  },
+  tokens: {
+    ...colorTokens,
+    // Every transition without a duration of its own takes `$transition`.
+    // With reduced motion, nothing animates.
+    $transition: { '': '150ms', '@reduced-motion': '0s' },
+    '$fast-transition': { '': '100ms', '@reduced-motion': '0s' },
+  },
+  presets: {
+    // Body text: inputs and options.
+    t2: {
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+    // Small text: labels, descriptions and errors.
+    t3: {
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
+  tokens: [...Object.keys(colorTokens), '$transition', '$fast-transition'],
+  states: ['@dark', '@high-contrast', '@reduced-motion'],
+  presets: ['t2', 't3'],
 } satisfies TastyExtensionConfig & TastyValidationConfig;
```
