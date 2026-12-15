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
The ComboBox in `src/ComboBox.tsx` is now styled with Tasty to match `SPEC.md`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass.

I also checked it in a real browser: sizes, colors, every state, the open and close animations, opening above the field when there's no room below, the list scrolling inside 280px, and reduced motion. All match the spec.

**Outside the component:**
- **Config changes:** I added two text presets (`body` 14/20 and `caption` 12/16, bold weight 600), a `@reduced-motion` state, and two timing tokens (`$transition` 150ms, `$exit-transition` 100ms). These are in `src/tasty-setup.ts` and listed in `tasty.config.ts`, and `tasty:config-sync` reports them in sync. The color tokens are unchanged.
- **Removed props:** I took `className` and `style` out of `ComboBoxProps`, because Tasty controls those two and passing them caused a type error. Tasty's docs say to leave them out. Nothing in the app used them.

**How a user customizes it**

Create a new component with `tasty(ComboBox, { … })`, without touching `src/ComboBox.tsx`:

```tsx
const BrandComboBox = tasty(ComboBox, {
  styles: { width: '100%', Label: { color: '#brand' } },  // root + Label/Description/Error
  fieldStyles: { border: { hovered: '1bw #brand' } },     // only the hovered state
  buttonStyles: { Icon: { color: '#brand' } },
  optionStyles: { Check: { color: '#brand' } },
  popoverStyles: { radius: '2x' },
  tokens: { '#accent': '#brand', '#focus': '#brand-focus' }, // this ComboBox only
});
```

- **Which option styles what:**

  | Option | Styles |
  | --- | --- |
  | `styles` | the root and its `Label`, `Description`, `Error` |
  | `fieldStyles` | the field |
  | `inputStyles` | the input and its `Placeholder` |
  | `buttonStyles` | the button and its `Icon` |
  | `popoverStyles` | the popover |
  | `listboxStyles` | the list |
  | `optionStyles` | an option and its `Check`, `OptionLabel` |

- **Changing one state:** leave out the `''` key and the change merges into the existing states, as with `{ hovered: … }` above. With a `''` key, the user replaces the whole value. State names are React Aria's (`hovered`, `focus-within`, `invalid`, `disabled`, `selected`, `entering`, `exiting`), plus `size=small` on every part and `open` on the button.
- **Changing token values:** `tokens` applies to the root and to the popover, which renders outside the root. That changes the colors for that one ComboBox only.

I confirmed that an extension like the one above type-checks and passes lint. I didn't render one in the page, because that would mean editing `App.tsx` or `CustomizedDemo.tsx`.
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
  8    ListBox as AriaListBox,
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
 24  /*
 25   * The parts. Each part with its own states, or in a portal, is its own
 26   * `tasty()` component with a `<part>Styles` prop on ComboBox. The simple parts
 27   * are sub-elements (capitalized keys) of the component they follow:
 28   *
 29   * - root `styles`: Label, Description, Error
 30   * - `buttonStyles`: Icon
 31   * - `optionStyles`: Check, OptionLabel
 32   *
 33   * Every part gets the `size` mod (`size=small`), and the button the `open`
 34   * mod too.
 35   */
 36  
 37  const Root = tasty({
 38    as: AriaComboBox<ComboBoxItem>,
 39    styles: {
 40      display: 'flex',
 41      flow: 'column',
 42      gap: '.75x',
 43      width: '30x',
 44  
 45      Label: {
 46        preset: 'caption / strong',
 47        color: { '': '#text', disabled: '#text-disabled' },
 48      },
 49      Description: {
 50        preset: 'caption',
 51        color: '#text-soft',
 52      },
 53      Error: {
 54        preset: 'caption',
 55        color: '#danger-text',
 56      },
 57    },
 58  });
 59  
 60  const Field = tasty({
 61    as: Group,
 62    styles: {
 63      display: 'flex',
 64      align: 'center',
 65      gap: '.5x',
 66      height: { '': '5x', 'size=small': '4x' },
 67      padding: {
 68        '': '1.5x left, .5x right',
 69        'size=small': '1.25x left, .5x right',
 70      },
 71      radius: { '': '1x', 'size=small': '1r' },
 72      fill: { '': '#field', disabled: '#field-disabled' },
 73      border: {
 74        '': '1bw #border',
 75        hovered: '1bw #border-strong',
 76        'focus-within': '1bw #accent',
 77        invalid: '1bw #danger',
 78        disabled: '1bw #border',
 79      },
 80      outline: {
 81        '': '2bw #clear / 0',
 82        'focus-within': '2bw #focus / 0',
 83        'invalid & focus-within': '2bw #danger-focus / 0',
 84        disabled: '2bw #clear / 0',
 85      },
 86      transition: {
 87        '': 'border ease-out, outline ease-out',
 88        '@reduced-motion': 'none',
 89      },
 90    },
 91  });
 92  
 93  const Input = tasty({
 94    as: AriaInput,
 95    styles: {
 96      flexGrow: 1,
 97      width: '0',
 98      height: '100%',
 99      padding: 0,
100      margin: 0,
101      border: 0,
102      outline: 0,
103      fill: '#clear',
104      preset: 'body',
105      color: { '': '#text', disabled: '#text-disabled' },
106  
107      Placeholder: {
108        $: '&::placeholder',
109        color: { '': '#text-soft', disabled: '#text-disabled' },
110      },
111    },
112  });
113  
114  const Button = tasty({
115    as: AriaButton,
116    styles: {
117      display: 'grid',
118      placeItems: 'center',
119      flexShrink: 0,
120      width: { '': '4x', 'size=small': '3x' },
121      height: { '': '4x', 'size=small': '3x' },
122      padding: 0,
123      border: 0,
124      radius: { '': '1r', 'size=small': '.5x' },
125      fill: {
126        '': '#clear',
127        hovered: '#hover',
128        pressed: '#pressed',
129        disabled: '#clear',
130      },
131      cursor: { '': 'pointer', disabled: 'default' },
132      transition: { '': 'fill ease-out', '@reduced-motion': 'none' },
133  
134      Icon: {
135        color: { '': '#text-soft', disabled: '#text-disabled' },
136        rotate: { '': '0deg', open: '180deg' },
137        transition: { '': 'rotate ease-out', '@reduced-motion': 'none' },
138      },
139    },
140  });
141  
142  const Popover = tasty({
143    as: AriaPopover,
144    styles: {
145      display: 'flex',
146      flow: 'column',
147      width: '$trigger-width',
148      padding: '.5x',
149      border: '1bw #border',
150      radius: { '': '1cr', 'size=small': '1x' },
151      fill: '#popover',
152      shadow: '0 1x 3x #shadow',
153      outline: 0,
154      opacity: { '': 1, 'entering | exiting': 0 },
155      translate: {
156        '': '0 0',
157        'entering | exiting': '0 -.5x',
158        '(entering | exiting) & placement=top': '0 .5x',
159      },
160      transition: {
161        '': 'opacity ease-out, translate ease-out',
162        exiting:
163          'opacity $exit-transition ease-in, translate $exit-transition ease-in',
164        '@reduced-motion': 'none',
165      },
166    },
167  });
168  
169  const ListBox = tasty({
170    as: AriaListBox<ComboBoxItem>,
171    styles: {
172      display: 'flex',
173      flow: 'column',
174      gap: 0,
175      height: 'min 0',
176      flexShrink: 1,
177      overflow: 'auto',
178      outline: 0,
179    },
180  });
181  
182  const Option = tasty({
183    as: ListBoxItem<ComboBoxItem>,
184    styles: {
185      display: 'flex',
186      align: 'center',
187      gap: '1x',
188      flexShrink: 0,
189      height: { '': '4x', 'size=small': '3.5x' },
190      padding: '1x left, 1x right',
191      radius: { '': '1r', 'size=small': '.5x' },
192      fill: {
193        '': '#clear',
194        'focused | hovered': '#hover',
195        disabled: '#clear',
196      },
197      outline: 0,
198      cursor: { '': 'pointer', disabled: 'default' },
199  
200      Check: {
201        flexShrink: 0,
202        color: '#accent',
203        visibility: { '': 'hidden', 'selected & !disabled': 'visible' },
204      },
205      OptionLabel: {
206        flexGrow: 1,
207        textOverflow: 'ellipsis',
208        preset: { '': 'body', selected: 'body / strong' },
209        color: { '': '#text', disabled: '#text-disabled' },
210      },
211    },
212  });
213  
214  export interface ComboBoxProps extends Omit<
215    AriaComboBoxProps<ComboBoxItem>,
216    'children' | 'items' | 'className' | 'style'
217  > {
218    items: ComboBoxItem[];
219    label: string;
220    placeholder?: string;
221    description?: string;
222    errorMessage?: string;
223    size?: 'small' | 'medium';
224    /** Styles of the root, and of its Label, Description and Error. */
225    styles?: Styles;
226    /** Styles of the field (`hovered`, `focus-within`, `invalid`, `disabled`). */
227    fieldStyles?: Styles;
228    /** Styles of the input, and of its Placeholder. */
229    inputStyles?: Styles;
230    /** Styles of the button, and of its Icon (`open`). */
231    buttonStyles?: Styles;
232    /** Styles of the popover (`entering`, `exiting`, `placement=top`). */
233    popoverStyles?: Styles;
234    /** Styles of the list inside the popover. */
235    listboxStyles?: Styles;
236    /** Styles of an option, and of its Check and OptionLabel. */
237    optionStyles?: Styles;
238    /** Token values (`#accent`, `$transition`, …) for this ComboBox and its popover. */
239    tokens?: Tokens;
240    /** Extra modifiers for the root. */
241    mods?: Mods;
242  }
243  
244  /**
245   * A ComboBox built on React Aria Components, styled with Tasty.
246   *
247   * Every part carries a `data-part` attribute, and the root and the popover a
248   * `data-size` attribute. Restyle it with `tasty(ComboBox, { styles,
249   * fieldStyles, …, tokens })`.
250   */
251  export function ComboBox({
252    items,
253    label,
254    placeholder,
255    description,
256    errorMessage,
257    size = 'medium',
258    styles,
259    fieldStyles,
260    inputStyles,
261    buttonStyles,
262    popoverStyles,
263    listboxStyles,
264    optionStyles,
265    tokens,
266    mods,
267    ...props
268  }: ComboBoxProps) {
269    const sizeMods = { size };
270  
271    return (
272      <Root
273        {...props}
274        items={items}
275        data-part="root"
276        styles={styles}
277        tokens={tokens}
278        mods={{ ...mods, size }}
279      >
280        {({ isOpen }) => (
281          <>
282            <Label data-part="label" data-element="Label">
283              {label}
284            </Label>
285            <Field data-part="field" styles={fieldStyles} mods={sizeMods}>
286              <Input
287                data-part="input"
288                placeholder={placeholder}
289                styles={inputStyles}
290                mods={sizeMods}
291              />
292              <Button
293                data-part="button"
294                styles={buttonStyles}
295                mods={{ size, open: isOpen }}
296              >
297                <ChevronIcon data-part="icon" data-element="Icon" />
298              </Button>
299            </Field>
300            {description && (
301              <Text
302                slot="description"
303                data-part="description"
304                data-element="Description"
305              >
306                {description}
307              </Text>
308            )}
309            {errorMessage && (
310              <FieldError data-part="error" data-element="Error">
311                {errorMessage}
312              </FieldError>
313            )}
314            <Popover
315              data-part="popover"
316              offset={4}
317              maxHeight={280}
318              styles={popoverStyles}
319              tokens={tokens}
320              mods={sizeMods}
321            >
322              <ListBox data-part="listbox" styles={listboxStyles} mods={sizeMods}>
323                {(item: ComboBoxItem) => (
324                  <Option
325                    id={item.id}
326                    textValue={item.name}
327                    data-part="option"
328                    styles={optionStyles}
329                    mods={sizeMods}
330                  >
331                    <CheckIcon data-part="check" data-element="Check" />
332                    <span data-part="option-label" data-element="OptionLabel">
333                      {item.name}
334                    </span>
335                  </Option>
336                )}
337              </ListBox>
338            </Popover>
339          </>
340        )}
341      </Root>
342    );
343  }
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
14      // 14/20, the input, the options.
15      body: {
16        fontSize: '14px',
17        lineHeight: '20px',
18        fontWeight: '400',
19        boldFontWeight: '600',
20      },
21      // 12/16, the label, the description and the error.
22      caption: {
23        fontSize: '12px',
24        lineHeight: '16px',
25        fontWeight: '400',
26        boldFontWeight: '600',
27      },
28    },
29    tokens: {
30      ...colorTokens,
31      // Every transition without its own duration.
32      $transition: { '': '150ms', '@reduced-motion': '0s' },
33      // Closing overlays.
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
12    presets: ['body', 'caption'],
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
-  ListBox,
+  ListBox as AriaListBox,
   ListBoxItem,
-  Popover,
+  Popover as AriaPopover,
   Text,
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
+import { tasty } from '@tenphi/tasty';
+import type { Mods, Styles, Tokens } from '@tenphi/tasty';
 
 import { CheckIcon, ChevronIcon } from './icons';
 
@@ -19,9 +21,199 @@
   name: string;
 }
 
+/*
+ * The parts. Each part with its own states, or in a portal, is its own
+ * `tasty()` component with a `<part>Styles` prop on ComboBox. The simple parts
+ * are sub-elements (capitalized keys) of the component they follow:
+ *
+ * - root `styles`: Label, Description, Error
+ * - `buttonStyles`: Icon
+ * - `optionStyles`: Check, OptionLabel
+ *
+ * Every part gets the `size` mod (`size=small`), and the button the `open`
+ * mod too.
+ */
+
+const Root = tasty({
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
+    flexGrow: 1,
+    width: '0',
+    height: '100%',
+    padding: 0,
+    margin: 0,
+    border: 0,
+    outline: 0,
+    fill: '#clear',
+    preset: 'body',
+    color: { '': '#text', disabled: '#text-disabled' },
+
+    Placeholder: {
+      $: '&::placeholder',
+      color: { '': '#text-soft', disabled: '#text-disabled' },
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
+    border: 0,
+    radius: { '': '1r', 'size=small': '.5x' },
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
+      color: { '': '#text-soft', disabled: '#text-disabled' },
+      rotate: { '': '0deg', open: '180deg' },
+      transition: { '': 'rotate ease-out', '@reduced-motion': 'none' },
+    },
+  },
+});
+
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
+  },
+});
+
+const ListBox = tasty({
+  as: AriaListBox<ComboBoxItem>,
+  styles: {
+    display: 'flex',
+    flow: 'column',
+    gap: 0,
+    height: 'min 0',
+    flexShrink: 1,
+    overflow: 'auto',
+    outline: 0,
+  },
+});
+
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
+    fill: {
+      '': '#clear',
+      'focused | hovered': '#hover',
+      disabled: '#clear',
+    },
+    outline: 0,
+    cursor: { '': 'pointer', disabled: 'default' },
+
+    Check: {
+      flexShrink: 0,
+      color: '#accent',
+      visibility: { '': 'hidden', 'selected & !disabled': 'visible' },
+    },
+    OptionLabel: {
+      flexGrow: 1,
+      textOverflow: 'ellipsis',
+      preset: { '': 'body', selected: 'body / strong' },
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
@@ -29,13 +221,32 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** Styles of the root, and of its Label, Description and Error. */
+  styles?: Styles;
+  /** Styles of the field (`hovered`, `focus-within`, `invalid`, `disabled`). */
+  fieldStyles?: Styles;
+  /** Styles of the input, and of its Placeholder. */
+  inputStyles?: Styles;
+  /** Styles of the button, and of its Icon (`open`). */
+  buttonStyles?: Styles;
+  /** Styles of the popover (`entering`, `exiting`, `placement=top`). */
+  popoverStyles?: Styles;
+  /** Styles of the list inside the popover. */
+  listboxStyles?: Styles;
+  /** Styles of an option, and of its Check and OptionLabel. */
+  optionStyles?: Styles;
+  /** Token values (`#accent`, `$transition`, …) for this ComboBox and its popover. */
+  tokens?: Tokens;
+  /** Extra modifiers for the root. */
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
@@ -44,35 +255,89 @@
   description,
   errorMessage,
   size = 'medium',
+  styles,
+  fieldStyles,
+  inputStyles,
+  buttonStyles,
+  popoverStyles,
+  listboxStyles,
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
+    <Root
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
+            <ListBox data-part="listbox" styles={listboxStyles} mods={sizeMods}>
+              {(item: ComboBoxItem) => (
+                <Option
+                  id={item.id}
+                  textValue={item.name}
+                  data-part="option"
+                  styles={optionStyles}
+                  mods={sizeMods}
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
+    </Root>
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
+    // 14/20, the input, the options.
+    body: {
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+    // 12/16, the label, the description and the error.
+    caption: {
+      fontSize: '12px',
+      lineHeight: '16px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+  },
+  tokens: {
+    ...colorTokens,
+    // Every transition without its own duration.
+    $transition: { '': '150ms', '@reduced-motion': '0s' },
+    // Closing overlays.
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
+  presets: ['body', 'caption'],
 } satisfies TastyExtensionConfig & TastyValidationConfig;
```
