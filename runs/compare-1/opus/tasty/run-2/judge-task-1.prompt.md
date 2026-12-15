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
The ComboBox is now styled with Tasty to match `SPEC.md`. `pnpm build`, `pnpm typecheck` and `pnpm lint` all pass, and the Tasty-only lint reports no problems. `pnpm screenshot` saved the three screenshots, and they look right.

I also measured the page in the browser. The field, button, popover and option sizes, corner radii, spacing and shadow match the spec at both sizes, and the popover opens above the field when there is no room below. Hover, focus rings, motion and reduced motion were not tested in a browser, so those still need a look.

**What changed**
- **`src/ComboBox.tsx`:** the label, description and error are styled from the root. The field, input, button, popover and option are each their own Tasty component. The list, icon, checkmark and option label are styled from their parent part. Every `data-part` attribute, `offset={4}` and `maxHeight={280}` is kept.
- **`src/tasty-setup.ts` and `tasty.config.ts`:** Tasty's rules say not to set raw font sizes or durations, so I added two text styles to the config (14/20 and 12/16, both 600 when bold). I also added a 150ms default transition, a 100ms one for closing, and a reduced-motion setting that sets both to 0s. Both files list the same names (the check `tasty:config-sync` confirms this).
- I did not edit the color tokens or the files you listed.

**How a user customizes it**

A user wraps it with `tasty(ComboBox, …)`, without editing `src/ComboBox.tsx`:

```tsx
const BrandComboBox = tasty(ComboBox, {
  styles: { width: '100%', Label: { color: '#brand' } },       // root + Label, Description, Error
  fieldStyles: { border: { hovered: '1bw #brand' } },          // field; one state only
  inputStyles: { Placeholder: { color: '#text' } },            // input + its placeholder
  buttonStyles: { Icon: { color: '#brand' } },                 // button + Icon
  popoverStyles: { radius: '2x', ListBox: { gap: '2px' } },    // popover + the list
  optionStyles: { Check: { color: '#brand' } },                // option + Check, Label
  tokens: { '#accent': '#brand', '#focus': '#brand-focus' },   // colors for this ComboBox only
});
```

- **One state only:** a style for a state that leaves out the `''` key keeps the built-in states and changes just that one, like the hover border above. Including `''` replaces all of them.
- **Colors for one instance:** `tokens` applies to that ComboBox and to its popover, even though the popover renders outside it.
- **Per instance:** the same props (`styles`, `fieldStyles`, `inputStyles`, `buttonStyles`, `popoverStyles`, `optionStyles`, `tokens`) can also be passed directly.

There are no on/off look props. I confirmed that an extension like the one above type-checks.

`CustomizedDemo.tsx` is unchanged, so the `custom-*` cases still show the default look.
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
 15  import type { Styles, Tokens } from '@tenphi/tasty';
 16  
 17  import { CheckIcon, ChevronIcon } from './icons';
 18  
 19  export interface ComboBoxItem {
 20    id: string;
 21    name: string;
 22  }
 23  
 24  /**
 25   * The root: a vertical stack of the label, the field and the description or
 26   * the error. The label, description and error follow the root's states, so
 27   * they are its sub-elements.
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
 57      flow: 'row',
 58      placeItems: 'center',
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
 75        '': '2bw #clear / 0',
 76        'focus-within': '2bw #focus / 0',
 77        'invalid & focus-within': '2bw #danger-focus / 0',
 78        disabled: '2bw #clear / 0',
 79      },
 80      transition: 'border ease-out, outline ease-out',
 81    },
 82  });
 83  
 84  /** The text input. The field shows its focus and its validity. */
 85  const Input = tasty({
 86    as: AriaInput,
 87    styles: {
 88      flexGrow: 1,
 89      width: 'min 0',
 90      height: '100%',
 91      padding: 0,
 92      margin: 0,
 93      border: 0,
 94      outline: 0,
 95      fill: '#clear',
 96      preset: 't2',
 97      color: { '': '#text', disabled: '#text-disabled' },
 98  
 99      Placeholder: {
100        $: '&::placeholder',
101        color: { '': '#text-soft', disabled: '#text-disabled' },
102      },
103    },
104  });
105  
106  /** The button that opens the list, with the chevron icon inside. */
107  const Button = tasty({
108    as: AriaButton,
109    styles: {
110      display: 'grid',
111      placeItems: 'center',
112      flexShrink: 0,
113      width: { '': '4x', 'size=small': '3x' },
114      height: { '': '4x', 'size=small': '3x' },
115      padding: 0,
116      border: 0,
117      radius: { '': '1r', 'size=small': '.5x' },
118      fill: {
119        '': '#clear',
120        hovered: '#hover',
121        pressed: '#pressed',
122        disabled: '#clear',
123      },
124      color: { '': '#text-soft', disabled: '#text-disabled' },
125      cursor: { '': 'pointer', disabled: 'default' },
126      transition: 'fill ease-out',
127  
128      Icon: {
129        display: 'block',
130        rotate: { '': '0deg', '@parent(open)': '180deg' },
131        transition: 'rotate ease-out',
132      },
133    },
134  });
135  
136  /**
137   * The floating box with the list. It renders in a portal, so it takes the
138   * root's `tokens` and its own `size` mod.
139   */
140  const Popover = tasty({
141    as: AriaPopover,
142    styles: {
143      display: 'flex',
144      flow: 'column',
145      boxSizing: 'border-box',
146      width: '$trigger-width',
147      padding: '.5x',
148      border: '1bw #border',
149      radius: { '': '1cr', 'size=small': '1x' },
150      fill: '#popover',
151      shadow: '0 1x 3x 0 #shadow',
152      outline: 0,
153      opacity: { '': '1', 'entering | exiting': '0' },
154      translate: {
155        '': '0 0',
156        'entering | exiting': '0 -.5x',
157        '(entering | exiting) & placement=top': '0 .5x',
158      },
159      transition: {
160        '': 'opacity ease-out, translate ease-out',
161        exiting:
162          'opacity $exit-transition ease-in, translate $exit-transition ease-in',
163      },
164  
165      ListBox: {
166        display: 'flex',
167        flow: 'column',
168        height: 'min 0',
169        overflow: 'auto',
170        outline: 0,
171      },
172    },
173  });
174  
175  /** One row of the list: the checkmark, then the label. */
176  const Option = tasty({
177    as: ListBoxItem<ComboBoxItem>,
178    styles: {
179      display: 'flex',
180      flow: 'row',
181      placeItems: 'center start',
182      gap: '1x',
183      flexShrink: 0,
184      height: { '': '4x', 'size=small': '3.5x' },
185      padding: '1x left',
186      radius: { '': '1r', 'size=small': '.5x' },
187      fill: { '': '#clear', 'focused | hovered': '#hover', disabled: '#clear' },
188      outline: 0,
189      cursor: { '': 'default' },
190  
191      Check: {
192        display: 'block',
193        flexShrink: 0,
194        color: '#accent',
195        visibility: { '': 'hidden', selected: 'visible', disabled: 'hidden' },
196      },
197      Label: {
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
215    /** Styles of the root and its sub-elements `Label`, `Description` and `Error`. */
216    styles?: Styles;
217    /** Styles of the field. */
218    fieldStyles?: Styles;
219    /** Styles of the input and its `Placeholder`. */
220    inputStyles?: Styles;
221    /** Styles of the button and its `Icon`. */
222    buttonStyles?: Styles;
223    /** Styles of the popover and its `ListBox`. */
224    popoverStyles?: Styles;
225    /** Styles of an option and its `Check` and `Label`. */
226    optionStyles?: Styles;
227    /** Token values, such as `#accent`, for this ComboBox and its popover. */
228    tokens?: Tokens;
229  }
230  
231  /**
232   * A ComboBox built on React Aria Components, styled with Tasty.
233   *
234   * Every part carries a `data-part` attribute, and the root and the popover a
235   * `data-size` attribute. Restyle it with `tasty(ComboBox, { styles,
236   * fieldStyles, inputStyles, buttonStyles, popoverStyles, optionStyles,
237   * tokens })`.
238   */
239  export function ComboBox({
240    items,
241    label,
242    placeholder,
243    description,
244    errorMessage,
245    size = 'medium',
246    styles,
247    fieldStyles,
248    inputStyles,
249    buttonStyles,
250    popoverStyles,
251    optionStyles,
252    tokens,
253    ...props
254  }: ComboBoxProps) {
255    const mods = { size };
256  
257    return (
258      <ComboBoxElement
259        {...props}
260        items={items}
261        data-part="root"
262        mods={mods}
263        styles={styles}
264        tokens={tokens}
265      >
266        <Label data-part="label" data-element="Label">
267          {label}
268        </Label>
269        <Field data-part="field" mods={mods} styles={fieldStyles}>
270          <Input
271            data-part="input"
272            placeholder={placeholder}
273            styles={inputStyles}
274          />
275          <Button data-part="button" mods={mods} styles={buttonStyles}>
276            <ChevronIcon data-part="icon" data-element="Icon" />
277          </Button>
278        </Field>
279        {description && (
280          <Text
281            slot="description"
282            data-part="description"
283            data-element="Description"
284          >
285            {description}
286          </Text>
287        )}
288        {errorMessage && (
289          <FieldError data-part="error" data-element="Error">
290            {errorMessage}
291          </FieldError>
292        )}
293        <Popover
294          data-part="popover"
295          mods={mods}
296          styles={popoverStyles}
297          tokens={tokens}
298          offset={4}
299          maxHeight={280}
300        >
301          <ListBox data-part="listbox" data-element="ListBox">
302            {(item: ComboBoxItem) => (
303              <Option
304                id={item.id}
305                textValue={item.name}
306                data-part="option"
307                mods={mods}
308                styles={optionStyles}
309              >
310                <CheckIcon data-part="check" data-element="Check" />
311                <span data-part="option-label" data-element="Label">
312                  {item.name}
313                </span>
314              </Option>
315            )}
316          </ListBox>
317        </Popover>
318      </ComboBoxElement>
319    );
320  }
```

### `src/tasty-setup.ts` (changed)

```ts
 1  // The app's Tasty config. `src/main.tsx` imports it before anything renders,
 2  // and Tasty's tools load it through `setup` in `tasty.config.ts`.
 3  import { configure } from '@tenphi/tasty';
 4  
 5  import { colorTokens } from './tokens.tasty';
 6  
 7  const REDUCED_MOTION = '@media(prefers-reduced-motion: reduce)';
 8  
 9  configure({
10    states: {
11      '@dark': '@media(prefers-color-scheme: dark)',
12      '@high-contrast': '@media(prefers-contrast: more)',
13      '@reduced-motion': REDUCED_MOTION,
14    },
15    presets: {
16      // Body text: 14/20, regular, 600 when strong.
17      t2: {
18        fontSize: '14px',
19        lineHeight: '20px',
20        fontWeight: '400',
21        boldFontWeight: '600',
22        iconSize: '16px',
23      },
24      // Small text: 12/16, regular, 600 when strong.
25      t3: {
26        fontSize: '12px',
27        lineHeight: '16px',
28        fontWeight: '400',
29        boldFontWeight: '600',
30        iconSize: '16px',
31      },
32    },
33    tokens: {
34      ...colorTokens,
35      // The default duration of a transition, and of a closing overlay.
36      $transition: { '': '150ms', [REDUCED_MOTION]: '0s' },
37      '$exit-transition': { '': '100ms', [REDUCED_MOTION]: '0s' },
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
+import type { Styles, Tokens } from '@tenphi/tasty';
 
 import { CheckIcon, ChevronIcon } from './icons';
 
@@ -19,9 +21,190 @@
   name: string;
 }
 
+/**
+ * The root: a vertical stack of the label, the field and the description or
+ * the error. The label, description and error follow the root's states, so
+ * they are its sub-elements.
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
+    flow: 'row',
+    placeItems: 'center',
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
+/** The text input. The field shows its focus and its validity. */
+const Input = tasty({
+  as: AriaInput,
+  styles: {
+    flexGrow: 1,
+    width: 'min 0',
+    height: '100%',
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
+/** The button that opens the list, with the chevron icon inside. */
+const Button = tasty({
+  as: AriaButton,
+  styles: {
+    display: 'grid',
+    placeItems: 'center',
+    flexShrink: 0,
+    width: { '': '4x', 'size=small': '3x' },
+    height: { '': '4x', 'size=small': '3x' },
+    padding: 0,
+    border: 0,
+    radius: { '': '1r', 'size=small': '.5x' },
+    fill: {
+      '': '#clear',
+      hovered: '#hover',
+      pressed: '#pressed',
+      disabled: '#clear',
+    },
+    color: { '': '#text-soft', disabled: '#text-disabled' },
+    cursor: { '': 'pointer', disabled: 'default' },
+    transition: 'fill ease-out',
+
+    Icon: {
+      display: 'block',
+      rotate: { '': '0deg', '@parent(open)': '180deg' },
+      transition: 'rotate ease-out',
+    },
+  },
+});
+
+/**
+ * The floating box with the list. It renders in a portal, so it takes the
+ * root's `tokens` and its own `size` mod.
+ */
+const Popover = tasty({
+  as: AriaPopover,
+  styles: {
+    display: 'flex',
+    flow: 'column',
+    boxSizing: 'border-box',
+    width: '$trigger-width',
+    padding: '.5x',
+    border: '1bw #border',
+    radius: { '': '1cr', 'size=small': '1x' },
+    fill: '#popover',
+    shadow: '0 1x 3x 0 #shadow',
+    outline: 0,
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
+      height: 'min 0',
+      overflow: 'auto',
+      outline: 0,
+    },
+  },
+});
+
+/** One row of the list: the checkmark, then the label. */
+const Option = tasty({
+  as: ListBoxItem<ComboBoxItem>,
+  styles: {
+    display: 'flex',
+    flow: 'row',
+    placeItems: 'center start',
+    gap: '1x',
+    flexShrink: 0,
+    height: { '': '4x', 'size=small': '3.5x' },
+    padding: '1x left',
+    radius: { '': '1r', 'size=small': '.5x' },
+    fill: { '': '#clear', 'focused | hovered': '#hover', disabled: '#clear' },
+    outline: 0,
+    cursor: { '': 'default' },
+
+    Check: {
+      display: 'block',
+      flexShrink: 0,
+      color: '#accent',
+      visibility: { '': 'hidden', selected: 'visible', disabled: 'hidden' },
+    },
+    Label: {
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
@@ -29,13 +212,29 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** Styles of the root and its sub-elements `Label`, `Description` and `Error`. */
+  styles?: Styles;
+  /** Styles of the field. */
+  fieldStyles?: Styles;
+  /** Styles of the input and its `Placeholder`. */
+  inputStyles?: Styles;
+  /** Styles of the button and its `Icon`. */
+  buttonStyles?: Styles;
+  /** Styles of the popover and its `ListBox`. */
+  popoverStyles?: Styles;
+  /** Styles of an option and its `Check` and `Label`. */
+  optionStyles?: Styles;
+  /** Token values, such as `#accent`, for this ComboBox and its popover. */
+  tokens?: Tokens;
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Tasty.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * `data-size` attribute. Restyle it with `tasty(ComboBox, { styles,
+ * fieldStyles, inputStyles, buttonStyles, popoverStyles, optionStyles,
+ * tokens })`.
  */
 export function ComboBox({
   items,
@@ -44,35 +243,78 @@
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
+              <span data-part="option-label" data-element="Label">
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
@@ -4,10 +4,36 @@
 
 import { colorTokens } from './tokens.tasty';
 
+const REDUCED_MOTION = '@media(prefers-reduced-motion: reduce)';
+
 configure({
   states: {
     '@dark': '@media(prefers-color-scheme: dark)',
     '@high-contrast': '@media(prefers-contrast: more)',
+    '@reduced-motion': REDUCED_MOTION,
+  },
+  presets: {
+    // Body text: 14/20, regular, 600 when strong.
+    t2: {
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+      iconSize: '16px',
+    },
+    // Small text: 12/16, regular, 600 when strong.
+    t3: {
+      fontSize: '12px',
+      lineHeight: '16px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+      iconSize: '16px',
+    },
+  },
+  tokens: {
+    ...colorTokens,
+    // The default duration of a transition, and of a closing overlay.
+    $transition: { '': '150ms', [REDUCED_MOTION]: '0s' },
+    '$exit-transition': { '': '100ms', [REDUCED_MOTION]: '0s' },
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
