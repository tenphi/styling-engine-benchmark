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
The ComboBox is now styled with Tasty to match `SPEC.md`. `pnpm build`, `pnpm typecheck`, `pnpm lint`, `pnpm screenshot` and `tasty:config-sync` all pass. I also measured every state the spec describes in a real browser, and the sizes, colors, transitions and reduced motion match.

**What changed:**
- **`src/ComboBox.tsx`:** The root and each part with its own states are separate Tasty components.
  - Labels, help text and the chevron follow the root's state.
  - The input box, button, popover, list and options each react to their own state.
  - The size is passed to each part, and the popover gets the `tokens` too because it renders outside the root.
  - The `offset={4}`, `maxHeight={280}` and every `data-part` are unchanged.
- **`src/tasty-setup.ts` and `tasty.config.ts`:** I added three text styles (`default`, `t2`, `t3`), the timings (150ms, and 100ms for closing) and a reduced-motion setting that drops all durations to zero. The color tokens are untouched.

**Two things that behave differently from what you might expect:**
- **Disabled state:** Tasty takes `isDisabled` for its own use, so React Aria never saw it and the disabled cases didn't look disabled. The component now passes it to React Aria directly. `isDisabled` still works as a normal prop.
- **`className` and `style`:** These two are no longer in `ComboBoxProps`, because Tasty controls them on its components. Every other prop is kept.

## How a user customizes the ComboBox

Wrap it with `tasty()`, without editing `ComboBox.tsx`:

```tsx
const BrandComboBox = tasty(ComboBox, {
  styles: { width: '100%', Label: { color: '#brand' } },  // root and its parts
  fieldStyles: { radius: '2x', border: { hovered: '1bw #brand' } },  // one state only
  optionStyles: { Check: { color: '#brand' } },
  tokens: { '#accent': '#brand', '#focus': '#brand-focus' },  // this ComboBox only
});
```

- **`styles`:** the root, plus `Label`, `Description`, `Error` and `Icon`.
- **One prop per part:**
  - `fieldStyles`: the field.
  - `inputStyles`: the input, plus `Placeholder`.
  - `buttonStyles`: the button.
  - `popoverStyles`: the popover.
  - `listBoxStyles`: the list.
  - `optionStyles`: each option, plus `Check` and `OptionLabel`.
- **One state only:** leave out the `''` (default) key and the change merges into the existing states. In the example, the hover border changes and the focus, invalid and disabled borders stay as they were. Including `''` replaces all the states for that property.
- **`tokens`:** changes color values for that one ComboBox and its popover.

I tested this example by putting it in `CustomizedDemo` for a while. It worked at runtime, including the brand colors reaching the popover, and I then restored the original file.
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
  6    ComboBoxContext,
  7    FieldError,
  8    Group,
  9    Input as AriaInput,
 10    Label,
 11    ListBox as AriaListBox,
 12    ListBoxItem,
 13    Popover as AriaPopover,
 14    Text,
 15  } from 'react-aria-components';
 16  import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 17  
 18  import { CheckIcon, ChevronIcon } from './icons';
 19  
 20  export interface ComboBoxItem {
 21    id: string;
 22    name: string;
 23  }
 24  
 25  /**
 26   * The root: a vertical stack of the label, the field and the help text.
 27   * Its sub-elements follow its states (`disabled`, `open`):
 28   * `Label`, `Description`, `Error` and the chevron `Icon`.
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
 39        preset: 't3 / strong',
 40        color: { '': '#text', disabled: '#text-disabled' },
 41      },
 42      Description: {
 43        preset: 't3',
 44        color: '#text-soft',
 45      },
 46      Error: {
 47        preset: 't3',
 48        color: '#danger-text',
 49      },
 50      Icon: {
 51        display: 'block',
 52        color: { '': '#text-soft', disabled: '#text-disabled' },
 53        rotate: { '': '0deg', open: '180deg' },
 54        transition: 'rotate ease-out',
 55      },
 56    },
 57  });
 58  
 59  /** The box around the input and the button. */
 60  const FieldElement = tasty({
 61    as: Group,
 62    styles: {
 63      display: 'flex',
 64      placeItems: 'center',
 65      gap: '.5x',
 66      height: { '': '5x', 'size=small': '4x' },
 67      padding: {
 68        '': '1.5x left, .5x right',
 69        'size=small': '1.25x left, .5x right',
 70      },
 71      radius: { '': '1x', 'size=small': '1r' },
 72      fill: { '': '#field', disabled: '#field-disabled' },
 73      // From the weakest state to the strongest: hovered, focused, invalid, disabled.
 74      border: {
 75        '': '1bw #border',
 76        hovered: '1bw #border-strong',
 77        'focus-within': '1bw #accent',
 78        invalid: '1bw #danger',
 79        disabled: '1bw #border',
 80      },
 81      outline: {
 82        '': '0 #clear',
 83        'focus-within': '2bw #focus',
 84        'focus-within & invalid': '2bw #danger-focus',
 85        disabled: '0 #clear',
 86      },
 87      transition: 'border ease-out, outline ease-out',
 88    },
 89  });
 90  
 91  /** The text input. The field shows its state. */
 92  const InputElement = tasty({
 93    as: AriaInput,
 94    styles: {
 95      flexGrow: 1,
 96      width: 'min 0',
 97      height: '100%',
 98      padding: 0,
 99      margin: 0,
100      preset: 't2',
101      color: { '': '#text', disabled: '#text-disabled' },
102      fill: '#clear',
103      border: 'none',
104      outline: 'none',
105  
106      Placeholder: {
107        $: '&::placeholder',
108        color: { '': '#text-soft', disabled: '#text-disabled' },
109      },
110    },
111  });
112  
113  /** The square button that opens the list. */
114  const ButtonElement = tasty({
115    as: AriaButton,
116    styles: {
117      display: 'grid',
118      placeContent: 'center',
119      flexShrink: 0,
120      width: { '': '4x', 'size=small': '3x' },
121      height: { '': '4x', 'size=small': '3x' },
122      padding: 0,
123      margin: 0,
124      radius: { '': '1r', 'size=small': '.5x' },
125      border: 'none',
126      outline: 'none',
127      fill: {
128        '': '#clear',
129        hovered: '#hover',
130        pressed: '#pressed',
131        disabled: '#clear',
132      },
133      transition: 'fill ease-out',
134      cursor: { '': 'pointer', disabled: 'default' },
135    },
136  });
137  
138  /** The floating box with the list. It renders in a portal. */
139  const PopoverElement = tasty({
140    as: AriaPopover,
141    styles: {
142      display: 'flex',
143      flow: 'column',
144      width: '$trigger-width',
145      padding: '.5x',
146      radius: { '': '1cr', 'size=small': '1x' },
147      fill: '#popover',
148      border: '1bw #border',
149      shadow: '0 1x 3x #shadow',
150      outline: 'none',
151      // Slides from 4px towards the field: down when below it, up when above it.
152      opacity: { '': '1', 'entering | exiting': '0' },
153      translate: {
154        '': '0 0',
155        'entering | exiting': '0 -.5x',
156        '(entering | exiting) & placement=top': '0 .5x',
157      },
158      transition: {
159        '': 'opacity ease-out, translate ease-out',
160        exiting:
161          'opacity $exit-transition ease-in, translate $exit-transition ease-in',
162      },
163    },
164  });
165  
166  /** The list inside the popover. It scrolls when the options don't fit. */
167  const ListBoxElement = tasty({
168    as: AriaListBox<ComboBoxItem>,
169    styles: {
170      display: 'flex',
171      flow: 'column',
172      flexGrow: 1,
173      height: 'min 0',
174      overflow: 'auto',
175      outline: 'none',
176    },
177  });
178  
179  /** One row of the list, with its `Check` and `OptionLabel` sub-elements. */
180  const OptionElement = tasty({
181    as: ListBoxItem<ComboBoxItem>,
182    styles: {
183      display: 'flex',
184      placeItems: 'center',
185      gap: '1x',
186      flexShrink: 0,
187      height: { '': '4x', 'size=small': '3.5x' },
188      padding: '1x left, 1x right',
189      radius: { '': '1r', 'size=small': '.5x' },
190      fill: {
191        '': '#clear',
192        'focused | hovered': '#hover',
193        disabled: '#clear',
194      },
195      outline: 'none',
196      cursor: { '': 'pointer', disabled: 'default' },
197  
198      Check: {
199        display: 'block',
200        flexShrink: 0,
201        color: '#accent',
202        visibility: { '': 'hidden', selected: 'visible', disabled: 'hidden' },
203      },
204      OptionLabel: {
205        preset: { '': 't2', selected: 't2 / strong' },
206        color: { '': '#text', disabled: '#text-disabled' },
207        textOverflow: 'ellipsis',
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
222    /** Styles of the root, and of its sub-elements `Label`, `Description`, `Error` and `Icon`. */
223    styles?: Styles;
224    /** Styles of the field. */
225    fieldStyles?: Styles;
226    /** Styles of the input, and of its `Placeholder`. */
227    inputStyles?: Styles;
228    /** Styles of the button that opens the list. */
229    buttonStyles?: Styles;
230    /** Styles of the popover. */
231    popoverStyles?: Styles;
232    /** Styles of the list inside the popover. */
233    listBoxStyles?: Styles;
234    /** Styles of each option, and of its sub-elements `Check` and `OptionLabel`. */
235    optionStyles?: Styles;
236    /** Token values, such as `'#accent'`, for this ComboBox and its popover. */
237    tokens?: Tokens;
238  }
239  
240  /**
241   * A ComboBox built on React Aria Components, styled with Tasty.
242   *
243   * Every part carries a `data-part` attribute, and the root and the popover a
244   * `data-size` attribute. Restyle it with `tasty(ComboBox, { … })`: `styles`
245   * reaches the root and its sub-elements, each `<part>Styles` its part, and
246   * `tokens` the root and the popover.
247   */
248  export function ComboBox({
249    items,
250    label,
251    placeholder,
252    description,
253    errorMessage,
254    size = 'medium',
255    styles,
256    fieldStyles,
257    inputStyles,
258    buttonStyles,
259    popoverStyles,
260    listBoxStyles,
261    optionStyles,
262    tokens,
263    isDisabled,
264    ...props
265  }: ComboBoxProps) {
266    const mods = { size };
267  
268    // Tasty takes `isDisabled` for its own `disabled` state, so it would never
269    // reach React Aria: hand it over through React Aria's context instead.
270    return (
271      <ComboBoxContext.Provider value={{ isDisabled }}>
272        <ComboBoxElement
273          {...props}
274          items={items}
275          data-part="root"
276          mods={mods}
277          styles={styles}
278          tokens={tokens}
279        >
280          <Label data-part="label" data-element="Label">
281            {label}
282          </Label>
283          <FieldElement data-part="field" mods={mods} styles={fieldStyles}>
284            <InputElement
285              data-part="input"
286              placeholder={placeholder}
287              mods={mods}
288              styles={inputStyles}
289            />
290            <ButtonElement data-part="button" mods={mods} styles={buttonStyles}>
291              <ChevronIcon data-part="icon" data-element="Icon" />
292            </ButtonElement>
293          </FieldElement>
294          {description && (
295            <Text
296              slot="description"
297              data-part="description"
298              data-element="Description"
299            >
300              {description}
301            </Text>
302          )}
303          {errorMessage && (
304            <FieldError data-part="error" data-element="Error">
305              {errorMessage}
306            </FieldError>
307          )}
308          <PopoverElement
309            data-part="popover"
310            offset={4}
311            // eslint-disable-next-line tasty/consistent-token-usage -- React Aria's maxHeight prop, a number, not a Tasty style
312            maxHeight={280}
313            mods={mods}
314            styles={popoverStyles}
315            tokens={tokens}
316          >
317            <ListBoxElement data-part="listbox" styles={listBoxStyles}>
318              {(item: ComboBoxItem) => (
319                <OptionElement
320                  id={item.id}
321                  textValue={item.name}
322                  data-part="option"
323                  mods={mods}
324                  styles={optionStyles}
325                >
326                  <CheckIcon data-part="check" data-element="Check" />
327                  <span data-part="option-label" data-element="OptionLabel">
328                    {item.name}
329                  </span>
330                </OptionElement>
331              )}
332            </ListBoxElement>
333          </PopoverElement>
334        </ComboBoxElement>
335      </ComboBoxContext.Provider>
336    );
337  }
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
15      default: {
16        fontSize: '14px',
17        lineHeight: '20px',
18        fontWeight: '400',
19        boldFontWeight: '600',
20      },
21      t2: { fontSize: '14px', lineHeight: '20px', fontWeight: '400' },
22      // Small text: labels, descriptions, errors.
23      t3: { fontSize: '12px', lineHeight: '16px', fontWeight: '400' },
24    },
25    tokens: {
26      ...colorTokens,
27      // Every transition without its own duration, and the opening of overlays.
28      $transition: { '': '150ms', '@reduced-motion': '0s' },
29      // The closing of overlays.
30      '$exit-transition': { '': '100ms', '@reduced-motion': '0s' },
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
10    tokens: [...Object.keys(colorTokens), '$transition', '$exit-transition'],
11    states: ['@dark', '@high-contrast', '@reduced-motion'],
12    presets: ['default', 't2', 't3'],
13  } satisfies TastyExtensionConfig & TastyValidationConfig;
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -1,13 +1,16 @@
+import { tasty } from '@tenphi/tasty';
+import type { Styles, Tokens } from '@tenphi/tasty';
 import {
-  Button,
+  Button as AriaButton,
   ComboBox as AriaComboBox,
+  ComboBoxContext,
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
@@ -19,9 +22,196 @@
   name: string;
 }
 
+/**
+ * The root: a vertical stack of the label, the field and the help text.
+ * Its sub-elements follow its states (`disabled`, `open`):
+ * `Label`, `Description`, `Error` and the chevron `Icon`.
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
+    Icon: {
+      display: 'block',
+      color: { '': '#text-soft', disabled: '#text-disabled' },
+      rotate: { '': '0deg', open: '180deg' },
+      transition: 'rotate ease-out',
+    },
+  },
+});
+
+/** The box around the input and the button. */
+const FieldElement = tasty({
+  as: Group,
+  styles: {
+    display: 'flex',
+    placeItems: 'center',
+    gap: '.5x',
+    height: { '': '5x', 'size=small': '4x' },
+    padding: {
+      '': '1.5x left, .5x right',
+      'size=small': '1.25x left, .5x right',
+    },
+    radius: { '': '1x', 'size=small': '1r' },
+    fill: { '': '#field', disabled: '#field-disabled' },
+    // From the weakest state to the strongest: hovered, focused, invalid, disabled.
+    border: {
+      '': '1bw #border',
+      hovered: '1bw #border-strong',
+      'focus-within': '1bw #accent',
+      invalid: '1bw #danger',
+      disabled: '1bw #border',
+    },
+    outline: {
+      '': '0 #clear',
+      'focus-within': '2bw #focus',
+      'focus-within & invalid': '2bw #danger-focus',
+      disabled: '0 #clear',
+    },
+    transition: 'border ease-out, outline ease-out',
+  },
+});
+
+/** The text input. The field shows its state. */
+const InputElement = tasty({
+  as: AriaInput,
+  styles: {
+    flexGrow: 1,
+    width: 'min 0',
+    height: '100%',
+    padding: 0,
+    margin: 0,
+    preset: 't2',
+    color: { '': '#text', disabled: '#text-disabled' },
+    fill: '#clear',
+    border: 'none',
+    outline: 'none',
+
+    Placeholder: {
+      $: '&::placeholder',
+      color: { '': '#text-soft', disabled: '#text-disabled' },
+    },
+  },
+});
+
+/** The square button that opens the list. */
+const ButtonElement = tasty({
+  as: AriaButton,
+  styles: {
+    display: 'grid',
+    placeContent: 'center',
+    flexShrink: 0,
+    width: { '': '4x', 'size=small': '3x' },
+    height: { '': '4x', 'size=small': '3x' },
+    padding: 0,
+    margin: 0,
+    radius: { '': '1r', 'size=small': '.5x' },
+    border: 'none',
+    outline: 'none',
+    fill: {
+      '': '#clear',
+      hovered: '#hover',
+      pressed: '#pressed',
+      disabled: '#clear',
+    },
+    transition: 'fill ease-out',
+    cursor: { '': 'pointer', disabled: 'default' },
+  },
+});
+
+/** The floating box with the list. It renders in a portal. */
+const PopoverElement = tasty({
+  as: AriaPopover,
+  styles: {
+    display: 'flex',
+    flow: 'column',
+    width: '$trigger-width',
+    padding: '.5x',
+    radius: { '': '1cr', 'size=small': '1x' },
+    fill: '#popover',
+    border: '1bw #border',
+    shadow: '0 1x 3x #shadow',
+    outline: 'none',
+    // Slides from 4px towards the field: down when below it, up when above it.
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
+  },
+});
+
+/** The list inside the popover. It scrolls when the options don't fit. */
+const ListBoxElement = tasty({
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
+/** One row of the list, with its `Check` and `OptionLabel` sub-elements. */
+const OptionElement = tasty({
+  as: ListBoxItem<ComboBoxItem>,
+  styles: {
+    display: 'flex',
+    placeItems: 'center',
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
+    outline: 'none',
+    cursor: { '': 'pointer', disabled: 'default' },
+
+    Check: {
+      display: 'block',
+      flexShrink: 0,
+      color: '#accent',
+      visibility: { '': 'hidden', selected: 'visible', disabled: 'hidden' },
+    },
+    OptionLabel: {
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
@@ -29,13 +219,31 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** Styles of the root, and of its sub-elements `Label`, `Description`, `Error` and `Icon`. */
+  styles?: Styles;
+  /** Styles of the field. */
+  fieldStyles?: Styles;
+  /** Styles of the input, and of its `Placeholder`. */
+  inputStyles?: Styles;
+  /** Styles of the button that opens the list. */
+  buttonStyles?: Styles;
+  /** Styles of the popover. */
+  popoverStyles?: Styles;
+  /** Styles of the list inside the popover. */
+  listBoxStyles?: Styles;
+  /** Styles of each option, and of its sub-elements `Check` and `OptionLabel`. */
+  optionStyles?: Styles;
+  /** Token values, such as `'#accent'`, for this ComboBox and its popover. */
+  tokens?: Tokens;
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Tasty.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * `data-size` attribute. Restyle it with `tasty(ComboBox, { … })`: `styles`
+ * reaches the root and its sub-elements, each `<part>Styles` its part, and
+ * `tokens` the root and the popover.
  */
 export function ComboBox({
   items,
@@ -44,35 +252,86 @@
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
+  isDisabled,
   ...props
 }: ComboBoxProps) {
+  const mods = { size };
+
+  // Tasty takes `isDisabled` for its own `disabled` state, so it would never
+  // reach React Aria: hand it over through React Aria's context instead.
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
-          )}
-        </ListBox>
-      </Popover>
-    </AriaComboBox>
+    <ComboBoxContext.Provider value={{ isDisabled }}>
+      <ComboBoxElement
+        {...props}
+        items={items}
+        data-part="root"
+        mods={mods}
+        styles={styles}
+        tokens={tokens}
+      >
+        <Label data-part="label" data-element="Label">
+          {label}
+        </Label>
+        <FieldElement data-part="field" mods={mods} styles={fieldStyles}>
+          <InputElement
+            data-part="input"
+            placeholder={placeholder}
+            mods={mods}
+            styles={inputStyles}
+          />
+          <ButtonElement data-part="button" mods={mods} styles={buttonStyles}>
+            <ChevronIcon data-part="icon" data-element="Icon" />
+          </ButtonElement>
+        </FieldElement>
+        {description && (
+          <Text
+            slot="description"
+            data-part="description"
+            data-element="Description"
+          >
+            {description}
+          </Text>
+        )}
+        {errorMessage && (
+          <FieldError data-part="error" data-element="Error">
+            {errorMessage}
+          </FieldError>
+        )}
+        <PopoverElement
+          data-part="popover"
+          offset={4}
+          // eslint-disable-next-line tasty/consistent-token-usage -- React Aria's maxHeight prop, a number, not a Tasty style
+          maxHeight={280}
+          mods={mods}
+          styles={popoverStyles}
+          tokens={tokens}
+        >
+          <ListBoxElement data-part="listbox" styles={listBoxStyles}>
+            {(item: ComboBoxItem) => (
+              <OptionElement
+                id={item.id}
+                textValue={item.name}
+                data-part="option"
+                mods={mods}
+                styles={optionStyles}
+              >
+                <CheckIcon data-part="check" data-element="Check" />
+                <span data-part="option-label" data-element="OptionLabel">
+                  {item.name}
+                </span>
+              </OptionElement>
+            )}
+          </ListBoxElement>
+        </PopoverElement>
+      </ComboBoxElement>
+    </ComboBoxContext.Provider>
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
+    // Body text: inputs and options.
+    default: {
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+    t2: { fontSize: '14px', lineHeight: '20px', fontWeight: '400' },
+    // Small text: labels, descriptions, errors.
+    t3: { fontSize: '12px', lineHeight: '16px', fontWeight: '400' },
+  },
+  tokens: {
+    ...colorTokens,
+    // Every transition without its own duration, and the opening of overlays.
+    $transition: { '': '150ms', '@reduced-motion': '0s' },
+    // The closing of overlays.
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
+  presets: ['default', 't2', 't3'],
 } satisfies TastyExtensionConfig & TastyValidationConfig;
```
