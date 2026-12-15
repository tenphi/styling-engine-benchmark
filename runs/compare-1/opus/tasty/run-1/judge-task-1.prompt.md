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
The ComboBox is now styled with Tasty to match `SPEC.md`. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` saved its three screenshots. I checked the page by measuring it in a browser: field 40/32px tall with an 8/6px radius and 12/10px left padding, root 240px wide with 6px gaps, popover as wide as the field, and the list opens 4px above the field near the bottom of the page.

**What changed**
- **`src/ComboBox.tsx`:** each part with its own states, or that renders in the popover's portal, is its own `tasty()` component: field, input, button, popover and option. Simpler parts are named pieces of a parent's styles: `Label`, `Icon`, `Description` and `Error` on the root, `Placeholder` on the input, `ListBox` on the popover, and `Check` and `OptionLabel` on each option. Every `data-part`, the `offset` and the `maxHeight` are unchanged.
- **`src/tasty-setup.ts` and `tasty.config.ts`:**
  - Two text styles: `t2` (14/20) and `t3` (12/16), both with bold at 600.
  - Two duration values: `$transition` (150ms) and `$exit-transition` (100ms).
  - A `@reduced-motion` state that sets both durations to 0s.
  - No color tokens changed.

**Two things that work differently from before**
- `className` and `style` are no longer props of the ComboBox. Tasty controls both, and React Aria's function form of `style` doesn't type-check with it, so restyling goes through `styles` instead.
- While the list is open, the button shows the `pressed` background. React Aria marks the button as pressed whenever the list is open, and I kept that.

**How a user customizes the ComboBox**
Wrap it with `tasty(ComboBox, { … })` (or pass the same props on one instance):

```tsx
const BrandComboBox = tasty(ComboBox, {
  styles: { width: '50x', Label: { color: '#brand' } },        // root + Label, Icon, Description, Error
  fieldStyles: { border: { hovered: '1bw #brand' } },          // only the hovered border changes
  inputStyles: { Placeholder: { color: '#brand' } },
  buttonStyles: { fill: { pressed: '#brand-soft' } },
  popoverStyles: { radius: '2x', ListBox: { gap: '.5x' } },
  optionStyles: { fill: { selected: '#brand-soft' }, Check: { color: '#brand' } },
  tokens: { '#accent': '#brand', '#focus': '#brand-focus' },    // this ComboBox and its popover only
});
```

- **State maps:** a map without a `''` key adds to or overrides individual states, such as `hovered`, and keeps the rest. A map with `''` replaces the whole map. `null` removes a state.
- **`tokens`:** changes color tokens for one ComboBox. They are passed to the root and to the popover, so the list follows them even though it renders in a portal.
- **Sizes:** each part also receives `size` (`size=small`), so a custom style can differ by size.

I confirmed this exact example type-checks, then removed the test file.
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
 24  /**
 25   * The root and the parts that only follow its states: the label, the chevron
 26   * icon, the description and the error message.
 27   */
 28  const ComboBoxElement = tasty({
 29    as: AriaComboBox<ComboBoxItem>,
 30    styles: {
 31      display: 'flex',
 32      flow: 'column',
 33      gap: '.75x',
 34      width: '30x',
 35  
 36      Label: {
 37        preset: 't3 / strong',
 38        color: { '': '#text', disabled: '#text-disabled' },
 39      },
 40      Icon: {
 41        display: 'block',
 42        color: { '': '#text-soft', disabled: '#text-disabled' },
 43        rotate: { '': '0deg', open: '180deg' },
 44        transition: 'rotate ease-out',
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
 57  /** The box that holds the input and the button. */
 58  const Field = tasty({
 59    as: Group,
 60    styles: {
 61      display: 'flex',
 62      flow: 'row',
 63      alignItems: 'center',
 64      gap: '.5x',
 65      height: { '': '5x', 'size=small': '4x' },
 66      padding: {
 67        '': '1.5x left, .5x right',
 68        'size=small': '1.25x left, .5x right',
 69      },
 70      radius: { '': '1x', 'size=small': '1r' },
 71      fill: { '': '#field', disabled: '#field-disabled' },
 72      border: {
 73        '': '1bw #border',
 74        hovered: '1bw #border-strong',
 75        'focus-within': '1bw #accent',
 76        invalid: '1bw #danger',
 77        disabled: '1bw #border',
 78      },
 79      outline: {
 80        '': '2bw #clear / 0',
 81        'focus-within': '2bw #focus / 0',
 82        'invalid & focus-within': '2bw #danger-focus / 0',
 83        disabled: '2bw #clear / 0',
 84      },
 85      transition: 'border ease-out, outline ease-out',
 86    },
 87  });
 88  
 89  /** The text input. The field shows its states. */
 90  const Input = tasty({
 91    as: AriaInput,
 92    styles: {
 93      flexGrow: 1,
 94      width: 'min 0',
 95      padding: 0,
 96      margin: 0,
 97      border: 'none',
 98      outline: 0,
 99      fill: '#clear',
100      preset: 't2',
101      color: { '': '#text', disabled: '#text-disabled' },
102  
103      Placeholder: {
104        $: '&::placeholder',
105        color: { '': '#text-soft', disabled: '#text-disabled' },
106      },
107    },
108  });
109  
110  /** The button that opens the list. */
111  const Button = tasty({
112    as: AriaButton,
113    styles: {
114      display: 'grid',
115      placeItems: 'center',
116      flexShrink: 0,
117      width: { '': 'fixed 4x', 'size=small': 'fixed 3x' },
118      height: { '': '4x', 'size=small': '3x' },
119      padding: 0,
120      border: 'none',
121      radius: { '': '1r', 'size=small': '.5x' },
122      fill: {
123        '': '#clear',
124        hovered: '#hover',
125        pressed: '#pressed',
126        disabled: '#clear',
127      },
128      transition: 'fill ease-out',
129    },
130  });
131  
132  /** The floating box with the list. It renders in a portal. */
133  const Popover = tasty({
134    as: AriaPopover,
135    styles: {
136      display: 'flex',
137      flow: 'column',
138      // React Aria sets `--trigger-width` on the popover: the field's width.
139      width: '$trigger-width',
140      padding: '.5x',
141      border: '1bw #border',
142      radius: { '': '1cr', 'size=small': '1x' },
143      fill: '#popover',
144      shadow: '0 1x 3x 0 #shadow',
145      opacity: { '': '1', 'entering | exiting': '0' },
146      translate: {
147        '': '0 0',
148        'entering | exiting': '0 -.5x',
149        '(entering | exiting) & placement=top': '0 .5x',
150      },
151      transition: {
152        '': 'opacity ease-out, translate ease-out',
153        exiting:
154          'opacity $exit-transition ease-in, translate $exit-transition ease-in',
155      },
156  
157      ListBox: {
158        display: 'flex',
159        flow: 'column',
160        flexGrow: 1,
161        height: 'min 0',
162        overflow: 'auto',
163        outline: 0,
164      },
165    },
166  });
167  
168  /** One row of the list, with its checkmark and its label. */
169  const Option = tasty({
170    as: ListBoxItem<ComboBoxItem>,
171    styles: {
172      display: 'flex',
173      flow: 'row',
174      alignItems: 'center',
175      gap: '1x',
176      flexShrink: 0,
177      height: { '': '4x', 'size=small': '3.5x' },
178      padding: '1x left right',
179      radius: { '': '1r', 'size=small': '.5x' },
180      outline: 0,
181      cursor: 'default',
182      fill: {
183        '': '#clear',
184        'focused | hovered': '#hover',
185        disabled: '#clear',
186      },
187  
188      Check: {
189        display: 'block',
190        flexShrink: 0,
191        color: '#accent',
192        visibility: {
193          '': 'hidden',
194          selected: 'visible',
195          disabled: 'hidden',
196        },
197      },
198      OptionLabel: {
199        preset: { '': 't2', selected: 't2 / strong' },
200        color: { '': '#text', disabled: '#text-disabled' },
201      },
202    },
203  });
204  
205  // Tasty owns `className` and `style`: restyle the ComboBox with `styles`.
206  export interface ComboBoxProps extends Omit<
207    AriaComboBoxProps<ComboBoxItem>,
208    'children' | 'items' | 'className' | 'style'
209  > {
210    items: ComboBoxItem[];
211    label: string;
212    placeholder?: string;
213    description?: string;
214    errorMessage?: string;
215    size?: 'small' | 'medium';
216    /** Styles of the root, and of its `Label`, `Icon`, `Description` and `Error`. */
217    styles?: Styles;
218    /** Styles of the field. */
219    fieldStyles?: Styles;
220    /** Styles of the input, and of its `Placeholder`. */
221    inputStyles?: Styles;
222    /** Styles of the button. The chevron is the root's `Icon`. */
223    buttonStyles?: Styles;
224    /** Styles of the popover, and of the `ListBox` inside it. */
225    popoverStyles?: Styles;
226    /** Styles of each option, and of its `Check` and `OptionLabel`. */
227    optionStyles?: Styles;
228    /** Token values for this ComboBox and its popover, such as `#accent`. */
229    tokens?: Tokens;
230  }
231  
232  /**
233   * A ComboBox built on React Aria Components, styled with Tasty.
234   *
235   * Every part carries a `data-part` attribute, and the root and the popover a
236   * `data-size` attribute. Restyle it with `tasty(ComboBox, { … })`: `styles`
237   * and each `<part>Styles` merge into the part's styles, and `tokens` changes
238   * the color tokens of one ComboBox and its popover.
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
254    ...props
255  }: ComboBoxProps) {
256    const mods = { size };
257  
258    return (
259      <ComboBoxElement
260        {...props}
261        items={items}
262        data-part="root"
263        mods={mods}
264        styles={styles}
265        tokens={tokens}
266      >
267        <Label data-part="label" data-element="Label">
268          {label}
269        </Label>
270        <Field data-part="field" mods={mods} styles={fieldStyles}>
271          <Input
272            data-part="input"
273            placeholder={placeholder}
274            styles={inputStyles}
275          />
276          <Button data-part="button" mods={mods} styles={buttonStyles}>
277            <ChevronIcon data-part="icon" data-element="Icon" />
278          </Button>
279        </Field>
280        {description && (
281          <Text
282            slot="description"
283            data-part="description"
284            data-element="Description"
285          >
286            {description}
287          </Text>
288        )}
289        {errorMessage && (
290          <FieldError data-part="error" data-element="Error">
291            {errorMessage}
292          </FieldError>
293        )}
294        <Popover
295          data-part="popover"
296          mods={mods}
297          styles={popoverStyles}
298          tokens={tokens}
299          offset={4}
300          maxHeight={280}
301        >
302          <ListBox data-part="listbox" data-element="ListBox">
303            {(item: ComboBoxItem) => (
304              <Option
305                id={item.id}
306                textValue={item.name}
307                data-part="option"
308                mods={mods}
309                styles={optionStyles}
310              >
311                <CheckIcon data-part="check" data-element="Check" />
312                <span data-part="option-label" data-element="OptionLabel">
313                  {item.name}
314                </span>
315              </Option>
316            )}
317          </ListBox>
318        </Popover>
319      </ComboBoxElement>
320    );
321  }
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
14      // Body text: inputs and options.
15      t2: {
16        fontSize: '14px',
17        lineHeight: '20px',
18        fontWeight: '400',
19        boldFontWeight: '600',
20      },
21      // Small text: labels, descriptions and errors.
22      t3: {
23        fontSize: '12px',
24        lineHeight: '16px',
25        fontWeight: '400',
26        boldFontWeight: '600',
27      },
28    },
29    tokens: {
30      ...colorTokens,
31      // Every transition without its own duration, and entering overlays.
32      $transition: { '': '150ms', '@reduced-motion': '0s' },
33      // Leaving overlays.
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
   ListBox,
   ListBoxItem,
-  Popover,
+  Popover as AriaPopover,
   Text,
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
@@ -19,9 +21,191 @@
   name: string;
 }
 
+/**
+ * The root and the parts that only follow its states: the label, the chevron
+ * icon, the description and the error message.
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
+    Icon: {
+      display: 'block',
+      color: { '': '#text-soft', disabled: '#text-disabled' },
+      rotate: { '': '0deg', open: '180deg' },
+      transition: 'rotate ease-out',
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
+/** The button that opens the list. */
+const Button = tasty({
+  as: AriaButton,
+  styles: {
+    display: 'grid',
+    placeItems: 'center',
+    flexShrink: 0,
+    width: { '': 'fixed 4x', 'size=small': 'fixed 3x' },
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
+  },
+});
+
+/** The floating box with the list. It renders in a portal. */
+const Popover = tasty({
+  as: AriaPopover,
+  styles: {
+    display: 'flex',
+    flow: 'column',
+    // React Aria sets `--trigger-width` on the popover: the field's width.
+    width: '$trigger-width',
+    padding: '.5x',
+    border: '1bw #border',
+    radius: { '': '1cr', 'size=small': '1x' },
+    fill: '#popover',
+    shadow: '0 1x 3x 0 #shadow',
+    opacity: { '': '1', 'entering | exiting': '0' },
+    translate: {
+      '': '0 0',
+      'entering | exiting': '0 -.5x',
+      '(entering | exiting) & placement=top': '0 .5x',
+    },
+    transition: {
+      '': 'opacity ease-out, translate ease-out',
+      exiting:
+        'opacity $exit-transition ease-in, translate $exit-transition ease-in',
+    },
+
+    ListBox: {
+      display: 'flex',
+      flow: 'column',
+      flexGrow: 1,
+      height: 'min 0',
+      overflow: 'auto',
+      outline: 0,
+    },
+  },
+});
+
+/** One row of the list, with its checkmark and its label. */
+const Option = tasty({
+  as: ListBoxItem<ComboBoxItem>,
+  styles: {
+    display: 'flex',
+    flow: 'row',
+    alignItems: 'center',
+    gap: '1x',
+    flexShrink: 0,
+    height: { '': '4x', 'size=small': '3.5x' },
+    padding: '1x left right',
+    radius: { '': '1r', 'size=small': '.5x' },
+    outline: 0,
+    cursor: 'default',
+    fill: {
+      '': '#clear',
+      'focused | hovered': '#hover',
+      disabled: '#clear',
+    },
+
+    Check: {
+      display: 'block',
+      flexShrink: 0,
+      color: '#accent',
+      visibility: {
+        '': 'hidden',
+        selected: 'visible',
+        disabled: 'hidden',
+      },
+    },
+    OptionLabel: {
+      preset: { '': 't2', selected: 't2 / strong' },
+      color: { '': '#text', disabled: '#text-disabled' },
+    },
+  },
+});
+
+// Tasty owns `className` and `style`: restyle the ComboBox with `styles`.
 export interface ComboBoxProps extends Omit<
   AriaComboBoxProps<ComboBoxItem>,
-  'children' | 'items'
+  'children' | 'items' | 'className' | 'style'
 > {
   items: ComboBoxItem[];
   label: string;
@@ -29,13 +213,29 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** Styles of the root, and of its `Label`, `Icon`, `Description` and `Error`. */
+  styles?: Styles;
+  /** Styles of the field. */
+  fieldStyles?: Styles;
+  /** Styles of the input, and of its `Placeholder`. */
+  inputStyles?: Styles;
+  /** Styles of the button. The chevron is the root's `Icon`. */
+  buttonStyles?: Styles;
+  /** Styles of the popover, and of the `ListBox` inside it. */
+  popoverStyles?: Styles;
+  /** Styles of each option, and of its `Check` and `OptionLabel`. */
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
+ * `data-size` attribute. Restyle it with `tasty(ComboBox, { … })`: `styles`
+ * and each `<part>Styles` merge into the part's styles, and `tokens` changes
+ * the color tokens of one ComboBox and its popover.
  */
 export function ComboBox({
   items,
@@ -44,35 +244,78 @@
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
+  const mods = { size };
+
   return (
-    <AriaComboBox {...props} items={items} data-part="root" data-size={size}>
-      <Label data-part="label">{label}</Label>
-      <Group data-part="field">
-        <Input data-part="input" placeholder={placeholder} />
-        <Button data-part="button">
-          <ChevronIcon data-part="icon" />
+    <ComboBoxElement
+      {...props}
+      items={items}
+      data-part="root"
+      mods={mods}
+      styles={styles}
+      tokens={tokens}
+    >
+      <Label data-part="label" data-element="Label">
+        {label}
+      </Label>
+      <Field data-part="field" mods={mods} styles={fieldStyles}>
+        <Input
+          data-part="input"
+          placeholder={placeholder}
+          styles={inputStyles}
+        />
+        <Button data-part="button" mods={mods} styles={buttonStyles}>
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
+        mods={mods}
+        styles={popoverStyles}
+        tokens={tokens}
+        offset={4}
+        maxHeight={280}
+      >
+        <ListBox data-part="listbox" data-element="ListBox">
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
+              <CheckIcon data-part="check" data-element="Check" />
+              <span data-part="option-label" data-element="OptionLabel">
+                {item.name}
+              </span>
+            </Option>
           )}
         </ListBox>
       </Popover>
-    </AriaComboBox>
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
+  },
+  tokens: {
+    ...colorTokens,
+    // Every transition without its own duration, and entering overlays.
+    $transition: { '': '150ms', '@reduced-motion': '0s' },
+    // Leaving overlays.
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
