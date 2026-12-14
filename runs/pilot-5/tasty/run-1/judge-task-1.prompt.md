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
The ComboBox in `src/ComboBox.tsx` is now styled with Tasty to match `SPEC.md`. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` ran and produced the three screenshots. I measured the gallery in a browser and the field heights, corner radii, gaps, padding, option offsets (checkmark at 8px, label at 32px), the popover's width and its 4px gap below and above (when it flips), and the focus and invalid colors all match. Colors come only from the tokens in `TOKENS.md`.

**How it's built:** the root is a `tasty()` component. Label, Description and Error are its sub-elements. The parts with their own states are their own `tasty()` components: Field, Input, Button, Popover and Option. Icon, Placeholder, ListBox, Check and Label (the option label) are sub-elements of those. Every `data-part` is on an element of the same part, and the popover keeps `offset={4}` and `maxHeight={280}`.

I also changed two config files, since lint expects font sizes as presets and transition durations as tokens:
- **`src/tasty-setup.ts`:** added text presets `t2` (14/20) and `t3` (12/16), both 600 when bold; the timing tokens `$transition: 150ms` and `$exit-transition: 100ms`; and a `@reduced-motion` state that turns off every transition.
- **`tasty.config.ts`:** lists the new names; `tasty:config-sync` reports them in sync.

**One behavior to know:** while the list is open, the button shows the `pressed` fill. React Aria marks the ComboBox button as pressed for as long as the list is open, so this follows the spec's "Pressed" row.

## How a user customizes the ComboBox

They use Tasty's own extension mechanism, `tasty(ComboBox, …)`, or the same props on one instance:

```tsx
const BrandComboBox = tasty(ComboBox, {
  styles: { width: '100%', Label: { color: '#brand' } },          // root + Label/Description/Error
  fieldStyles: { radius: 'round', border: { hovered: '1bw #brand' } }, // only the hover border changes
  inputStyles: { Placeholder: { color: '#text' } },
  buttonStyles: { Icon: { color: '#brand' } },
  popoverStyles: { radius: '2x', ListBox: { padding: '1x' } },
  optionStyles: { fill: { focused: '#brand-soft' }, Check: { color: '#brand' } },
  tokens: { '#accent': '#brand', '#focus': '#brand-focus' },      // this ComboBox and its popover only
});
```

- **To change one state:** write a state map without a `''` key, like `border: { hovered: … }`. It merges into that part's existing states. A map with `''` replaces them all.
- **States a user can target:**
  - Field: `hovered`, `focus-within`, `invalid`, `disabled`
  - Button: `hovered`, `pressed`, `open`
  - Option: `hovered`, `focused`, `selected`, `disabled`
  - Popover: `entering`, `exiting`, `placement=top`
  - All parts: `size=small`
- **Token values:** `tokens` is passed to both the root and the popover. The popover renders outside the root, so it needs its own copy.

I tested that exact `BrandComboBox` in a temporary page, then deleted it. The hover border, focus color, focus ring, popover radius, label and icon all changed as written.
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
  6    FieldError,
  7    Group,
  8    Input as AriaInput,
  9    Label,
 10    ListBox,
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
 24  /*
 25   * Each part that has its own states is its own Tasty component, with a
 26   * `<part>Styles` prop on the ComboBox. The simple parts that follow the
 27   * states of the component around them are its sub-elements (capitalized
 28   * keys). A part that is its own component doesn't see the root's states, so
 29   * the ones its styles read (`size`, `open`) are passed to it as `mods`.
 30   */
 31  
 32  // Root: the stack of label, field, and description or error.
 33  // Sub-elements: Label, Description, Error.
 34  const ComboBoxElement = tasty({
 35    as: AriaComboBox<ComboBoxItem>,
 36    styles: {
 37      display: 'flex',
 38      flow: 'column',
 39      gap: '.75x',
 40      width: '30x',
 41  
 42      Label: {
 43        preset: 't3 / strong',
 44        color: { '': '#text', disabled: '#text-disabled' },
 45      },
 46      Description: {
 47        preset: 't3',
 48        color: '#text-soft',
 49      },
 50      Error: {
 51        preset: 't3',
 52        color: '#danger-text',
 53      },
 54    },
 55  });
 56  
 57  // Field: the box around the input and the button.
 58  const Field = tasty({
 59    as: Group,
 60    styles: {
 61      display: 'flex',
 62      alignItems: 'center',
 63      gap: '.5x',
 64      height: { '': '5x', 'size=small': '4x' },
 65      padding: {
 66        '': '1.5x left, .5x right',
 67        'size=small': '1.25x left, .5x right',
 68      },
 69      radius: { '': '1x', 'size=small': '1r' },
 70      fill: { '': '#field', disabled: '#field-disabled' },
 71      border: {
 72        '': '1bw #border',
 73        hovered: '1bw #border-strong',
 74        'focus-within': '1bw #accent',
 75        invalid: '1bw #danger',
 76        disabled: '1bw #border',
 77      },
 78      outline: {
 79        '': '2bw #clear / 0',
 80        'focus-within': '2bw #focus / 0',
 81        'invalid & focus-within': '2bw #danger-focus / 0',
 82        disabled: '2bw #clear / 0',
 83      },
 84      transition: {
 85        '': 'border ease-out, outline ease-out',
 86        '@reduced-motion': 'none',
 87      },
 88    },
 89  });
 90  
 91  // Input: the text input. The field shows its states.
 92  // Sub-element: Placeholder (the input's ::placeholder).
 93  const Input = tasty({
 94    as: AriaInput,
 95    styles: {
 96      flexGrow: 1,
 97      width: 'min 0',
 98      padding: 0,
 99      margin: 0,
100      border: 'none',
101      outline: 0,
102      fill: '#clear',
103      preset: 't2',
104      color: { '': '#text', disabled: '#text-disabled' },
105  
106      Placeholder: {
107        $: '&::placeholder',
108        color: { '': '#text-soft', disabled: '#text-disabled' },
109      },
110    },
111  });
112  
113  // Button: opens the list. Sub-element: Icon (the chevron).
114  const Button = tasty({
115    as: AriaButton,
116    styles: {
117      display: 'grid',
118      placeItems: 'center',
119      flexShrink: 0,
120      width: { '': '4x', 'size=small': '3x' },
121      height: { '': '4x', 'size=small': '3x' },
122      padding: 0,
123      margin: 0,
124      border: 'none',
125      outline: 0,
126      radius: { '': '1r', 'size=small': '.5x' },
127      fill: {
128        '': '#clear',
129        hovered: '#hover',
130        pressed: '#pressed',
131        disabled: '#clear',
132      },
133      transition: { '': 'fill ease-out', '@reduced-motion': 'none' },
134  
135      Icon: {
136        display: 'block',
137        color: { '': '#text-soft', disabled: '#text-disabled' },
138        rotate: { '': '0deg', open: '180deg' },
139        transition: { '': 'rotate ease-out', '@reduced-motion': 'none' },
140      },
141    },
142  });
143  
144  // Popover: the floating box, rendered in a portal. Sub-element: ListBox.
145  const Popover = tasty({
146    as: AriaPopover,
147    styles: {
148      display: 'flex',
149      flow: 'column',
150      width: '$trigger-width',
151      border: '1bw #border',
152      radius: { '': '1cr', 'size=small': '1x' },
153      fill: '#popover',
154      shadow: '0 1x 3x 0 #shadow',
155      outline: 0,
156      opacity: { '': 1, 'entering | exiting': 0 },
157      translate: {
158        '': '0 0',
159        'entering | exiting': '0 -.5x',
160        '(entering | exiting) & placement=top': '0 .5x',
161      },
162      transition: {
163        '': 'opacity ease-out, translate ease-out',
164        exiting:
165          'opacity $exit-transition ease-in, translate $exit-transition ease-in',
166        '@reduced-motion': 'none',
167      },
168  
169      ListBox: {
170        display: 'flex',
171        flow: 'column',
172        height: 'min 0',
173        padding: '.5x',
174        overflow: 'auto',
175        outline: 0,
176      },
177    },
178  });
179  
180  // Option: one row of the list. Sub-elements: Check, Label.
181  const Option = tasty({
182    as: ListBoxItem<ComboBoxItem>,
183    styles: {
184      display: 'flex',
185      alignItems: 'center',
186      gap: '1x',
187      flexShrink: 0,
188      height: { '': '4x', 'size=small': '3.5x' },
189      padding: '1x left right',
190      radius: { '': '1r', 'size=small': '.5x' },
191      fill: {
192        '': '#clear',
193        'focused | hovered': '#hover',
194        disabled: '#clear',
195      },
196      outline: 0,
197      cursor: { '': 'default', disabled: 'default' },
198  
199      Check: {
200        display: 'block',
201        flexShrink: 0,
202        color: '#accent',
203        opacity: { '': 0, selected: 1, disabled: 0 },
204      },
205      Label: {
206        preset: { '': 't2', selected: 't2 / strong' },
207        color: { '': '#text', disabled: '#text-disabled' },
208      },
209    },
210  });
211  
212  export interface ComboBoxProps extends Omit<
213    AriaComboBoxProps<ComboBoxItem>,
214    'children' | 'items' | 'className' | 'style'
215  > {
216    items: ComboBoxItem[];
217    label: string;
218    placeholder?: string;
219    description?: string;
220    errorMessage?: string;
221    size?: 'small' | 'medium';
222    /** Styles of the root and its sub-elements: `Label`, `Description`, `Error`. */
223    styles?: Styles;
224    /** Styles of the field (`hovered`, `focus-within`, `invalid`, `disabled`). */
225    fieldStyles?: Styles;
226    /** Styles of the input and its `Placeholder` sub-element. */
227    inputStyles?: Styles;
228    /** Styles of the button and its `Icon` sub-element (`open` while the list is). */
229    buttonStyles?: Styles;
230    /** Styles of the popover and its `ListBox` sub-element. */
231    popoverStyles?: Styles;
232    /** Styles of each option and its `Check` and `Label` sub-elements. */
233    optionStyles?: Styles;
234    /** Token values (`#accent`, `$transition`, …) for this ComboBox and its popover. */
235    tokens?: Tokens;
236  }
237  
238  /**
239   * A ComboBox built on React Aria Components, styled with Tasty.
240   *
241   * Every part carries a `data-part` attribute, and the root and the popover a
242   * `data-size` attribute. Keep the `data-part` attributes on the same elements.
243   */
244  export function ComboBox({
245    items,
246    label,
247    placeholder,
248    description,
249    errorMessage,
250    size = 'medium',
251    styles,
252    fieldStyles,
253    inputStyles,
254    buttonStyles,
255    popoverStyles,
256    optionStyles,
257    tokens,
258    ...props
259  }: ComboBoxProps) {
260    return (
261      <ComboBoxElement
262        {...props}
263        items={items}
264        data-part="root"
265        mods={{ size }}
266        styles={styles}
267        tokens={tokens}
268      >
269        {({ isOpen }) => (
270          <>
271            <Label data-part="label" data-element="Label">
272              {label}
273            </Label>
274            <Field data-part="field" mods={{ size }} styles={fieldStyles}>
275              <Input
276                data-part="input"
277                placeholder={placeholder}
278                styles={inputStyles}
279              />
280              <Button
281                data-part="button"
282                mods={{ size, open: isOpen }}
283                styles={buttonStyles}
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
304              mods={{ size }}
305              styles={popoverStyles}
306              tokens={tokens}
307              offset={4}
308              maxHeight={280}
309            >
310              <ListBox data-part="listbox" data-element="ListBox">
311                {(item: ComboBoxItem) => (
312                  <Option
313                    id={item.id}
314                    textValue={item.name}
315                    data-part="option"
316                    mods={{ size }}
317                    styles={optionStyles}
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
13    presets: {
14      // Body text: 14/20, regular, 600 when strong.
15      t2: {
16        fontSize: '14px',
17        lineHeight: '20px',
18        fontWeight: '400',
19        boldFontWeight: '600',
20      },
21      // Small text: 12/16, regular, 600 when strong.
22      t3: {
23        fontSize: '12px',
24        lineHeight: '16px',
25        fontWeight: '400',
26        boldFontWeight: '600',
27      },
28    },
29    tokens: {
30      ...colorTokens,
31      // Default duration of every transition without its own.
32      $transition: '150ms',
33      // Duration of a leaving transition, such as a closing popover.
34      '$exit-transition': '100ms',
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
10    tokens: [...Object.keys(colorTokens), '$transition', '$exit-transition'],
11    states: ['@dark', '@high-contrast', '@reduced-motion'],
12    presets: ['t2', 't3'],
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
@@ -19,9 +21,197 @@
   name: string;
 }
 
+/*
+ * Each part that has its own states is its own Tasty component, with a
+ * `<part>Styles` prop on the ComboBox. The simple parts that follow the
+ * states of the component around them are its sub-elements (capitalized
+ * keys). A part that is its own component doesn't see the root's states, so
+ * the ones its styles read (`size`, `open`) are passed to it as `mods`.
+ */
+
+// Root: the stack of label, field, and description or error.
+// Sub-elements: Label, Description, Error.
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
+// Field: the box around the input and the button.
+const Field = tasty({
+  as: Group,
+  styles: {
+    display: 'flex',
+    alignItems: 'center',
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
+    transition: {
+      '': 'border ease-out, outline ease-out',
+      '@reduced-motion': 'none',
+    },
+  },
+});
+
+// Input: the text input. The field shows its states.
+// Sub-element: Placeholder (the input's ::placeholder).
+const Input = tasty({
+  as: AriaInput,
+  styles: {
+    flexGrow: 1,
+    width: 'min 0',
+    padding: 0,
+    margin: 0,
+    border: 'none',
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
+// Button: opens the list. Sub-element: Icon (the chevron).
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
+    border: 'none',
+    outline: 0,
+    radius: { '': '1r', 'size=small': '.5x' },
+    fill: {
+      '': '#clear',
+      hovered: '#hover',
+      pressed: '#pressed',
+      disabled: '#clear',
+    },
+    transition: { '': 'fill ease-out', '@reduced-motion': 'none' },
+
+    Icon: {
+      display: 'block',
+      color: { '': '#text-soft', disabled: '#text-disabled' },
+      rotate: { '': '0deg', open: '180deg' },
+      transition: { '': 'rotate ease-out', '@reduced-motion': 'none' },
+    },
+  },
+});
+
+// Popover: the floating box, rendered in a portal. Sub-element: ListBox.
+const Popover = tasty({
+  as: AriaPopover,
+  styles: {
+    display: 'flex',
+    flow: 'column',
+    width: '$trigger-width',
+    border: '1bw #border',
+    radius: { '': '1cr', 'size=small': '1x' },
+    fill: '#popover',
+    shadow: '0 1x 3x 0 #shadow',
+    outline: 0,
+    opacity: { '': 1, 'entering | exiting': 0 },
+    translate: {
+      '': '0 0',
+      'entering | exiting': '0 -.5x',
+      '(entering | exiting) & placement=top': '0 .5x',
+    },
+    transition: {
+      '': 'opacity ease-out, translate ease-out',
+      exiting:
+        'opacity $exit-transition ease-in, translate $exit-transition ease-in',
+      '@reduced-motion': 'none',
+    },
+
+    ListBox: {
+      display: 'flex',
+      flow: 'column',
+      height: 'min 0',
+      padding: '.5x',
+      overflow: 'auto',
+      outline: 0,
+    },
+  },
+});
+
+// Option: one row of the list. Sub-elements: Check, Label.
+const Option = tasty({
+  as: ListBoxItem<ComboBoxItem>,
+  styles: {
+    display: 'flex',
+    alignItems: 'center',
+    gap: '1x',
+    flexShrink: 0,
+    height: { '': '4x', 'size=small': '3.5x' },
+    padding: '1x left right',
+    radius: { '': '1r', 'size=small': '.5x' },
+    fill: {
+      '': '#clear',
+      'focused | hovered': '#hover',
+      disabled: '#clear',
+    },
+    outline: 0,
+    cursor: { '': 'default', disabled: 'default' },
+
+    Check: {
+      display: 'block',
+      flexShrink: 0,
+      color: '#accent',
+      opacity: { '': 0, selected: 1, disabled: 0 },
+    },
+    Label: {
+      preset: { '': 't2', selected: 't2 / strong' },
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
@@ -29,10 +219,24 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** Styles of the root and its sub-elements: `Label`, `Description`, `Error`. */
+  styles?: Styles;
+  /** Styles of the field (`hovered`, `focus-within`, `invalid`, `disabled`). */
+  fieldStyles?: Styles;
+  /** Styles of the input and its `Placeholder` sub-element. */
+  inputStyles?: Styles;
+  /** Styles of the button and its `Icon` sub-element (`open` while the list is). */
+  buttonStyles?: Styles;
+  /** Styles of the popover and its `ListBox` sub-element. */
+  popoverStyles?: Styles;
+  /** Styles of each option and its `Check` and `Label` sub-elements. */
+  optionStyles?: Styles;
+  /** Token values (`#accent`, `$transition`, …) for this ComboBox and its popover. */
+  tokens?: Tokens;
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Tasty.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
  * `data-size` attribute. Keep the `data-part` attributes on the same elements.
@@ -44,35 +248,84 @@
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
   ...props
 }: ComboBoxProps) {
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
+      mods={{ size }}
+      styles={styles}
+      tokens={tokens}
+    >
+      {({ isOpen }) => (
+        <>
+          <Label data-part="label" data-element="Label">
+            {label}
+          </Label>
+          <Field data-part="field" mods={{ size }} styles={fieldStyles}>
+            <Input
+              data-part="input"
+              placeholder={placeholder}
+              styles={inputStyles}
+            />
+            <Button
+              data-part="button"
+              mods={{ size, open: isOpen }}
+              styles={buttonStyles}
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
+            mods={{ size }}
+            styles={popoverStyles}
+            tokens={tokens}
+            offset={4}
+            maxHeight={280}
+          >
+            <ListBox data-part="listbox" data-element="ListBox">
+              {(item: ComboBoxItem) => (
+                <Option
+                  id={item.id}
+                  textValue={item.name}
+                  data-part="option"
+                  mods={{ size }}
+                  styles={optionStyles}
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
+  presets: {
+    // Body text: 14/20, regular, 600 when strong.
+    t2: {
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+    // Small text: 12/16, regular, 600 when strong.
+    t3: {
+      fontSize: '12px',
+      lineHeight: '16px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+  },
+  tokens: {
+    ...colorTokens,
+    // Default duration of every transition without its own.
+    $transition: '150ms',
+    // Duration of a leaving transition, such as a closing popover.
+    '$exit-transition': '100ms',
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
+  tokens: [...Object.keys(colorTokens), '$transition', '$exit-transition'],
+  states: ['@dark', '@high-contrast', '@reduced-motion'],
+  presets: ['t2', 't3'],
 } satisfies TastyExtensionConfig & TastyValidationConfig;
```
