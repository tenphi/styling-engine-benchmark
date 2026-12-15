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
The ComboBox is now styled with Tasty to match `SPEC.md`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass.

I also loaded the built page in a browser and measured it. Sizes, gaps, corner radii, popover position and width, the 32px label start in options, scrolling at 280px and opening above the field all match the spec in both sizes. A sample `tasty(ComboBox, …)` extension type-checks and lints cleanly.

**What changed**
- **`src/ComboBox.tsx`:** the root, field, button, popover and option are each their own `tasty()` component. Smaller parts are sub-elements of the component they sit in. All `data-part` attributes, `offset={4}`, `maxHeight={280}` and the props are kept. I removed `className` and `style` from the props type, because Tasty controls those.
- **`src/tasty-setup.ts` and `tasty.config.ts`:** the project had no text presets or duration tokens, and Tasty's lint rules don't allow raw font sizes or raw transition times. So I added:
  - two text presets: `t2` (14/20) and `t3` (12/16), both bold at 600;
  - `$transition: 150ms` and `$exit-transition: 100ms`;
  - an `@reduced-motion` state, which turns off all transitions.

  The color tokens are unchanged, and the config-sync tool reports the config in sync.

**Behaviour worth knowing**
- **Field focus** uses React Aria's `focus-within` on the field box. The ComboBox doesn't report whether the input itself is focused, but the button never takes focus, so in practice this means the input has focus.
- **Button while the list is open:** React Aria marks the button as pressed for as long as the list is open, so it keeps the `pressed` background then. You can see this in `open.png`.

## How a user customizes the ComboBox

Wrap it with `tasty(ComboBox, { … })`, without editing `src/ComboBox.tsx`:

```tsx
const BrandComboBox = tasty(ComboBox, {
  styles:        { width: '100%', Label: { color: '#brand' } },               // root + Label, Description, Error
  fieldStyles:   { radius: 'round', border: { hovered: '1bw #brand' } },      // field + Input, Placeholder
  buttonStyles:  { fill: { hovered: '#brand-soft' }, Icon: { color: '#brand' } }, // button + Icon
  popoverStyles: { shadow: '0 2x 4x #shadow', List: { padding: '1x' } },      // popover + List (listbox)
  optionStyles:  { fill: { selected: '#brand-soft' }, Check: { color: '#brand' }, Label: { preset: 't3' } }, // option + Check, Label
  tokens:        { '#accent': '#brand', '#focus': '#brand-focus' },            // color tokens for this one ComboBox
});
```

- **One state only:** a state map without a `''` key adds to or changes just those states. For example, `border: { hovered: … }` changes only the hover border, and the disabled and invalid states still win over it.
- **Replacing a property:** a map that includes `''` replaces all of that property's states.
- **Color tokens:** `tokens` are applied to the root and to the popover, so new token values reach everything in this ComboBox, even though the list renders in a portal. Other ComboBoxes on the page are not affected.
- **Per instance:** the same props (`styles`, `fieldStyles`, …, `tokens`) can also be passed directly to a single `<ComboBox>`.
````

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `src/ComboBox.tsx` (changed)

```tsx
  1  import { tasty } from '@tenphi/tasty';
  2  import type { Mods, Styles, Tokens } from '@tenphi/tasty';
  3  import {
  4    Button,
  5    ComboBox as AriaComboBox,
  6    FieldError,
  7    Group,
  8    Input,
  9    Label,
 10    ListBox,
 11    ListBoxItem,
 12    Popover,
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
 25   * The root: a vertical stack. The label, the description and the error only
 26   * follow the root's states, so they are its sub-elements.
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
 40      Description: {
 41        preset: 't3',
 42        color: '#text-soft',
 43      },
 44      Error: {
 45        preset: 't3',
 46        color: '#danger-text',
 47      },
 48    },
 49  });
 50  
 51  /**
 52   * The box around the input and the button. It has its own states, so it is
 53   * its own component, with the input as a sub-element. React Aria sets
 54   * `hovered`, `focus-within` (the input has focus: the button never takes
 55   * it), `invalid` and `disabled`; `size` comes from the root as a mod.
 56   */
 57  const FieldElement = tasty({
 58    as: Group,
 59    styles: {
 60      display: 'flex',
 61      flow: 'row',
 62      align: 'center',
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
 88  
 89      Input: {
 90        flexGrow: 1,
 91        width: 'min 0',
 92        padding: 0,
 93        margin: 0,
 94        border: 0,
 95        outline: 0,
 96        fill: '#clear',
 97        preset: 't2',
 98        color: { '': '#text', disabled: '#text-disabled' },
 99      },
100      Placeholder: {
101        $: 'Input::placeholder',
102        color: { '': '#text-soft', disabled: '#text-disabled' },
103      },
104    },
105  });
106  
107  /**
108   * The button that opens the list, with the chevron as a sub-element.
109   * `open` and `size` come from the root as mods.
110   */
111  const ButtonElement = tasty({
112    as: Button,
113    styles: {
114      display: 'grid',
115      placeItems: 'center',
116      flexShrink: 0,
117      width: { '': '4x', 'size=small': '3x' },
118      height: { '': '4x', 'size=small': '3x' },
119      padding: 0,
120      margin: 0,
121      border: 0,
122      radius: { '': '1r', 'size=small': '.5x' },
123      fill: {
124        '': '#clear',
125        hovered: '#hover',
126        pressed: '#pressed',
127        disabled: '#clear',
128      },
129      color: { '': '#text-soft', disabled: '#text-disabled' },
130      transition: { '': 'fill ease-out', '@reduced-motion': 'none' },
131  
132      Icon: {
133        display: 'block',
134        rotate: { '': '0deg', open: '180deg' },
135        transition: { '': 'rotate ease-out', '@reduced-motion': 'none' },
136      },
137    },
138  });
139  
140  /**
141   * The popover renders in a portal, so it is its own component and gets the
142   * root's `tokens` and its `size` as a mod. The list is its sub-element.
143   */
144  const PopoverElement = tasty({
145    as: Popover,
146    styles: {
147      display: 'flex',
148      flow: 'column',
149      width: '$trigger-width',
150      overflow: 'hidden',
151      border: '1bw #border',
152      radius: { '': '1cr', 'size=small': '1x' },
153      fill: '#popover',
154      shadow: '0 1x 3x 0 #shadow',
155      opacity: { '': 1, 'entering | exiting': 0 },
156      translate: {
157        '': '0 0',
158        'entering | exiting': '0 -.5x',
159        '(entering | exiting) & placement=top': '0 .5x',
160      },
161      transition: {
162        '': 'opacity ease-out, translate ease-out',
163        exiting:
164          'opacity $exit-transition ease-in, translate $exit-transition ease-in',
165        '@reduced-motion': 'none',
166      },
167  
168      List: {
169        display: 'flex',
170        flow: 'column',
171        gap: 0,
172        padding: '.5x',
173        overflow: 'auto',
174        outline: 0,
175      },
176    },
177  });
178  
179  /**
180   * One row of the list, with the checkmark and the label as sub-elements.
181   * React Aria sets `hovered`, `focused`, `selected` and `disabled`; `size`
182   * comes from the root as a mod.
183   */
184  const OptionElement = tasty({
185    as: ListBoxItem<ComboBoxItem>,
186    styles: {
187      display: 'flex',
188      flow: 'row',
189      align: 'center',
190      gap: '1x',
191      flexShrink: 0,
192      height: { '': '4x', 'size=small': '3.5x' },
193      padding: '1x left',
194      radius: { '': '1r', 'size=small': '.5x' },
195      fill: { '': '#clear', 'focused | hovered': '#hover', disabled: '#clear' },
196      outline: 0,
197      cursor: { '': 'default' },
198  
199      Check: {
200        display: 'block',
201        flexShrink: 0,
202        color: '#accent',
203        visibility: { '': 'hidden', selected: 'visible', disabled: 'hidden' },
204      },
205      Label: {
206        preset: { '': 't2', selected: 't2 / strong' },
207        color: { '': '#text', disabled: '#text-disabled' },
208        textOverflow: 'ellipsis',
209      },
210    },
211  });
212  
213  export interface ComboBoxProps extends Omit<
214    AriaComboBoxProps<ComboBoxItem>,
215    'children' | 'items' | 'className' | 'style'
216  > {
217    items: ComboBoxItem[];
218    label: string;
219    placeholder?: string;
220    description?: string;
221    errorMessage?: string;
222    size?: 'small' | 'medium';
223    /** Styles of the root and its sub-elements: `Label`, `Description`, `Error`. */
224    styles?: Styles;
225    /** Tokens, such as `{ '#accent': '#brand' }`, for this ComboBox and its popover. */
226    tokens?: Tokens;
227    /** Extra modifiers on the root. */
228    mods?: Mods;
229    /** Styles of the field and its sub-elements: `Input`, `Placeholder`. */
230    fieldStyles?: Styles;
231    /** Styles of the button and its sub-element `Icon`. */
232    buttonStyles?: Styles;
233    /** Styles of the popover and its sub-element `List`. */
234    popoverStyles?: Styles;
235    /** Styles of each option and its sub-elements: `Check`, `Label`. */
236    optionStyles?: Styles;
237  }
238  
239  /**
240   * A ComboBox built on React Aria Components, styled with Tasty.
241   *
242   * Every part carries a `data-part` attribute, and the root and the popover a
243   * `data-size` attribute. Restyle it with `tasty(ComboBox, { styles,
244   * fieldStyles, buttonStyles, popoverStyles, optionStyles, tokens })`.
245   */
246  export function ComboBox({
247    items,
248    label,
249    placeholder,
250    description,
251    errorMessage,
252    size = 'medium',
253    styles,
254    tokens,
255    mods,
256    fieldStyles,
257    buttonStyles,
258    popoverStyles,
259    optionStyles,
260    ...props
261  }: ComboBoxProps) {
262    return (
263      <ComboBoxElement
264        {...props}
265        items={items}
266        data-part="root"
267        styles={styles}
268        tokens={tokens}
269        mods={{ ...mods, size }}
270      >
271        {({ isOpen }) => (
272          <>
273            <Label data-part="label" data-element="Label">
274              {label}
275            </Label>
276            <FieldElement data-part="field" styles={fieldStyles} mods={{ size }}>
277              <Input
278                data-part="input"
279                data-element="Input"
280                placeholder={placeholder}
281              />
282              <ButtonElement
283                data-part="button"
284                styles={buttonStyles}
285                mods={{ size, open: isOpen }}
286              >
287                <ChevronIcon data-part="icon" data-element="Icon" />
288              </ButtonElement>
289            </FieldElement>
290            {description && (
291              <Text
292                slot="description"
293                data-part="description"
294                data-element="Description"
295              >
296                {description}
297              </Text>
298            )}
299            {errorMessage && (
300              <FieldError data-part="error" data-element="Error">
301                {errorMessage}
302              </FieldError>
303            )}
304            <PopoverElement
305              data-part="popover"
306              styles={popoverStyles}
307              tokens={tokens}
308              mods={{ size }}
309              offset={4}
310              maxHeight={280}
311            >
312              <ListBox data-part="listbox" data-element="List">
313                {(item: ComboBoxItem) => (
314                  <OptionElement
315                    id={item.id}
316                    textValue={item.name}
317                    data-part="option"
318                    styles={optionStyles}
319                    mods={{ size }}
320                  >
321                    <CheckIcon data-part="check" data-element="Check" />
322                    <span data-part="option-label" data-element="Label">
323                      {item.name}
324                    </span>
325                  </OptionElement>
326                )}
327              </ListBox>
328            </PopoverElement>
329          </>
330        )}
331      </ComboBoxElement>
332    );
333  }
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
14      // Text and inputs: 14/20.
15      t2: {
16        fontSize: '14px',
17        lineHeight: '20px',
18        fontWeight: '400',
19        boldFontWeight: '600',
20      },
21      // Labels and help text: 12/16.
22      t3: {
23        fontSize: '12px',
24        lineHeight: '16px',
25        fontWeight: '400',
26        boldFontWeight: '600',
27      },
28    },
29    tokens: {
30      ...colorTokens,
31      // The default duration of every transition, and of leaving animations.
32      $transition: '150ms',
33      '$exit-transition': '100ms',
34    },
35  });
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
11    presets: ['t2', 't3'],
12    states: ['@dark', '@high-contrast', '@reduced-motion'],
13  } satisfies TastyExtensionConfig & TastyValidationConfig;
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -1,3 +1,5 @@
+import { tasty } from '@tenphi/tasty';
+import type { Mods, Styles, Tokens } from '@tenphi/tasty';
 import {
   Button,
   ComboBox as AriaComboBox,
@@ -19,9 +21,198 @@
   name: string;
 }
 
+/**
+ * The root: a vertical stack. The label, the description and the error only
+ * follow the root's states, so they are its sub-elements.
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
+/**
+ * The box around the input and the button. It has its own states, so it is
+ * its own component, with the input as a sub-element. React Aria sets
+ * `hovered`, `focus-within` (the input has focus: the button never takes
+ * it), `invalid` and `disabled`; `size` comes from the root as a mod.
+ */
+const FieldElement = tasty({
+  as: Group,
+  styles: {
+    display: 'flex',
+    flow: 'row',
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
+
+    Input: {
+      flexGrow: 1,
+      width: 'min 0',
+      padding: 0,
+      margin: 0,
+      border: 0,
+      outline: 0,
+      fill: '#clear',
+      preset: 't2',
+      color: { '': '#text', disabled: '#text-disabled' },
+    },
+    Placeholder: {
+      $: 'Input::placeholder',
+      color: { '': '#text-soft', disabled: '#text-disabled' },
+    },
+  },
+});
+
+/**
+ * The button that opens the list, with the chevron as a sub-element.
+ * `open` and `size` come from the root as mods.
+ */
+const ButtonElement = tasty({
+  as: Button,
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
+    color: { '': '#text-soft', disabled: '#text-disabled' },
+    transition: { '': 'fill ease-out', '@reduced-motion': 'none' },
+
+    Icon: {
+      display: 'block',
+      rotate: { '': '0deg', open: '180deg' },
+      transition: { '': 'rotate ease-out', '@reduced-motion': 'none' },
+    },
+  },
+});
+
+/**
+ * The popover renders in a portal, so it is its own component and gets the
+ * root's `tokens` and its `size` as a mod. The list is its sub-element.
+ */
+const PopoverElement = tasty({
+  as: Popover,
+  styles: {
+    display: 'flex',
+    flow: 'column',
+    width: '$trigger-width',
+    overflow: 'hidden',
+    border: '1bw #border',
+    radius: { '': '1cr', 'size=small': '1x' },
+    fill: '#popover',
+    shadow: '0 1x 3x 0 #shadow',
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
+    List: {
+      display: 'flex',
+      flow: 'column',
+      gap: 0,
+      padding: '.5x',
+      overflow: 'auto',
+      outline: 0,
+    },
+  },
+});
+
+/**
+ * One row of the list, with the checkmark and the label as sub-elements.
+ * React Aria sets `hovered`, `focused`, `selected` and `disabled`; `size`
+ * comes from the root as a mod.
+ */
+const OptionElement = tasty({
+  as: ListBoxItem<ComboBoxItem>,
+  styles: {
+    display: 'flex',
+    flow: 'row',
+    align: 'center',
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
@@ -29,13 +220,28 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** Styles of the root and its sub-elements: `Label`, `Description`, `Error`. */
+  styles?: Styles;
+  /** Tokens, such as `{ '#accent': '#brand' }`, for this ComboBox and its popover. */
+  tokens?: Tokens;
+  /** Extra modifiers on the root. */
+  mods?: Mods;
+  /** Styles of the field and its sub-elements: `Input`, `Placeholder`. */
+  fieldStyles?: Styles;
+  /** Styles of the button and its sub-element `Icon`. */
+  buttonStyles?: Styles;
+  /** Styles of the popover and its sub-element `List`. */
+  popoverStyles?: Styles;
+  /** Styles of each option and its sub-elements: `Check`, `Label`. */
+  optionStyles?: Styles;
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Tasty.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * `data-size` attribute. Restyle it with `tasty(ComboBox, { styles,
+ * fieldStyles, buttonStyles, popoverStyles, optionStyles, tokens })`.
  */
 export function ComboBox({
   items,
@@ -44,35 +250,84 @@
   description,
   errorMessage,
   size = 'medium',
+  styles,
+  tokens,
+  mods,
+  fieldStyles,
+  buttonStyles,
+  popoverStyles,
+  optionStyles,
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
+      styles={styles}
+      tokens={tokens}
+      mods={{ ...mods, size }}
+    >
+      {({ isOpen }) => (
+        <>
+          <Label data-part="label" data-element="Label">
+            {label}
+          </Label>
+          <FieldElement data-part="field" styles={fieldStyles} mods={{ size }}>
+            <Input
+              data-part="input"
+              data-element="Input"
+              placeholder={placeholder}
+            />
+            <ButtonElement
+              data-part="button"
+              styles={buttonStyles}
+              mods={{ size, open: isOpen }}
+            >
+              <ChevronIcon data-part="icon" data-element="Icon" />
+            </ButtonElement>
+          </FieldElement>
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
+          <PopoverElement
+            data-part="popover"
+            styles={popoverStyles}
+            tokens={tokens}
+            mods={{ size }}
+            offset={4}
+            maxHeight={280}
+          >
+            <ListBox data-part="listbox" data-element="List">
+              {(item: ComboBoxItem) => (
+                <OptionElement
+                  id={item.id}
+                  textValue={item.name}
+                  data-part="option"
+                  styles={optionStyles}
+                  mods={{ size }}
+                >
+                  <CheckIcon data-part="check" data-element="Check" />
+                  <span data-part="option-label" data-element="Label">
+                    {item.name}
+                  </span>
+                </OptionElement>
+              )}
+            </ListBox>
+          </PopoverElement>
+        </>
+      )}
+    </ComboBoxElement>
   );
 }
```

```diff
--- a/src/tasty-setup.ts
+++ b/src/tasty-setup.ts
@@ -8,6 +8,28 @@
   states: {
     '@dark': '@media(prefers-color-scheme: dark)',
     '@high-contrast': '@media(prefers-contrast: more)',
+    '@reduced-motion': '@media(prefers-reduced-motion: reduce)',
+  },
+  presets: {
+    // Text and inputs: 14/20.
+    t2: {
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+    // Labels and help text: 12/16.
+    t3: {
+      fontSize: '12px',
+      lineHeight: '16px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+  },
+  tokens: {
+    ...colorTokens,
+    // The default duration of every transition, and of leaving animations.
+    $transition: '150ms',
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
+  presets: ['t2', 't3'],
+  states: ['@dark', '@high-contrast', '@reduced-motion'],
 } satisfies TastyExtensionConfig & TastyValidationConfig;
```
