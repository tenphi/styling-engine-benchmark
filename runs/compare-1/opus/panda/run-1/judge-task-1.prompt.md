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
The ComboBox is now styled to `SPEC.md` with a Panda **config slot recipe** called `comboBox`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass. I checked the screenshots and measured these in the browser: input text starts 12px after the border, options are 32px tall with labels 32px in, the popover is as wide as the field and flips above it near the bottom of the page.

**What changed**
- **`theme/combo-box.ts`** (new): the recipe has one slot per `data-part`, a `size` variant (`medium` by default, `small`), and the popover keyframes. It ships as a preset, `comboBoxPreset`, so a user's changes merge on top of it.
- **`panda.config.ts`**: adds `comboBoxPreset` to `presets`.
- **`tsconfig.json`**: now also checks `theme/`.
- **`src/ComboBox.tsx`**: puts the recipe's class names on each part and keeps the root's own `className`. The markup, `data-part` attributes, `offset` and `maxHeight` are unchanged. Any recipe variant becomes a typed prop, with nothing added to the component.

Transitions and the popover animation only run when reduced motion is off. While the list is open the button shows the `pressed` background, because React Aria marks the button as pressed for that whole time.

**How a user customizes it** (all in `panda.config.ts`, then `pnpm prepare`). The changes go under `theme.extend.slotRecipes.comboBox` and merge into the recipe, so only what you write changes:

```ts
theme: {
  extend: {
    slotRecipes: {
      comboBox: {
        // a part, or one state of a part (use the same condition key as the recipe)
        base: { root: { width: 'full' }, field: { _hover: { borderColor: 'brand' } } },
        // one size
        variants: {
          size: { small: { option: { height: '8' } } },
          // a new variant: becomes a prop, so it changes only the ComboBoxes that pass it
          tone: {
            brand: {
              // override color tokens for one ComboBox; repeat on `popover`,
              // because the popover is rendered outside the root
              root: { '--colors-accent': '{colors.brand}', '--colors-focus': '{colors.brand-focus}' },
              popover: { '--colors-accent': '{colors.brand}' },
            },
          },
        },
      },
    },
  },
}
```

Then `<ComboBox tone="brand" … />` uses the new look, and the prop is typed. The keys for each state are listed in `theme/combo-box.ts`: `_hover`, `_focusWithin`, `_invalid`, `_disabled` and `_pressed`, plus selectors like `'[data-selected] > &'` for the checkmark and option label. A class passed in the root's `className` also overrides the root styles, because utility styles win over recipe styles.

I tested this with a temporary config extension and a `<ComboBox tone="brand">` file, then removed both. The new prop typechecked, the hover override replaced the default `border-strong`, and the token overrides were in the CSS. `CustomizedDemo.tsx` is unchanged and still renders the default look.
````

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `panda.config.ts` (changed)

```ts
 1  import { defineConfig } from '@pandacss/dev';
 2  
 3  import { comboBoxPreset } from './theme/combo-box';
 4  import { colors, conditions } from './tokens';
 5  
 6  export default defineConfig({
 7    presets: ['@pandacss/preset-base', '@pandacss/preset-panda', comboBoxPreset],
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
30      },
31    },
32  });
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
 17  import type { ComboBoxVariantProps } from '../styled-system/recipes';
 18  import { CheckIcon, ChevronIcon } from './icons';
 19  
 20  export interface ComboBoxItem {
 21    id: string;
 22    name: string;
 23  }
 24  
 25  /**
 26   * The props of the ComboBox. Besides its own props, it takes every variant of
 27   * the `comboBox` slot recipe (`theme/combo-box.ts`), including variants added
 28   * with `theme.extend.slotRecipes.comboBox` in `panda.config.ts`.
 29   */
 30  export interface ComboBoxProps
 31    extends
 32      Omit<AriaComboBoxProps<ComboBoxItem>, 'children' | 'items'>,
 33      Omit<ComboBoxVariantProps, 'size'> {
 34    items: ComboBoxItem[];
 35    label: string;
 36    placeholder?: string;
 37    description?: string;
 38    errorMessage?: string;
 39    size?: 'small' | 'medium';
 40  }
 41  
 42  /**
 43   * A ComboBox built on React Aria Components, styled by the `comboBox` slot
 44   * recipe of the Panda config.
 45   *
 46   * Every part carries a `data-part` attribute, and the root and the popover a
 47   * `data-size` attribute. Keep the `data-part` attributes on the same elements.
 48   */
 49  export function ComboBox({
 50    items,
 51    label,
 52    placeholder,
 53    description,
 54    errorMessage,
 55    size = 'medium',
 56    ...props
 57  }: ComboBoxProps) {
 58    const [variantProps, { className, ...rest }] =
 59      comboBox.splitVariantProps(props);
 60    const classes = comboBox({ ...variantProps, size });
 61  
 62    return (
 63      <AriaComboBox
 64        {...rest}
 65        className={
 66          typeof className === 'function'
 67            ? (values) => cx(classes.root, className(values))
 68            : cx(classes.root, className)
 69        }
 70        items={items}
 71        data-part="root"
 72        data-size={size}
 73      >
 74        <Label className={classes.label} data-part="label">
 75          {label}
 76        </Label>
 77        <Group className={classes.field} data-part="field">
 78          <Input
 79            className={classes.input}
 80            data-part="input"
 81            placeholder={placeholder}
 82          />
 83          <Button className={classes.button} data-part="button">
 84            <ChevronIcon className={classes.icon} data-part="icon" />
 85          </Button>
 86        </Group>
 87        {description && (
 88          <Text
 89            className={classes.description}
 90            slot="description"
 91            data-part="description"
 92          >
 93            {description}
 94          </Text>
 95        )}
 96        {errorMessage && (
 97          <FieldError className={classes.error} data-part="error">
 98            {errorMessage}
 99          </FieldError>
100        )}
101        <Popover
102          className={classes.popover}
103          data-part="popover"
104          data-size={size}
105          offset={4}
106          maxHeight={280}
107        >
108          <ListBox className={classes.listbox} data-part="listbox">
109            {(item: ComboBoxItem) => (
110              <ListBoxItem
111                className={classes.option}
112                id={item.id}
113                textValue={item.name}
114                data-part="option"
115              >
116                <CheckIcon className={classes.check} data-part="check" />
117                <span className={classes.optionLabel} data-part="option-label">
118                  {item.name}
119                </span>
120              </ListBoxItem>
121            )}
122          </ListBox>
123        </Popover>
124      </AriaComboBox>
125    );
126  }
```

### `theme/combo-box.ts` (added)

```ts
  1  import { defineKeyframes, definePreset, defineSlotRecipe } from '@pandacss/dev';
  2  
  3  /**
  4   * Keyframes of the popover. `--popover-shift` is the distance the popover
  5   * slides: 4px down from above when it opens below the field, and 4px up from
  6   * below when it opens above it.
  7   */
  8  export const keyframes = defineKeyframes({
  9    popoverIn: {
 10      from: { opacity: 0, transform: 'translateY(var(--popover-shift))' },
 11      to: { opacity: 1, transform: 'translateY(0)' },
 12    },
 13    popoverOut: {
 14      from: { opacity: 1, transform: 'translateY(0)' },
 15      to: { opacity: 0, transform: 'translateY(var(--popover-shift))' },
 16    },
 17  });
 18  
 19  /**
 20   * The ComboBox slot recipe. One slot per `data-part` of `src/ComboBox.tsx`.
 21   *
 22   * It ships in `comboBoxPreset`. Customize it from `panda.config.ts` with
 23   * `theme.extend.slotRecipes.comboBox`: that object deep-merges on top of this
 24   * one, so one slot, one state of a slot (use the same condition key as
 25   * below) or one size can be changed alone, and a new variant becomes a prop
 26   * of the ComboBox.
 27   */
 28  export const comboBox = defineSlotRecipe({
 29    className: 'combo-box',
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
 59        // The root carries `data-disabled` when the ComboBox is disabled.
 60        '[data-disabled] > &': { color: 'text-disabled' },
 61      },
 62      field: {
 63        display: 'flex',
 64        alignItems: 'center',
 65        gap: '1',
 66        paddingInlineEnd: '1',
 67        borderWidth: '1px',
 68        borderStyle: 'solid',
 69        borderColor: 'border',
 70        bg: 'field',
 71        outlineWidth: '2px',
 72        outlineStyle: 'none',
 73        outlineColor: 'transparent',
 74        outlineOffset: '0',
 75        _motionSafe: {
 76          transitionProperty: 'border-color, outline-color',
 77          transitionDuration: 'fast',
 78          transitionTimingFunction: 'ease-out',
 79        },
 80        _hover: { borderColor: 'border-strong' },
 81        _focusWithin: {
 82          borderColor: 'accent',
 83          outlineStyle: 'solid',
 84          outlineColor: 'focus',
 85        },
 86        _invalid: {
 87          borderColor: 'danger',
 88          _focusWithin: { outlineColor: 'danger-focus' },
 89        },
 90        _disabled: {
 91          borderColor: 'border',
 92          bg: 'field-disabled',
 93          outlineStyle: 'none',
 94          // Disabled wins over invalid.
 95          _invalid: { borderColor: 'border' },
 96        },
 97      },
 98      input: {
 99        flex: '1',
100        minWidth: '0',
101        alignSelf: 'stretch',
102        paddingInlineEnd: '0',
103        borderStyle: 'none',
104        bg: 'transparent',
105        outline: 'none',
106        fontSize: 'sm',
107        lineHeight: '20px',
108        fontWeight: 'normal',
109        color: 'text',
110        _placeholder: { color: 'text-soft' },
111        _disabled: {
112          color: 'text-disabled',
113          _placeholder: { color: 'text-disabled' },
114        },
115      },
116      button: {
117        display: 'flex',
118        alignItems: 'center',
119        justifyContent: 'center',
120        flexShrink: '0',
121        padding: '0',
122        borderStyle: 'none',
123        bg: 'transparent',
124        color: 'text-soft',
125        cursor: 'default',
126        outline: 'none',
127        _motionSafe: {
128          transitionProperty: 'background-color',
129          transitionDuration: 'fast',
130          transitionTimingFunction: 'ease-out',
131        },
132        _hover: { bg: 'hover' },
133        _pressed: { bg: 'pressed' },
134        _disabled: {
135          bg: 'transparent',
136          color: 'text-disabled',
137          _hover: { bg: 'transparent' },
138          _pressed: { bg: 'transparent' },
139        },
140      },
141      icon: {
142        flexShrink: '0',
143        _motionSafe: {
144          transitionProperty: 'transform',
145          transitionDuration: 'fast',
146          transitionTimingFunction: 'ease-out',
147        },
148        // The root carries `data-open` while the list is open.
149        '[data-open] &': { transform: 'rotate(180deg)' },
150      },
151      description: {
152        fontSize: 'xs',
153        lineHeight: '16px',
154        fontWeight: 'normal',
155        color: 'text-soft',
156      },
157      error: {
158        fontSize: 'xs',
159        lineHeight: '16px',
160        fontWeight: 'normal',
161        color: 'danger-text',
162      },
163      popover: {
164        // React Aria sets `--trigger-width` to the width of the field.
165        width: 'var(--trigger-width)',
166        display: 'flex',
167        flexDirection: 'column',
168        borderWidth: '1px',
169        borderStyle: 'solid',
170        borderColor: 'border',
171        bg: 'popover',
172        boxShadow: '0 8px 24px 0 {colors.shadow}',
173        outline: 'none',
174        '--popover-shift': '-4px',
175        '&[data-placement="top"]': { '--popover-shift': '4px' },
176        _motionSafe: {
177          '&[data-entering]': {
178            animation: 'popoverIn token(durations.fast) ease-out',
179          },
180          '&[data-exiting]': {
181            animation: 'popoverOut token(durations.faster) ease-in',
182          },
183        },
184      },
185      listbox: {
186        display: 'flex',
187        flexDirection: 'column',
188        flex: '1',
189        minHeight: '0',
190        padding: '1',
191        overflowY: 'auto',
192        outline: 'none',
193      },
194      option: {
195        display: 'flex',
196        alignItems: 'center',
197        gap: '2',
198        flexShrink: '0',
199        paddingInlineStart: '2',
200        paddingInlineEnd: '2',
201        bg: 'transparent',
202        cursor: 'default',
203        outline: 'none',
204        _hover: { bg: 'hover' },
205        // React Aria marks the option under the keyboard `data-focused`.
206        '&[data-focused]': { bg: 'hover' },
207        _disabled: {
208          bg: 'transparent',
209          _hover: { bg: 'transparent' },
210        },
211      },
212      check: {
213        flexShrink: '0',
214        color: 'accent',
215        visibility: 'hidden',
216        '[data-selected] > &': { visibility: 'visible' },
217        '[data-disabled] > &': { visibility: 'hidden' },
218      },
219      optionLabel: {
220        fontSize: 'sm',
221        lineHeight: '20px',
222        fontWeight: 'normal',
223        color: 'text',
224        overflow: 'hidden',
225        textOverflow: 'ellipsis',
226        whiteSpace: 'nowrap',
227        '[data-selected] > &': { fontWeight: 'semibold' },
228        '[data-disabled] > &': { color: 'text-disabled' },
229      },
230    },
231    variants: {
232      size: {
233        medium: {
234          field: { height: '10', borderRadius: 'lg' },
235          input: { paddingInlineStart: '3' },
236          button: { width: '8', height: '8', borderRadius: 'md' },
237          popover: { borderRadius: '10px' },
238          option: { height: '8', borderRadius: 'md' },
239        },
240        small: {
241          field: { height: '8', borderRadius: 'md' },
242          input: { paddingInlineStart: '2.5' },
243          button: { width: '6', height: '6', borderRadius: 'sm' },
244          popover: { borderRadius: 'lg' },
245          option: { height: '7', borderRadius: 'sm' },
246        },
247      },
248    },
249    defaultVariants: { size: 'medium' },
250    staticCss: [{ size: ['*'] }],
251  });
252  
253  /** The preset that adds the ComboBox recipe and its keyframes to a config. */
254  export const comboBoxPreset = definePreset({
255    name: 'combo-box',
256    theme: {
257      extend: {
258        keyframes,
259        slotRecipes: { comboBox },
260      },
261    },
262  });
```

### `tsconfig.json` (changed)

```json
 1  {
 2    "compilerOptions": {
 3      "target": "ES2022",
 4      "lib": ["ES2022", "DOM", "DOM.Iterable"],
 5      "module": "ESNext",
 6      "moduleResolution": "bundler",
 7      "jsx": "react-jsx",
 8      "strict": true,
 9      "noUnusedLocals": true,
10      "noUnusedParameters": true,
11      "noFallthroughCasesInSwitch": true,
12      "verbatimModuleSyntax": true,
13      "isolatedModules": true,
14      "skipLibCheck": true,
15      "noEmit": true,
16      "types": ["vite/client"]
17    },
18    "include": [
19      "src",
20      "vite.config.ts",
21      "styled-system",
22      "panda.config.ts",
23      "tokens.ts",
24      "theme"
25    ]
26  }
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/panda.config.ts
+++ b/panda.config.ts
@@ -1,9 +1,10 @@
 import { defineConfig } from '@pandacss/dev';
 
+import { comboBoxPreset } from './theme/combo-box';
 import { colors, conditions } from './tokens';
 
 export default defineConfig({
-  presets: ['@pandacss/preset-base', '@pandacss/preset-panda'],
+  presets: ['@pandacss/preset-base', '@pandacss/preset-panda', comboBoxPreset],
   // Whether to use css reset
   preflight: true,
 
```

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -12,6 +12,9 @@
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 
+import { cx } from '../styled-system/css';
+import { comboBox } from '../styled-system/recipes';
+import type { ComboBoxVariantProps } from '../styled-system/recipes';
 import { CheckIcon, ChevronIcon } from './icons';
 
 export interface ComboBoxItem {
@@ -19,10 +22,15 @@
   name: string;
 }
 
-export interface ComboBoxProps extends Omit<
-  AriaComboBoxProps<ComboBoxItem>,
-  'children' | 'items'
-> {
+/**
+ * The props of the ComboBox. Besides its own props, it takes every variant of
+ * the `comboBox` slot recipe (`theme/combo-box.ts`), including variants added
+ * with `theme.extend.slotRecipes.comboBox` in `panda.config.ts`.
+ */
+export interface ComboBoxProps
+  extends
+    Omit<AriaComboBoxProps<ComboBoxItem>, 'children' | 'items'>,
+    Omit<ComboBoxVariantProps, 'size'> {
   items: ComboBoxItem[];
   label: string;
   placeholder?: string;
@@ -32,7 +40,8 @@
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled by the `comboBox` slot
+ * recipe of the Panda config.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
  * `data-size` attribute. Keep the `data-part` attributes on the same elements.
@@ -46,29 +55,68 @@
   size = 'medium',
   ...props
 }: ComboBoxProps) {
+  const [variantProps, { className, ...rest }] =
+    comboBox.splitVariantProps(props);
+  const classes = comboBox({ ...variantProps, size });
+
   return (
-    <AriaComboBox {...props} items={items} data-part="root" data-size={size}>
-      <Label data-part="label">{label}</Label>
-      <Group data-part="field">
-        <Input data-part="input" placeholder={placeholder} />
-        <Button data-part="button">
-          <ChevronIcon data-part="icon" />
+    <AriaComboBox
+      {...rest}
+      className={
+        typeof className === 'function'
+          ? (values) => cx(classes.root, className(values))
+          : cx(classes.root, className)
+      }
+      items={items}
+      data-part="root"
+      data-size={size}
+    >
+      <Label className={classes.label} data-part="label">
+        {label}
+      </Label>
+      <Group className={classes.field} data-part="field">
+        <Input
+          className={classes.input}
+          data-part="input"
+          placeholder={placeholder}
+        />
+        <Button className={classes.button} data-part="button">
+          <ChevronIcon className={classes.icon} data-part="icon" />
         </Button>
       </Group>
       {description && (
-        <Text slot="description" data-part="description">
+        <Text
+          className={classes.description}
+          slot="description"
+          data-part="description"
+        >
           {description}
         </Text>
       )}
       {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
+        <FieldError className={classes.error} data-part="error">
+          {errorMessage}
+        </FieldError>
       )}
-      <Popover data-part="popover" data-size={size} offset={4} maxHeight={280}>
-        <ListBox data-part="listbox">
+      <Popover
+        className={classes.popover}
+        data-part="popover"
+        data-size={size}
+        offset={4}
+        maxHeight={280}
+      >
+        <ListBox className={classes.listbox} data-part="listbox">
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
+            <ListBoxItem
+              className={classes.option}
+              id={item.id}
+              textValue={item.name}
+              data-part="option"
+            >
+              <CheckIcon className={classes.check} data-part="check" />
+              <span className={classes.optionLabel} data-part="option-label">
+                {item.name}
+              </span>
             </ListBoxItem>
           )}
         </ListBox>
```

```diff
--- /dev/null
+++ b/theme/combo-box.ts
@@ -0,0 +1,262 @@
+import { defineKeyframes, definePreset, defineSlotRecipe } from '@pandacss/dev';
+
+/**
+ * Keyframes of the popover. `--popover-shift` is the distance the popover
+ * slides: 4px down from above when it opens below the field, and 4px up from
+ * below when it opens above it.
+ */
+export const keyframes = defineKeyframes({
+  popoverIn: {
+    from: { opacity: 0, transform: 'translateY(var(--popover-shift))' },
+    to: { opacity: 1, transform: 'translateY(0)' },
+  },
+  popoverOut: {
+    from: { opacity: 1, transform: 'translateY(0)' },
+    to: { opacity: 0, transform: 'translateY(var(--popover-shift))' },
+  },
+});
+
+/**
+ * The ComboBox slot recipe. One slot per `data-part` of `src/ComboBox.tsx`.
+ *
+ * It ships in `comboBoxPreset`. Customize it from `panda.config.ts` with
+ * `theme.extend.slotRecipes.comboBox`: that object deep-merges on top of this
+ * one, so one slot, one state of a slot (use the same condition key as
+ * below) or one size can be changed alone, and a new variant becomes a prop
+ * of the ComboBox.
+ */
+export const comboBox = defineSlotRecipe({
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
+      gap: '1.5',
+      width: '60',
+    },
+    label: {
+      fontSize: 'xs',
+      lineHeight: '16px',
+      fontWeight: 'semibold',
+      color: 'text',
+      // The root carries `data-disabled` when the ComboBox is disabled.
+      '[data-disabled] > &': { color: 'text-disabled' },
+    },
+    field: {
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
+      outlineColor: 'transparent',
+      outlineOffset: '0',
+      _motionSafe: {
+        transitionProperty: 'border-color, outline-color',
+        transitionDuration: 'fast',
+        transitionTimingFunction: 'ease-out',
+      },
+      _hover: { borderColor: 'border-strong' },
+      _focusWithin: {
+        borderColor: 'accent',
+        outlineStyle: 'solid',
+        outlineColor: 'focus',
+      },
+      _invalid: {
+        borderColor: 'danger',
+        _focusWithin: { outlineColor: 'danger-focus' },
+      },
+      _disabled: {
+        borderColor: 'border',
+        bg: 'field-disabled',
+        outlineStyle: 'none',
+        // Disabled wins over invalid.
+        _invalid: { borderColor: 'border' },
+      },
+    },
+    input: {
+      flex: '1',
+      minWidth: '0',
+      alignSelf: 'stretch',
+      paddingInlineEnd: '0',
+      borderStyle: 'none',
+      bg: 'transparent',
+      outline: 'none',
+      fontSize: 'sm',
+      lineHeight: '20px',
+      fontWeight: 'normal',
+      color: 'text',
+      _placeholder: { color: 'text-soft' },
+      _disabled: {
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
+      borderStyle: 'none',
+      bg: 'transparent',
+      color: 'text-soft',
+      cursor: 'default',
+      outline: 'none',
+      _motionSafe: {
+        transitionProperty: 'background-color',
+        transitionDuration: 'fast',
+        transitionTimingFunction: 'ease-out',
+      },
+      _hover: { bg: 'hover' },
+      _pressed: { bg: 'pressed' },
+      _disabled: {
+        bg: 'transparent',
+        color: 'text-disabled',
+        _hover: { bg: 'transparent' },
+        _pressed: { bg: 'transparent' },
+      },
+    },
+    icon: {
+      flexShrink: '0',
+      _motionSafe: {
+        transitionProperty: 'transform',
+        transitionDuration: 'fast',
+        transitionTimingFunction: 'ease-out',
+      },
+      // The root carries `data-open` while the list is open.
+      '[data-open] &': { transform: 'rotate(180deg)' },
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
+      // React Aria sets `--trigger-width` to the width of the field.
+      width: 'var(--trigger-width)',
+      display: 'flex',
+      flexDirection: 'column',
+      borderWidth: '1px',
+      borderStyle: 'solid',
+      borderColor: 'border',
+      bg: 'popover',
+      boxShadow: '0 8px 24px 0 {colors.shadow}',
+      outline: 'none',
+      '--popover-shift': '-4px',
+      '&[data-placement="top"]': { '--popover-shift': '4px' },
+      _motionSafe: {
+        '&[data-entering]': {
+          animation: 'popoverIn token(durations.fast) ease-out',
+        },
+        '&[data-exiting]': {
+          animation: 'popoverOut token(durations.faster) ease-in',
+        },
+      },
+    },
+    listbox: {
+      display: 'flex',
+      flexDirection: 'column',
+      flex: '1',
+      minHeight: '0',
+      padding: '1',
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
+      bg: 'transparent',
+      cursor: 'default',
+      outline: 'none',
+      _hover: { bg: 'hover' },
+      // React Aria marks the option under the keyboard `data-focused`.
+      '&[data-focused]': { bg: 'hover' },
+      _disabled: {
+        bg: 'transparent',
+        _hover: { bg: 'transparent' },
+      },
+    },
+    check: {
+      flexShrink: '0',
+      color: 'accent',
+      visibility: 'hidden',
+      '[data-selected] > &': { visibility: 'visible' },
+      '[data-disabled] > &': { visibility: 'hidden' },
+    },
+    optionLabel: {
+      fontSize: 'sm',
+      lineHeight: '20px',
+      fontWeight: 'normal',
+      color: 'text',
+      overflow: 'hidden',
+      textOverflow: 'ellipsis',
+      whiteSpace: 'nowrap',
+      '[data-selected] > &': { fontWeight: 'semibold' },
+      '[data-disabled] > &': { color: 'text-disabled' },
+    },
+  },
+  variants: {
+    size: {
+      medium: {
+        field: { height: '10', borderRadius: 'lg' },
+        input: { paddingInlineStart: '3' },
+        button: { width: '8', height: '8', borderRadius: 'md' },
+        popover: { borderRadius: '10px' },
+        option: { height: '8', borderRadius: 'md' },
+      },
+      small: {
+        field: { height: '8', borderRadius: 'md' },
+        input: { paddingInlineStart: '2.5' },
+        button: { width: '6', height: '6', borderRadius: 'sm' },
+        popover: { borderRadius: 'lg' },
+        option: { height: '7', borderRadius: 'sm' },
+      },
+    },
+  },
+  defaultVariants: { size: 'medium' },
+  staticCss: [{ size: ['*'] }],
+});
+
+/** The preset that adds the ComboBox recipe and its keyframes to a config. */
+export const comboBoxPreset = definePreset({
+  name: 'combo-box',
+  theme: {
+    extend: {
+      keyframes,
+      slotRecipes: { comboBox },
+    },
+  },
+});
```

```diff
--- a/tsconfig.json
+++ b/tsconfig.json
@@ -20,6 +20,7 @@
     "vite.config.ts",
     "styled-system",
     "panda.config.ts",
-    "tokens.ts"
+    "tokens.ts",
+    "theme"
   ]
 }
```
