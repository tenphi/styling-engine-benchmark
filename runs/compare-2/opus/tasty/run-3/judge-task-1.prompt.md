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
I styled the ComboBox in `src/ComboBox.tsx` with Tasty, following `SPEC.md` and using only the color tokens in `TOKENS.md`. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` produced all three screenshots, which look right.

I also measured the built page in a browser, and the numbers match the spec:
- **Field:** 240px wide, 40px high in `medium` and 32px in `small`; input text starts 12px / 10px after the border; 4px gaps around the button.
- **Popover:** as wide as the field. In the near-the-bottom case it opens above the field and slides the other way.
- **Option:** 32px / 28px high, label text starting 32px from the left edge.
- **Motion:** the popover closes over 100ms `ease-in`, and the field's transitions run at 150ms `ease-out`.

**Changes outside the component:** Tasty's rules ask for named text presets instead of raw font sizes, so I added two presets, `body` (14/20) and `caption` (12/16), plus an `@reduced-motion` state, to `src/tasty-setup.ts`. I listed them in `tasty.config.ts`, and Tasty's config-sync check says it's in sync. The color tokens are unchanged.

**One thing you'll notice:** while the list is open, the button keeps its `pressed` background. React Aria marks the button as pressed whenever the list is open, and the spec's "Pressed: `pressed`" rule follows that.

## How a user customizes the ComboBox

Restyle it with `tasty(ComboBox, { … })`, or pass the same props to one instance:

```tsx
const BrandComboBox = tasty(ComboBox, {
  styles: { width: '100%', Label: { color: { disabled: '#text-soft' } } },
  fieldStyles: { border: { hovered: '1bw #brand' } },   // only the hovered border
  buttonStyles: { Icon: { color: '#brand' } },
  popoverStyles: { ListBox: { padding: '1x' } },
  optionStyles: { fill: { 'focused | hovered': '#brand-soft' } },
  tokens: { '#accent': '#brand', '#focus': '#brand-focus' },
});
```

Each part from the spec's table is reached through one of these props:

| Prop | Styles | Its inner parts (capitalized keys) |
| --- | --- | --- |
| `styles` | root | `Label`, `Description`, `Error` |
| `fieldStyles` | field | — |
| `inputStyles` | input | `Placeholder` |
| `buttonStyles` | button | `Icon` |
| `popoverStyles` | popover | `ListBox` |
| `optionStyles` | option | `Check`, `Label` (the option label) |

- **One state:** a state map without a `''` key changes only the states it names and keeps the others. So `fieldStyles: { border: { hovered: … } }` changes only the hovered border. A map that includes `''` replaces the whole map.
- **Color tokens for one ComboBox:** the `tokens` prop changes token values (such as `#accent` or `#focus`) for that ComboBox only. It also applies to its popover, which renders outside the component.
- **Durations:** the transition and animation times are tokens too (`$transition`, `$popover-enter-duration`, `$popover-exit-duration`), so they can be changed the same way.

A quick test file using the example above type-checked and passed lint; I deleted it afterwards. I didn't check in a browser that these custom styles actually show up. `src/CustomizedDemo.tsx` still renders the plain ComboBox, since you asked me not to change it.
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
 24  /*
 25   * The parts. Simple parts that follow the state of the element they sit in
 26   * are sub-elements (capitalized keys, `data-element`); parts with their own
 27   * states, and the popover that renders in a portal, are their own components,
 28   * each restyled through a `<part>Styles` prop.
 29   *
 30   * Sizes: `size=small` is the root's, the popover's, the field's, the
 31   * button's and the option's `data-size`.
 32   */
 33  
 34  // Root: the stack of label, field and description or error.
 35  // Sub-elements: Label, Description, Error.
 36  const Root = tasty({
 37    as: AriaComboBox<ComboBoxItem>,
 38    styles: {
 39      $transition: '150ms',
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
 60  // Field: the box around the input and the button.
 61  const Field = tasty({
 62    as: Group,
 63    styles: {
 64      display: 'flex',
 65      flow: 'row',
 66      placeItems: 'center',
 67      gap: '.5x',
 68      boxSizing: 'border-box',
 69      height: { '': '5x', 'size=small': '4x' },
 70      padding: {
 71        '': '1.5x left, .5x right',
 72        'size=small': '1.25x left, .5x right',
 73      },
 74      radius: { '': '1x', 'size=small': '1r' },
 75      border: {
 76        '': '1bw #border',
 77        hovered: '1bw #border-strong',
 78        'focus-within': '1bw #accent',
 79        invalid: '1bw #danger',
 80        disabled: '1bw #border',
 81      },
 82      fill: { '': '#field', disabled: '#field-disabled' },
 83      outline: {
 84        '': '2bw #clear / 0',
 85        'focus-within': '2bw #focus / 0',
 86        'invalid & focus-within': '2bw #danger-focus / 0',
 87        disabled: '2bw #clear / 0',
 88      },
 89      transition: {
 90        '': 'border ease-out, outline ease-out',
 91        '@reduced-motion': 'none',
 92      },
 93    },
 94  });
 95  
 96  // Input: the text input. Sub-element: Placeholder (its `::placeholder`).
 97  const Input = tasty({
 98    as: AriaInput,
 99    styles: {
100      flexGrow: 1,
101      width: 'min 0',
102      padding: 0,
103      border: 0,
104      outline: 0,
105      fill: '#clear',
106      preset: 'body',
107      color: { '': '#text', disabled: '#text-disabled' },
108  
109      Placeholder: {
110        $: '&::placeholder',
111        color: { '': '#text-soft', disabled: '#text-disabled' },
112      },
113    },
114  });
115  
116  // Button: opens the list. Sub-element: Icon (the chevron).
117  // `open` is set while the list is open.
118  const Button = tasty({
119    as: AriaButton,
120    styles: {
121      display: 'grid',
122      placeItems: 'center',
123      flexShrink: 0,
124      boxSizing: 'border-box',
125      width: { '': '4x', 'size=small': '3x' },
126      height: { '': '4x', 'size=small': '3x' },
127      padding: 0,
128      border: 0,
129      outline: 0,
130      radius: { '': '1r', 'size=small': '.5x' },
131      fill: {
132        '': '#clear',
133        hovered: '#hover',
134        pressed: '#pressed',
135        disabled: '#clear',
136      },
137      cursor: { '': 'pointer', disabled: 'default' },
138      transition: { '': 'fill ease-out', '@reduced-motion': 'none' },
139  
140      Icon: {
141        display: 'block',
142        flexShrink: 0,
143        color: { '': '#text-soft', disabled: '#text-disabled' },
144        rotate: { '': '0deg', open: '180deg' },
145        transition: { '': 'rotate ease-out', '@reduced-motion': 'none' },
146      },
147    },
148  });
149  
150  // Popover: the floating box. Sub-element: ListBox (the scrolling list).
151  // It renders in a portal, so it gets the root's `tokens` and `size` itself.
152  const Popover = tasty({
153    as: AriaPopover,
154    styles: {
155      '$popover-enter-duration': '150ms',
156      '$popover-exit-duration': '100ms',
157      // The slide's start (opening) and end (closing), above or below.
158      '$popover-slide': { '': '-.5x', 'placement=top': '.5x' },
159  
160      '@keyframes': {
161        'popover-in': {
162          from: { opacity: 0, translate: '0 $popover-slide' },
163          to: { opacity: 1, translate: '0 0' },
164        },
165        'popover-out': {
166          from: { opacity: 1, translate: '0 0' },
167          to: { opacity: 0, translate: '0 $popover-slide' },
168        },
169      },
170  
171      display: 'flex',
172      flow: 'column',
173      boxSizing: 'border-box',
174      width: '$trigger-width',
175      border: '1bw #border',
176      radius: { '': '1cr', 'size=small': '1x' },
177      fill: '#popover',
178      shadow: '0 1x 3x 0 #shadow',
179      outline: 0,
180      animation: {
181        '': 'none',
182        entering: 'popover-in $popover-enter-duration ease-out',
183        exiting: 'popover-out $popover-exit-duration ease-in',
184        '@reduced-motion': 'none',
185      },
186  
187      ListBox: {
188        display: 'flex',
189        flow: 'column',
190        flexGrow: 1,
191        height: 'min 0',
192        padding: '.5x',
193        overflow: 'auto',
194        outline: 0,
195      },
196    },
197  });
198  
199  // Option: one row of the list. Sub-elements: Check, Label.
200  const Option = tasty({
201    as: ListBoxItem<ComboBoxItem>,
202    styles: {
203      display: 'flex',
204      flow: 'row',
205      placeItems: 'center',
206      gap: '1x',
207      flexShrink: 0,
208      boxSizing: 'border-box',
209      height: { '': '4x', 'size=small': '3.5x' },
210      padding: '1x left',
211      radius: { '': '1r', 'size=small': '.5x' },
212      fill: { '': '#clear', 'focused | hovered': '#hover', disabled: '#clear' },
213      outline: 0,
214      cursor: 'default',
215  
216      Check: {
217        display: 'block',
218        flexShrink: 0,
219        color: '#accent',
220        visibility: {
221          '': 'hidden',
222          selected: 'visible',
223          disabled: 'hidden',
224        },
225      },
226      Label: {
227        preset: { '': 'body', selected: 'body / strong' },
228        color: { '': '#text', disabled: '#text-disabled' },
229      },
230    },
231  });
232  
233  export interface ComboBoxProps extends Omit<
234    AriaComboBoxProps<ComboBoxItem>,
235    'children' | 'items' | 'className' | 'style'
236  > {
237    items: ComboBoxItem[];
238    label: string;
239    placeholder?: string;
240    description?: string;
241    errorMessage?: string;
242    size?: 'small' | 'medium';
243    /** Styles of the root and its sub-elements `Label`, `Description`, `Error`. */
244    styles?: Styles;
245    /** Styles of the field, the box around the input and the button. */
246    fieldStyles?: Styles;
247    /** Styles of the input and its sub-element `Placeholder`. */
248    inputStyles?: Styles;
249    /** Styles of the button and its sub-element `Icon`. */
250    buttonStyles?: Styles;
251    /** Styles of the popover and its sub-element `ListBox`. */
252    popoverStyles?: Styles;
253    /** Styles of each option and its sub-elements `Check` and `Label`. */
254    optionStyles?: Styles;
255    /** Tokens (`#color`, `$custom-property`) for this ComboBox and its popover. */
256    tokens?: Tokens;
257    /** Modifiers on the root. */
258    mods?: Mods;
259  }
260  
261  /**
262   * A ComboBox built on React Aria Components, styled with Tasty.
263   *
264   * Every part carries a `data-part` attribute, and the root and the popover a
265   * `data-size` attribute. Keep the `data-part` attributes on the same elements.
266   *
267   * Restyle it with `tasty(ComboBox, { styles, fieldStyles, …, tokens })` or
268   * the same props on an instance.
269   */
270  export function ComboBox({
271    items,
272    label,
273    placeholder,
274    description,
275    errorMessage,
276    size = 'medium',
277    styles,
278    fieldStyles,
279    inputStyles,
280    buttonStyles,
281    popoverStyles,
282    optionStyles,
283    tokens,
284    mods,
285    ...props
286  }: ComboBoxProps) {
287    const sizeMods = { size };
288  
289    return (
290      <Root
291        {...props}
292        items={items}
293        data-part="root"
294        styles={styles}
295        tokens={tokens}
296        mods={{ ...mods, size }}
297      >
298        {({ isOpen }) => (
299          <>
300            <Label data-part="label" data-element="Label">
301              {label}
302            </Label>
303            <Field data-part="field" styles={fieldStyles} mods={sizeMods}>
304              <Input
305                data-part="input"
306                placeholder={placeholder}
307                styles={inputStyles}
308              />
309              <Button
310                data-part="button"
311                styles={buttonStyles}
312                mods={{ size, open: isOpen }}
313              >
314                <ChevronIcon data-part="icon" data-element="Icon" />
315              </Button>
316            </Field>
317            {description && (
318              <Text
319                slot="description"
320                data-part="description"
321                data-element="Description"
322              >
323                {description}
324              </Text>
325            )}
326            {errorMessage && (
327              <FieldError data-part="error" data-element="Error">
328                {errorMessage}
329              </FieldError>
330            )}
331            <Popover
332              data-part="popover"
333              offset={4}
334              maxHeight={280}
335              styles={popoverStyles}
336              tokens={tokens}
337              mods={sizeMods}
338            >
339              <ListBox data-part="listbox" data-element="ListBox">
340                {(item: ComboBoxItem) => (
341                  <Option
342                    id={item.id}
343                    textValue={item.name}
344                    data-part="option"
345                    styles={optionStyles}
346                    mods={sizeMods}
347                  >
348                    <CheckIcon data-part="check" data-element="Check" />
349                    <span data-part="option-label" data-element="Label">
350                      {item.name}
351                    </span>
352                  </Option>
353                )}
354              </ListBox>
355            </Popover>
356          </>
357        )}
358      </Root>
359    );
360  }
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
14      // Input, option and other body text: 14/20.
15      body: {
16        fontSize: '14px',
17        lineHeight: '20px',
18        fontWeight: '400',
19        boldFontWeight: '600',
20      },
21      // Labels, descriptions and error messages: 12/16.
22      caption: {
23        fontSize: '12px',
24        lineHeight: '16px',
25        fontWeight: '400',
26        boldFontWeight: '600',
27      },
28    },
29    tokens: colorTokens,
30  });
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
10    tokens: Object.keys(colorTokens),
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
 
@@ -19,9 +21,218 @@
   name: string;
 }
 
+/*
+ * The parts. Simple parts that follow the state of the element they sit in
+ * are sub-elements (capitalized keys, `data-element`); parts with their own
+ * states, and the popover that renders in a portal, are their own components,
+ * each restyled through a `<part>Styles` prop.
+ *
+ * Sizes: `size=small` is the root's, the popover's, the field's, the
+ * button's and the option's `data-size`.
+ */
+
+// Root: the stack of label, field and description or error.
+// Sub-elements: Label, Description, Error.
+const Root = tasty({
+  as: AriaComboBox<ComboBoxItem>,
+  styles: {
+    $transition: '150ms',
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
+// Field: the box around the input and the button.
+const Field = tasty({
+  as: Group,
+  styles: {
+    display: 'flex',
+    flow: 'row',
+    placeItems: 'center',
+    gap: '.5x',
+    boxSizing: 'border-box',
+    height: { '': '5x', 'size=small': '4x' },
+    padding: {
+      '': '1.5x left, .5x right',
+      'size=small': '1.25x left, .5x right',
+    },
+    radius: { '': '1x', 'size=small': '1r' },
+    border: {
+      '': '1bw #border',
+      hovered: '1bw #border-strong',
+      'focus-within': '1bw #accent',
+      invalid: '1bw #danger',
+      disabled: '1bw #border',
+    },
+    fill: { '': '#field', disabled: '#field-disabled' },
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
+// Input: the text input. Sub-element: Placeholder (its `::placeholder`).
+const Input = tasty({
+  as: AriaInput,
+  styles: {
+    flexGrow: 1,
+    width: 'min 0',
+    padding: 0,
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
+// Button: opens the list. Sub-element: Icon (the chevron).
+// `open` is set while the list is open.
+const Button = tasty({
+  as: AriaButton,
+  styles: {
+    display: 'grid',
+    placeItems: 'center',
+    flexShrink: 0,
+    boxSizing: 'border-box',
+    width: { '': '4x', 'size=small': '3x' },
+    height: { '': '4x', 'size=small': '3x' },
+    padding: 0,
+    border: 0,
+    outline: 0,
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
+      display: 'block',
+      flexShrink: 0,
+      color: { '': '#text-soft', disabled: '#text-disabled' },
+      rotate: { '': '0deg', open: '180deg' },
+      transition: { '': 'rotate ease-out', '@reduced-motion': 'none' },
+    },
+  },
+});
+
+// Popover: the floating box. Sub-element: ListBox (the scrolling list).
+// It renders in a portal, so it gets the root's `tokens` and `size` itself.
+const Popover = tasty({
+  as: AriaPopover,
+  styles: {
+    '$popover-enter-duration': '150ms',
+    '$popover-exit-duration': '100ms',
+    // The slide's start (opening) and end (closing), above or below.
+    '$popover-slide': { '': '-.5x', 'placement=top': '.5x' },
+
+    '@keyframes': {
+      'popover-in': {
+        from: { opacity: 0, translate: '0 $popover-slide' },
+        to: { opacity: 1, translate: '0 0' },
+      },
+      'popover-out': {
+        from: { opacity: 1, translate: '0 0' },
+        to: { opacity: 0, translate: '0 $popover-slide' },
+      },
+    },
+
+    display: 'flex',
+    flow: 'column',
+    boxSizing: 'border-box',
+    width: '$trigger-width',
+    border: '1bw #border',
+    radius: { '': '1cr', 'size=small': '1x' },
+    fill: '#popover',
+    shadow: '0 1x 3x 0 #shadow',
+    outline: 0,
+    animation: {
+      '': 'none',
+      entering: 'popover-in $popover-enter-duration ease-out',
+      exiting: 'popover-out $popover-exit-duration ease-in',
+      '@reduced-motion': 'none',
+    },
+
+    ListBox: {
+      display: 'flex',
+      flow: 'column',
+      flexGrow: 1,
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
+    flow: 'row',
+    placeItems: 'center',
+    gap: '1x',
+    flexShrink: 0,
+    boxSizing: 'border-box',
+    height: { '': '4x', 'size=small': '3.5x' },
+    padding: '1x left',
+    radius: { '': '1r', 'size=small': '.5x' },
+    fill: { '': '#clear', 'focused | hovered': '#hover', disabled: '#clear' },
+    outline: 0,
+    cursor: 'default',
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
+    Label: {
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
@@ -29,13 +240,32 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** Styles of the root and its sub-elements `Label`, `Description`, `Error`. */
+  styles?: Styles;
+  /** Styles of the field, the box around the input and the button. */
+  fieldStyles?: Styles;
+  /** Styles of the input and its sub-element `Placeholder`. */
+  inputStyles?: Styles;
+  /** Styles of the button and its sub-element `Icon`. */
+  buttonStyles?: Styles;
+  /** Styles of the popover and its sub-element `ListBox`. */
+  popoverStyles?: Styles;
+  /** Styles of each option and its sub-elements `Check` and `Label`. */
+  optionStyles?: Styles;
+  /** Tokens (`#color`, `$custom-property`) for this ComboBox and its popover. */
+  tokens?: Tokens;
+  /** Modifiers on the root. */
+  mods?: Mods;
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Tasty.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
  * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ *
+ * Restyle it with `tasty(ComboBox, { styles, fieldStyles, …, tokens })` or
+ * the same props on an instance.
  */
 export function ComboBox({
   items,
@@ -44,35 +274,87 @@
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
+    </Root>
   );
 }
```

```diff
--- a/src/tasty-setup.ts
+++ b/src/tasty-setup.ts
@@ -8,6 +8,23 @@
   states: {
     '@dark': '@media(prefers-color-scheme: dark)',
     '@high-contrast': '@media(prefers-contrast: more)',
+    '@reduced-motion': '@media(prefers-reduced-motion: reduce)',
+  },
+  presets: {
+    // Input, option and other body text: 14/20.
+    body: {
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+    // Labels, descriptions and error messages: 12/16.
+    caption: {
+      fontSize: '12px',
+      lineHeight: '16px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
   },
   tokens: colorTokens,
 });
```

```diff
--- a/tasty.config.ts
+++ b/tasty.config.ts
@@ -8,5 +8,6 @@
 export default {
   setup: './src/tasty-setup.ts',
   tokens: Object.keys(colorTokens),
-  states: ['@dark', '@high-contrast'],
+  states: ['@dark', '@high-contrast', '@reduced-motion'],
+  presets: ['body', 'caption'],
 } satisfies TastyExtensionConfig & TastyValidationConfig;
```
