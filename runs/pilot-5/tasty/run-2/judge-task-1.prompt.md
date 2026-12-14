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
The ComboBox is now styled with Tasty to match `SPEC.md`, and you can restyle it from outside without editing `src/ComboBox.tsx`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass.

I also measured it in the browser at both sizes: heights, corner radii, padding, borders and focus rings for each field state, popover position, flipping above the field, scrolling, option states and the chevron turning. Everything matched the spec. A throwaway file that customized the root and every part with `tasty(ComboBox, …)` passed the type check; I deleted it afterwards.

## How a user customizes the ComboBox

They wrap it with `tasty(ComboBox, …)` (or pass the same props on one instance):

```tsx
const BrandComboBox = tasty(ComboBox, {
  styles: { width: '100%', Label: { color: '#brand' } },  // root, Label, Description, Error
  fieldStyles: { border: { hovered: '1bw #brand' } },     // only the hovered border changes
  inputStyles: { Placeholder: { color: '#text' } },       // input and its placeholder
  buttonStyles: { Icon: { color: '#brand' } },            // button and chevron
  popoverStyles: { radius: '2x' },
  listBoxStyles: { gap: '.5x' },
  optionStyles: { Check: { color: '#brand' }, Label: { color: '#brand' } },
  tokens: { '#accent': '#brand', '#focus': '#brand-focus' },
});
```

- **Root, label, description, error:** `styles`, with the keys `Label`, `Description` and `Error` for those three parts.
- **Other parts:** each has its own prop — `fieldStyles`, `inputStyles` (plus `Placeholder`), `buttonStyles` (plus `Icon`), `popoverStyles`, `listBoxStyles`, and `optionStyles` (plus `Check` and `Label` for the option text).
- **One state only:** write a state map without a `''` key, like `{ hovered: … }` above. It merges into the part's existing states, so only that state changes.
- **Colors for one ComboBox:** `tokens` is applied to the root and to the popover, which renders outside it. Overriding `#accent` changes that ComboBox and its list only.

## What changed

- **`src/ComboBox.tsx`:** each part is now a Tasty component, and every `data-part`, `offset` and `maxHeight` is unchanged. The props interface now leaves out `className` and `style`, because Tasty manages those on its components.
- **`src/tasty-setup.ts`:** I added two text styles (`t2` for 14/20 text, `t3` for 12/16 text), a `@reduced-motion` state, and two timing values: `$transition` at 150ms and `$exit-transition` at 100ms. Both drop to 0s when the user prefers reduced motion.
  - **Side effect:** `$transition` is Tasty's default timing for every transition, so any other Tasty component in the app would also use 150ms.
- **`tasty.config.ts`:** lists the new names; Tasty's `config-sync` check reports it in sync.

While the list is open, the chevron button keeps the `pressed` background. That's because React Aria marks the button as pressed whenever the list is open.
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
 24  /**
 25   * The root: a vertical stack of the label, the field and the help text.
 26   * The label, the description and the error follow the root's states, so they
 27   * are its sub-elements: `Label`, `Description` and `Error`.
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
 52  /** The field: the box around the input and the button. */
 53  const Field = tasty({
 54    as: Group,
 55    styles: {
 56      display: 'flex',
 57      flow: 'row',
 58      alignItems: 'center',
 59      gap: '.5x',
 60      height: { '': '5x', 'size=small': '4x' },
 61      padding: {
 62        '': '1.5x left, .5x right',
 63        'size=small': '1.25x left, .5x right',
 64      },
 65      radius: { '': '1x', 'size=small': '1r' },
 66      fill: { '': '#field', disabled: '#field-disabled' },
 67      border: {
 68        '': '1bw #border',
 69        hovered: '1bw #border-strong',
 70        'focus-within': '1bw #accent',
 71        invalid: '1bw #danger',
 72        disabled: '1bw #border',
 73      },
 74      outline: {
 75        '': '0',
 76        'focus-within': '2bw #focus / 0',
 77        'invalid & focus-within': '2bw #danger-focus / 0',
 78        disabled: '0',
 79      },
 80      transition: 'border ease-out, outline ease-out',
 81    },
 82  });
 83  
 84  /** The text input. The field shows its state. */
 85  const Input = tasty({
 86    as: AriaInput,
 87    styles: {
 88      flexGrow: 1,
 89      width: 'min 0',
 90      padding: 0,
 91      border: 'none',
 92      outline: 0,
 93      fill: '#clear',
 94      preset: 't2',
 95      color: { '': '#text', disabled: '#text-disabled' },
 96  
 97      Placeholder: {
 98        $: '&::placeholder',
 99        color: { '': '#text-soft', disabled: '#text-disabled' },
100      },
101    },
102  });
103  
104  /** The button that opens the list, with the chevron as its `Icon`. */
105  const Button = tasty({
106    as: AriaButton,
107    styles: {
108      display: 'grid',
109      placeContent: 'center',
110      flexShrink: 0,
111      width: { '': '4x', 'size=small': '3x' },
112      height: { '': '4x', 'size=small': '3x' },
113      padding: 0,
114      border: 'none',
115      radius: { '': '1r', 'size=small': '.5x' },
116      fill: {
117        '': '#clear',
118        hovered: '#hover',
119        pressed: '#pressed',
120        disabled: '#clear',
121      },
122      transition: 'fill ease-out',
123  
124      Icon: {
125        color: { '': '#text-soft', disabled: '#text-disabled' },
126        rotate: { '': '0deg', open: '180deg' },
127        transition: 'rotate ease-out',
128      },
129    },
130  });
131  
132  /**
133   * The floating box with the list. It renders in a portal, so it gets the
134   * root's `tokens` and `size` itself.
135   */
136  const Popover = tasty({
137    as: AriaPopover,
138    styles: {
139      display: 'flex',
140      flow: 'column',
141      width: '$trigger-width',
142      padding: '.5x',
143      border: '1bw #border',
144      radius: { '': '1cr', 'size=small': '1x' },
145      fill: '#popover',
146      shadow: '0 1x 3x #shadow',
147      // Slides from 4px above its place, or from 4px below it when on top.
148      '$popover-shift': { '': '-.5x', 'placement=top': '.5x' },
149      '@keyframes': {
150        enter: {
151          from: { opacity: '0', translate: '0 $popover-shift' },
152          to: { opacity: '1', translate: '0 0' },
153        },
154        exit: {
155          from: { opacity: '1', translate: '0 0' },
156          to: { opacity: '0', translate: '0 $popover-shift' },
157        },
158      },
159      animation: {
160        '': 'none',
161        entering: 'enter $transition ease-out both',
162        exiting: 'exit $exit-transition ease-in both',
163        '@reduced-motion': 'none',
164      },
165    },
166  });
167  
168  /** The list inside the popover. It scrolls when the options don't fit. */
169  const ListBox = tasty({
170    as: AriaListBox<ComboBoxItem>,
171    styles: {
172      display: 'flex',
173      flow: 'column',
174      flexGrow: 1,
175      height: 'min 0',
176      overflow: 'auto',
177      outline: 0,
178    },
179  });
180  
181  /** One row of the list, with the `Check` and the `Label` sub-elements. */
182  const Option = tasty({
183    as: ListBoxItem<ComboBoxItem>,
184    styles: {
185      display: 'flex',
186      flow: 'row',
187      alignItems: 'center',
188      flexShrink: 0,
189      gap: '1x',
190      height: { '': '4x', 'size=small': '3.5x' },
191      padding: '1x left',
192      radius: { '': '1r', 'size=small': '.5x' },
193      fill: { '': '#clear', 'focused | hovered': '#hover', disabled: '#clear' },
194      outline: 0,
195      cursor: 'default',
196  
197      Check: {
198        flexShrink: 0,
199        color: '#accent',
200        opacity: { '': '0', selected: '1', disabled: '0' },
201      },
202      Label: {
203        preset: { '': 't2', selected: 't2 / strong' },
204        color: { '': '#text', disabled: '#text-disabled' },
205      },
206    },
207  });
208  
209  export interface ComboBoxProps extends Omit<
210    AriaComboBoxProps<ComboBoxItem>,
211    'children' | 'items' | 'className' | 'style'
212  > {
213    items: ComboBoxItem[];
214    label: string;
215    placeholder?: string;
216    description?: string;
217    errorMessage?: string;
218    size?: 'small' | 'medium';
219    /** Styles of the root, and of its `Label`, `Description` and `Error`. */
220    styles?: Styles;
221    /** Styles of the field around the input and the button. */
222    fieldStyles?: Styles;
223    /** Styles of the input, and of its `Placeholder`. */
224    inputStyles?: Styles;
225    /** Styles of the button, and of its `Icon`. */
226    buttonStyles?: Styles;
227    /** Styles of the popover. */
228    popoverStyles?: Styles;
229    /** Styles of the list inside the popover. */
230    listBoxStyles?: Styles;
231    /** Styles of each option, and of its `Check` and `Label`. */
232    optionStyles?: Styles;
233    /** Token values for this ComboBox and its popover, such as `#accent`. */
234    tokens?: Tokens;
235  }
236  
237  /**
238   * A ComboBox built on React Aria Components, styled with Tasty.
239   *
240   * Every part carries a `data-part` attribute, and the root and the popover a
241   * `data-size` attribute. Restyle it with `tasty(ComboBox, { … })`, through
242   * `styles` and the `*Styles` props, and change its colors with `tokens`.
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
256    listBoxStyles,
257    optionStyles,
258    tokens,
259    ...props
260  }: ComboBoxProps) {
261    const mods = { size };
262  
263    return (
264      <ComboBoxElement
265        {...props}
266        items={items}
267        data-part="root"
268        data-size={size}
269        mods={mods}
270        styles={styles}
271        tokens={tokens}
272      >
273        {({ isOpen }) => (
274          <>
275            <Label data-part="label" data-element="Label">
276              {label}
277            </Label>
278            <Field data-part="field" mods={mods} styles={fieldStyles}>
279              <Input
280                data-part="input"
281                placeholder={placeholder}
282                styles={inputStyles}
283              />
284              <Button
285                data-part="button"
286                mods={{ size, open: isOpen }}
287                styles={buttonStyles}
288              >
289                <ChevronIcon data-part="icon" data-element="Icon" />
290              </Button>
291            </Field>
292            {description && (
293              <Text
294                slot="description"
295                data-part="description"
296                data-element="Description"
297              >
298                {description}
299              </Text>
300            )}
301            {errorMessage && (
302              <FieldError data-part="error" data-element="Error">
303                {errorMessage}
304              </FieldError>
305            )}
306            <Popover
307              data-part="popover"
308              data-size={size}
309              offset={4}
310              maxHeight={280}
311              mods={mods}
312              styles={popoverStyles}
313              tokens={tokens}
314            >
315              <ListBox data-part="listbox" styles={listBoxStyles}>
316                {(item: ComboBoxItem) => (
317                  <Option
318                    id={item.id}
319                    textValue={item.name}
320                    data-part="option"
321                    mods={mods}
322                    styles={optionStyles}
323                  >
324                    <CheckIcon data-part="check" data-element="Check" />
325                    <span data-part="option-label" data-element="Label">
326                      {item.name}
327                    </span>
328                  </Option>
329                )}
330              </ListBox>
331            </Popover>
332          </>
333        )}
334      </ComboBoxElement>
335    );
336  }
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
14      // Body text: 14/20, 400, bold 600.
15      t2: {
16        fontSize: '14px',
17        lineHeight: '20px',
18        fontWeight: '400',
19        boldFontWeight: '600',
20      },
21      // Small text: 12/16, 400, bold 600.
22      t3: {
23        fontSize: '12px',
24        lineHeight: '16px',
25        fontWeight: '400',
26        boldFontWeight: '600',
27      },
28    },
29    tokens: {
30      ...colorTokens,
31      // Motion: 150ms for state changes and entering, 100ms for leaving.
32      // Nothing animates when the user prefers reduced motion.
33      $transition: { '': '150ms', '@reduced-motion': '0s' },
34      '$exit-transition': { '': '100ms', '@reduced-motion': '0s' },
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
-  ListBox,
+  ListBox as AriaListBox,
   ListBoxItem,
-  Popover,
+  Popover as AriaPopover,
   Text,
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
@@ -19,9 +21,194 @@
   name: string;
 }
 
+/**
+ * The root: a vertical stack of the label, the field and the help text.
+ * The label, the description and the error follow the root's states, so they
+ * are its sub-elements: `Label`, `Description` and `Error`.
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
+/** The field: the box around the input and the button. */
+const Field = tasty({
+  as: Group,
+  styles: {
+    display: 'flex',
+    flow: 'row',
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
+      '': '0',
+      'focus-within': '2bw #focus / 0',
+      'invalid & focus-within': '2bw #danger-focus / 0',
+      disabled: '0',
+    },
+    transition: 'border ease-out, outline ease-out',
+  },
+});
+
+/** The text input. The field shows its state. */
+const Input = tasty({
+  as: AriaInput,
+  styles: {
+    flexGrow: 1,
+    width: 'min 0',
+    padding: 0,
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
+/** The button that opens the list, with the chevron as its `Icon`. */
+const Button = tasty({
+  as: AriaButton,
+  styles: {
+    display: 'grid',
+    placeContent: 'center',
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
+    transition: 'fill ease-out',
+
+    Icon: {
+      color: { '': '#text-soft', disabled: '#text-disabled' },
+      rotate: { '': '0deg', open: '180deg' },
+      transition: 'rotate ease-out',
+    },
+  },
+});
+
+/**
+ * The floating box with the list. It renders in a portal, so it gets the
+ * root's `tokens` and `size` itself.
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
+    shadow: '0 1x 3x #shadow',
+    // Slides from 4px above its place, or from 4px below it when on top.
+    '$popover-shift': { '': '-.5x', 'placement=top': '.5x' },
+    '@keyframes': {
+      enter: {
+        from: { opacity: '0', translate: '0 $popover-shift' },
+        to: { opacity: '1', translate: '0 0' },
+      },
+      exit: {
+        from: { opacity: '1', translate: '0 0' },
+        to: { opacity: '0', translate: '0 $popover-shift' },
+      },
+    },
+    animation: {
+      '': 'none',
+      entering: 'enter $transition ease-out both',
+      exiting: 'exit $exit-transition ease-in both',
+      '@reduced-motion': 'none',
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
+    flexGrow: 1,
+    height: 'min 0',
+    overflow: 'auto',
+    outline: 0,
+  },
+});
+
+/** One row of the list, with the `Check` and the `Label` sub-elements. */
+const Option = tasty({
+  as: ListBoxItem<ComboBoxItem>,
+  styles: {
+    display: 'flex',
+    flow: 'row',
+    alignItems: 'center',
+    flexShrink: 0,
+    gap: '1x',
+    height: { '': '4x', 'size=small': '3.5x' },
+    padding: '1x left',
+    radius: { '': '1r', 'size=small': '.5x' },
+    fill: { '': '#clear', 'focused | hovered': '#hover', disabled: '#clear' },
+    outline: 0,
+    cursor: 'default',
+
+    Check: {
+      flexShrink: 0,
+      color: '#accent',
+      opacity: { '': '0', selected: '1', disabled: '0' },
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
@@ -29,13 +216,30 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** Styles of the root, and of its `Label`, `Description` and `Error`. */
+  styles?: Styles;
+  /** Styles of the field around the input and the button. */
+  fieldStyles?: Styles;
+  /** Styles of the input, and of its `Placeholder`. */
+  inputStyles?: Styles;
+  /** Styles of the button, and of its `Icon`. */
+  buttonStyles?: Styles;
+  /** Styles of the popover. */
+  popoverStyles?: Styles;
+  /** Styles of the list inside the popover. */
+  listBoxStyles?: Styles;
+  /** Styles of each option, and of its `Check` and `Label`. */
+  optionStyles?: Styles;
+  /** Token values for this ComboBox and its popover, such as `#accent`. */
+  tokens?: Tokens;
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Tasty.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * `data-size` attribute. Restyle it with `tasty(ComboBox, { … })`, through
+ * `styles` and the `*Styles` props, and change its colors with `tokens`.
  */
 export function ComboBox({
   items,
@@ -44,35 +248,89 @@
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
+  const mods = { size };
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
+      data-size={size}
+      mods={mods}
+      styles={styles}
+      tokens={tokens}
+    >
+      {({ isOpen }) => (
+        <>
+          <Label data-part="label" data-element="Label">
+            {label}
+          </Label>
+          <Field data-part="field" mods={mods} styles={fieldStyles}>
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
+            data-size={size}
+            offset={4}
+            maxHeight={280}
+            mods={mods}
+            styles={popoverStyles}
+            tokens={tokens}
+          >
+            <ListBox data-part="listbox" styles={listBoxStyles}>
+              {(item: ComboBoxItem) => (
+                <Option
+                  id={item.id}
+                  textValue={item.name}
+                  data-part="option"
+                  mods={mods}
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
+    // Body text: 14/20, 400, bold 600.
+    t2: {
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+    // Small text: 12/16, 400, bold 600.
+    t3: {
+      fontSize: '12px',
+      lineHeight: '16px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+  },
+  tokens: {
+    ...colorTokens,
+    // Motion: 150ms for state changes and entering, 100ms for leaving.
+    // Nothing animates when the user prefers reduced motion.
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
+  tokens: [...Object.keys(colorTokens), '$transition', '$exit-transition'],
+  states: ['@dark', '@high-contrast', '@reduced-motion'],
+  presets: ['t2', 't3'],
 } satisfies TastyExtensionConfig & TastyValidationConfig;
```
