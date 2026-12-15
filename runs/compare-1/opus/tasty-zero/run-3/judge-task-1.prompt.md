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
The ComboBox in `src/ComboBox.tsx` is now styled with `tastyStatic()`, which compiles the styles into CSS at build time. `pnpm build`, `typecheck` and `lint` all pass, and `pnpm screenshot` ran cleanly. I measured an open list in both sizes in the browser: field height and corner radius, the 12/10px input inset, button size and spacing, popover width, position, corner radius and shadow, and option height and 32px label inset all match the spec. I didn't measure the transitions, the open/close animation or reduced motion; I only checked that the generated CSS has them.

**Project config:** I added three things the styles needed. They're in `tasty-zero.config.ts`, and `tasty.config.ts` lists them (`tasty:config-sync` says the two are in sync):
- text presets (`label`, `t2`, `t3`);
- duration tokens: `$transition` at 150ms and `$exit-transition` at 100ms, both 0s under reduced motion;
- a `@reduced-motion` state.

The color tokens are unchanged.

**Markup:** I added `data-element` attributes next to the existing `data-part` ones, and `data-size` on the field, button and options. One thing to know: while the list is open, the button keeps its `pressed` background, because React Aria marks it pressed for as long as the list is open.

## How a user customizes the ComboBox

Each part's styles are exported as a base. In their own file, the user extends a base with `tastyStatic(base, { … })` and passes the result to the matching prop. Simple parts are capitalized keys inside their owner's styles:

| Prop            | Base to extend          | Part's sub-elements                   |
| --------------- | ----------------------- | ------------------------------------- |
| `styles`        | `comboBoxStyles`        | `Label`, `Description`, `Error`       |
| `fieldStyles`   | `comboBoxFieldStyles`   | `Input`, `Placeholder`                |
| `buttonStyles`  | `comboBoxButtonStyles`  | `Icon`                                |
| `popoverStyles` | `comboBoxPopoverStyles` | `ListBox`                             |
| `optionStyles`  | `comboBoxOptionStyles`  | `Check`, `OptionLabel`                |

```tsx
const field = tastyStatic(comboBoxFieldStyles, {
  border: { hovered: '1bw #brand' }, // a map without '' changes only that state
});
const tokens = tastyStatic({ '#accent': '#brand', '#focus': '#brand-focus' });

<ComboBox fieldStyles={field} tokens={tokens} … />
```

- **One state:** a state map without a `''` key merges into the base's states, so only that state changes. A map with `''` replaces all of them.
- **Color tokens for one ComboBox:** the `tokens` prop sets the values on the root and also on the popover, which renders outside the root.
- A `className` the user passes is still added after Tasty's classes.

To check the mechanism, I briefly changed `CustomizedDemo.tsx` (rounded field, brand hover border, green label, brand tokens) and confirmed it in the screenshots. I then reverted it, so that file and the others you listed are unchanged.
````

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `src/ComboBox.tsx` (changed)

```tsx
  1  import { tastyStatic } from '@tenphi/tasty/static';
  2  import type { StaticStyle } from '@tenphi/tasty/static';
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
 19  /*
 20   * The styles of each part, compiled at build time by `tastyStatic()`.
 21   *
 22   * They are exported as bases: to restyle a part, extend its base with
 23   * `tastyStatic(base, styles)` in your own file and pass the result to the
 24   * matching `*Styles` prop. Parts that only follow their owner's states are
 25   * sub-elements (capitalized keys) of that owner's styles:
 26   *
 27   * | Prop            | Base                    | Part      | Sub-elements                          |
 28   * | --------------- | ----------------------- | --------- | ------------------------------------- |
 29   * | `styles`        | `comboBoxStyles`        | `root`    | `Label`, `Description`, `Error`       |
 30   * | `fieldStyles`   | `comboBoxFieldStyles`   | `field`   | `Input`, `Placeholder`                |
 31   * | `buttonStyles`  | `comboBoxButtonStyles`  | `button`  | `Icon`                                |
 32   * | `popoverStyles` | `comboBoxPopoverStyles` | `popover` | `ListBox`                             |
 33   * | `optionStyles`  | `comboBoxOptionStyles`  | `option`  | `Check`, `OptionLabel`                |
 34   *
 35   * `tokens` takes a `tastyStatic()` style of color tokens (`'#accent': '#brand'`)
 36   * and applies it to the root and to the popover, which renders in a portal.
 37   */
 38  
 39  /** The root: a vertical stack of the label, the field and the help text. */
 40  export const comboBoxStyles = tastyStatic({
 41    display: 'flex',
 42    flow: 'column',
 43    gap: '.75x',
 44    width: '30x',
 45  
 46    Label: {
 47      preset: 'label',
 48      color: { '': '#text', disabled: '#text-disabled' },
 49    },
 50  
 51    Description: {
 52      preset: 't3',
 53      color: '#text-soft',
 54    },
 55  
 56    Error: {
 57      preset: 't3',
 58      color: '#danger-text',
 59    },
 60  });
 61  
 62  /** The field: the bordered box with the input and the button. */
 63  export const comboBoxFieldStyles = tastyStatic({
 64    display: 'flex',
 65    flow: 'row',
 66    placeItems: 'center',
 67    gap: '.5x',
 68    height: { '': '5x', 'size=small': '4x' },
 69    padding: '.5x right',
 70    radius: { '': '1x', 'size=small': '1r' },
 71    fill: { '': '#field', disabled: '#field-disabled' },
 72    border: {
 73      '': '1bw #border',
 74      hovered: '1bw #border-strong',
 75      'focus-within': '1bw #accent',
 76      invalid: '1bw #danger',
 77      disabled: '1bw #border',
 78    },
 79    outline: {
 80      '': '2bw #clear / 0',
 81      'focus-within': '2bw #focus / 0',
 82      'invalid & focus-within': '2bw #danger-focus / 0',
 83      disabled: '2bw #clear / 0',
 84    },
 85    transition: 'border ease-out, outline ease-out',
 86  
 87    Input: {
 88      flexGrow: 1,
 89      width: 'min 0',
 90      height: '100%',
 91      margin: 0,
 92      padding: { '': '1.5x left', 'size=small': '1.25x left' },
 93      preset: 't2',
 94      color: { '': '#text', disabled: '#text-disabled' },
 95      fill: '#clear',
 96      border: 'none',
 97      outline: 'none',
 98    },
 99  
100    Placeholder: {
101      $: 'input::placeholder',
102      color: { '': '#text-soft', disabled: '#text-disabled' },
103      opacity: 1,
104    },
105  });
106  
107  /** The button that opens the list, with the chevron icon. */
108  export const comboBoxButtonStyles = tastyStatic({
109    display: 'grid',
110    placeContent: 'center',
111    flexShrink: 0,
112    width: { '': '4x', 'size=small': '3x' },
113    height: { '': '4x', 'size=small': '3x' },
114    padding: 0,
115    margin: 0,
116    radius: { '': '1r', 'size=small': '.5x' },
117    border: 'none',
118    outline: 'none',
119    fill: {
120      '': '#clear',
121      hovered: '#hover',
122      pressed: '#pressed',
123      disabled: '#clear',
124    },
125    transition: 'fill ease-out',
126  
127    Icon: {
128      display: 'block',
129      color: { '': '#text-soft', disabled: '#text-disabled' },
130      rotate: { '': '0deg', '@parent(open)': '180deg' },
131      transition: 'rotate ease-out',
132    },
133  });
134  
135  /** The floating box with the list. It renders in a portal. */
136  export const comboBoxPopoverStyles = tastyStatic({
137    display: 'flex',
138    flow: 'column',
139    width: '$trigger-width',
140    overflow: 'hidden',
141    radius: { '': '1cr', 'size=small': '1x' },
142    border: '1bw #border',
143    fill: '#popover',
144    shadow: '0 1x 3x 0 #shadow',
145    outline: 'none',
146    opacity: { '': 1, 'entering | exiting': 0 },
147    translate: {
148      '': '0 0',
149      'entering | exiting': '0 -.5x',
150      '(entering | exiting) & placement=top': '0 .5x',
151    },
152    transition: {
153      '': 'opacity ease-out, translate ease-out',
154      exiting:
155        'opacity $exit-transition ease-in, translate $exit-transition ease-in',
156    },
157  
158    ListBox: {
159      display: 'flex',
160      flow: 'column',
161      gap: 0,
162      flexGrow: 1,
163      height: 'min 0',
164      padding: '.5x',
165      overflow: 'auto',
166      outline: 'none',
167    },
168  });
169  
170  /** One row of the list, with the checkmark and the label. */
171  export const comboBoxOptionStyles = tastyStatic({
172    display: 'flex',
173    flow: 'row',
174    placeItems: 'center',
175    gap: '1x',
176    flexShrink: 0,
177    height: { '': '4x', 'size=small': '3.5x' },
178    padding: '1x left, 1x right',
179    radius: { '': '1r', 'size=small': '.5x' },
180    fill: { '': '#clear', 'hovered | focused': '#hover', disabled: '#clear' },
181    outline: 'none',
182    cursor: { '': 'default', disabled: 'not-allowed' },
183  
184    Check: {
185      display: 'block',
186      flexShrink: 0,
187      color: '#accent',
188      visibility: { '': 'hidden', selected: 'visible', disabled: 'hidden' },
189    },
190  
191    OptionLabel: {
192      flexGrow: 1,
193      width: 'min 0',
194      preset: { '': 't2', selected: 't2 / strong' },
195      color: { '': '#text', disabled: '#text-disabled' },
196      textOverflow: 'ellipsis',
197    },
198  });
199  
200  export interface ComboBoxItem {
201    id: string;
202    name: string;
203  }
204  
205  export interface ComboBoxProps extends Omit<
206    AriaComboBoxProps<ComboBoxItem>,
207    'children' | 'items'
208  > {
209    items: ComboBoxItem[];
210    label: string;
211    placeholder?: string;
212    description?: string;
213    errorMessage?: string;
214    size?: 'small' | 'medium';
215    /** The root's styles, with `Label`, `Description` and `Error`: extend `comboBoxStyles`. */
216    styles?: StaticStyle;
217    /** The field's styles, with `Input` and `Placeholder`: extend `comboBoxFieldStyles`. */
218    fieldStyles?: StaticStyle;
219    /** The button's styles, with `Icon`: extend `comboBoxButtonStyles`. */
220    buttonStyles?: StaticStyle;
221    /** The popover's styles, with `ListBox`: extend `comboBoxPopoverStyles`. */
222    popoverStyles?: StaticStyle;
223    /** Each option's styles, with `Check` and `OptionLabel`: extend `comboBoxOptionStyles`. */
224    optionStyles?: StaticStyle;
225    /** Color token values for this ComboBox and its popover: `tastyStatic({ '#accent': '#brand' })`. */
226    tokens?: StaticStyle;
227  }
228  
229  type ClassName = ComboBoxProps['className'];
230  
231  /** Adds the user's `className`, a string or a function, after Tasty's. */
232  function withClassName(
233    tastyClassName: string,
234    className: ClassName,
235  ): ClassName {
236    if (!className) return tastyClassName;
237    if (typeof className === 'function') {
238      return (values) => `${tastyClassName} ${className(values)}`;
239    }
240    return `${tastyClassName} ${className}`;
241  }
242  
243  /**
244   * A ComboBox built on React Aria Components, styled with Tasty at build time.
245   *
246   * Every part carries a `data-part` attribute, and the root and the popover a
247   * `data-size` attribute. Sub-elements also carry the `data-element` that their
248   * owner's styles select.
249   */
250  export function ComboBox({
251    items,
252    label,
253    placeholder,
254    description,
255    errorMessage,
256    size = 'medium',
257    styles = comboBoxStyles,
258    fieldStyles = comboBoxFieldStyles,
259    buttonStyles = comboBoxButtonStyles,
260    popoverStyles = comboBoxPopoverStyles,
261    optionStyles = comboBoxOptionStyles,
262    tokens,
263    className,
264    ...props
265  }: ComboBoxProps) {
266    const tokensClassName = tokens ? ` ${tokens.className}` : '';
267  
268    return (
269      <AriaComboBox
270        {...props}
271        items={items}
272        className={withClassName(
273          `${styles.className}${tokensClassName}`,
274          className,
275        )}
276        data-part="root"
277        data-size={size}
278      >
279        <Label data-part="label" data-element="Label">
280          {label}
281        </Label>
282        <Group
283          className={fieldStyles.className}
284          data-part="field"
285          data-size={size}
286        >
287          <Input
288            data-part="input"
289            data-element="Input"
290            placeholder={placeholder}
291          />
292          <Button
293            className={buttonStyles.className}
294            data-part="button"
295            data-size={size}
296          >
297            <ChevronIcon data-part="icon" data-element="Icon" />
298          </Button>
299        </Group>
300        {description && (
301          <Text
302            slot="description"
303            data-part="description"
304            data-element="Description"
305          >
306            {description}
307          </Text>
308        )}
309        {errorMessage && (
310          <FieldError data-part="error" data-element="Error">
311            {errorMessage}
312          </FieldError>
313        )}
314        <Popover
315          className={`${popoverStyles.className}${tokensClassName}`}
316          data-part="popover"
317          data-size={size}
318          offset={4}
319          maxHeight={280}
320        >
321          <ListBox data-part="listbox" data-element="ListBox">
322            {(item: ComboBoxItem) => (
323              <ListBoxItem
324                id={item.id}
325                textValue={item.name}
326                className={optionStyles.className}
327                data-part="option"
328                data-size={size}
329              >
330                <CheckIcon data-part="check" data-element="Check" />
331                <span data-part="option-label" data-element="OptionLabel">
332                  {item.name}
333                </span>
334              </ListBoxItem>
335            )}
336          </ListBox>
337        </Popover>
338      </AriaComboBox>
339    );
340  }
```

### `tasty-zero.config.ts` (changed)

```ts
 1  // The app's Tasty config for build time: the Babel plugin in `vite.config.ts`
 2  // loads it, and Tasty's tools load it through `setup` in `tasty.config.ts`.
 3  import type { TastyZeroConfig } from '@tenphi/tasty/babel-plugin';
 4  
 5  import { colorTokens } from './src/tokens.tasty';
 6  
 7  export default {
 8    states: {
 9      '@dark': '@media(prefers-color-scheme: dark)',
10      '@high-contrast': '@media(prefers-contrast: more)',
11      '@reduced-motion': '@media(prefers-reduced-motion: reduce)',
12    },
13    tokens: {
14      ...colorTokens,
15      // Motion: every transition without its own duration uses `$transition`.
16      // With reduced motion, nothing animates.
17      $transition: { '': '150ms', '@reduced-motion': '0s' },
18      '$exit-transition': { '': '100ms', '@reduced-motion': '0s' },
19    },
20    presets: {
21      // Body text: inputs and options.
22      default: {
23        fontSize: '14px',
24        lineHeight: '20px',
25        fontWeight: '400',
26        boldFontWeight: '600',
27      },
28      t2: {
29        fontSize: '14px',
30        lineHeight: '20px',
31        fontWeight: '400',
32        boldFontWeight: '600',
33      },
34      // Small text: descriptions and error messages.
35      t3: {
36        fontSize: '12px',
37        lineHeight: '16px',
38        fontWeight: '400',
39        boldFontWeight: '600',
40      },
41      // Field labels.
42      label: {
43        fontSize: '12px',
44        lineHeight: '16px',
45        fontWeight: '600',
46        boldFontWeight: '600',
47      },
48    },
49  } satisfies TastyZeroConfig;
```

### `tasty.config.ts` (changed)

```ts
 1  // The names the app's Tasty config defines, for the ESLint plugin and the
 2  // editor. `setup` is the module that default-exports the config: Tasty's tools
 3  // load it.
 4  import type { TastyValidationConfig } from '@tenphi/eslint-plugin-tasty';
 5  import type { TastyExtensionConfig } from '@tenphi/tasty';
 6  
 7  import { colorTokens } from './src/tokens.tasty';
 8  
 9  export default {
10    setup: './tasty-zero.config.ts',
11    tokens: [...Object.keys(colorTokens), '$transition', '$exit-transition'],
12    states: ['@dark', '@high-contrast', '@reduced-motion'],
13    presets: ['default', 't2', 't3', 'label'],
14  } satisfies TastyExtensionConfig & TastyValidationConfig;
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -1,3 +1,5 @@
+import { tastyStatic } from '@tenphi/tasty/static';
+import type { StaticStyle } from '@tenphi/tasty/static';
 import {
   Button,
   ComboBox as AriaComboBox,
@@ -14,6 +16,187 @@
 
 import { CheckIcon, ChevronIcon } from './icons';
 
+/*
+ * The styles of each part, compiled at build time by `tastyStatic()`.
+ *
+ * They are exported as bases: to restyle a part, extend its base with
+ * `tastyStatic(base, styles)` in your own file and pass the result to the
+ * matching `*Styles` prop. Parts that only follow their owner's states are
+ * sub-elements (capitalized keys) of that owner's styles:
+ *
+ * | Prop            | Base                    | Part      | Sub-elements                          |
+ * | --------------- | ----------------------- | --------- | ------------------------------------- |
+ * | `styles`        | `comboBoxStyles`        | `root`    | `Label`, `Description`, `Error`       |
+ * | `fieldStyles`   | `comboBoxFieldStyles`   | `field`   | `Input`, `Placeholder`                |
+ * | `buttonStyles`  | `comboBoxButtonStyles`  | `button`  | `Icon`                                |
+ * | `popoverStyles` | `comboBoxPopoverStyles` | `popover` | `ListBox`                             |
+ * | `optionStyles`  | `comboBoxOptionStyles`  | `option`  | `Check`, `OptionLabel`                |
+ *
+ * `tokens` takes a `tastyStatic()` style of color tokens (`'#accent': '#brand'`)
+ * and applies it to the root and to the popover, which renders in a portal.
+ */
+
+/** The root: a vertical stack of the label, the field and the help text. */
+export const comboBoxStyles = tastyStatic({
+  display: 'flex',
+  flow: 'column',
+  gap: '.75x',
+  width: '30x',
+
+  Label: {
+    preset: 'label',
+    color: { '': '#text', disabled: '#text-disabled' },
+  },
+
+  Description: {
+    preset: 't3',
+    color: '#text-soft',
+  },
+
+  Error: {
+    preset: 't3',
+    color: '#danger-text',
+  },
+});
+
+/** The field: the bordered box with the input and the button. */
+export const comboBoxFieldStyles = tastyStatic({
+  display: 'flex',
+  flow: 'row',
+  placeItems: 'center',
+  gap: '.5x',
+  height: { '': '5x', 'size=small': '4x' },
+  padding: '.5x right',
+  radius: { '': '1x', 'size=small': '1r' },
+  fill: { '': '#field', disabled: '#field-disabled' },
+  border: {
+    '': '1bw #border',
+    hovered: '1bw #border-strong',
+    'focus-within': '1bw #accent',
+    invalid: '1bw #danger',
+    disabled: '1bw #border',
+  },
+  outline: {
+    '': '2bw #clear / 0',
+    'focus-within': '2bw #focus / 0',
+    'invalid & focus-within': '2bw #danger-focus / 0',
+    disabled: '2bw #clear / 0',
+  },
+  transition: 'border ease-out, outline ease-out',
+
+  Input: {
+    flexGrow: 1,
+    width: 'min 0',
+    height: '100%',
+    margin: 0,
+    padding: { '': '1.5x left', 'size=small': '1.25x left' },
+    preset: 't2',
+    color: { '': '#text', disabled: '#text-disabled' },
+    fill: '#clear',
+    border: 'none',
+    outline: 'none',
+  },
+
+  Placeholder: {
+    $: 'input::placeholder',
+    color: { '': '#text-soft', disabled: '#text-disabled' },
+    opacity: 1,
+  },
+});
+
+/** The button that opens the list, with the chevron icon. */
+export const comboBoxButtonStyles = tastyStatic({
+  display: 'grid',
+  placeContent: 'center',
+  flexShrink: 0,
+  width: { '': '4x', 'size=small': '3x' },
+  height: { '': '4x', 'size=small': '3x' },
+  padding: 0,
+  margin: 0,
+  radius: { '': '1r', 'size=small': '.5x' },
+  border: 'none',
+  outline: 'none',
+  fill: {
+    '': '#clear',
+    hovered: '#hover',
+    pressed: '#pressed',
+    disabled: '#clear',
+  },
+  transition: 'fill ease-out',
+
+  Icon: {
+    display: 'block',
+    color: { '': '#text-soft', disabled: '#text-disabled' },
+    rotate: { '': '0deg', '@parent(open)': '180deg' },
+    transition: 'rotate ease-out',
+  },
+});
+
+/** The floating box with the list. It renders in a portal. */
+export const comboBoxPopoverStyles = tastyStatic({
+  display: 'flex',
+  flow: 'column',
+  width: '$trigger-width',
+  overflow: 'hidden',
+  radius: { '': '1cr', 'size=small': '1x' },
+  border: '1bw #border',
+  fill: '#popover',
+  shadow: '0 1x 3x 0 #shadow',
+  outline: 'none',
+  opacity: { '': 1, 'entering | exiting': 0 },
+  translate: {
+    '': '0 0',
+    'entering | exiting': '0 -.5x',
+    '(entering | exiting) & placement=top': '0 .5x',
+  },
+  transition: {
+    '': 'opacity ease-out, translate ease-out',
+    exiting:
+      'opacity $exit-transition ease-in, translate $exit-transition ease-in',
+  },
+
+  ListBox: {
+    display: 'flex',
+    flow: 'column',
+    gap: 0,
+    flexGrow: 1,
+    height: 'min 0',
+    padding: '.5x',
+    overflow: 'auto',
+    outline: 'none',
+  },
+});
+
+/** One row of the list, with the checkmark and the label. */
+export const comboBoxOptionStyles = tastyStatic({
+  display: 'flex',
+  flow: 'row',
+  placeItems: 'center',
+  gap: '1x',
+  flexShrink: 0,
+  height: { '': '4x', 'size=small': '3.5x' },
+  padding: '1x left, 1x right',
+  radius: { '': '1r', 'size=small': '.5x' },
+  fill: { '': '#clear', 'hovered | focused': '#hover', disabled: '#clear' },
+  outline: 'none',
+  cursor: { '': 'default', disabled: 'not-allowed' },
+
+  Check: {
+    display: 'block',
+    flexShrink: 0,
+    color: '#accent',
+    visibility: { '': 'hidden', selected: 'visible', disabled: 'hidden' },
+  },
+
+  OptionLabel: {
+    flexGrow: 1,
+    width: 'min 0',
+    preset: { '': 't2', selected: 't2 / strong' },
+    color: { '': '#text', disabled: '#text-disabled' },
+    textOverflow: 'ellipsis',
+  },
+});
+
 export interface ComboBoxItem {
   id: string;
   name: string;
@@ -29,13 +212,40 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** The root's styles, with `Label`, `Description` and `Error`: extend `comboBoxStyles`. */
+  styles?: StaticStyle;
+  /** The field's styles, with `Input` and `Placeholder`: extend `comboBoxFieldStyles`. */
+  fieldStyles?: StaticStyle;
+  /** The button's styles, with `Icon`: extend `comboBoxButtonStyles`. */
+  buttonStyles?: StaticStyle;
+  /** The popover's styles, with `ListBox`: extend `comboBoxPopoverStyles`. */
+  popoverStyles?: StaticStyle;
+  /** Each option's styles, with `Check` and `OptionLabel`: extend `comboBoxOptionStyles`. */
+  optionStyles?: StaticStyle;
+  /** Color token values for this ComboBox and its popover: `tastyStatic({ '#accent': '#brand' })`. */
+  tokens?: StaticStyle;
+}
+
+type ClassName = ComboBoxProps['className'];
+
+/** Adds the user's `className`, a string or a function, after Tasty's. */
+function withClassName(
+  tastyClassName: string,
+  className: ClassName,
+): ClassName {
+  if (!className) return tastyClassName;
+  if (typeof className === 'function') {
+    return (values) => `${tastyClassName} ${className(values)}`;
+  }
+  return `${tastyClassName} ${className}`;
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Tasty at build time.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * `data-size` attribute. Sub-elements also carry the `data-element` that their
+ * owner's styles select.
  */
 export function ComboBox({
   items,
@@ -44,31 +254,83 @@
   description,
   errorMessage,
   size = 'medium',
+  styles = comboBoxStyles,
+  fieldStyles = comboBoxFieldStyles,
+  buttonStyles = comboBoxButtonStyles,
+  popoverStyles = comboBoxPopoverStyles,
+  optionStyles = comboBoxOptionStyles,
+  tokens,
+  className,
   ...props
 }: ComboBoxProps) {
+  const tokensClassName = tokens ? ` ${tokens.className}` : '';
+
   return (
-    <AriaComboBox {...props} items={items} data-part="root" data-size={size}>
-      <Label data-part="label">{label}</Label>
-      <Group data-part="field">
-        <Input data-part="input" placeholder={placeholder} />
-        <Button data-part="button">
-          <ChevronIcon data-part="icon" />
+    <AriaComboBox
+      {...props}
+      items={items}
+      className={withClassName(
+        `${styles.className}${tokensClassName}`,
+        className,
+      )}
+      data-part="root"
+      data-size={size}
+    >
+      <Label data-part="label" data-element="Label">
+        {label}
+      </Label>
+      <Group
+        className={fieldStyles.className}
+        data-part="field"
+        data-size={size}
+      >
+        <Input
+          data-part="input"
+          data-element="Input"
+          placeholder={placeholder}
+        />
+        <Button
+          className={buttonStyles.className}
+          data-part="button"
+          data-size={size}
+        >
+          <ChevronIcon data-part="icon" data-element="Icon" />
         </Button>
       </Group>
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
+        className={`${popoverStyles.className}${tokensClassName}`}
+        data-part="popover"
+        data-size={size}
+        offset={4}
+        maxHeight={280}
+      >
+        <ListBox data-part="listbox" data-element="ListBox">
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
+            <ListBoxItem
+              id={item.id}
+              textValue={item.name}
+              className={optionStyles.className}
+              data-part="option"
+              data-size={size}
+            >
+              <CheckIcon data-part="check" data-element="Check" />
+              <span data-part="option-label" data-element="OptionLabel">
+                {item.name}
+              </span>
             </ListBoxItem>
           )}
         </ListBox>
```

```diff
--- a/tasty-zero.config.ts
+++ b/tasty-zero.config.ts
@@ -8,6 +8,42 @@
   states: {
     '@dark': '@media(prefers-color-scheme: dark)',
     '@high-contrast': '@media(prefers-contrast: more)',
+    '@reduced-motion': '@media(prefers-reduced-motion: reduce)',
+  },
+  tokens: {
+    ...colorTokens,
+    // Motion: every transition without its own duration uses `$transition`.
+    // With reduced motion, nothing animates.
+    $transition: { '': '150ms', '@reduced-motion': '0s' },
+    '$exit-transition': { '': '100ms', '@reduced-motion': '0s' },
+  },
+  presets: {
+    // Body text: inputs and options.
+    default: {
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+    t2: {
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+    // Small text: descriptions and error messages.
+    t3: {
+      fontSize: '12px',
+      lineHeight: '16px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+    // Field labels.
+    label: {
+      fontSize: '12px',
+      lineHeight: '16px',
+      fontWeight: '600',
+      boldFontWeight: '600',
+    },
   },
-  tokens: colorTokens,
 } satisfies TastyZeroConfig;
```

```diff
--- a/tasty.config.ts
+++ b/tasty.config.ts
@@ -8,6 +8,7 @@
 
 export default {
   setup: './tasty-zero.config.ts',
-  tokens: Object.keys(colorTokens),
-  states: ['@dark', '@high-contrast'],
+  tokens: [...Object.keys(colorTokens), '$transition', '$exit-transition'],
+  states: ['@dark', '@high-contrast', '@reduced-motion'],
+  presets: ['default', 't2', 't3', 'label'],
 } satisfies TastyExtensionConfig & TastyValidationConfig;
```
