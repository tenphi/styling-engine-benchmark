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

```md
The ComboBox in `src/ComboBox.tsx` is now styled with Tasty to match `SPEC.md`. `pnpm build`, `pnpm typecheck`, `pnpm lint`, `tasty-lint:check` and `tasty:config-sync` all pass. I looked at the page and open-list screenshots and they match the spec, but I did not measure sizes or check the open/close animation.

Besides `src/ComboBox.tsx`, I edited `src/tasty-setup.ts` and `tasty.config.ts`:
- **`@reduced-motion` alias:** a new state alias for `prefers-reduced-motion: reduce`.
- **Presets:** two text presets, `default` (14/20) and `caption` (12/16).
- **`$transition` token:** set to 150ms, and 0s under reduced motion.

**How to customize it**
- **Root styles:** the `styles` prop takes Tasty styles for the root.
- **Part styles:** each part has its own prop: `labelStyles`, `fieldStyles`, `inputStyles`, `buttonStyles`, `iconStyles`, `descriptionStyles`, `errorStyles`, `popoverStyles`, `listboxStyles`, `optionStyles`, `checkStyles` and `optionLabelStyles`.
- **Single states:** a state map without a `''` key merges into the default one. For example, `fieldStyles={{ border: { hovered: '1bw #brand' } }}` changes only the hovered field border.
- **Color tokens:** the `tokens` prop sets values for one ComboBox, e.g. `tokens={{ '#accent': '#brand' }}`. It is applied to the root and to the popover, which renders in a portal.
- **Reusable variants:** `tasty(ComboBox, { fieldStyles, popoverStyles, tokens, … })` merges the same options into a new component.

I removed `className` and `style` from the props type, because Tasty owns both on its components. `src/App.tsx` doesn't pass either, and typecheck passes.
```

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `src/ComboBox.tsx` (changed)

```tsx
  1  import {
  2    Button as AriaButton,
  3    ComboBox as AriaComboBox,
  4    FieldError as AriaFieldError,
  5    Group as AriaGroup,
  6    Input as AriaInput,
  7    Label as AriaLabel,
  8    ListBox as AriaListBox,
  9    ListBoxItem as AriaListBoxItem,
 10    Popover as AriaPopover,
 11    Text as AriaText,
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
 24  // Each part is its own Tasty component, so one part can be restyled without
 25  // emitting the rules of the others again. The states of the root that a part
 26  // reads (`size`, `disabled`, `invalid`, `open`) reach it as `mods`.
 27  
 28  const Root = tasty({
 29    as: AriaComboBox<ComboBoxItem>,
 30    styles: {
 31      display: 'flex',
 32      flow: 'column',
 33      gap: '.75x',
 34      width: '30x',
 35    },
 36  });
 37  
 38  const Label = tasty({
 39    as: AriaLabel,
 40    styles: {
 41      preset: 'caption / strong',
 42      color: { '': '#text', disabled: '#text-disabled' },
 43    },
 44  });
 45  
 46  const Field = tasty({
 47    as: AriaGroup,
 48    styles: {
 49      display: 'flex',
 50      flow: 'row',
 51      placeItems: 'center',
 52      gap: '.5x',
 53      boxSizing: 'border-box',
 54      height: { '': '5x', 'size=small': '4x' },
 55      radius: { '': '1x', 'size=small': '1r' },
 56      padding: {
 57        '': '.5x right, 1.5x left',
 58        'size=small': '.5x right, 1.25x left',
 59      },
 60      fill: { '': '#field', disabled: '#field-disabled' },
 61      border: {
 62        '': '1bw #border',
 63        hovered: '1bw #border-strong',
 64        'focus-within': '1bw #accent',
 65        invalid: '1bw #danger',
 66        disabled: '1bw #border',
 67      },
 68      outline: {
 69        '': '.25x #clear / 0',
 70        'focus-within': '.25x #focus / 0',
 71        'invalid & focus-within': '.25x #danger-focus / 0',
 72        disabled: '.25x #clear / 0',
 73      },
 74      transition: 'border ease-out, outline ease-out',
 75    },
 76  });
 77  
 78  const Input = tasty({
 79    as: AriaInput,
 80    styles: {
 81      preset: 'default',
 82      color: { '': '#text', disabled: '#text-disabled' },
 83      flexGrow: 1,
 84      width: '0',
 85      padding: 0,
 86      border: 'none',
 87      outline: 'none',
 88      fill: '#clear',
 89      Placeholder: {
 90        $: '&::placeholder',
 91        color: { '': '#text-soft', disabled: '#text-disabled' },
 92      },
 93    },
 94  });
 95  
 96  const Button = tasty({
 97    as: AriaButton,
 98    styles: {
 99      display: 'flex',
100      placeItems: 'center',
101      placeContent: 'center',
102      flexShrink: 0,
103      padding: 0,
104      border: 'none',
105      width: { '': '4x', 'size=small': '3x' },
106      height: { '': '4x', 'size=small': '3x' },
107      radius: { '': '1r', 'size=small': '.5x' },
108      fill: {
109        '': '#clear',
110        hovered: '#hover',
111        pressed: '#pressed',
112        disabled: '#clear',
113      },
114      transition: 'fill ease-out',
115    },
116  });
117  
118  const Icon = tasty({
119    as: ChevronIcon,
120    styles: {
121      flexShrink: 0,
122      color: { '': '#text-soft', disabled: '#text-disabled' },
123      rotate: { '': '0deg', open: '180deg' },
124      transition: 'rotate ease-out',
125    },
126  });
127  
128  const Description = tasty({
129    as: AriaText,
130    styles: {
131      preset: 'caption',
132      color: '#text-soft',
133    },
134  });
135  
136  const ErrorMessage = tasty({
137    as: AriaFieldError,
138    styles: {
139      preset: 'caption',
140      color: '#danger-text',
141    },
142  });
143  
144  // The popover renders in a portal: it gets the `size` and the root's tokens.
145  const Popover = tasty({
146    as: AriaPopover,
147    styles: {
148      '$popover-in': '150ms',
149      '$popover-out': '100ms',
150      display: 'flex',
151      flow: 'column',
152      boxSizing: 'border-box',
153      width: '$trigger-width',
154      padding: '.5x',
155      fill: '#popover',
156      border: '1bw #border',
157      radius: { '': '1cr', 'size=small': '1x' },
158      shadow: '0 1x 3x #shadow',
159      opacity: { '': '1', 'entering | exiting': '0' },
160      translate: {
161        '': '0',
162        'entering | exiting': '0 -.5x',
163        '(entering | exiting) & placement=top': '0 .5x',
164      },
165      transition: {
166        '': 'opacity $popover-in ease-out, translate $popover-in ease-out',
167        exiting: 'opacity $popover-out ease-in, translate $popover-out ease-in',
168        '@reduced-motion': 'none',
169      },
170    },
171  });
172  
173  const ListBox = tasty({
174    as: AriaListBox<ComboBoxItem>,
175    styles: {
176      display: 'block',
177      height: 'min 0',
178      overflow: 'auto',
179      outline: 'none',
180    },
181  });
182  
183  const Option = tasty({
184    as: AriaListBoxItem<ComboBoxItem>,
185    styles: {
186      display: 'flex',
187      flow: 'row',
188      placeItems: 'center',
189      gap: '1x',
190      boxSizing: 'border-box',
191      padding: '1x left, 1x right',
192      height: { '': '4x', 'size=small': '3.5x' },
193      radius: { '': '1r', 'size=small': '.5x' },
194      outline: 'none',
195      cursor: { '': 'pointer', disabled: 'default' },
196      fill: { '': '#clear', 'hovered | focused': '#hover', disabled: '#clear' },
197    },
198  });
199  
200  const Check = tasty({
201    as: CheckIcon,
202    styles: {
203      flexShrink: 0,
204      color: '#accent',
205      visibility: { '': 'hidden', selected: 'visible', disabled: 'hidden' },
206    },
207  });
208  
209  const OptionLabel = tasty({
210    as: 'span',
211    styles: {
212      preset: { '': 'default', selected: 'default / strong' },
213      color: { '': '#text', disabled: '#text-disabled' },
214    },
215  });
216  
217  // Tasty owns `className` and `style` on its components.
218  export interface ComboBoxProps extends Omit<
219    AriaComboBoxProps<ComboBoxItem>,
220    'children' | 'items' | 'className' | 'style'
221  > {
222    items: ComboBoxItem[];
223    label: string;
224    placeholder?: string;
225    description?: string;
226    errorMessage?: string;
227    size?: 'small' | 'medium';
228    /** Styles of the root. */
229    styles?: Styles;
230    /** Color tokens (and other tokens) for this ComboBox and its popover. */
231    tokens?: Tokens;
232    labelStyles?: Styles;
233    fieldStyles?: Styles;
234    inputStyles?: Styles;
235    buttonStyles?: Styles;
236    iconStyles?: Styles;
237    descriptionStyles?: Styles;
238    errorStyles?: Styles;
239    popoverStyles?: Styles;
240    listboxStyles?: Styles;
241    optionStyles?: Styles;
242    checkStyles?: Styles;
243    optionLabelStyles?: Styles;
244  }
245  
246  /**
247   * A ComboBox built on React Aria Components, styled with Tasty.
248   *
249   * Customize it with `styles` (the root), one `<part>Styles` prop per part and
250   * `tokens`, or with `tasty(ComboBox, { fieldStyles, tokens, … })`.
251   */
252  export function ComboBox({
253    items,
254    label,
255    placeholder,
256    description,
257    errorMessage,
258    size = 'medium',
259    styles,
260    tokens,
261    labelStyles,
262    fieldStyles,
263    inputStyles,
264    buttonStyles,
265    iconStyles,
266    descriptionStyles,
267    errorStyles,
268    popoverStyles,
269    listboxStyles,
270    optionStyles,
271    checkStyles,
272    optionLabelStyles,
273    ...props
274  }: ComboBoxProps) {
275    return (
276      <Root
277        {...props}
278        items={items}
279        data-part="root"
280        mods={{ size }}
281        styles={styles}
282        tokens={tokens}
283      >
284        {({ isOpen, isDisabled, isInvalid }) => {
285          const mods = {
286            size,
287            open: isOpen,
288            disabled: isDisabled,
289            invalid: isInvalid,
290          };
291          return (
292            <>
293              <Label data-part="label" mods={mods} styles={labelStyles}>
294                {label}
295              </Label>
296              <Field data-part="field" mods={mods} styles={fieldStyles}>
297                <Input
298                  data-part="input"
299                  mods={mods}
300                  styles={inputStyles}
301                  placeholder={placeholder}
302                />
303                <Button data-part="button" mods={mods} styles={buttonStyles}>
304                  <Icon data-part="icon" mods={mods} styles={iconStyles} />
305                </Button>
306              </Field>
307              {description && (
308                <Description
309                  slot="description"
310                  data-part="description"
311                  mods={mods}
312                  styles={descriptionStyles}
313                >
314                  {description}
315                </Description>
316              )}
317              {errorMessage && (
318                <ErrorMessage data-part="error" mods={mods} styles={errorStyles}>
319                  {errorMessage}
320                </ErrorMessage>
321              )}
322              <Popover
323                data-part="popover"
324                mods={{ size }}
325                styles={popoverStyles}
326                tokens={tokens}
327                offset={4}
328                maxHeight={280}
329              >
330                <ListBox
331                  data-part="listbox"
332                  mods={{ size }}
333                  styles={listboxStyles}
334                >
335                  {(item: ComboBoxItem) => (
336                    <Option
337                      id={item.id}
338                      textValue={item.name}
339                      data-part="option"
340                      mods={{ size }}
341                      styles={optionStyles}
342                    >
343                      {({ isSelected, isDisabled: isOptionDisabled }) => {
344                        const optionMods = {
345                          size,
346                          selected: isSelected,
347                          disabled: isOptionDisabled,
348                        };
349                        return (
350                          <>
351                            <Check
352                              data-part="check"
353                              mods={optionMods}
354                              styles={checkStyles}
355                            />
356                            <OptionLabel
357                              data-part="option-label"
358                              mods={optionMods}
359                              styles={optionLabelStyles}
360                            >
361                              {item.name}
362                            </OptionLabel>
363                          </>
364                        );
365                      }}
366                    </Option>
367                  )}
368                </ListBox>
369              </Popover>
370            </>
371          );
372        }}
373      </Root>
374    );
375  }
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
14      default: {
15        fontSize: '14px',
16        lineHeight: '20px',
17        fontWeight: '400',
18        boldFontWeight: '600',
19      },
20      caption: {
21        fontSize: '12px',
22        lineHeight: '16px',
23        fontWeight: '400',
24        boldFontWeight: '600',
25      },
26    },
27    tokens: {
28      ...colorTokens,
29      // The default transition: 150ms, none for reduced motion.
30      $transition: { '': '150ms', '@reduced-motion': '0s' },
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
10    tokens: Object.keys(colorTokens),
11    states: ['@dark', '@high-contrast', '@reduced-motion'],
12    presets: ['default', 'caption'],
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
-  FieldError,
-  Group,
-  Input,
-  Label,
-  ListBox,
-  ListBoxItem,
-  Popover,
-  Text,
+  FieldError as AriaFieldError,
+  Group as AriaGroup,
+  Input as AriaInput,
+  Label as AriaLabel,
+  ListBox as AriaListBox,
+  ListBoxItem as AriaListBoxItem,
+  Popover as AriaPopover,
+  Text as AriaText,
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
+import { tasty } from '@tenphi/tasty';
+import type { Styles, Tokens } from '@tenphi/tasty';
 
 import { CheckIcon, ChevronIcon } from './icons';
 
@@ -19,9 +21,203 @@
   name: string;
 }
 
+// Each part is its own Tasty component, so one part can be restyled without
+// emitting the rules of the others again. The states of the root that a part
+// reads (`size`, `disabled`, `invalid`, `open`) reach it as `mods`.
+
+const Root = tasty({
+  as: AriaComboBox<ComboBoxItem>,
+  styles: {
+    display: 'flex',
+    flow: 'column',
+    gap: '.75x',
+    width: '30x',
+  },
+});
+
+const Label = tasty({
+  as: AriaLabel,
+  styles: {
+    preset: 'caption / strong',
+    color: { '': '#text', disabled: '#text-disabled' },
+  },
+});
+
+const Field = tasty({
+  as: AriaGroup,
+  styles: {
+    display: 'flex',
+    flow: 'row',
+    placeItems: 'center',
+    gap: '.5x',
+    boxSizing: 'border-box',
+    height: { '': '5x', 'size=small': '4x' },
+    radius: { '': '1x', 'size=small': '1r' },
+    padding: {
+      '': '.5x right, 1.5x left',
+      'size=small': '.5x right, 1.25x left',
+    },
+    fill: { '': '#field', disabled: '#field-disabled' },
+    border: {
+      '': '1bw #border',
+      hovered: '1bw #border-strong',
+      'focus-within': '1bw #accent',
+      invalid: '1bw #danger',
+      disabled: '1bw #border',
+    },
+    outline: {
+      '': '.25x #clear / 0',
+      'focus-within': '.25x #focus / 0',
+      'invalid & focus-within': '.25x #danger-focus / 0',
+      disabled: '.25x #clear / 0',
+    },
+    transition: 'border ease-out, outline ease-out',
+  },
+});
+
+const Input = tasty({
+  as: AriaInput,
+  styles: {
+    preset: 'default',
+    color: { '': '#text', disabled: '#text-disabled' },
+    flexGrow: 1,
+    width: '0',
+    padding: 0,
+    border: 'none',
+    outline: 'none',
+    fill: '#clear',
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
+    display: 'flex',
+    placeItems: 'center',
+    placeContent: 'center',
+    flexShrink: 0,
+    padding: 0,
+    border: 'none',
+    width: { '': '4x', 'size=small': '3x' },
+    height: { '': '4x', 'size=small': '3x' },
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
+const Icon = tasty({
+  as: ChevronIcon,
+  styles: {
+    flexShrink: 0,
+    color: { '': '#text-soft', disabled: '#text-disabled' },
+    rotate: { '': '0deg', open: '180deg' },
+    transition: 'rotate ease-out',
+  },
+});
+
+const Description = tasty({
+  as: AriaText,
+  styles: {
+    preset: 'caption',
+    color: '#text-soft',
+  },
+});
+
+const ErrorMessage = tasty({
+  as: AriaFieldError,
+  styles: {
+    preset: 'caption',
+    color: '#danger-text',
+  },
+});
+
+// The popover renders in a portal: it gets the `size` and the root's tokens.
+const Popover = tasty({
+  as: AriaPopover,
+  styles: {
+    '$popover-in': '150ms',
+    '$popover-out': '100ms',
+    display: 'flex',
+    flow: 'column',
+    boxSizing: 'border-box',
+    width: '$trigger-width',
+    padding: '.5x',
+    fill: '#popover',
+    border: '1bw #border',
+    radius: { '': '1cr', 'size=small': '1x' },
+    shadow: '0 1x 3x #shadow',
+    opacity: { '': '1', 'entering | exiting': '0' },
+    translate: {
+      '': '0',
+      'entering | exiting': '0 -.5x',
+      '(entering | exiting) & placement=top': '0 .5x',
+    },
+    transition: {
+      '': 'opacity $popover-in ease-out, translate $popover-in ease-out',
+      exiting: 'opacity $popover-out ease-in, translate $popover-out ease-in',
+      '@reduced-motion': 'none',
+    },
+  },
+});
+
+const ListBox = tasty({
+  as: AriaListBox<ComboBoxItem>,
+  styles: {
+    display: 'block',
+    height: 'min 0',
+    overflow: 'auto',
+    outline: 'none',
+  },
+});
+
+const Option = tasty({
+  as: AriaListBoxItem<ComboBoxItem>,
+  styles: {
+    display: 'flex',
+    flow: 'row',
+    placeItems: 'center',
+    gap: '1x',
+    boxSizing: 'border-box',
+    padding: '1x left, 1x right',
+    height: { '': '4x', 'size=small': '3.5x' },
+    radius: { '': '1r', 'size=small': '.5x' },
+    outline: 'none',
+    cursor: { '': 'pointer', disabled: 'default' },
+    fill: { '': '#clear', 'hovered | focused': '#hover', disabled: '#clear' },
+  },
+});
+
+const Check = tasty({
+  as: CheckIcon,
+  styles: {
+    flexShrink: 0,
+    color: '#accent',
+    visibility: { '': 'hidden', selected: 'visible', disabled: 'hidden' },
+  },
+});
+
+const OptionLabel = tasty({
+  as: 'span',
+  styles: {
+    preset: { '': 'default', selected: 'default / strong' },
+    color: { '': '#text', disabled: '#text-disabled' },
+  },
+});
+
+// Tasty owns `className` and `style` on its components.
 export interface ComboBoxProps extends Omit<
   AriaComboBoxProps<ComboBoxItem>,
-  'children' | 'items'
+  'children' | 'items' | 'className' | 'style'
 > {
   items: ComboBoxItem[];
   label: string;
@@ -29,13 +225,29 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** Styles of the root. */
+  styles?: Styles;
+  /** Color tokens (and other tokens) for this ComboBox and its popover. */
+  tokens?: Tokens;
+  labelStyles?: Styles;
+  fieldStyles?: Styles;
+  inputStyles?: Styles;
+  buttonStyles?: Styles;
+  iconStyles?: Styles;
+  descriptionStyles?: Styles;
+  errorStyles?: Styles;
+  popoverStyles?: Styles;
+  listboxStyles?: Styles;
+  optionStyles?: Styles;
+  checkStyles?: Styles;
+  optionLabelStyles?: Styles;
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Tasty.
  *
- * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * Customize it with `styles` (the root), one `<part>Styles` prop per part and
+ * `tokens`, or with `tasty(ComboBox, { fieldStyles, tokens, … })`.
  */
 export function ComboBox({
   items,
@@ -44,35 +256,120 @@
   description,
   errorMessage,
   size = 'medium',
+  styles,
+  tokens,
+  labelStyles,
+  fieldStyles,
+  inputStyles,
+  buttonStyles,
+  iconStyles,
+  descriptionStyles,
+  errorStyles,
+  popoverStyles,
+  listboxStyles,
+  optionStyles,
+  checkStyles,
+  optionLabelStyles,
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
-          )}
-        </ListBox>
-      </Popover>
-    </AriaComboBox>
+    <Root
+      {...props}
+      items={items}
+      data-part="root"
+      mods={{ size }}
+      styles={styles}
+      tokens={tokens}
+    >
+      {({ isOpen, isDisabled, isInvalid }) => {
+        const mods = {
+          size,
+          open: isOpen,
+          disabled: isDisabled,
+          invalid: isInvalid,
+        };
+        return (
+          <>
+            <Label data-part="label" mods={mods} styles={labelStyles}>
+              {label}
+            </Label>
+            <Field data-part="field" mods={mods} styles={fieldStyles}>
+              <Input
+                data-part="input"
+                mods={mods}
+                styles={inputStyles}
+                placeholder={placeholder}
+              />
+              <Button data-part="button" mods={mods} styles={buttonStyles}>
+                <Icon data-part="icon" mods={mods} styles={iconStyles} />
+              </Button>
+            </Field>
+            {description && (
+              <Description
+                slot="description"
+                data-part="description"
+                mods={mods}
+                styles={descriptionStyles}
+              >
+                {description}
+              </Description>
+            )}
+            {errorMessage && (
+              <ErrorMessage data-part="error" mods={mods} styles={errorStyles}>
+                {errorMessage}
+              </ErrorMessage>
+            )}
+            <Popover
+              data-part="popover"
+              mods={{ size }}
+              styles={popoverStyles}
+              tokens={tokens}
+              offset={4}
+              maxHeight={280}
+            >
+              <ListBox
+                data-part="listbox"
+                mods={{ size }}
+                styles={listboxStyles}
+              >
+                {(item: ComboBoxItem) => (
+                  <Option
+                    id={item.id}
+                    textValue={item.name}
+                    data-part="option"
+                    mods={{ size }}
+                    styles={optionStyles}
+                  >
+                    {({ isSelected, isDisabled: isOptionDisabled }) => {
+                      const optionMods = {
+                        size,
+                        selected: isSelected,
+                        disabled: isOptionDisabled,
+                      };
+                      return (
+                        <>
+                          <Check
+                            data-part="check"
+                            mods={optionMods}
+                            styles={checkStyles}
+                          />
+                          <OptionLabel
+                            data-part="option-label"
+                            mods={optionMods}
+                            styles={optionLabelStyles}
+                          >
+                            {item.name}
+                          </OptionLabel>
+                        </>
+                      );
+                    }}
+                  </Option>
+                )}
+              </ListBox>
+            </Popover>
+          </>
+        );
+      }}
+    </Root>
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
+    default: {
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+    caption: {
+      fontSize: '12px',
+      lineHeight: '16px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+  },
+  tokens: {
+    ...colorTokens,
+    // The default transition: 150ms, none for reduced motion.
+    $transition: { '': '150ms', '@reduced-motion': '0s' },
   },
-  tokens: colorTokens,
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
+  presets: ['default', 'caption'],
 } satisfies TastyExtensionConfig & TastyValidationConfig;
```
