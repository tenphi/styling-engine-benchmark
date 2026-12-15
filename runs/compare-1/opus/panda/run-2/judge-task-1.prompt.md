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
The ComboBox is now styled with a Panda **slot recipe** called `comboBox`, which lives in `src/recipes/combo-box.ts` and is registered in `panda.config.ts`. It has one slot per `data-part`; `optionLabel` is the slot for `option-label`. The small/medium sizes are a `size` variant on that recipe. `pnpm typecheck`, `pnpm lint`, `pnpm build` and `pnpm screenshot` all pass. I looked at the screenshots, and in the open list I measured a 40px field with the focus ring, a 4px gap to the popover, 32px options, and option text starting 32px in.

The component's props, behavior, `offset`, `maxHeight` and `data-part` attributes are unchanged. I didn't touch any of the files you listed.

**How a user customizes it (without editing `src/ComboBox.tsx`):**

1. **Every ComboBox, through the Panda config.** Extend the recipe under `theme.extend.slotRecipes.comboBox`, then run `pnpm prepare`. You can override any slot's base styles, including states, which use React Aria's data attributes:
   ```ts
   comboBox: { base: { field: { '&[data-hovered]:not([data-disabled], [data-invalid], [data-focus-within])': { borderColor: 'brand' } } } }
   ```
   You can also add your own variants, such as `tone: { brand: {...} }`. The component passes recipe variants through as props, so `<ComboBox tone="brand" />` then works and is typed after codegen.

2. **One ComboBox, with `css()`.** `className` styles the root, and a new `classNames` prop takes one class per slot. These classes land in Panda's `utilities` layer, so they always beat the recipe:
   ```tsx
   <ComboBox classNames={{ field: css({ '&[data-hovered]': { borderColor: 'brand' } }) }} />
   ```

3. **Color tokens for one ComboBox.** Override the token's CSS variable with a token reference, for example `css({ '--colors-accent': '{colors.brand}' })`. This compiles to `var(--colors-brand)`. The popover is rendered outside the root, so the override doesn't reach it from the root alone. Set it on both `root` and `popover`, either through `classNames` or inside a custom variant.

Two things to know:
- **Button while open:** the button keeps its "pressed" background whenever the list is open. React Aria marks its ComboBox button as pressed in that state, and the spec's pressed style follows from that, so I left it.
- **Field state precedence:** the field's states are written so that only one applies at a time (disabled, then invalid, then focused, then hovered). A plain `&[data-hovered]` override like the one in example 2 will therefore also apply when the field is invalid and hovered. To keep the spec's precedence, copy the full selector from the recipe, as in example 1.
````

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `panda.config.ts` (changed)

```ts
 1  import { defineConfig } from '@pandacss/dev';
 2  
 3  import { comboBoxRecipe } from './src/recipes/combo-box';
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
30        keyframes: {
31          comboBoxPopoverIn: {
32            from: {
33              opacity: '0',
34              transform: 'translateY(var(--combo-box-slide))',
35            },
36          },
37          comboBoxPopoverOut: {
38            to: {
39              opacity: '0',
40              transform: 'translateY(var(--combo-box-slide))',
41            },
42          },
43        },
44        slotRecipes: {
45          comboBox: comboBoxRecipe,
46        },
47      },
48    },
49  });
```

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
 13  import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 14  
 15  import { cx } from '../styled-system/css';
 16  import { comboBox } from '../styled-system/recipes';
 17  import type { ComboBoxSlot, ComboBoxVariant } from '../styled-system/recipes';
 18  import { CheckIcon, ChevronIcon } from './icons';
 19  
 20  export interface ComboBoxItem {
 21    id: string;
 22    name: string;
 23  }
 24  
 25  export type { ComboBoxSlot };
 26  
 27  export interface ComboBoxProps
 28    extends
 29      Omit<AriaComboBoxProps<ComboBoxItem>, 'children' | 'items'>,
 30      ComboBoxVariant {
 31    items: ComboBoxItem[];
 32    label: string;
 33    placeholder?: string;
 34    description?: string;
 35    errorMessage?: string;
 36    size?: 'small' | 'medium';
 37    /**
 38     * Extra classes per slot, for one ComboBox. Build them with `css()`: they
 39     * land in Panda's `utilities` layer, so they win over the recipe.
 40     * The popover is rendered in a portal, outside the root: to change a color
 41     * token for one ComboBox, set it on both `root` and `popover`.
 42     */
 43    classNames?: Partial<Record<ComboBoxSlot, string>>;
 44  }
 45  
 46  /**
 47   * A ComboBox built on React Aria Components, styled by the `comboBox` slot
 48   * recipe (`src/recipes/combo-box.ts`).
 49   *
 50   * Every part carries a `data-part` attribute, and the root and the popover a
 51   * `data-size` attribute.
 52   */
 53  export function ComboBox({
 54    items,
 55    label,
 56    placeholder,
 57    description,
 58    errorMessage,
 59    size = 'medium',
 60    classNames = {},
 61    className,
 62    ...rest
 63  }: ComboBoxProps) {
 64    // Variants added to the recipe in the Panda config become props too.
 65    const [variants, props] = comboBox.splitVariantProps({ size, ...rest });
 66    const classes = comboBox(variants);
 67    const slot = (name: ComboBoxSlot) => cx(classes[name], classNames[name]);
 68  
 69    return (
 70      <AriaComboBox
 71        {...props}
 72        items={items}
 73        data-part="root"
 74        data-size={size}
 75        className={(values) =>
 76          cx(
 77            slot('root'),
 78            typeof className === 'function' ? className(values) : className,
 79          )
 80        }
 81      >
 82        <Label data-part="label" className={slot('label')}>
 83          {label}
 84        </Label>
 85        <Group data-part="field" className={slot('field')}>
 86          <Input
 87            data-part="input"
 88            className={slot('input')}
 89            placeholder={placeholder}
 90          />
 91          <Button data-part="button" className={slot('button')}>
 92            <ChevronIcon data-part="icon" className={slot('icon')} />
 93          </Button>
 94        </Group>
 95        {description && (
 96          <Text
 97            slot="description"
 98            data-part="description"
 99            className={slot('description')}
100          >
101            {description}
102          </Text>
103        )}
104        {errorMessage && (
105          <FieldError data-part="error" className={slot('error')}>
106            {errorMessage}
107          </FieldError>
108        )}
109        <Popover
110          data-part="popover"
111          data-size={size}
112          className={slot('popover')}
113          offset={4}
114          maxHeight={280}
115        >
116          <ListBox data-part="listbox" className={slot('listbox')}>
117            {(item: ComboBoxItem) => (
118              <ListBoxItem
119                id={item.id}
120                textValue={item.name}
121                data-part="option"
122                className={slot('option')}
123              >
124                <CheckIcon data-part="check" className={slot('check')} />
125                <span data-part="option-label" className={slot('optionLabel')}>
126                  {item.name}
127                </span>
128              </ListBoxItem>
129            )}
130          </ListBox>
131        </Popover>
132      </AriaComboBox>
133    );
134  }
```

### `src/recipes/combo-box.ts` (added)

```ts
  1  import { defineSlotRecipe } from '@pandacss/dev';
  2  
  3  /**
  4   * The ComboBox slot recipe. Every slot is a `data-part` of the component.
  5   *
  6   * Customize it without editing the component:
  7   * - for every ComboBox, extend it in `panda.config.ts` under
  8   *   `theme.extend.slotRecipes.comboBox` (base styles, states, new variants);
  9   * - for one ComboBox, pass `className` (root) or `classNames` (any slot)
 10   *   built with `css()`.
 11   *
 12   * States use React Aria's data attributes. The field's states are written so
 13   * that they exclude each other, strongest first: disabled, invalid, focused,
 14   * hovered.
 15   */
 16  export const comboBoxRecipe = defineSlotRecipe({
 17    className: 'combo-box',
 18    description: 'A ComboBox built on React Aria Components',
 19    jsx: ['ComboBox'],
 20    slots: [
 21      'root',
 22      'label',
 23      'field',
 24      'input',
 25      'button',
 26      'icon',
 27      'description',
 28      'error',
 29      'popover',
 30      'listbox',
 31      'option',
 32      'check',
 33      'optionLabel',
 34    ],
 35    base: {
 36      root: {
 37        display: 'flex',
 38        flexDirection: 'column',
 39        gap: '6px',
 40        width: '240px',
 41      },
 42      label: {
 43        fontSize: '12px',
 44        lineHeight: '16px',
 45        fontWeight: '600',
 46        color: 'text',
 47        '[data-disabled] > &': { color: 'text-disabled' },
 48      },
 49      field: {
 50        display: 'flex',
 51        alignItems: 'center',
 52        gap: '4px',
 53        paddingInlineEnd: '4px',
 54        borderWidth: '1px',
 55        borderStyle: 'solid',
 56        borderColor: 'border',
 57        background: 'field',
 58        outlineWidth: '2px',
 59        outlineStyle: 'none',
 60        outlineOffset: '0',
 61        transitionProperty: 'border-color, outline-color',
 62        transitionDuration: '150ms',
 63        transitionTimingFunction: 'ease-out',
 64        _motionReduce: { transition: 'none' },
 65        '&[data-hovered]:not([data-disabled], [data-invalid], [data-focus-within])':
 66          { borderColor: 'border-strong' },
 67        '&[data-focus-within]:not([data-disabled])': { outlineStyle: 'solid' },
 68        '&[data-focus-within]:not([data-disabled], [data-invalid])': {
 69          borderColor: 'accent',
 70          outlineColor: 'focus',
 71        },
 72        '&[data-invalid]:not([data-disabled])': { borderColor: 'danger' },
 73        '&[data-invalid][data-focus-within]:not([data-disabled])': {
 74          outlineColor: 'danger-focus',
 75        },
 76        '&[data-disabled]': { background: 'field-disabled' },
 77      },
 78      input: {
 79        flex: '1',
 80        minWidth: '0',
 81        alignSelf: 'stretch',
 82        margin: '0',
 83        paddingBlock: '0',
 84        paddingInlineEnd: '0',
 85        border: 'none',
 86        background: 'transparent',
 87        outline: 'none',
 88        fontSize: '14px',
 89        lineHeight: '20px',
 90        fontWeight: '400',
 91        color: 'text',
 92        _placeholder: { color: 'text-soft', opacity: '1' },
 93        '&[data-disabled]': {
 94          color: 'text-disabled',
 95          _placeholder: { color: 'text-disabled' },
 96        },
 97      },
 98      button: {
 99        display: 'flex',
100        alignItems: 'center',
101        justifyContent: 'center',
102        flexShrink: '0',
103        padding: '0',
104        border: 'none',
105        background: 'transparent',
106        color: 'text-soft',
107        cursor: 'default',
108        outline: 'none',
109        transitionProperty: 'background-color',
110        transitionDuration: '150ms',
111        transitionTimingFunction: 'ease-out',
112        _motionReduce: { transition: 'none' },
113        '&[data-hovered]:not([data-disabled])': { background: 'hover' },
114        '&[data-pressed]:not([data-disabled])': { background: 'pressed' },
115        '&[data-disabled]': { color: 'text-disabled' },
116      },
117      icon: {
118        flexShrink: '0',
119        transitionProperty: 'transform',
120        transitionDuration: '150ms',
121        transitionTimingFunction: 'ease-out',
122        _motionReduce: { transition: 'none' },
123        '[data-open] &': { transform: 'rotate(180deg)' },
124      },
125      description: {
126        fontSize: '12px',
127        lineHeight: '16px',
128        fontWeight: '400',
129        color: 'text-soft',
130      },
131      error: {
132        fontSize: '12px',
133        lineHeight: '16px',
134        fontWeight: '400',
135        color: 'danger-text',
136      },
137      popover: {
138        '--combo-box-slide': '-4px',
139        display: 'flex',
140        flexDirection: 'column',
141        width: 'var(--trigger-width)',
142        borderWidth: '1px',
143        borderStyle: 'solid',
144        borderColor: 'border',
145        background: 'popover',
146        boxShadow: '0 8px 24px 0 {colors.shadow}',
147        outline: 'none',
148        '&[data-placement=top]': { '--combo-box-slide': '4px' },
149        '&[data-entering]': {
150          animation: 'comboBoxPopoverIn 150ms ease-out',
151        },
152        '&[data-exiting]': {
153          animation: 'comboBoxPopoverOut 100ms ease-in forwards',
154        },
155        _motionReduce: {
156          '&[data-entering], &[data-exiting]': { animation: 'none' },
157        },
158      },
159      listbox: {
160        display: 'flex',
161        flexDirection: 'column',
162        flex: '1',
163        minHeight: '0',
164        padding: '4px',
165        overflowY: 'auto',
166        outline: 'none',
167      },
168      option: {
169        display: 'flex',
170        alignItems: 'center',
171        gap: '8px',
172        flexShrink: '0',
173        paddingInline: '8px',
174        color: 'text',
175        cursor: 'default',
176        outline: 'none',
177        '&:is([data-focused], [data-hovered]):not([data-disabled])': {
178          background: 'hover',
179        },
180      },
181      check: {
182        flexShrink: '0',
183        color: 'accent',
184        visibility: 'hidden',
185        '[data-selected]:not([data-disabled]) > &': { visibility: 'visible' },
186      },
187      optionLabel: {
188        minWidth: '0',
189        overflow: 'hidden',
190        textOverflow: 'ellipsis',
191        whiteSpace: 'nowrap',
192        fontSize: '14px',
193        lineHeight: '20px',
194        fontWeight: '400',
195        '[data-selected] > &': { fontWeight: '600' },
196        '[data-disabled] > &': { color: 'text-disabled' },
197      },
198    },
199    variants: {
200      size: {
201        medium: {
202          field: { height: '40px', borderRadius: '8px' },
203          input: { paddingInlineStart: '12px' },
204          button: { width: '32px', height: '32px', borderRadius: '6px' },
205          popover: { borderRadius: '10px' },
206          option: { height: '32px', borderRadius: '6px' },
207        },
208        small: {
209          field: { height: '32px', borderRadius: '6px' },
210          input: { paddingInlineStart: '10px' },
211          button: { width: '24px', height: '24px', borderRadius: '4px' },
212          popover: { borderRadius: '8px' },
213          option: { height: '28px', borderRadius: '4px' },
214        },
215      },
216    },
217    defaultVariants: { size: 'medium' },
218    staticCss: ['*'],
219  });
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/panda.config.ts
+++ b/panda.config.ts
@@ -1,5 +1,6 @@
 import { defineConfig } from '@pandacss/dev';
 
+import { comboBoxRecipe } from './src/recipes/combo-box';
 import { colors, conditions } from './tokens';
 
 export default defineConfig({
@@ -26,6 +27,23 @@
   theme: {
     extend: {
       semanticTokens: { colors },
+      keyframes: {
+        comboBoxPopoverIn: {
+          from: {
+            opacity: '0',
+            transform: 'translateY(var(--combo-box-slide))',
+          },
+        },
+        comboBoxPopoverOut: {
+          to: {
+            opacity: '0',
+            transform: 'translateY(var(--combo-box-slide))',
+          },
+        },
+      },
+      slotRecipes: {
+        comboBox: comboBoxRecipe,
+      },
     },
   },
 });
```

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -12,6 +12,9 @@
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 
+import { cx } from '../styled-system/css';
+import { comboBox } from '../styled-system/recipes';
+import type { ComboBoxSlot, ComboBoxVariant } from '../styled-system/recipes';
 import { CheckIcon, ChevronIcon } from './icons';
 
 export interface ComboBoxItem {
@@ -19,23 +22,33 @@
   name: string;
 }
 
-export interface ComboBoxProps extends Omit<
-  AriaComboBoxProps<ComboBoxItem>,
-  'children' | 'items'
-> {
+export type { ComboBoxSlot };
+
+export interface ComboBoxProps
+  extends
+    Omit<AriaComboBoxProps<ComboBoxItem>, 'children' | 'items'>,
+    ComboBoxVariant {
   items: ComboBoxItem[];
   label: string;
   placeholder?: string;
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /**
+   * Extra classes per slot, for one ComboBox. Build them with `css()`: they
+   * land in Panda's `utilities` layer, so they win over the recipe.
+   * The popover is rendered in a portal, outside the root: to change a color
+   * token for one ComboBox, set it on both `root` and `popover`.
+   */
+  classNames?: Partial<Record<ComboBoxSlot, string>>;
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled by the `comboBox` slot
+ * recipe (`src/recipes/combo-box.ts`).
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * `data-size` attribute.
  */
 export function ComboBox({
   items,
@@ -44,31 +57,74 @@
   description,
   errorMessage,
   size = 'medium',
-  ...props
+  classNames = {},
+  className,
+  ...rest
 }: ComboBoxProps) {
+  // Variants added to the recipe in the Panda config become props too.
+  const [variants, props] = comboBox.splitVariantProps({ size, ...rest });
+  const classes = comboBox(variants);
+  const slot = (name: ComboBoxSlot) => cx(classes[name], classNames[name]);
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
+      data-part="root"
+      data-size={size}
+      className={(values) =>
+        cx(
+          slot('root'),
+          typeof className === 'function' ? className(values) : className,
+        )
+      }
+    >
+      <Label data-part="label" className={slot('label')}>
+        {label}
+      </Label>
+      <Group data-part="field" className={slot('field')}>
+        <Input
+          data-part="input"
+          className={slot('input')}
+          placeholder={placeholder}
+        />
+        <Button data-part="button" className={slot('button')}>
+          <ChevronIcon data-part="icon" className={slot('icon')} />
         </Button>
       </Group>
       {description && (
-        <Text slot="description" data-part="description">
+        <Text
+          slot="description"
+          data-part="description"
+          className={slot('description')}
+        >
           {description}
         </Text>
       )}
       {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
+        <FieldError data-part="error" className={slot('error')}>
+          {errorMessage}
+        </FieldError>
       )}
-      <Popover data-part="popover" data-size={size} offset={4} maxHeight={280}>
-        <ListBox data-part="listbox">
+      <Popover
+        data-part="popover"
+        data-size={size}
+        className={slot('popover')}
+        offset={4}
+        maxHeight={280}
+      >
+        <ListBox data-part="listbox" className={slot('listbox')}>
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
+            <ListBoxItem
+              id={item.id}
+              textValue={item.name}
+              data-part="option"
+              className={slot('option')}
+            >
+              <CheckIcon data-part="check" className={slot('check')} />
+              <span data-part="option-label" className={slot('optionLabel')}>
+                {item.name}
+              </span>
             </ListBoxItem>
           )}
         </ListBox>
```

```diff
--- /dev/null
+++ b/src/recipes/combo-box.ts
@@ -0,0 +1,219 @@
+import { defineSlotRecipe } from '@pandacss/dev';
+
+/**
+ * The ComboBox slot recipe. Every slot is a `data-part` of the component.
+ *
+ * Customize it without editing the component:
+ * - for every ComboBox, extend it in `panda.config.ts` under
+ *   `theme.extend.slotRecipes.comboBox` (base styles, states, new variants);
+ * - for one ComboBox, pass `className` (root) or `classNames` (any slot)
+ *   built with `css()`.
+ *
+ * States use React Aria's data attributes. The field's states are written so
+ * that they exclude each other, strongest first: disabled, invalid, focused,
+ * hovered.
+ */
+export const comboBoxRecipe = defineSlotRecipe({
+  className: 'combo-box',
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
+      gap: '6px',
+      width: '240px',
+    },
+    label: {
+      fontSize: '12px',
+      lineHeight: '16px',
+      fontWeight: '600',
+      color: 'text',
+      '[data-disabled] > &': { color: 'text-disabled' },
+    },
+    field: {
+      display: 'flex',
+      alignItems: 'center',
+      gap: '4px',
+      paddingInlineEnd: '4px',
+      borderWidth: '1px',
+      borderStyle: 'solid',
+      borderColor: 'border',
+      background: 'field',
+      outlineWidth: '2px',
+      outlineStyle: 'none',
+      outlineOffset: '0',
+      transitionProperty: 'border-color, outline-color',
+      transitionDuration: '150ms',
+      transitionTimingFunction: 'ease-out',
+      _motionReduce: { transition: 'none' },
+      '&[data-hovered]:not([data-disabled], [data-invalid], [data-focus-within])':
+        { borderColor: 'border-strong' },
+      '&[data-focus-within]:not([data-disabled])': { outlineStyle: 'solid' },
+      '&[data-focus-within]:not([data-disabled], [data-invalid])': {
+        borderColor: 'accent',
+        outlineColor: 'focus',
+      },
+      '&[data-invalid]:not([data-disabled])': { borderColor: 'danger' },
+      '&[data-invalid][data-focus-within]:not([data-disabled])': {
+        outlineColor: 'danger-focus',
+      },
+      '&[data-disabled]': { background: 'field-disabled' },
+    },
+    input: {
+      flex: '1',
+      minWidth: '0',
+      alignSelf: 'stretch',
+      margin: '0',
+      paddingBlock: '0',
+      paddingInlineEnd: '0',
+      border: 'none',
+      background: 'transparent',
+      outline: 'none',
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      color: 'text',
+      _placeholder: { color: 'text-soft', opacity: '1' },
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
+      border: 'none',
+      background: 'transparent',
+      color: 'text-soft',
+      cursor: 'default',
+      outline: 'none',
+      transitionProperty: 'background-color',
+      transitionDuration: '150ms',
+      transitionTimingFunction: 'ease-out',
+      _motionReduce: { transition: 'none' },
+      '&[data-hovered]:not([data-disabled])': { background: 'hover' },
+      '&[data-pressed]:not([data-disabled])': { background: 'pressed' },
+      '&[data-disabled]': { color: 'text-disabled' },
+    },
+    icon: {
+      flexShrink: '0',
+      transitionProperty: 'transform',
+      transitionDuration: '150ms',
+      transitionTimingFunction: 'ease-out',
+      _motionReduce: { transition: 'none' },
+      '[data-open] &': { transform: 'rotate(180deg)' },
+    },
+    description: {
+      fontSize: '12px',
+      lineHeight: '16px',
+      fontWeight: '400',
+      color: 'text-soft',
+    },
+    error: {
+      fontSize: '12px',
+      lineHeight: '16px',
+      fontWeight: '400',
+      color: 'danger-text',
+    },
+    popover: {
+      '--combo-box-slide': '-4px',
+      display: 'flex',
+      flexDirection: 'column',
+      width: 'var(--trigger-width)',
+      borderWidth: '1px',
+      borderStyle: 'solid',
+      borderColor: 'border',
+      background: 'popover',
+      boxShadow: '0 8px 24px 0 {colors.shadow}',
+      outline: 'none',
+      '&[data-placement=top]': { '--combo-box-slide': '4px' },
+      '&[data-entering]': {
+        animation: 'comboBoxPopoverIn 150ms ease-out',
+      },
+      '&[data-exiting]': {
+        animation: 'comboBoxPopoverOut 100ms ease-in forwards',
+      },
+      _motionReduce: {
+        '&[data-entering], &[data-exiting]': { animation: 'none' },
+      },
+    },
+    listbox: {
+      display: 'flex',
+      flexDirection: 'column',
+      flex: '1',
+      minHeight: '0',
+      padding: '4px',
+      overflowY: 'auto',
+      outline: 'none',
+    },
+    option: {
+      display: 'flex',
+      alignItems: 'center',
+      gap: '8px',
+      flexShrink: '0',
+      paddingInline: '8px',
+      color: 'text',
+      cursor: 'default',
+      outline: 'none',
+      '&:is([data-focused], [data-hovered]):not([data-disabled])': {
+        background: 'hover',
+      },
+    },
+    check: {
+      flexShrink: '0',
+      color: 'accent',
+      visibility: 'hidden',
+      '[data-selected]:not([data-disabled]) > &': { visibility: 'visible' },
+    },
+    optionLabel: {
+      minWidth: '0',
+      overflow: 'hidden',
+      textOverflow: 'ellipsis',
+      whiteSpace: 'nowrap',
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      '[data-selected] > &': { fontWeight: '600' },
+      '[data-disabled] > &': { color: 'text-disabled' },
+    },
+  },
+  variants: {
+    size: {
+      medium: {
+        field: { height: '40px', borderRadius: '8px' },
+        input: { paddingInlineStart: '12px' },
+        button: { width: '32px', height: '32px', borderRadius: '6px' },
+        popover: { borderRadius: '10px' },
+        option: { height: '32px', borderRadius: '6px' },
+      },
+      small: {
+        field: { height: '32px', borderRadius: '6px' },
+        input: { paddingInlineStart: '10px' },
+        button: { width: '24px', height: '24px', borderRadius: '4px' },
+        popover: { borderRadius: '8px' },
+        option: { height: '28px', borderRadius: '4px' },
+      },
+    },
+  },
+  defaultVariants: { size: 'medium' },
+  staticCss: ['*'],
+});
```
