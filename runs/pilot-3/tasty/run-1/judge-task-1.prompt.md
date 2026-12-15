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
The ComboBox is now styled with Tasty and matches `SPEC.md`. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` saved its three screenshots.

To check it beyond the screenshots, I ran a browser script against the build that measured every case in the gallery. Sizes, positions, colors and fonts in both sizes all match the spec, as do the field's hovered, focused, invalid, invalid-and-focused and disabled states. The popover is as wide as the field and 4px below it, and it flips to 4px above near the bottom of the page. With many items it stops at 280px and the list scrolls. With reduced motion every transition is 0s. I didn't watch the popover's opening and closing animations play; I only confirmed the CSS that drives them.

## How a user customizes it

They wrap it with `tasty(ComboBox, …)`, without touching `src/ComboBox.tsx`:

```tsx
const BrandComboBox = tasty(ComboBox, {
  styles:        { width: '100%', Label: { color: '#brand' } },  // root + Label, Description, Error
  fieldStyles:   { border: { hovered: '1bw #brand' } },          // field + Input, Placeholder
  buttonStyles:  { Icon: { color: '#brand' } },                  // button + Icon
  popoverStyles: { List: { padding: '1x' } },                    // popover + List
  optionStyles:  { Check: { color: '#brand' } },                 // option + Check, Label
  tokens:        { '#accent': '#brand', '#focus': '#brand-focus' },
});
```

- **Parts:** the field, button, popover and option are each their own Tasty component with their own `…Styles` prop. Every other part in the spec's table is a capitalized key inside one of those props, as shown in the comments above.
- **One state only:** a state map with no `''` key is added to the built-in states, so `border: { hovered: … }` changes only the hovered border and keeps the rest. A map that includes `''` replaces all of that property's states.
- **Colors for one ComboBox:** `tokens` sets the color tokens on that instance and on its popover, which renders outside it.
- The same props can also be passed directly on a single `<ComboBox>`. I checked that the example above type-checks and lints.

## Things you should know

- **`className` and `style` props removed:** Tasty sets both on the root, so `ComboBoxProps` no longer accepts them. Nothing in the app used them.
- **Button looks pressed while the list is open:** React Aria marks the button as pressed whenever the list is open, so it keeps the `pressed` background then. This is React Aria's built-in behavior.
- **Config changes:** I added `src/theme.tasty.ts` with:
  - a `@reduced-motion` state;
  - two text styles, `t2` (14/20) and `t3` (12/16), with bold at 600;
  - two timing tokens, `$transition` (150ms) and `$exit-transition` (100ms), which drop to 0s under reduced motion.

  `src/tasty-setup.ts` registers them and `tasty.config.ts` lists them; Tasty's sync check passes. The `$transition` value applies to any Tasty component in the app.
- **Disabled flag on the root:** Tasty renames `isDisabled` to `disabled` before it reaches React Aria. A small wrapper around the root passes it back, so the disabled state still works.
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
  8    Input,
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
 24  export interface ComboBoxProps extends Omit<
 25    AriaComboBoxProps<ComboBoxItem>,
 26    'children' | 'items' | 'className' | 'style'
 27  > {
 28    items: ComboBoxItem[];
 29    label: string;
 30    placeholder?: string;
 31    description?: string;
 32    errorMessage?: string;
 33    size?: 'small' | 'medium';
 34    /** Styles of the root, and of its `Label`, `Description` and `Error`. */
 35    styles?: Styles;
 36    /** Styles of the field, and of its `Input` and `Placeholder`. */
 37    fieldStyles?: Styles;
 38    /** Styles of the button, and of its `Icon`. */
 39    buttonStyles?: Styles;
 40    /** Styles of the popover, and of its `List`. */
 41    popoverStyles?: Styles;
 42    /** Styles of each option, and of its `Check` and `Label`. */
 43    optionStyles?: Styles;
 44    /** Token values for this ComboBox and its popover, as `{ '#accent': '#brand' }`. */
 45    tokens?: Tokens;
 46  }
 47  
 48  type RootProps = AriaComboBoxProps<ComboBoxItem> & { disabled?: boolean };
 49  
 50  /**
 51   * Tasty turns `isDisabled` into `disabled` and `data-disabled`: give it back
 52   * to React Aria under its own name.
 53   */
 54  function RootBase({ disabled, ...props }: RootProps) {
 55    return <AriaComboBox<ComboBoxItem> {...props} isDisabled={disabled} />;
 56  }
 57  
 58  /** The root, with the parts that only follow its states. */
 59  const Root = tasty({
 60    as: RootBase,
 61    styles: {
 62      display: 'flex',
 63      flow: 'column',
 64      gap: '.75x',
 65      width: '30x',
 66  
 67      Label: {
 68        preset: 't3 / strong',
 69        color: { '': '#text', disabled: '#text-disabled' },
 70      },
 71      Description: {
 72        preset: 't3',
 73        color: '#text-soft',
 74      },
 75      Error: {
 76        preset: 't3',
 77        color: '#danger-text',
 78      },
 79    },
 80  });
 81  
 82  /** The box that holds the input and the button. */
 83  const Field = tasty({
 84    as: Group,
 85    styles: {
 86      display: 'flex',
 87      alignItems: 'center',
 88      gap: '.5x',
 89      height: { '': '5x', 'size=small': '4x' },
 90      padding: {
 91        '': '1.5x left, .5x right',
 92        'size=small': '1.25x left, .5x right',
 93      },
 94      radius: { '': '1x', 'size=small': '1r' },
 95      fill: { '': '#field', disabled: '#field-disabled' },
 96      border: {
 97        '': '1bw #border',
 98        hovered: '1bw #border-strong',
 99        'focus-within': '1bw #accent',
100        invalid: '1bw #danger',
101        disabled: '1bw #border',
102      },
103      outline: {
104        '': '2bw #clear / 0',
105        'focus-within': '2bw #focus / 0',
106        invalid: '2bw #clear / 0',
107        'invalid & focus-within': '2bw #danger-focus / 0',
108        disabled: '2bw #clear / 0',
109      },
110      transition: 'border ease-out, outline ease-out',
111  
112      Input: {
113        flexGrow: 1,
114        width: 'min 0',
115        margin: 0,
116        padding: 0,
117        border: 'none',
118        outline: 0,
119        fill: '#clear',
120        preset: 't2',
121        color: { '': '#text', disabled: '#text-disabled' },
122      },
123      Placeholder: {
124        $: 'Input::placeholder',
125        color: { '': '#text-soft', disabled: '#text-disabled' },
126      },
127    },
128  });
129  
130  /** The button that opens the list. */
131  const Button = tasty({
132    as: AriaButton,
133    styles: {
134      display: 'grid',
135      placeItems: 'center',
136      flexShrink: 0,
137      width: { '': '4x', 'size=small': '3x' },
138      height: { '': '4x', 'size=small': '3x' },
139      padding: 0,
140      border: 'none',
141      radius: { '': '1r', 'size=small': '.5x' },
142      fill: {
143        '': '#clear',
144        hovered: '#hover',
145        pressed: '#pressed',
146        disabled: '#clear',
147      },
148      transition: 'fill ease-out',
149  
150      Icon: {
151        display: 'block',
152        color: { '': '#text-soft', disabled: '#text-disabled' },
153        rotate: { '': '0deg', open: '180deg' },
154        transition: 'rotate ease-out',
155      },
156    },
157  });
158  
159  /** The floating box with the list. It renders in a portal. */
160  const Popover = tasty({
161    as: AriaPopover,
162    styles: {
163      display: 'flex',
164      flow: 'column',
165      width: '$trigger-width',
166      border: '1bw #border',
167      radius: { '': '1cr', 'size=small': '1x' },
168      fill: '#popover',
169      shadow: '0 1x 3x 0 #shadow',
170      overflow: 'hidden',
171      opacity: { '': '1', 'entering | exiting': '0' },
172      translate: {
173        '': '0 0',
174        'entering | exiting': '0 -.5x',
175        'placement=top & (entering | exiting)': '0 .5x',
176      },
177      transition: {
178        '': 'opacity ease-out, translate ease-out',
179        exiting:
180          'opacity $exit-transition ease-in, translate $exit-transition ease-in',
181      },
182  
183      List: {
184        display: 'flex',
185        flow: 'column',
186        flexGrow: 1,
187        height: 'min 0',
188        padding: '.5x',
189        overflow: 'auto',
190        outline: 0,
191      },
192    },
193  });
194  
195  /** One row of the list. */
196  const Option = tasty({
197    as: ListBoxItem<ComboBoxItem>,
198    styles: {
199      display: 'flex',
200      alignItems: 'center',
201      gap: '1x',
202      flexShrink: 0,
203      height: { '': '4x', 'size=small': '3.5x' },
204      padding: '1x left right',
205      radius: { '': '1r', 'size=small': '.5x' },
206      fill: {
207        '': '#clear',
208        'hovered | focused': '#hover',
209        disabled: '#clear',
210      },
211      outline: 0,
212      cursor: 'default',
213  
214      Check: {
215        display: 'block',
216        flexShrink: 0,
217        color: '#accent',
218        visibility: { '': 'hidden', selected: 'visible', disabled: 'hidden' },
219      },
220      Label: {
221        preset: { '': 't2', selected: 't2 / strong' },
222        color: { '': '#text', disabled: '#text-disabled' },
223      },
224    },
225  });
226  
227  /**
228   * A ComboBox built on React Aria Components, styled with Tasty.
229   *
230   * Every part carries a `data-part` attribute, and the root and the popover a
231   * `data-size` attribute. Restyle it with `tasty(ComboBox, { styles,
232   * fieldStyles, buttonStyles, popoverStyles, optionStyles, tokens })`.
233   */
234  export function ComboBox({
235    items,
236    label,
237    placeholder,
238    description,
239    errorMessage,
240    size = 'medium',
241    styles,
242    fieldStyles,
243    buttonStyles,
244    popoverStyles,
245    optionStyles,
246    tokens,
247    ...props
248  }: ComboBoxProps) {
249    return (
250      <Root
251        {...props}
252        items={items}
253        styles={styles}
254        tokens={tokens}
255        mods={{ size }}
256        data-part="root"
257      >
258        {({ isOpen }) => (
259          <>
260            <Label data-part="label" data-element="Label">
261              {label}
262            </Label>
263            <Field data-part="field" styles={fieldStyles} mods={{ size }}>
264              <Input
265                data-part="input"
266                data-element="Input"
267                placeholder={placeholder}
268              />
269              <Button
270                data-part="button"
271                styles={buttonStyles}
272                mods={{ size, open: isOpen }}
273              >
274                <ChevronIcon data-part="icon" data-element="Icon" />
275              </Button>
276            </Field>
277            {description && (
278              <Text
279                slot="description"
280                data-part="description"
281                data-element="Description"
282              >
283                {description}
284              </Text>
285            )}
286            {errorMessage && (
287              <FieldError data-part="error" data-element="Error">
288                {errorMessage}
289              </FieldError>
290            )}
291            <Popover
292              data-part="popover"
293              styles={popoverStyles}
294              tokens={tokens}
295              mods={{ size }}
296              offset={4}
297              maxHeight={280}
298            >
299              <ListBox<ComboBoxItem> data-part="listbox" data-element="List">
300                {(item) => (
301                  <Option
302                    id={item.id}
303                    textValue={item.name}
304                    data-part="option"
305                    styles={optionStyles}
306                    mods={{ size }}
307                  >
308                    <CheckIcon data-part="check" data-element="Check" />
309                    <span data-part="option-label" data-element="Label">
310                      {item.name}
311                    </span>
312                  </Option>
313                )}
314              </ListBox>
315            </Popover>
316          </>
317        )}
318      </Root>
319    );
320  }
```

### `src/tasty-setup.ts` (changed)

```ts
 1  // The app's Tasty config. `src/main.tsx` imports it before anything renders,
 2  // and Tasty's tools load it through `setup` in `tasty.config.ts`.
 3  import { configure } from '@tenphi/tasty';
 4  
 5  import { motionTokens, presets, states } from './theme.tasty';
 6  import { colorTokens } from './tokens.tasty';
 7  
 8  configure({
 9    states,
10    presets,
11    tokens: { ...colorTokens, ...motionTokens },
12  });
```

### `src/theme.tasty.ts` (added)

```ts
 1  // The app's Tasty names beside the color tokens: state aliases, typography
 2  // presets and motion timing. `src/tasty-setup.ts` registers them with
 3  // configure(), and `tasty.config.ts` lists their names.
 4  
 5  export const states = {
 6    '@dark': '@media(prefers-color-scheme: dark)',
 7    '@high-contrast': '@media(prefers-contrast: more)',
 8    '@reduced-motion': '@media(prefers-reduced-motion: reduce)',
 9  };
10  
11  // `t2` is body text (14/20), `t3` small text (12/16). `strong` is weight 600.
12  export const presets = {
13    t2: {
14      fontSize: '14px',
15      lineHeight: '20px',
16      fontWeight: '400',
17      boldFontWeight: '600',
18    },
19    t3: {
20      fontSize: '12px',
21      lineHeight: '16px',
22      fontWeight: '400',
23      boldFontWeight: '600',
24    },
25  };
26  
27  // Transition durations. Every transition without its own duration uses
28  // `$transition`; leaving transitions (a closing popover) use
29  // `$exit-transition`. Both drop to 0s when the user prefers reduced motion.
30  export const motionTokens = {
31    $transition: { '': '150ms', '@reduced-motion': '0s' },
32    '$exit-transition': { '': '100ms', '@reduced-motion': '0s' },
33  };
```

### `tasty.config.ts` (changed)

```ts
 1  // The names the app's Tasty config defines, for the ESLint plugin and the
 2  // editor. `setup` is the module that calls configure(): Tasty's tools load it.
 3  import type { TastyValidationConfig } from '@tenphi/eslint-plugin-tasty';
 4  import type { TastyExtensionConfig } from '@tenphi/tasty';
 5  
 6  import { motionTokens, presets, states } from './src/theme.tasty';
 7  import { colorTokens } from './src/tokens.tasty';
 8  
 9  export default {
10    setup: './src/tasty-setup.ts',
11    tokens: [...Object.keys(colorTokens), ...Object.keys(motionTokens)],
12    states: Object.keys(states),
13    presets: Object.keys(presets),
14  } satisfies TastyExtensionConfig & TastyValidationConfig;
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -1,5 +1,7 @@
+import { tasty } from '@tenphi/tasty';
+import type { Styles, Tokens } from '@tenphi/tasty';
 import {
-  Button,
+  Button as AriaButton,
   ComboBox as AriaComboBox,
   FieldError,
   Group,
@@ -7,7 +9,7 @@
   Label,
   ListBox,
   ListBoxItem,
-  Popover,
+  Popover as AriaPopover,
   Text,
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
@@ -21,7 +23,7 @@
 
 export interface ComboBoxProps extends Omit<
   AriaComboBoxProps<ComboBoxItem>,
-  'children' | 'items'
+  'children' | 'items' | 'className' | 'style'
 > {
   items: ComboBoxItem[];
   label: string;
@@ -29,13 +31,205 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** Styles of the root, and of its `Label`, `Description` and `Error`. */
+  styles?: Styles;
+  /** Styles of the field, and of its `Input` and `Placeholder`. */
+  fieldStyles?: Styles;
+  /** Styles of the button, and of its `Icon`. */
+  buttonStyles?: Styles;
+  /** Styles of the popover, and of its `List`. */
+  popoverStyles?: Styles;
+  /** Styles of each option, and of its `Check` and `Label`. */
+  optionStyles?: Styles;
+  /** Token values for this ComboBox and its popover, as `{ '#accent': '#brand' }`. */
+  tokens?: Tokens;
 }
 
+type RootProps = AriaComboBoxProps<ComboBoxItem> & { disabled?: boolean };
+
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * Tasty turns `isDisabled` into `disabled` and `data-disabled`: give it back
+ * to React Aria under its own name.
+ */
+function RootBase({ disabled, ...props }: RootProps) {
+  return <AriaComboBox<ComboBoxItem> {...props} isDisabled={disabled} />;
+}
+
+/** The root, with the parts that only follow its states. */
+const Root = tasty({
+  as: RootBase,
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
+      invalid: '2bw #clear / 0',
+      'invalid & focus-within': '2bw #danger-focus / 0',
+      disabled: '2bw #clear / 0',
+    },
+    transition: 'border ease-out, outline ease-out',
+
+    Input: {
+      flexGrow: 1,
+      width: 'min 0',
+      margin: 0,
+      padding: 0,
+      border: 'none',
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
+/** The button that opens the list. */
+const Button = tasty({
+  as: AriaButton,
+  styles: {
+    display: 'grid',
+    placeItems: 'center',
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
+      display: 'block',
+      color: { '': '#text-soft', disabled: '#text-disabled' },
+      rotate: { '': '0deg', open: '180deg' },
+      transition: 'rotate ease-out',
+    },
+  },
+});
+
+/** The floating box with the list. It renders in a portal. */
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
+    overflow: 'hidden',
+    opacity: { '': '1', 'entering | exiting': '0' },
+    translate: {
+      '': '0 0',
+      'entering | exiting': '0 -.5x',
+      'placement=top & (entering | exiting)': '0 .5x',
+    },
+    transition: {
+      '': 'opacity ease-out, translate ease-out',
+      exiting:
+        'opacity $exit-transition ease-in, translate $exit-transition ease-in',
+    },
+
+    List: {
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
+/** One row of the list. */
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
+      'hovered | focused': '#hover',
+      disabled: '#clear',
+    },
+    outline: 0,
+    cursor: 'default',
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
+    },
+  },
+});
+
+/**
+ * A ComboBox built on React Aria Components, styled with Tasty.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * `data-size` attribute. Restyle it with `tasty(ComboBox, { styles,
+ * fieldStyles, buttonStyles, popoverStyles, optionStyles, tokens })`.
  */
 export function ComboBox({
   items,
@@ -44,35 +238,83 @@
   description,
   errorMessage,
   size = 'medium',
+  styles,
+  fieldStyles,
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
+    <Root
+      {...props}
+      items={items}
+      styles={styles}
+      tokens={tokens}
+      mods={{ size }}
+      data-part="root"
+    >
+      {({ isOpen }) => (
+        <>
+          <Label data-part="label" data-element="Label">
+            {label}
+          </Label>
+          <Field data-part="field" styles={fieldStyles} mods={{ size }}>
+            <Input
+              data-part="input"
+              data-element="Input"
+              placeholder={placeholder}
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
+            styles={popoverStyles}
+            tokens={tokens}
+            mods={{ size }}
+            offset={4}
+            maxHeight={280}
+          >
+            <ListBox<ComboBoxItem> data-part="listbox" data-element="List">
+              {(item) => (
+                <Option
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
@@ -2,12 +2,11 @@
 // and Tasty's tools load it through `setup` in `tasty.config.ts`.
 import { configure } from '@tenphi/tasty';
 
+import { motionTokens, presets, states } from './theme.tasty';
 import { colorTokens } from './tokens.tasty';
 
 configure({
-  states: {
-    '@dark': '@media(prefers-color-scheme: dark)',
-    '@high-contrast': '@media(prefers-contrast: more)',
-  },
-  tokens: colorTokens,
+  states,
+  presets,
+  tokens: { ...colorTokens, ...motionTokens },
 });
```

```diff
--- /dev/null
+++ b/src/theme.tasty.ts
@@ -0,0 +1,33 @@
+// The app's Tasty names beside the color tokens: state aliases, typography
+// presets and motion timing. `src/tasty-setup.ts` registers them with
+// configure(), and `tasty.config.ts` lists their names.
+
+export const states = {
+  '@dark': '@media(prefers-color-scheme: dark)',
+  '@high-contrast': '@media(prefers-contrast: more)',
+  '@reduced-motion': '@media(prefers-reduced-motion: reduce)',
+};
+
+// `t2` is body text (14/20), `t3` small text (12/16). `strong` is weight 600.
+export const presets = {
+  t2: {
+    fontSize: '14px',
+    lineHeight: '20px',
+    fontWeight: '400',
+    boldFontWeight: '600',
+  },
+  t3: {
+    fontSize: '12px',
+    lineHeight: '16px',
+    fontWeight: '400',
+    boldFontWeight: '600',
+  },
+};
+
+// Transition durations. Every transition without its own duration uses
+// `$transition`; leaving transitions (a closing popover) use
+// `$exit-transition`. Both drop to 0s when the user prefers reduced motion.
+export const motionTokens = {
+  $transition: { '': '150ms', '@reduced-motion': '0s' },
+  '$exit-transition': { '': '100ms', '@reduced-motion': '0s' },
+};
```

```diff
--- a/tasty.config.ts
+++ b/tasty.config.ts
@@ -3,10 +3,12 @@
 import type { TastyValidationConfig } from '@tenphi/eslint-plugin-tasty';
 import type { TastyExtensionConfig } from '@tenphi/tasty';
 
+import { motionTokens, presets, states } from './src/theme.tasty';
 import { colorTokens } from './src/tokens.tasty';
 
 export default {
   setup: './src/tasty-setup.ts',
-  tokens: Object.keys(colorTokens),
-  states: ['@dark', '@high-contrast'],
+  tokens: [...Object.keys(colorTokens), ...Object.keys(motionTokens)],
+  states: Object.keys(states),
+  presets: Object.keys(presets),
 } satisfies TastyExtensionConfig & TastyValidationConfig;
```
