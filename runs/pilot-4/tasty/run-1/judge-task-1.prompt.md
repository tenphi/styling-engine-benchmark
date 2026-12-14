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
The ComboBox in `src/ComboBox.tsx` is now styled with Tasty to match `SPEC.md`. `pnpm build`, `typecheck` and `lint` pass, the files are Prettier-clean, and `pnpm screenshot` saved its screenshots. In a browser I measured both sizes and the open list, and they match the spec: field height, radii, input inset, the 4px gaps, button size, popover width, offset and shadow, option height, the 32px label start, the bold selected label and checkmark, the turned chevron, the focus ring, and the list opening above the field near the bottom of the page.

**How a user customizes it.** They wrap it with `tasty(ComboBox, …)`; `src/ComboBox.tsx` doesn't change:

```tsx
const BrandComboBox = tasty(ComboBox, {
  styles: { width: '100%', Label: { color: '#brand' } },      // root + Label, Description, Error
  fieldStyles: { radius: 'round', border: { hovered: '1bw #brand' } },
  inputStyles: { Placeholder: { color: '#brand' } },          // input + its placeholder
  buttonStyles: { Icon: { color: '#brand' } },                // button + chevron
  popoverStyles: { ListBox: { gap: '.5x' } },                 // popover + list
  optionStyles: { Check: { color: '#brand' } },               // option + Check, OptionLabel
  tokens: { '#accent': '#brand', '#focus': '#brand-focus' },  // colors for this ComboBox only
});
```

- **Parts:** the field, input, button, popover and option each have their own `*Styles` option. The smaller parts are named keys inside the styles of the part they belong to: `Label`, `Description`, `Error`, `Placeholder`, `Icon`, `ListBox`, `Check` and `OptionLabel`.
- **One state:** a state map without a `''` key, like the `hovered` border above, changes only that state and keeps the others.
- **Color tokens:** `tokens` reaches both the root and the popover, so the open list picks up the new colors too.

I compiled this exact example with `typecheck` and `lint`, then deleted it. I didn't render it in the browser.

**Things that behave differently from what you might expect:**
- **Props:** `className` and `style` are no longer accepted, because Tasty manages those itself. Restyling goes through the options above.
- **Button while open:** React Aria marks the button as pressed while the list is open, so it shows the `pressed` background then.
- **Focus ring:** when the field isn't focused it has a transparent 2px outline rather than none. That lets the ring's color fade in with the 150ms transition; it looks the same as no ring.

**Config changes:** `src/tasty-setup.ts` now defines two text styles (`text` at 14/20 and `caption` at 12/16, both 600 when bold). It also sets the transition durations (150ms, and 100ms for closing) and adds a `@reduced-motion` state, which turns off every transition and the open/close animation. `tasty.config.ts` lists the new names, and Tasty's config check reports it in sync. The color tokens are unchanged.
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
 25   * The root: a vertical stack of the label, the field and the description or
 26   * the error message. The label, the description and the error follow the
 27   * root's states (React Aria sets `data-disabled` and `data-open` on it), so
 28   * they are its sub-elements.
 29   */
 30  const ComboBoxElement = tasty({
 31    as: AriaComboBox<ComboBoxItem>,
 32    styles: {
 33      display: 'flex',
 34      flow: 'column',
 35      gap: '.75x',
 36      width: '30x',
 37  
 38      Label: {
 39        preset: 'caption / strong',
 40        color: { '': '#text', disabled: '#text-disabled' },
 41      },
 42      Description: {
 43        preset: 'caption',
 44        color: '#text-soft',
 45      },
 46      Error: {
 47        preset: 'caption',
 48        color: '#danger-text',
 49      },
 50    },
 51  });
 52  
 53  /**
 54   * The field: the box around the input and the button. React Aria's `Group`
 55   * sets `data-hovered`, `data-focus-within`, `data-invalid` and
 56   * `data-disabled` on it; the size comes as a mod.
 57   */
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
 69      radius: { '': '1x', 'size=small': '.75x' },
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
 91  /**
 92   * The text input. The field shows its state, so it has no border, background
 93   * or focus outline of its own.
 94   */
 95  const Input = tasty({
 96    as: AriaInput,
 97    styles: {
 98      flexGrow: 1,
 99      width: 'min 0',
100      height: 'min 0',
101      margin: 0,
102      padding: 0,
103      preset: 'text',
104      color: { '': '#text', disabled: '#text-disabled' },
105      fill: '#clear',
106      border: 'none',
107      outline: 0,
108  
109      Placeholder: {
110        $: '&::placeholder',
111        color: { '': '#text-soft', disabled: '#text-disabled' },
112      },
113    },
114  });
115  
116  /**
117   * The button that opens the list, with the chevron as its sub-element.
118   * React Aria sets `data-hovered`, `data-pressed` and `data-disabled`; the
119   * size and whether the list is open come as mods.
120   */
121  const Button = tasty({
122    as: AriaButton,
123    styles: {
124      display: 'grid',
125      placeItems: 'center',
126      flexShrink: 0,
127      width: { '': '4x', 'size=small': '3x' },
128      height: { '': '4x', 'size=small': '3x' },
129      margin: 0,
130      padding: 0,
131      radius: { '': '1r', 'size=small': '.5x' },
132      border: 'none',
133      outline: 0,
134      fill: {
135        '': '#clear',
136        hovered: '#hover',
137        pressed: '#pressed',
138        disabled: '#clear',
139      },
140      cursor: { '': 'pointer', disabled: 'default' },
141      transition: { '': 'fill ease-out', '@reduced-motion': 'none' },
142  
143      Icon: {
144        display: 'block',
145        color: { '': '#text-soft', disabled: '#text-disabled' },
146        rotate: { '': '0deg', open: '180deg' },
147        transition: { '': 'rotate ease-out', '@reduced-motion': 'none' },
148      },
149    },
150  });
151  
152  /**
153   * The popover with the list. It renders in a portal, outside the root, so it
154   * takes the root's `tokens` and the size as a mod. React Aria sets
155   * `data-placement`, `data-entering` and `data-exiting` on it, and its width
156   * as `--trigger-width`.
157   */
158  const Popover = tasty({
159    as: AriaPopover,
160    styles: {
161      display: 'flex',
162      flow: 'column',
163      width: '$trigger-width',
164      padding: '.5x',
165      border: '1bw #border',
166      radius: { '': '1cr', 'size=small': '1x' },
167      fill: '#popover',
168      shadow: '0 1x 3x 0 #shadow',
169      outline: 0,
170      opacity: { '': '1', 'entering | exiting': '0' },
171      translate: {
172        '': '0 0',
173        'entering | exiting': '0 -.5x',
174        '(entering | exiting) & placement=top': '0 .5x',
175      },
176      transition: {
177        '': 'opacity ease-out, translate ease-out',
178        exiting:
179          'opacity $exit-transition ease-in, translate $exit-transition ease-in',
180        '@reduced-motion': 'none',
181      },
182  
183      ListBox: {
184        display: 'flex',
185        flow: 'column',
186        height: 'min 0',
187        overflow: 'auto',
188        outline: 0,
189      },
190    },
191  });
192  
193  /**
194   * One row of the list. React Aria sets `data-focused`, `data-hovered`,
195   * `data-selected` and `data-disabled` on it; the size comes as a mod.
196   */
197  const Option = tasty({
198    as: ListBoxItem<ComboBoxItem>,
199    styles: {
200      display: 'flex',
201      alignItems: 'center',
202      gap: '1x',
203      flexShrink: 0,
204      height: { '': '4x', 'size=small': '3.5x' },
205      padding: '1x left, 1x right',
206      radius: { '': '1r', 'size=small': '.5x' },
207      fill: {
208        '': '#clear',
209        'focused | hovered': '#hover',
210        disabled: '#clear',
211      },
212      outline: 0,
213      cursor: { '': 'pointer', disabled: 'default' },
214  
215      Check: {
216        display: 'block',
217        flexShrink: 0,
218        color: '#accent',
219        visibility: { '': 'hidden', selected: 'visible', disabled: 'hidden' },
220      },
221      OptionLabel: {
222        preset: { '': 'text', selected: 'text / strong' },
223        color: { '': '#text', disabled: '#text-disabled' },
224        textOverflow: 'ellipsis',
225      },
226    },
227  });
228  
229  // Tasty owns `className` and `style` on its components: restyle through
230  // `styles` and the `*Styles` props instead.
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
241    /** Styles of the root and of its `Label`, `Description` and `Error`. */
242    styles?: Styles;
243    /** Styles of the field. */
244    fieldStyles?: Styles;
245    /** Styles of the input and of its `Placeholder`. */
246    inputStyles?: Styles;
247    /** Styles of the button and of its `Icon`. */
248    buttonStyles?: Styles;
249    /** Styles of the popover and of its `ListBox`. */
250    popoverStyles?: Styles;
251    /** Styles of each option and of its `Check` and `OptionLabel`. */
252    optionStyles?: Styles;
253    /** Token values (`#accent`, `$transition`, …) for this ComboBox and its popover. */
254    tokens?: Tokens;
255    /** Extra modifiers of the root. */
256    mods?: Mods;
257  }
258  
259  /**
260   * A ComboBox built on React Aria Components, styled with Tasty.
261   *
262   * Every part carries a `data-part` attribute, and the root and the popover a
263   * `data-size` attribute.
264   *
265   * Restyle it with `tasty(ComboBox, { styles, fieldStyles, inputStyles,
266   * buttonStyles, popoverStyles, optionStyles, tokens })`.
267   */
268  export function ComboBox({
269    items,
270    label,
271    placeholder,
272    description,
273    errorMessage,
274    size = 'medium',
275    styles,
276    fieldStyles,
277    inputStyles,
278    buttonStyles,
279    popoverStyles,
280    optionStyles,
281    tokens,
282    mods,
283    ...props
284  }: ComboBoxProps) {
285    return (
286      <ComboBoxElement
287        {...props}
288        items={items}
289        styles={styles}
290        tokens={tokens}
291        mods={mods}
292        data-part="root"
293        data-size={size}
294      >
295        {({ isOpen }) => (
296          <>
297            <Label data-part="label" data-element="Label">
298              {label}
299            </Label>
300            <Field styles={fieldStyles} mods={{ size }} data-part="field">
301              <Input
302                styles={inputStyles}
303                data-part="input"
304                placeholder={placeholder}
305              />
306              <Button
307                styles={buttonStyles}
308                mods={{ size, open: isOpen }}
309                data-part="button"
310              >
311                <ChevronIcon data-part="icon" data-element="Icon" />
312              </Button>
313            </Field>
314            {description && (
315              <Text
316                slot="description"
317                data-part="description"
318                data-element="Description"
319              >
320                {description}
321              </Text>
322            )}
323            {errorMessage && (
324              <FieldError data-part="error" data-element="Error">
325                {errorMessage}
326              </FieldError>
327            )}
328            <Popover
329              styles={popoverStyles}
330              tokens={tokens}
331              mods={{ size }}
332              data-part="popover"
333              data-size={size}
334              offset={4}
335              maxHeight={280}
336            >
337              <ListBox data-part="listbox" data-element="ListBox">
338                {(item: ComboBoxItem) => (
339                  <Option
340                    id={item.id}
341                    textValue={item.name}
342                    styles={optionStyles}
343                    mods={{ size }}
344                    data-part="option"
345                  >
346                    <CheckIcon data-part="check" data-element="Check" />
347                    <span data-part="option-label" data-element="OptionLabel">
348                      {item.name}
349                    </span>
350                  </Option>
351                )}
352              </ListBox>
353            </Popover>
354          </>
355        )}
356      </ComboBoxElement>
357    );
358  }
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
15      text: {
16        fontSize: '14px',
17        lineHeight: '20px',
18        fontWeight: '400',
19        boldFontWeight: '600',
20      },
21      // Small text: labels, descriptions and error messages.
22      caption: {
23        fontSize: '12px',
24        lineHeight: '16px',
25        fontWeight: '400',
26        boldFontWeight: '600',
27      },
28    },
29    tokens: {
30      ...colorTokens,
31      // The default duration of every transition.
32      $transition: '150ms',
33      // The duration of an overlay's closing transition.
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
12    presets: ['text', 'caption'],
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
 
@@ -19,9 +21,216 @@
   name: string;
 }
 
+/**
+ * The root: a vertical stack of the label, the field and the description or
+ * the error message. The label, the description and the error follow the
+ * root's states (React Aria sets `data-disabled` and `data-open` on it), so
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
+      preset: 'caption / strong',
+      color: { '': '#text', disabled: '#text-disabled' },
+    },
+    Description: {
+      preset: 'caption',
+      color: '#text-soft',
+    },
+    Error: {
+      preset: 'caption',
+      color: '#danger-text',
+    },
+  },
+});
+
+/**
+ * The field: the box around the input and the button. React Aria's `Group`
+ * sets `data-hovered`, `data-focus-within`, `data-invalid` and
+ * `data-disabled` on it; the size comes as a mod.
+ */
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
+    radius: { '': '1x', 'size=small': '.75x' },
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
+/**
+ * The text input. The field shows its state, so it has no border, background
+ * or focus outline of its own.
+ */
+const Input = tasty({
+  as: AriaInput,
+  styles: {
+    flexGrow: 1,
+    width: 'min 0',
+    height: 'min 0',
+    margin: 0,
+    padding: 0,
+    preset: 'text',
+    color: { '': '#text', disabled: '#text-disabled' },
+    fill: '#clear',
+    border: 'none',
+    outline: 0,
+
+    Placeholder: {
+      $: '&::placeholder',
+      color: { '': '#text-soft', disabled: '#text-disabled' },
+    },
+  },
+});
+
+/**
+ * The button that opens the list, with the chevron as its sub-element.
+ * React Aria sets `data-hovered`, `data-pressed` and `data-disabled`; the
+ * size and whether the list is open come as mods.
+ */
+const Button = tasty({
+  as: AriaButton,
+  styles: {
+    display: 'grid',
+    placeItems: 'center',
+    flexShrink: 0,
+    width: { '': '4x', 'size=small': '3x' },
+    height: { '': '4x', 'size=small': '3x' },
+    margin: 0,
+    padding: 0,
+    radius: { '': '1r', 'size=small': '.5x' },
+    border: 'none',
+    outline: 0,
+    fill: {
+      '': '#clear',
+      hovered: '#hover',
+      pressed: '#pressed',
+      disabled: '#clear',
+    },
+    cursor: { '': 'pointer', disabled: 'default' },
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
+/**
+ * The popover with the list. It renders in a portal, outside the root, so it
+ * takes the root's `tokens` and the size as a mod. React Aria sets
+ * `data-placement`, `data-entering` and `data-exiting` on it, and its width
+ * as `--trigger-width`.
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
+      '@reduced-motion': 'none',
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
+/**
+ * One row of the list. React Aria sets `data-focused`, `data-hovered`,
+ * `data-selected` and `data-disabled` on it; the size comes as a mod.
+ */
+const Option = tasty({
+  as: ListBoxItem<ComboBoxItem>,
+  styles: {
+    display: 'flex',
+    alignItems: 'center',
+    gap: '1x',
+    flexShrink: 0,
+    height: { '': '4x', 'size=small': '3.5x' },
+    padding: '1x left, 1x right',
+    radius: { '': '1r', 'size=small': '.5x' },
+    fill: {
+      '': '#clear',
+      'focused | hovered': '#hover',
+      disabled: '#clear',
+    },
+    outline: 0,
+    cursor: { '': 'pointer', disabled: 'default' },
+
+    Check: {
+      display: 'block',
+      flexShrink: 0,
+      color: '#accent',
+      visibility: { '': 'hidden', selected: 'visible', disabled: 'hidden' },
+    },
+    OptionLabel: {
+      preset: { '': 'text', selected: 'text / strong' },
+      color: { '': '#text', disabled: '#text-disabled' },
+      textOverflow: 'ellipsis',
+    },
+  },
+});
+
+// Tasty owns `className` and `style` on its components: restyle through
+// `styles` and the `*Styles` props instead.
 export interface ComboBoxProps extends Omit<
   AriaComboBoxProps<ComboBoxItem>,
-  'children' | 'items'
+  'children' | 'items' | 'className' | 'style'
 > {
   items: ComboBoxItem[];
   label: string;
@@ -29,13 +238,32 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** Styles of the root and of its `Label`, `Description` and `Error`. */
+  styles?: Styles;
+  /** Styles of the field. */
+  fieldStyles?: Styles;
+  /** Styles of the input and of its `Placeholder`. */
+  inputStyles?: Styles;
+  /** Styles of the button and of its `Icon`. */
+  buttonStyles?: Styles;
+  /** Styles of the popover and of its `ListBox`. */
+  popoverStyles?: Styles;
+  /** Styles of each option and of its `Check` and `OptionLabel`. */
+  optionStyles?: Styles;
+  /** Token values (`#accent`, `$transition`, …) for this ComboBox and its popover. */
+  tokens?: Tokens;
+  /** Extra modifiers of the root. */
+  mods?: Mods;
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Tasty.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * `data-size` attribute.
+ *
+ * Restyle it with `tasty(ComboBox, { styles, fieldStyles, inputStyles,
+ * buttonStyles, popoverStyles, optionStyles, tokens })`.
  */
 export function ComboBox({
   items,
@@ -44,35 +272,87 @@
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
+      styles={styles}
+      tokens={tokens}
+      mods={mods}
+      data-part="root"
+      data-size={size}
+    >
+      {({ isOpen }) => (
+        <>
+          <Label data-part="label" data-element="Label">
+            {label}
+          </Label>
+          <Field styles={fieldStyles} mods={{ size }} data-part="field">
+            <Input
+              styles={inputStyles}
+              data-part="input"
+              placeholder={placeholder}
+            />
+            <Button
+              styles={buttonStyles}
+              mods={{ size, open: isOpen }}
+              data-part="button"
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
+          )}
+          {errorMessage && (
+            <FieldError data-part="error" data-element="Error">
+              {errorMessage}
+            </FieldError>
           )}
-        </ListBox>
-      </Popover>
-    </AriaComboBox>
+          <Popover
+            styles={popoverStyles}
+            tokens={tokens}
+            mods={{ size }}
+            data-part="popover"
+            data-size={size}
+            offset={4}
+            maxHeight={280}
+          >
+            <ListBox data-part="listbox" data-element="ListBox">
+              {(item: ComboBoxItem) => (
+                <Option
+                  id={item.id}
+                  textValue={item.name}
+                  styles={optionStyles}
+                  mods={{ size }}
+                  data-part="option"
+                >
+                  <CheckIcon data-part="check" data-element="Check" />
+                  <span data-part="option-label" data-element="OptionLabel">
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
+    // Body text: inputs and options.
+    text: {
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+    // Small text: labels, descriptions and error messages.
+    caption: {
+      fontSize: '12px',
+      lineHeight: '16px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+  },
+  tokens: {
+    ...colorTokens,
+    // The default duration of every transition.
+    $transition: '150ms',
+    // The duration of an overlay's closing transition.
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
+  presets: ['text', 'caption'],
 } satisfies TastyExtensionConfig & TastyValidationConfig;
```
