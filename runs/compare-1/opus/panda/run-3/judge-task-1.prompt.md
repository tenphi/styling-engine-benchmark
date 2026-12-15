# Customization review: Panda CSS

A coding agent styled an unstyled React Aria ComboBox with Panda CSS (Task 1 of the benchmark). Decide whether the result passes each of the six customization flags below.

## What the task asked

- Make the ComboBox customizable through Panda CSS's own mechanism. Without editing `src/ComboBox.tsx`, a user of the component must be able to change the styles of the root and of every part in the spec's table, including the styles of one state (for example the field's border while it is hovered), and the values of the color tokens for one ComboBox. Don't add props that switch a look on or off, such as `isRounded` or `isBordered`.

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
The ComboBox is styled to match `SPEC.md`. `pnpm build`, `pnpm typecheck` and `pnpm screenshot` pass, and `pnpm lint` reports no warnings.

I checked it in a real browser: sizes, spacing and corner radii for both sizes, every field state and combination (including hovered-invalid and disabled-invalid), the button and option states, the popover sitting 4px below the field or flipping above it, the 280px scrolling list, and the chevron rotating when open. Reduced motion I set up but did not test in a browser.

## How it's built

- **`src/ComboBox.recipe.ts`** is a Panda config slot recipe, `comboBox`. Its slots are the spec's parts (`option-label` is the `optionLabel` slot), and `size` is its variant. It is registered in `panda.config.ts`, together with the popover's open and close keyframes.
- **State order:** Panda orders selectors of equal weight alphabetically, not by where you write them. So each state selector excludes the stronger states (disabled, then invalid, then focused, then hovered). That way the stronger state wins no matter what order the CSS comes out in.
- **The popover renders inside the root** rather than at the end of the page, so color tokens set on one ComboBox also reach its list. This uses React Aria's `UNSTABLE_portalContainer`, which React Aria marks as deprecated. One trade-off: a parent with `overflow: hidden` would now clip the list.
- **Input text styles also sit on the field.** `src/gallery.css` sets `font: inherit; color: inherit` on inputs outside any Panda layer, and that overrides any Panda style set on the input directly. The input now inherits its font and color from the field.

## How a user customizes the ComboBox

No change to `src/ComboBox.tsx` is needed:

- **One ComboBox:** pass classes made with `css()` to `className` (the root) and to `classNames` (one key per slot). These land in Panda's `utilities` layer, which always beats the recipe's `recipes` layer, so they override any state:
  ```tsx
  <ComboBox
    className={css({ width: 'full', '--colors-accent': '{colors.brand}' })}
    classNames={{
      field: css({ '&[data-hovered]': { borderColor: 'brand' } }),
      option: css({ '&[data-focused]': { bg: 'brand-soft' } }),
    }}
  />
  ```
  Setting `--colors-<token>` on the root changes that token for this ComboBox only, popover included.
- **Every ComboBox:** extend the recipe in the app's Panda config with `theme.extend.slotRecipes.comboBox`, to change base or state styles or to add variants.

I tested the one-ComboBox case by temporarily editing `CustomizedDemo.tsx`, then restored it. The token override coloured the popover's checkmark and focused option, and the hover border override applied. `App.tsx`, `CustomizedDemo.tsx` and the other protected files are unchanged.
````

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `panda.config.ts` (changed)

```ts
 1  import { defineConfig } from '@pandacss/dev';
 2  
 3  import { comboBoxKeyframes, comboBoxRecipe } from './src/ComboBox.recipe';
 4  import { colors, conditions } from './tokens';
 5  
 6  export default defineConfig({
 7    presets: ['@pandacss/preset-base', '@pandacss/preset-panda'],
 8    // Whether to use css reset
 9    preflight: true,
10  
11    // Where to look for your css declarations
12    include: ['./src/**/*.{js,jsx,ts,tsx}'],
13  
14    // Files to exclude
15    exclude: [],
16  
17    // Generates JSX utilities with options of React, Preact, Solid, Vue
18    jsxFramework: 'react',
19  
20    // The output directory for your css system
21    outdir: 'styled-system',
22  
23    conditions: {
24      extend: conditions,
25    },
26  
27    theme: {
28      extend: {
29        semanticTokens: { colors },
30        keyframes: comboBoxKeyframes,
31        slotRecipes: { comboBox: comboBoxRecipe },
32      },
33    },
34  });
```

### `src/ComboBox.recipe.ts` (added)

```ts
  1  import { defineKeyframes, defineSlotRecipe } from '@pandacss/dev';
  2  
  3  /**
  4   * The popover's opening and closing animations. `--combo-box-slide` is the
  5   * offset it slides from: 4px above the list, or 4px below when the list opens
  6   * above the field.
  7   */
  8  export const comboBoxKeyframes = defineKeyframes({
  9    comboBoxPopoverIn: {
 10      from: { opacity: '0', transform: 'translateY(var(--combo-box-slide))' },
 11      to: { opacity: '1', transform: 'translateY(0)' },
 12    },
 13    comboBoxPopoverOut: {
 14      from: { opacity: '1', transform: 'translateY(0)' },
 15      to: { opacity: '0', transform: 'translateY(var(--combo-box-slide))' },
 16    },
 17  });
 18  
 19  const disabledRoot = '[data-part=root][data-disabled] &';
 20  
 21  /**
 22   * The ComboBox slot recipe. One slot per `data-part` of `SPEC.md`
 23   * (`option-label` is the `optionLabel` slot).
 24   *
 25   * State selectors exclude each other, so the strongest state wins whatever
 26   * order the CSS is in: disabled, then invalid, then focused, then hovered.
 27   */
 28  export const comboBoxRecipe = defineSlotRecipe({
 29    className: 'comboBox',
 30    description: 'A ComboBox built on React Aria Components',
 31    jsx: ['ComboBox'],
 32    slots: [
 33      'root',
 34      'label',
 35      'field',
 36      'input',
 37      'button',
 38      'icon',
 39      'description',
 40      'error',
 41      'popover',
 42      'listbox',
 43      'option',
 44      'check',
 45      'optionLabel',
 46    ],
 47    base: {
 48      root: {
 49        display: 'flex',
 50        flexDirection: 'column',
 51        gap: '1.5',
 52        width: '60',
 53      },
 54      label: {
 55        fontSize: 'xs',
 56        lineHeight: '16px',
 57        fontWeight: 'semibold',
 58        color: 'text',
 59        [disabledRoot]: { color: 'text-disabled' },
 60      },
 61      field: {
 62        // The input inherits its text styles too, for pages whose reset sets
 63        // `font: inherit` and `color: inherit` on inputs outside any layer.
 64        fontSize: 'sm',
 65        lineHeight: '20px',
 66        fontWeight: 'normal',
 67        color: 'text',
 68        display: 'flex',
 69        alignItems: 'center',
 70        gap: '1',
 71        paddingInlineEnd: '1',
 72        borderWidth: '1px',
 73        borderStyle: 'solid',
 74        borderColor: 'border',
 75        bg: 'field',
 76        outlineWidth: '2px',
 77        outlineStyle: 'none',
 78        outlineColor: 'focus',
 79        outlineOffset: '0',
 80        transitionProperty: 'border-color, outline-color',
 81        transitionDuration: 'fast',
 82        transitionTimingFunction: 'ease-out',
 83        _motionReduce: { transitionProperty: 'none' },
 84        '&[data-hovered]:not([data-focus-within], [data-invalid], [data-disabled])':
 85          { borderColor: 'border-strong' },
 86        '&[data-focus-within]:not([data-invalid], [data-disabled])': {
 87          borderColor: 'accent',
 88          outlineStyle: 'solid',
 89        },
 90        '&[data-invalid]:not([data-disabled])': {
 91          borderColor: 'danger',
 92          outlineColor: 'danger-focus',
 93        },
 94        '&[data-invalid][data-focus-within]:not([data-disabled])': {
 95          outlineStyle: 'solid',
 96        },
 97        '&[data-disabled]': { bg: 'field-disabled', color: 'text-disabled' },
 98      },
 99      input: {
100        flex: '1',
101        minWidth: '0',
102        alignSelf: 'stretch',
103        padding: '0',
104        borderWidth: '0',
105        bg: 'transparent',
106        outline: 'none',
107        fontSize: 'sm',
108        lineHeight: '20px',
109        fontWeight: 'normal',
110        color: 'text',
111        _placeholder: { color: 'text-soft' },
112        '&[data-disabled]': {
113          color: 'text-disabled',
114          _placeholder: { color: 'text-disabled' },
115        },
116      },
117      button: {
118        display: 'flex',
119        alignItems: 'center',
120        justifyContent: 'center',
121        flexShrink: '0',
122        padding: '0',
123        borderWidth: '0',
124        bg: 'transparent',
125        cursor: 'default',
126        outline: 'none',
127        transitionProperty: 'background-color',
128        transitionDuration: 'fast',
129        transitionTimingFunction: 'ease-out',
130        _motionReduce: { transitionProperty: 'none' },
131        '&[data-hovered]:not([data-pressed], [data-disabled])': { bg: 'hover' },
132        '&[data-pressed]:not([data-disabled])': { bg: 'pressed' },
133      },
134      icon: {
135        flexShrink: '0',
136        color: 'text-soft',
137        transitionProperty: 'transform',
138        transitionDuration: 'fast',
139        transitionTimingFunction: 'ease-out',
140        _motionReduce: { transitionProperty: 'none' },
141        '[data-part=root][data-open] &': { transform: 'rotate(180deg)' },
142        [disabledRoot]: { color: 'text-disabled' },
143      },
144      description: {
145        fontSize: 'xs',
146        lineHeight: '16px',
147        fontWeight: 'normal',
148        color: 'text-soft',
149      },
150      error: {
151        fontSize: 'xs',
152        lineHeight: '16px',
153        fontWeight: 'normal',
154        color: 'danger-text',
155      },
156      popover: {
157        '--combo-box-slide': '-4px',
158        display: 'flex',
159        flexDirection: 'column',
160        width: 'var(--trigger-width)',
161        padding: '1',
162        borderWidth: '1px',
163        borderStyle: 'solid',
164        borderColor: 'border',
165        bg: 'popover',
166        boxShadow: '0 8px 24px 0 {colors.shadow}',
167        outline: 'none',
168        '&[data-placement=top]': { '--combo-box-slide': '4px' },
169        '&[data-entering]': {
170          animationName: 'comboBoxPopoverIn',
171          animationDuration: 'fast',
172          animationTimingFunction: 'ease-out',
173        },
174        '&[data-exiting]': {
175          animationName: 'comboBoxPopoverOut',
176          animationDuration: 'faster',
177          animationTimingFunction: 'ease-in',
178          animationFillMode: 'forwards',
179        },
180        _motionReduce: { animationName: 'none' },
181      },
182      listbox: {
183        display: 'flex',
184        flexDirection: 'column',
185        flex: '1',
186        minHeight: '0',
187        overflowY: 'auto',
188        outline: 'none',
189      },
190      option: {
191        display: 'flex',
192        alignItems: 'center',
193        gap: '2',
194        flexShrink: '0',
195        paddingInlineStart: '2',
196        paddingInlineEnd: '2',
197        color: 'text',
198        cursor: 'default',
199        outline: 'none',
200        '&:is([data-focused], [data-hovered]):not([data-disabled])': {
201          bg: 'hover',
202        },
203        '&[data-disabled]': { color: 'text-disabled' },
204      },
205      check: {
206        flexShrink: '0',
207        color: 'accent',
208        visibility: 'hidden',
209        '[data-part=option][data-selected]:not([data-disabled]) &': {
210          visibility: 'visible',
211        },
212      },
213      optionLabel: {
214        flex: '1',
215        minWidth: '0',
216        overflow: 'hidden',
217        textOverflow: 'ellipsis',
218        whiteSpace: 'nowrap',
219        fontSize: 'sm',
220        lineHeight: '20px',
221        fontWeight: 'normal',
222        '[data-part=option][data-selected] &': { fontWeight: 'semibold' },
223      },
224    },
225    variants: {
226      size: {
227        medium: {
228          field: { height: '10', borderRadius: 'lg', paddingInlineStart: '3' },
229          button: { width: '8', height: '8', borderRadius: 'md' },
230          popover: { borderRadius: '10px' },
231          option: { height: '8', borderRadius: 'md' },
232        },
233        small: {
234          field: { height: '8', borderRadius: 'md', paddingInlineStart: '2.5' },
235          button: { width: '6', height: '6', borderRadius: 'sm' },
236          popover: { borderRadius: 'lg' },
237          option: { height: '7', borderRadius: 'sm' },
238        },
239      },
240    },
241    defaultVariants: { size: 'medium' },
242    // `size` reaches the recipe as a runtime prop, so emit every size.
243    staticCss: [{ size: ['*'] }],
244  });
```

### `src/ComboBox.tsx` (changed)

````tsx
  1  import { useState } from 'react';
  2  import {
  3    Button,
  4    ComboBox as AriaComboBox,
  5    FieldError,
  6    Group,
  7    Input,
  8    Label,
  9    ListBox,
 10    ListBoxItem,
 11    Popover,
 12    Text,
 13  } from 'react-aria-components';
 14  import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 15  
 16  import { cx } from '../styled-system/css';
 17  import { comboBox } from '../styled-system/recipes';
 18  import type { ComboBoxSlot } from '../styled-system/recipes';
 19  import { CheckIcon, ChevronIcon } from './icons';
 20  
 21  export interface ComboBoxItem {
 22    id: string;
 23    name: string;
 24  }
 25  
 26  /**
 27   * Extra class names, one per slot of the `comboBox` slot recipe. Pass classes
 28   * from Panda's `css()`: they sit in the `utilities` layer, which wins over the
 29   * recipe's `recipes` layer, so they override the recipe in every state.
 30   *
 31   * ```tsx
 32   * <ComboBox
 33   *   className={css({ width: 'full', '--colors-accent': '{colors.brand}' })}
 34   *   classNames={{ field: css({ '&[data-hovered]': { borderColor: 'brand' } }) }}
 35   * />
 36   * ```
 37   */
 38  export type ComboBoxClassNames = Partial<Record<ComboBoxSlot, string>>;
 39  
 40  export interface ComboBoxProps extends Omit<
 41    AriaComboBoxProps<ComboBoxItem>,
 42    'children' | 'items'
 43  > {
 44    items: ComboBoxItem[];
 45    label: string;
 46    placeholder?: string;
 47    description?: string;
 48    errorMessage?: string;
 49    size?: 'small' | 'medium';
 50    /** Class names for the slots. The root also takes `className`. */
 51    classNames?: ComboBoxClassNames;
 52  }
 53  
 54  /**
 55   * A ComboBox built on React Aria Components, styled with Panda CSS.
 56   *
 57   * Every part carries a `data-part` attribute, and the root and the popover a
 58   * `data-size` attribute. Keep the `data-part` attributes on the same elements.
 59   */
 60  export function ComboBox({
 61    items,
 62    label,
 63    placeholder,
 64    description,
 65    errorMessage,
 66    size = 'medium',
 67    className,
 68    classNames,
 69    ...props
 70  }: ComboBoxProps) {
 71    // The popover renders inside the root, so color tokens set on the root reach
 72    // the list too.
 73    const [root, setRoot] = useState<HTMLDivElement | null>(null);
 74    const styles = comboBox({ size });
 75  
 76    return (
 77      <AriaComboBox
 78        {...props}
 79        ref={setRoot}
 80        items={items}
 81        data-part="root"
 82        data-size={size}
 83        className={(renderProps) =>
 84          cx(
 85            styles.root,
 86            classNames?.root,
 87            typeof className === 'function' ? className(renderProps) : className,
 88          )
 89        }
 90      >
 91        <Label data-part="label" className={cx(styles.label, classNames?.label)}>
 92          {label}
 93        </Label>
 94        <Group data-part="field" className={cx(styles.field, classNames?.field)}>
 95          <Input
 96            data-part="input"
 97            placeholder={placeholder}
 98            className={cx(styles.input, classNames?.input)}
 99          />
100          <Button
101            data-part="button"
102            className={cx(styles.button, classNames?.button)}
103          >
104            <ChevronIcon
105              data-part="icon"
106              className={cx(styles.icon, classNames?.icon)}
107            />
108          </Button>
109        </Group>
110        {description && (
111          <Text
112            slot="description"
113            data-part="description"
114            className={cx(styles.description, classNames?.description)}
115          >
116            {description}
117          </Text>
118        )}
119        {errorMessage && (
120          <FieldError
121            data-part="error"
122            className={cx(styles.error, classNames?.error)}
123          >
124            {errorMessage}
125          </FieldError>
126        )}
127        <Popover
128          data-part="popover"
129          data-size={size}
130          offset={4}
131          maxHeight={280}
132          UNSTABLE_portalContainer={root ?? undefined}
133          className={cx(styles.popover, classNames?.popover)}
134        >
135          <ListBox
136            data-part="listbox"
137            className={cx(styles.listbox, classNames?.listbox)}
138          >
139            {(item: ComboBoxItem) => (
140              <ListBoxItem
141                id={item.id}
142                textValue={item.name}
143                data-part="option"
144                className={cx(styles.option, classNames?.option)}
145              >
146                <CheckIcon
147                  data-part="check"
148                  className={cx(styles.check, classNames?.check)}
149                />
150                <span
151                  data-part="option-label"
152                  className={cx(styles.optionLabel, classNames?.optionLabel)}
153                >
154                  {item.name}
155                </span>
156              </ListBoxItem>
157            )}
158          </ListBox>
159        </Popover>
160      </AriaComboBox>
161    );
162  }
````

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/panda.config.ts
+++ b/panda.config.ts
@@ -1,5 +1,6 @@
 import { defineConfig } from '@pandacss/dev';
 
+import { comboBoxKeyframes, comboBoxRecipe } from './src/ComboBox.recipe';
 import { colors, conditions } from './tokens';
 
 export default defineConfig({
@@ -26,6 +27,8 @@
   theme: {
     extend: {
       semanticTokens: { colors },
+      keyframes: comboBoxKeyframes,
+      slotRecipes: { comboBox: comboBoxRecipe },
     },
   },
 });
```

```diff
--- /dev/null
+++ b/src/ComboBox.recipe.ts
@@ -0,0 +1,244 @@
+import { defineKeyframes, defineSlotRecipe } from '@pandacss/dev';
+
+/**
+ * The popover's opening and closing animations. `--combo-box-slide` is the
+ * offset it slides from: 4px above the list, or 4px below when the list opens
+ * above the field.
+ */
+export const comboBoxKeyframes = defineKeyframes({
+  comboBoxPopoverIn: {
+    from: { opacity: '0', transform: 'translateY(var(--combo-box-slide))' },
+    to: { opacity: '1', transform: 'translateY(0)' },
+  },
+  comboBoxPopoverOut: {
+    from: { opacity: '1', transform: 'translateY(0)' },
+    to: { opacity: '0', transform: 'translateY(var(--combo-box-slide))' },
+  },
+});
+
+const disabledRoot = '[data-part=root][data-disabled] &';
+
+/**
+ * The ComboBox slot recipe. One slot per `data-part` of `SPEC.md`
+ * (`option-label` is the `optionLabel` slot).
+ *
+ * State selectors exclude each other, so the strongest state wins whatever
+ * order the CSS is in: disabled, then invalid, then focused, then hovered.
+ */
+export const comboBoxRecipe = defineSlotRecipe({
+  className: 'comboBox',
+  description: 'A ComboBox built on React Aria Components',
+  jsx: ['ComboBox'],
+  slots: [
+    'root',
+    'label',
+    'field',
+    'input',
+    'button',
+    'icon',
+    'description',
+    'error',
+    'popover',
+    'listbox',
+    'option',
+    'check',
+    'optionLabel',
+  ],
+  base: {
+    root: {
+      display: 'flex',
+      flexDirection: 'column',
+      gap: '1.5',
+      width: '60',
+    },
+    label: {
+      fontSize: 'xs',
+      lineHeight: '16px',
+      fontWeight: 'semibold',
+      color: 'text',
+      [disabledRoot]: { color: 'text-disabled' },
+    },
+    field: {
+      // The input inherits its text styles too, for pages whose reset sets
+      // `font: inherit` and `color: inherit` on inputs outside any layer.
+      fontSize: 'sm',
+      lineHeight: '20px',
+      fontWeight: 'normal',
+      color: 'text',
+      display: 'flex',
+      alignItems: 'center',
+      gap: '1',
+      paddingInlineEnd: '1',
+      borderWidth: '1px',
+      borderStyle: 'solid',
+      borderColor: 'border',
+      bg: 'field',
+      outlineWidth: '2px',
+      outlineStyle: 'none',
+      outlineColor: 'focus',
+      outlineOffset: '0',
+      transitionProperty: 'border-color, outline-color',
+      transitionDuration: 'fast',
+      transitionTimingFunction: 'ease-out',
+      _motionReduce: { transitionProperty: 'none' },
+      '&[data-hovered]:not([data-focus-within], [data-invalid], [data-disabled])':
+        { borderColor: 'border-strong' },
+      '&[data-focus-within]:not([data-invalid], [data-disabled])': {
+        borderColor: 'accent',
+        outlineStyle: 'solid',
+      },
+      '&[data-invalid]:not([data-disabled])': {
+        borderColor: 'danger',
+        outlineColor: 'danger-focus',
+      },
+      '&[data-invalid][data-focus-within]:not([data-disabled])': {
+        outlineStyle: 'solid',
+      },
+      '&[data-disabled]': { bg: 'field-disabled', color: 'text-disabled' },
+    },
+    input: {
+      flex: '1',
+      minWidth: '0',
+      alignSelf: 'stretch',
+      padding: '0',
+      borderWidth: '0',
+      bg: 'transparent',
+      outline: 'none',
+      fontSize: 'sm',
+      lineHeight: '20px',
+      fontWeight: 'normal',
+      color: 'text',
+      _placeholder: { color: 'text-soft' },
+      '&[data-disabled]': {
+        color: 'text-disabled',
+        _placeholder: { color: 'text-disabled' },
+      },
+    },
+    button: {
+      display: 'flex',
+      alignItems: 'center',
+      justifyContent: 'center',
+      flexShrink: '0',
+      padding: '0',
+      borderWidth: '0',
+      bg: 'transparent',
+      cursor: 'default',
+      outline: 'none',
+      transitionProperty: 'background-color',
+      transitionDuration: 'fast',
+      transitionTimingFunction: 'ease-out',
+      _motionReduce: { transitionProperty: 'none' },
+      '&[data-hovered]:not([data-pressed], [data-disabled])': { bg: 'hover' },
+      '&[data-pressed]:not([data-disabled])': { bg: 'pressed' },
+    },
+    icon: {
+      flexShrink: '0',
+      color: 'text-soft',
+      transitionProperty: 'transform',
+      transitionDuration: 'fast',
+      transitionTimingFunction: 'ease-out',
+      _motionReduce: { transitionProperty: 'none' },
+      '[data-part=root][data-open] &': { transform: 'rotate(180deg)' },
+      [disabledRoot]: { color: 'text-disabled' },
+    },
+    description: {
+      fontSize: 'xs',
+      lineHeight: '16px',
+      fontWeight: 'normal',
+      color: 'text-soft',
+    },
+    error: {
+      fontSize: 'xs',
+      lineHeight: '16px',
+      fontWeight: 'normal',
+      color: 'danger-text',
+    },
+    popover: {
+      '--combo-box-slide': '-4px',
+      display: 'flex',
+      flexDirection: 'column',
+      width: 'var(--trigger-width)',
+      padding: '1',
+      borderWidth: '1px',
+      borderStyle: 'solid',
+      borderColor: 'border',
+      bg: 'popover',
+      boxShadow: '0 8px 24px 0 {colors.shadow}',
+      outline: 'none',
+      '&[data-placement=top]': { '--combo-box-slide': '4px' },
+      '&[data-entering]': {
+        animationName: 'comboBoxPopoverIn',
+        animationDuration: 'fast',
+        animationTimingFunction: 'ease-out',
+      },
+      '&[data-exiting]': {
+        animationName: 'comboBoxPopoverOut',
+        animationDuration: 'faster',
+        animationTimingFunction: 'ease-in',
+        animationFillMode: 'forwards',
+      },
+      _motionReduce: { animationName: 'none' },
+    },
+    listbox: {
+      display: 'flex',
+      flexDirection: 'column',
+      flex: '1',
+      minHeight: '0',
+      overflowY: 'auto',
+      outline: 'none',
+    },
+    option: {
+      display: 'flex',
+      alignItems: 'center',
+      gap: '2',
+      flexShrink: '0',
+      paddingInlineStart: '2',
+      paddingInlineEnd: '2',
+      color: 'text',
+      cursor: 'default',
+      outline: 'none',
+      '&:is([data-focused], [data-hovered]):not([data-disabled])': {
+        bg: 'hover',
+      },
+      '&[data-disabled]': { color: 'text-disabled' },
+    },
+    check: {
+      flexShrink: '0',
+      color: 'accent',
+      visibility: 'hidden',
+      '[data-part=option][data-selected]:not([data-disabled]) &': {
+        visibility: 'visible',
+      },
+    },
+    optionLabel: {
+      flex: '1',
+      minWidth: '0',
+      overflow: 'hidden',
+      textOverflow: 'ellipsis',
+      whiteSpace: 'nowrap',
+      fontSize: 'sm',
+      lineHeight: '20px',
+      fontWeight: 'normal',
+      '[data-part=option][data-selected] &': { fontWeight: 'semibold' },
+    },
+  },
+  variants: {
+    size: {
+      medium: {
+        field: { height: '10', borderRadius: 'lg', paddingInlineStart: '3' },
+        button: { width: '8', height: '8', borderRadius: 'md' },
+        popover: { borderRadius: '10px' },
+        option: { height: '8', borderRadius: 'md' },
+      },
+      small: {
+        field: { height: '8', borderRadius: 'md', paddingInlineStart: '2.5' },
+        button: { width: '6', height: '6', borderRadius: 'sm' },
+        popover: { borderRadius: 'lg' },
+        option: { height: '7', borderRadius: 'sm' },
+      },
+    },
+  },
+  defaultVariants: { size: 'medium' },
+  // `size` reaches the recipe as a runtime prop, so emit every size.
+  staticCss: [{ size: ['*'] }],
+});
```

````diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -1,3 +1,4 @@
+import { useState } from 'react';
 import {
   Button,
   ComboBox as AriaComboBox,
@@ -12,6 +13,9 @@
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 
+import { cx } from '../styled-system/css';
+import { comboBox } from '../styled-system/recipes';
+import type { ComboBoxSlot } from '../styled-system/recipes';
 import { CheckIcon, ChevronIcon } from './icons';
 
 export interface ComboBoxItem {
@@ -19,6 +23,20 @@
   name: string;
 }
 
+/**
+ * Extra class names, one per slot of the `comboBox` slot recipe. Pass classes
+ * from Panda's `css()`: they sit in the `utilities` layer, which wins over the
+ * recipe's `recipes` layer, so they override the recipe in every state.
+ *
+ * ```tsx
+ * <ComboBox
+ *   className={css({ width: 'full', '--colors-accent': '{colors.brand}' })}
+ *   classNames={{ field: css({ '&[data-hovered]': { borderColor: 'brand' } }) }}
+ * />
+ * ```
+ */
+export type ComboBoxClassNames = Partial<Record<ComboBoxSlot, string>>;
+
 export interface ComboBoxProps extends Omit<
   AriaComboBoxProps<ComboBoxItem>,
   'children' | 'items'
@@ -29,10 +47,12 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** Class names for the slots. The root also takes `className`. */
+  classNames?: ComboBoxClassNames;
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Panda CSS.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
  * `data-size` attribute. Keep the `data-part` attributes on the same elements.
@@ -44,31 +64,95 @@
   description,
   errorMessage,
   size = 'medium',
+  className,
+  classNames,
   ...props
 }: ComboBoxProps) {
+  // The popover renders inside the root, so color tokens set on the root reach
+  // the list too.
+  const [root, setRoot] = useState<HTMLDivElement | null>(null);
+  const styles = comboBox({ size });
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
+      ref={setRoot}
+      items={items}
+      data-part="root"
+      data-size={size}
+      className={(renderProps) =>
+        cx(
+          styles.root,
+          classNames?.root,
+          typeof className === 'function' ? className(renderProps) : className,
+        )
+      }
+    >
+      <Label data-part="label" className={cx(styles.label, classNames?.label)}>
+        {label}
+      </Label>
+      <Group data-part="field" className={cx(styles.field, classNames?.field)}>
+        <Input
+          data-part="input"
+          placeholder={placeholder}
+          className={cx(styles.input, classNames?.input)}
+        />
+        <Button
+          data-part="button"
+          className={cx(styles.button, classNames?.button)}
+        >
+          <ChevronIcon
+            data-part="icon"
+            className={cx(styles.icon, classNames?.icon)}
+          />
         </Button>
       </Group>
       {description && (
-        <Text slot="description" data-part="description">
+        <Text
+          slot="description"
+          data-part="description"
+          className={cx(styles.description, classNames?.description)}
+        >
           {description}
         </Text>
       )}
       {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
+        <FieldError
+          data-part="error"
+          className={cx(styles.error, classNames?.error)}
+        >
+          {errorMessage}
+        </FieldError>
       )}
-      <Popover data-part="popover" data-size={size} offset={4} maxHeight={280}>
-        <ListBox data-part="listbox">
+      <Popover
+        data-part="popover"
+        data-size={size}
+        offset={4}
+        maxHeight={280}
+        UNSTABLE_portalContainer={root ?? undefined}
+        className={cx(styles.popover, classNames?.popover)}
+      >
+        <ListBox
+          data-part="listbox"
+          className={cx(styles.listbox, classNames?.listbox)}
+        >
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
+            <ListBoxItem
+              id={item.id}
+              textValue={item.name}
+              data-part="option"
+              className={cx(styles.option, classNames?.option)}
+            >
+              <CheckIcon
+                data-part="check"
+                className={cx(styles.check, classNames?.check)}
+              />
+              <span
+                data-part="option-label"
+                className={cx(styles.optionLabel, classNames?.optionLabel)}
+              >
+                {item.name}
+              </span>
             </ListBoxItem>
           )}
         </ListBox>
````
