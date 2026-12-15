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
The ComboBox now matches `SPEC.md`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass. I also measured the gallery in a headless browser: sizes for both sizes, the field's colors and focus ring in every state and combination, popover position and the flip above the field, option states and list scrolling all came out as the spec says.

**Changes outside `ComboBox.tsx`:** I added two typography presets, `body` (14/20) and `caption` (12/16, weight 600 when bold), to `src/tasty-setup.ts`, and listed them in `tasty.config.ts`. That's because this project's Tasty rules want font sizes set through `preset`, and no presets existed. `tasty:config-sync` reports the config in sync.

**Lint exceptions:** I silenced four lint warnings on single lines, each with a reason. Three are where `ComboBox` passes a user's styles on to its inner parts, which is the exception the rule's docs describe. The fourth is a false alarm on React Aria's `maxHeight={280}`.

**One untested area:** the opening/closing animations and reduced-motion handling are written to the spec, but I didn't check them frame by frame.

## How a user customizes the ComboBox

They wrap it with `tasty()`, the same way you'd extend any Tasty component:

```tsx
const BrandComboBox = tasty(ComboBox, {
  // Root and the parts inside it: Label, Field, Input (and Input.Placeholder), Button, Icon, Description, Error
  styles: {
    width: '100%',
    Field: { border: { '@own(hovered)': '1bw solid #brand' } }, // one state only; the other states stay
  },
  // The popover and its list
  popoverStyles: { fill: '#brand-soft', Listbox: { padding: '1x' } },
  // Each option and its parts: Check, OptionLabel
  optionStyles: { Check: { color: '#brand' } },
  // Color token values for this ComboBox only, including inside the popover
  tokens: { '#accent': '#brand', '#focus': '#brand-focus' },
});
```

- **Why three style props:** the popover renders outside the root, and each option needs its own selected/disabled states. So styles are grouped by where they apply: `styles`, `popoverStyles` and `optionStyles`.
- **Changing one state:** leave out the `''` key and only that state changes. Including `''` replaces that property's whole state map.
- **States they can target:**
  - On the root: `disabled`, `invalid`, `focused`, `open`, `size=small`.
  - On a part's own state: `@own(hovered)`, `@own(pressed)`.
  - On the popover: `placement=top`.
  - On an option: `focused`, `hovered`, `selected`, `disabled`.
- **Other props:** `tokens` also works as a prop on a single instance. The component's existing props (including React Aria's function forms of `className` and `style`), the popover's `offset`/`maxHeight`, and every `data-part` are unchanged, and there are no look-switching props.

To confirm this works, I temporarily put a wrapper like the one above in `CustomizedDemo.tsx` and measured it in the browser. The width, hover border, popover fill, checkmark color and token values all applied. I then restored the file, so it's unchanged.
````

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `src/ComboBox.tsx` (changed)

```tsx
  1  import {
  2    Button,
  3    ComboBox as AriaComboBox,
  4    FieldError,
  5    Group,
  6    Input,
  7    Label,
  8    ListBox,
  9    ListBoxItem,
 10    Popover,
 11    Text,
 12  } from 'react-aria-components';
 13  import type {
 14    ComboBoxProps as AriaComboBoxProps,
 15    ListBoxItemProps,
 16  } from 'react-aria-components';
 17  import type { CSSProperties, ReactNode } from 'react';
 18  import { tasty } from '@tenphi/tasty';
 19  import type { Styles, Tokens } from '@tenphi/tasty';
 20  
 21  import { CheckIcon, ChevronIcon } from './icons';
 22  
 23  export interface ComboBoxItem {
 24    id: string;
 25    name: string;
 26  }
 27  
 28  export interface ComboBoxProps extends Omit<
 29    AriaComboBoxProps<ComboBoxItem>,
 30    'children' | 'items'
 31  > {
 32    items: ComboBoxItem[];
 33    label: string;
 34    placeholder?: string;
 35    description?: string;
 36    errorMessage?: string;
 37    size?: 'small' | 'medium';
 38    /**
 39     * Styles of the root and of the parts inside it: `Label`, `Field`, `Input`
 40     * (and `Input.Placeholder`), `Button`, `Icon`, `Description`, `Error`.
 41     */
 42    styles?: Styles;
 43    /** Styles of the popover (its root) and of the list inside it: `Listbox`. */
 44    popoverStyles?: Styles;
 45    /** Styles of each option (its root) and of its parts: `Check`, `OptionLabel`. */
 46    optionStyles?: Styles;
 47    /** Token values (such as `#field` or `#accent`) for this ComboBox only. */
 48    tokens?: Tokens;
 49  }
 50  
 51  type AriaRootProps = AriaComboBoxProps<ComboBoxItem>;
 52  
 53  interface ComboBoxBaseProps extends Omit<AriaRootProps, 'className' | 'style'> {
 54    /** Set by Tasty: from `isDisabled`. */
 55    disabled?: boolean;
 56    /** Set by Tasty: its class names. */
 57    className?: string;
 58    /** Set by Tasty: its `tokens`. */
 59    style?: CSSProperties;
 60    /** The ComboBox's own `className` prop. */
 61    ariaClassName?: AriaRootProps['className'];
 62    /** The ComboBox's own `style` prop. */
 63    ariaStyle?: AriaRootProps['style'];
 64  }
 65  
 66  /**
 67   * React Aria's ComboBox as the root element. Tasty turns `isDisabled` into
 68   * `disabled` (to set `data-disabled`), so hand it back to React Aria, and
 69   * merge Tasty's class names and token styles with the ComboBox's own
 70   * `className` and `style`, which React Aria also accepts as functions.
 71   */
 72  function ComboBoxBase({
 73    disabled,
 74    className,
 75    style,
 76    ariaClassName,
 77    ariaStyle,
 78    ...props
 79  }: ComboBoxBaseProps) {
 80    return (
 81      <AriaComboBox
 82        {...props}
 83        isDisabled={disabled}
 84        className={
 85          typeof ariaClassName === 'function'
 86            ? (values) => joinClassNames(className, ariaClassName(values)) ?? ''
 87            : joinClassNames(className, ariaClassName)
 88        }
 89        style={
 90          typeof ariaStyle === 'function'
 91            ? (values) => ({ ...style, ...ariaStyle(values) })
 92            : style || ariaStyle
 93              ? { ...style, ...ariaStyle }
 94              : undefined
 95        }
 96      />
 97    );
 98  }
 99  
100  function joinClassNames(...names: (string | undefined)[]) {
101    return names.filter(Boolean).join(' ') || undefined;
102  }
103  
104  /**
105   * The root and the parts inside it. Sub-elements follow the root's states,
106   * which React Aria sets on it: `disabled`, `invalid`, `focused` (the input
107   * has focus), `open`, and `size` from `data-size`.
108   */
109  const ComboBoxRoot = tasty({
110    as: ComboBoxBase,
111    styles: {
112      $transition: '150ms',
113  
114      display: 'flex',
115      flow: 'column',
116      gap: '.75x',
117      width: '30x',
118  
119      Label: {
120        preset: 'caption / strong',
121        color: { '': '#text', disabled: '#text-disabled' },
122      },
123  
124      Field: {
125        display: 'flex',
126        flow: 'row',
127        alignItems: 'center',
128        gap: '.5x',
129        boxSizing: 'border-box',
130        height: { '': '5x', 'size=small': '4x' },
131        padding: {
132          '': '1.5x left, .5x right',
133          'size=small': '1.25x left, .5x right',
134        },
135        radius: { '': '1x', 'size=small': '1r' },
136        fill: { '': '#field', disabled: '#field-disabled' },
137        border: {
138          '': '1bw solid #border',
139          '@own(hovered)': '1bw solid #border-strong',
140          focused: '1bw solid #accent',
141          invalid: '1bw solid #danger',
142          disabled: '1bw solid #border',
143        },
144        outline: {
145          '': '2bw none #clear / 0',
146          focused: '2bw solid #focus / 0',
147          'invalid & focused': '2bw solid #danger-focus / 0',
148          disabled: '2bw none #clear / 0',
149        },
150        transition: {
151          '': 'border ease-out, outline ease-out',
152          '@media(prefers-reduced-motion: reduce)': 'none',
153        },
154      },
155  
156      Input: {
157        flexGrow: 1,
158        flexShrink: 1,
159        width: 'min 0',
160        margin: 0,
161        padding: 0,
162        border: 'none',
163        outline: 'none',
164        fill: '#clear',
165        preset: 'body',
166        color: { '': '#text', disabled: '#text-disabled' },
167  
168        Placeholder: {
169          $: '&::placeholder',
170          color: { '': '#text-soft', disabled: '#text-disabled' },
171          opacity: 1,
172        },
173      },
174  
175      Button: {
176        display: 'grid',
177        placeItems: 'center',
178        flexShrink: 0,
179        boxSizing: 'border-box',
180        width: { '': '4x', 'size=small': '3x' },
181        height: { '': '4x', 'size=small': '3x' },
182        margin: 0,
183        padding: 0,
184        border: 'none',
185        outline: 'none',
186        radius: { '': '1r', 'size=small': '.5x' },
187        fill: {
188          '': '#clear',
189          '@own(hovered)': '#hover',
190          '@own(pressed)': '#pressed',
191          disabled: '#clear',
192        },
193        cursor: 'default',
194        transition: {
195          '': 'fill ease-out',
196          '@media(prefers-reduced-motion: reduce)': 'none',
197        },
198      },
199  
200      Icon: {
201        display: 'block',
202        color: { '': '#text-soft', disabled: '#text-disabled' },
203        rotate: { '': '0deg', open: '180deg' },
204        transition: {
205          '': 'rotate ease-out',
206          '@media(prefers-reduced-motion: reduce)': 'none',
207        },
208      },
209  
210      Description: {
211        preset: 'caption',
212        color: '#text-soft',
213      },
214  
215      Error: {
216        preset: 'caption',
217        color: '#danger-text',
218      },
219    },
220  });
221  
222  /**
223   * The popover, rendered in a portal outside the root, so it has its own
224   * styles. Its states come from React Aria: `placement=top`, `entering`,
225   * `exiting`, and `size` from `data-size`.
226   */
227  const ComboBoxPopover = tasty({
228    as: Popover,
229    styles: {
230      '$enter-duration': '150ms',
231      '$exit-duration': '100ms',
232      '$slide-offset': { '': '-.5x', 'placement=top': '.5x' },
233  
234      display: 'flex',
235      flow: 'column',
236      boxSizing: 'border-box',
237      width: '$trigger-width',
238      padding: '.5x',
239      border: '1bw solid #border',
240      radius: { '': '1cr', 'size=small': '1x' },
241      fill: '#popover',
242      shadow: '0 1x 3x 0 #shadow',
243      outline: 'none',
244      overflow: 'hidden',
245      animation: {
246        '': 'none',
247        entering: 'combobox-popover-in $enter-duration ease-out',
248        exiting: 'combobox-popover-out $exit-duration ease-in forwards',
249        '@media(prefers-reduced-motion: reduce)': 'none',
250      },
251  
252      '@keyframes': {
253        'combobox-popover-in': {
254          from: { opacity: 0, translate: '0 $slide-offset' },
255          to: { opacity: 1, translate: '0 0' },
256        },
257        'combobox-popover-out': {
258          from: { opacity: 1, translate: '0 0' },
259          to: { opacity: 0, translate: '0 $slide-offset' },
260        },
261      },
262  
263      Listbox: {
264        display: 'flex',
265        flow: 'column',
266        height: 'min 0',
267        overflow: 'auto',
268        outline: 'none',
269      },
270    },
271  });
272  
273  /**
274   * One option. Its parts follow its own states, which React Aria sets on it:
275   * `focused`, `hovered`, `selected`, `disabled`, and `size` from `data-size`.
276   */
277  const ComboBoxOption = tasty({
278    as: ListBoxItem as (props: ListBoxItemProps<ComboBoxItem>) => ReactNode,
279    styles: {
280      display: 'flex',
281      flow: 'row',
282      alignItems: 'center',
283      gap: '1x',
284      flexShrink: 0,
285      boxSizing: 'border-box',
286      height: { '': '4x', 'size=small': '3.5x' },
287      padding: '1x left right',
288      radius: { '': '1r', 'size=small': '.5x' },
289      fill: { '': '#clear', 'focused | hovered': '#hover', disabled: '#clear' },
290      outline: 'none',
291      cursor: 'default',
292  
293      Check: {
294        display: 'block',
295        flexShrink: 0,
296        color: '#accent',
297        visibility: { '': 'hidden', selected: 'visible', disabled: 'hidden' },
298      },
299  
300      OptionLabel: {
301        flexGrow: 1,
302        width: 'min 0',
303        overflow: 'hidden',
304        textOverflow: 'ellipsis',
305        whiteSpace: 'nowrap',
306        preset: { '': 'body', selected: 'body / strong' },
307        color: { '': '#text', disabled: '#text-disabled' },
308      },
309    },
310  });
311  
312  /**
313   * A ComboBox built on React Aria Components, styled with Tasty.
314   *
315   * Every part carries a `data-part` attribute, and the root, the popover and
316   * the options a `data-size` attribute. Customize it with
317   * `tasty(ComboBox, { styles, popoverStyles, optionStyles, tokens })`.
318   */
319  export function ComboBox({
320    items,
321    label,
322    placeholder,
323    description,
324    errorMessage,
325    size = 'medium',
326    styles,
327    popoverStyles,
328    optionStyles,
329    tokens,
330    className,
331    style,
332    ...props
333  }: ComboBoxProps) {
334    return (
335      <ComboBoxRoot
336        {...props}
337        items={items}
338        ariaClassName={className}
339        ariaStyle={style}
340        // eslint-disable-next-line tasty/no-styles-prop -- passes through the styles of a tasty(ComboBox, …) wrapper
341        styles={styles}
342        tokens={tokens}
343        data-part="root"
344        data-size={size}
345      >
346        <Label data-part="label" data-element="Label">
347          {label}
348        </Label>
349        <Group data-part="field" data-element="Field">
350          <Input
351            data-part="input"
352            data-element="Input"
353            placeholder={placeholder}
354          />
355          <Button data-part="button" data-element="Button">
356            <ChevronIcon data-part="icon" data-element="Icon" />
357          </Button>
358        </Group>
359        {description && (
360          <Text
361            slot="description"
362            data-part="description"
363            data-element="Description"
364          >
365            {description}
366          </Text>
367        )}
368        {errorMessage && (
369          <FieldError data-part="error" data-element="Error">
370            {errorMessage}
371          </FieldError>
372        )}
373        <ComboBoxPopover
374          // eslint-disable-next-line tasty/no-styles-prop -- passes through the popoverStyles of a tasty(ComboBox, …) wrapper
375          styles={popoverStyles}
376          tokens={tokens}
377          data-part="popover"
378          data-size={size}
379          offset={4}
380          // eslint-disable-next-line tasty/consistent-token-usage -- React Aria's maxHeight prop (a number of pixels), not a Tasty style
381          maxHeight={280}
382        >
383          <ListBox data-part="listbox" data-element="Listbox">
384            {(item: ComboBoxItem) => (
385              <ComboBoxOption
386                id={item.id}
387                textValue={item.name}
388                // eslint-disable-next-line tasty/no-styles-prop -- passes through the optionStyles of a tasty(ComboBox, …) wrapper
389                styles={optionStyles}
390                tokens={tokens}
391                data-part="option"
392                data-size={size}
393              >
394                <CheckIcon data-part="check" data-element="Check" />
395                <span data-part="option-label" data-element="OptionLabel">
396                  {item.name}
397                </span>
398              </ComboBoxOption>
399            )}
400          </ListBox>
401        </ComboBoxPopover>
402      </ComboBoxRoot>
403    );
404  }
```

### `src/tasty-setup.ts` (changed)

```ts
 1  // The app's Tasty config. `src/main.tsx` imports it before anything renders,
 2  // and Tasty's tools load it through `setup` in `tasty.config.ts`.
 3  import { configure } from '@tenphi/tasty';
 4  
 5  import { colorTokens } from './tokens.tasty.ts';
 6  
 7  configure({
 8    states: {
 9      '@dark': '@media(prefers-color-scheme: dark)',
10      '@high-contrast': '@media(prefers-contrast: more)',
11    },
12    tokens: colorTokens,
13    presets: {
14      // Body text: inputs and option labels.
15      body: {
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
29  });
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
11    states: ['@dark', '@high-contrast'],
12    presets: ['body', 'caption'],
13  } satisfies TastyExtensionConfig & TastyValidationConfig;
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -10,7 +10,13 @@
   Popover,
   Text,
 } from 'react-aria-components';
-import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
+import type {
+  ComboBoxProps as AriaComboBoxProps,
+  ListBoxItemProps,
+} from 'react-aria-components';
+import type { CSSProperties, ReactNode } from 'react';
+import { tasty } from '@tenphi/tasty';
+import type { Styles, Tokens } from '@tenphi/tasty';
 
 import { CheckIcon, ChevronIcon } from './icons';
 
@@ -29,13 +35,286 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /**
+   * Styles of the root and of the parts inside it: `Label`, `Field`, `Input`
+   * (and `Input.Placeholder`), `Button`, `Icon`, `Description`, `Error`.
+   */
+  styles?: Styles;
+  /** Styles of the popover (its root) and of the list inside it: `Listbox`. */
+  popoverStyles?: Styles;
+  /** Styles of each option (its root) and of its parts: `Check`, `OptionLabel`. */
+  optionStyles?: Styles;
+  /** Token values (such as `#field` or `#accent`) for this ComboBox only. */
+  tokens?: Tokens;
+}
+
+type AriaRootProps = AriaComboBoxProps<ComboBoxItem>;
+
+interface ComboBoxBaseProps extends Omit<AriaRootProps, 'className' | 'style'> {
+  /** Set by Tasty: from `isDisabled`. */
+  disabled?: boolean;
+  /** Set by Tasty: its class names. */
+  className?: string;
+  /** Set by Tasty: its `tokens`. */
+  style?: CSSProperties;
+  /** The ComboBox's own `className` prop. */
+  ariaClassName?: AriaRootProps['className'];
+  /** The ComboBox's own `style` prop. */
+  ariaStyle?: AriaRootProps['style'];
+}
+
+/**
+ * React Aria's ComboBox as the root element. Tasty turns `isDisabled` into
+ * `disabled` (to set `data-disabled`), so hand it back to React Aria, and
+ * merge Tasty's class names and token styles with the ComboBox's own
+ * `className` and `style`, which React Aria also accepts as functions.
+ */
+function ComboBoxBase({
+  disabled,
+  className,
+  style,
+  ariaClassName,
+  ariaStyle,
+  ...props
+}: ComboBoxBaseProps) {
+  return (
+    <AriaComboBox
+      {...props}
+      isDisabled={disabled}
+      className={
+        typeof ariaClassName === 'function'
+          ? (values) => joinClassNames(className, ariaClassName(values)) ?? ''
+          : joinClassNames(className, ariaClassName)
+      }
+      style={
+        typeof ariaStyle === 'function'
+          ? (values) => ({ ...style, ...ariaStyle(values) })
+          : style || ariaStyle
+            ? { ...style, ...ariaStyle }
+            : undefined
+      }
+    />
+  );
 }
 
+function joinClassNames(...names: (string | undefined)[]) {
+  return names.filter(Boolean).join(' ') || undefined;
+}
+
+/**
+ * The root and the parts inside it. Sub-elements follow the root's states,
+ * which React Aria sets on it: `disabled`, `invalid`, `focused` (the input
+ * has focus), `open`, and `size` from `data-size`.
+ */
+const ComboBoxRoot = tasty({
+  as: ComboBoxBase,
+  styles: {
+    $transition: '150ms',
+
+    display: 'flex',
+    flow: 'column',
+    gap: '.75x',
+    width: '30x',
+
+    Label: {
+      preset: 'caption / strong',
+      color: { '': '#text', disabled: '#text-disabled' },
+    },
+
+    Field: {
+      display: 'flex',
+      flow: 'row',
+      alignItems: 'center',
+      gap: '.5x',
+      boxSizing: 'border-box',
+      height: { '': '5x', 'size=small': '4x' },
+      padding: {
+        '': '1.5x left, .5x right',
+        'size=small': '1.25x left, .5x right',
+      },
+      radius: { '': '1x', 'size=small': '1r' },
+      fill: { '': '#field', disabled: '#field-disabled' },
+      border: {
+        '': '1bw solid #border',
+        '@own(hovered)': '1bw solid #border-strong',
+        focused: '1bw solid #accent',
+        invalid: '1bw solid #danger',
+        disabled: '1bw solid #border',
+      },
+      outline: {
+        '': '2bw none #clear / 0',
+        focused: '2bw solid #focus / 0',
+        'invalid & focused': '2bw solid #danger-focus / 0',
+        disabled: '2bw none #clear / 0',
+      },
+      transition: {
+        '': 'border ease-out, outline ease-out',
+        '@media(prefers-reduced-motion: reduce)': 'none',
+      },
+    },
+
+    Input: {
+      flexGrow: 1,
+      flexShrink: 1,
+      width: 'min 0',
+      margin: 0,
+      padding: 0,
+      border: 'none',
+      outline: 'none',
+      fill: '#clear',
+      preset: 'body',
+      color: { '': '#text', disabled: '#text-disabled' },
+
+      Placeholder: {
+        $: '&::placeholder',
+        color: { '': '#text-soft', disabled: '#text-disabled' },
+        opacity: 1,
+      },
+    },
+
+    Button: {
+      display: 'grid',
+      placeItems: 'center',
+      flexShrink: 0,
+      boxSizing: 'border-box',
+      width: { '': '4x', 'size=small': '3x' },
+      height: { '': '4x', 'size=small': '3x' },
+      margin: 0,
+      padding: 0,
+      border: 'none',
+      outline: 'none',
+      radius: { '': '1r', 'size=small': '.5x' },
+      fill: {
+        '': '#clear',
+        '@own(hovered)': '#hover',
+        '@own(pressed)': '#pressed',
+        disabled: '#clear',
+      },
+      cursor: 'default',
+      transition: {
+        '': 'fill ease-out',
+        '@media(prefers-reduced-motion: reduce)': 'none',
+      },
+    },
+
+    Icon: {
+      display: 'block',
+      color: { '': '#text-soft', disabled: '#text-disabled' },
+      rotate: { '': '0deg', open: '180deg' },
+      transition: {
+        '': 'rotate ease-out',
+        '@media(prefers-reduced-motion: reduce)': 'none',
+      },
+    },
+
+    Description: {
+      preset: 'caption',
+      color: '#text-soft',
+    },
+
+    Error: {
+      preset: 'caption',
+      color: '#danger-text',
+    },
+  },
+});
+
+/**
+ * The popover, rendered in a portal outside the root, so it has its own
+ * styles. Its states come from React Aria: `placement=top`, `entering`,
+ * `exiting`, and `size` from `data-size`.
+ */
+const ComboBoxPopover = tasty({
+  as: Popover,
+  styles: {
+    '$enter-duration': '150ms',
+    '$exit-duration': '100ms',
+    '$slide-offset': { '': '-.5x', 'placement=top': '.5x' },
+
+    display: 'flex',
+    flow: 'column',
+    boxSizing: 'border-box',
+    width: '$trigger-width',
+    padding: '.5x',
+    border: '1bw solid #border',
+    radius: { '': '1cr', 'size=small': '1x' },
+    fill: '#popover',
+    shadow: '0 1x 3x 0 #shadow',
+    outline: 'none',
+    overflow: 'hidden',
+    animation: {
+      '': 'none',
+      entering: 'combobox-popover-in $enter-duration ease-out',
+      exiting: 'combobox-popover-out $exit-duration ease-in forwards',
+      '@media(prefers-reduced-motion: reduce)': 'none',
+    },
+
+    '@keyframes': {
+      'combobox-popover-in': {
+        from: { opacity: 0, translate: '0 $slide-offset' },
+        to: { opacity: 1, translate: '0 0' },
+      },
+      'combobox-popover-out': {
+        from: { opacity: 1, translate: '0 0' },
+        to: { opacity: 0, translate: '0 $slide-offset' },
+      },
+    },
+
+    Listbox: {
+      display: 'flex',
+      flow: 'column',
+      height: 'min 0',
+      overflow: 'auto',
+      outline: 'none',
+    },
+  },
+});
+
+/**
+ * One option. Its parts follow its own states, which React Aria sets on it:
+ * `focused`, `hovered`, `selected`, `disabled`, and `size` from `data-size`.
+ */
+const ComboBoxOption = tasty({
+  as: ListBoxItem as (props: ListBoxItemProps<ComboBoxItem>) => ReactNode,
+  styles: {
+    display: 'flex',
+    flow: 'row',
+    alignItems: 'center',
+    gap: '1x',
+    flexShrink: 0,
+    boxSizing: 'border-box',
+    height: { '': '4x', 'size=small': '3.5x' },
+    padding: '1x left right',
+    radius: { '': '1r', 'size=small': '.5x' },
+    fill: { '': '#clear', 'focused | hovered': '#hover', disabled: '#clear' },
+    outline: 'none',
+    cursor: 'default',
+
+    Check: {
+      display: 'block',
+      flexShrink: 0,
+      color: '#accent',
+      visibility: { '': 'hidden', selected: 'visible', disabled: 'hidden' },
+    },
+
+    OptionLabel: {
+      flexGrow: 1,
+      width: 'min 0',
+      overflow: 'hidden',
+      textOverflow: 'ellipsis',
+      whiteSpace: 'nowrap',
+      preset: { '': 'body', selected: 'body / strong' },
+      color: { '': '#text', disabled: '#text-disabled' },
+    },
+  },
+});
+
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Tasty.
  *
- * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * Every part carries a `data-part` attribute, and the root, the popover and
+ * the options a `data-size` attribute. Customize it with
+ * `tasty(ComboBox, { styles, popoverStyles, optionStyles, tokens })`.
  */
 export function ComboBox({
   items,
@@ -44,35 +323,82 @@
   description,
   errorMessage,
   size = 'medium',
+  styles,
+  popoverStyles,
+  optionStyles,
+  tokens,
+  className,
+  style,
   ...props
 }: ComboBoxProps) {
   return (
-    <AriaComboBox {...props} items={items} data-part="root" data-size={size}>
-      <Label data-part="label">{label}</Label>
-      <Group data-part="field">
-        <Input data-part="input" placeholder={placeholder} />
-        <Button data-part="button">
-          <ChevronIcon data-part="icon" />
+    <ComboBoxRoot
+      {...props}
+      items={items}
+      ariaClassName={className}
+      ariaStyle={style}
+      // eslint-disable-next-line tasty/no-styles-prop -- passes through the styles of a tasty(ComboBox, …) wrapper
+      styles={styles}
+      tokens={tokens}
+      data-part="root"
+      data-size={size}
+    >
+      <Label data-part="label" data-element="Label">
+        {label}
+      </Label>
+      <Group data-part="field" data-element="Field">
+        <Input
+          data-part="input"
+          data-element="Input"
+          placeholder={placeholder}
+        />
+        <Button data-part="button" data-element="Button">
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
+      <ComboBoxPopover
+        // eslint-disable-next-line tasty/no-styles-prop -- passes through the popoverStyles of a tasty(ComboBox, …) wrapper
+        styles={popoverStyles}
+        tokens={tokens}
+        data-part="popover"
+        data-size={size}
+        offset={4}
+        // eslint-disable-next-line tasty/consistent-token-usage -- React Aria's maxHeight prop (a number of pixels), not a Tasty style
+        maxHeight={280}
+      >
+        <ListBox data-part="listbox" data-element="Listbox">
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
-            </ListBoxItem>
+            <ComboBoxOption
+              id={item.id}
+              textValue={item.name}
+              // eslint-disable-next-line tasty/no-styles-prop -- passes through the optionStyles of a tasty(ComboBox, …) wrapper
+              styles={optionStyles}
+              tokens={tokens}
+              data-part="option"
+              data-size={size}
+            >
+              <CheckIcon data-part="check" data-element="Check" />
+              <span data-part="option-label" data-element="OptionLabel">
+                {item.name}
+              </span>
+            </ComboBoxOption>
           )}
         </ListBox>
-      </Popover>
-    </AriaComboBox>
+      </ComboBoxPopover>
+    </ComboBoxRoot>
   );
 }
```

```diff
--- a/src/tasty-setup.ts
+++ b/src/tasty-setup.ts
@@ -10,4 +10,20 @@
     '@high-contrast': '@media(prefers-contrast: more)',
   },
   tokens: colorTokens,
+  presets: {
+    // Body text: inputs and option labels.
+    body: {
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
 });
```

```diff
--- a/tasty.config.ts
+++ b/tasty.config.ts
@@ -9,4 +9,5 @@
   setup: './src/tasty-setup.ts',
   tokens: Object.keys(colorTokens),
   states: ['@dark', '@high-contrast'],
+  presets: ['body', 'caption'],
 } satisfies TastyExtensionConfig & TastyValidationConfig;
```
