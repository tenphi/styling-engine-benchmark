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

```md
The ComboBox is now styled as `SPEC.md` describes, and you can customize it without editing `src/ComboBox.tsx`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass with no errors or warnings. I also measured the page in a browser: sizes, spacing, corner radii, the popover's position and its flip above the field match the spec, and so do the state colors.

**What changed**
- **`src/ComboBox.recipe.ts`** (new): a Panda slot recipe called `comboBox`, with one slot per part in the spec's table and a `size` variant (`medium` / `small`). The spec's state order (disabled, then invalid, focused, hovered) comes from the order the states are written in the recipe. All transitions and the popover animations turn off when the user prefers reduced motion.
- **`panda.config.ts`**: registers the recipe and the popover's open and close animations. It also makes Panda generate both sizes, and stops Panda from reading React Aria's `offset` and `maxHeight` props as style props.
- **`src/ComboBox.tsx`**: puts the recipe's classes on each part. The props, the behavior, `offset`, `maxHeight` and every `data-part` are unchanged.

**How a user customizes the ComboBox**

They use Panda's own `css` prop and `*Css` props, one per part:
- **Root:** `css`.
- **Parts:** `labelCss`, `fieldCss`, `inputCss`, `buttonCss`, `iconCss`, `descriptionCss`, `errorCss`, `popoverCss`, `listboxCss`, `optionCss`, `checkCss`, `optionLabelCss`.
- **Styles, including one state:** each prop takes a normal Panda style object, so conditions work, e.g. `fieldCss={{ _hover: { borderColor: 'brand' } }}`. These styles always win over the recipe's.
- **Color tokens for one ComboBox:** override the token's CSS variable on that instance, e.g. `css={{ '--colors-accent': '{colors.brand}', '--colors-focus': '{colors.brand-focus}' }}`. The list is rendered outside the root (React Aria puts it in a portal), so any variables the list uses must be set on `popoverCss` too.
- **Every ComboBox in the app:** extend `theme.extend.slotRecipes.comboBox` in `panda.config.ts`. This uses the same slot names.

I checked a throwaway test file using these props: Panda generated the CSS for hover states, token variables and nested selectors. I then deleted the file.

**Things to know**
- **A user's state override also beats disabled and invalid.** For example, a `_hover` border in `fieldCss` also applies when the field is invalid or disabled. To keep the spec's order, a user writes the override inside that state, like `_hover: { _disabled: … }`.
- **`src/gallery.css` blocks some input styles.** It sets `button, input { font: inherit; color: inherit }` outside Panda's layers, so it beats the input's own Panda styles. I put the input's font and color on the field as well, and the input inherits them. On this page, a user who wants to change the input's font or color should put the override in `fieldCss`; `inputCss` won't take effect for those two properties.
```

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `panda.config.ts` (changed)

```ts
 1  import { defineConfig } from '@pandacss/dev';
 2  
 3  import { comboBoxRecipe } from './src/ComboBox.recipe';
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
20    // React Aria props such as the popover's `offset` and `maxHeight` are not
21    // style props.
22    jsxMatchTag: [{ from: 'react-aria-components', ignore: true }],
23  
24    // The output directory for your css system
25    outdir: 'styled-system',
26  
27    conditions: {
28      extend: conditions,
29    },
30  
31    theme: {
32      extend: {
33        semanticTokens: { colors },
34        keyframes: {
35          comboBoxPopoverIn: {
36            from: {
37              opacity: '0',
38              transform: 'translateY(var(--combo-box-slide))',
39            },
40          },
41          comboBoxPopoverOut: {
42            to: { opacity: '0', transform: 'translateY(var(--combo-box-slide))' },
43          },
44        },
45        slotRecipes: {
46          comboBox: comboBoxRecipe,
47        },
48      },
49    },
50  
51    // `size` reaches the recipe as a runtime prop: ship both sizes.
52    staticCss: {
53      recipes: {
54        comboBox: [{ size: ['*'] }],
55      },
56    },
57  });
```

### `src/ComboBox.recipe.ts` (added)

```ts
  1  import { defineSlotRecipe } from '@pandacss/dev';
  2  
  3  /**
  4   * The ComboBox slot recipe, registered in `panda.config.ts` as
  5   * `theme.extend.slotRecipes.comboBox`.
  6   *
  7   * Its classes live in the `recipes` cascade layer and keep their written
  8   * order, so the state precedence of SPEC.md (disabled > invalid > focused >
  9   * hovered) is the order of the conditions below. Per-instance overrides
 10   * (`css` and the `*Css` props of `<ComboBox>`) are atomic classes in the
 11   * `utilities` layer, so they always win over the recipe.
 12   */
 13  export const comboBoxRecipe = defineSlotRecipe({
 14    className: 'comboBox',
 15    description: 'A ComboBox built on React Aria Components',
 16    jsx: ['ComboBox'],
 17    slots: [
 18      'root',
 19      'label',
 20      'field',
 21      'input',
 22      'button',
 23      'icon',
 24      'description',
 25      'error',
 26      'popover',
 27      'listbox',
 28      'option',
 29      'check',
 30      'optionLabel',
 31    ],
 32    base: {
 33      root: {
 34        display: 'flex',
 35        flexDirection: 'column',
 36        gap: '1.5',
 37        width: '60',
 38      },
 39      label: {
 40        fontSize: '12px',
 41        lineHeight: '16px',
 42        fontWeight: 'semibold',
 43        color: 'text',
 44        '[data-disabled] &': { color: 'text-disabled' },
 45      },
 46      field: {
 47        display: 'flex',
 48        alignItems: 'center',
 49        gap: '1',
 50        paddingInlineEnd: '1',
 51        borderWidth: '1px',
 52        borderStyle: 'solid',
 53        borderColor: 'border',
 54        bg: 'field',
 55        // The input's text styles, also set here for the input to inherit:
 56        // some pages reset `input { font: inherit; color: inherit }` outside
 57        // any cascade layer, which beats the input's own recipe styles.
 58        fontSize: '14px',
 59        lineHeight: '20px',
 60        fontWeight: 'normal',
 61        color: 'text',
 62        outlineWidth: '2px',
 63        outlineStyle: 'none',
 64        outlineColor: 'transparent',
 65        outlineOffset: '0',
 66        _motionSafe: {
 67          transitionProperty: 'border-color, outline-color',
 68          transitionDuration: 'fast',
 69          transitionTimingFunction: 'ease-out',
 70        },
 71        // Weakest state first: each later state wins over the earlier ones.
 72        _hover: { borderColor: 'border-strong' },
 73        _focusWithin: {
 74          borderColor: 'accent',
 75          outlineStyle: 'solid',
 76          outlineColor: 'focus',
 77        },
 78        _invalid: {
 79          borderColor: 'danger',
 80          _focusWithin: { outlineColor: 'danger-focus' },
 81        },
 82        _disabled: {
 83          borderColor: 'border',
 84          bg: 'field-disabled',
 85          color: 'text-disabled',
 86          outlineStyle: 'none',
 87        },
 88      },
 89      input: {
 90        flex: '1',
 91        minWidth: '0',
 92        alignSelf: 'stretch',
 93        padding: '0',
 94        borderStyle: 'none',
 95        bg: 'transparent',
 96        outlineStyle: 'none',
 97        fontSize: '14px',
 98        lineHeight: '20px',
 99        fontWeight: 'normal',
100        color: 'text',
101        _placeholder: { color: 'text-soft' },
102        _disabled: {
103          color: 'text-disabled',
104          _placeholder: { color: 'text-disabled' },
105        },
106      },
107      button: {
108        display: 'flex',
109        alignItems: 'center',
110        justifyContent: 'center',
111        flexShrink: '0',
112        padding: '0',
113        borderStyle: 'none',
114        bg: 'transparent',
115        cursor: 'default',
116        outlineStyle: 'none',
117        _motionSafe: {
118          transitionProperty: 'background-color',
119          transitionDuration: 'fast',
120          transitionTimingFunction: 'ease-out',
121        },
122        _hover: { bg: 'hover' },
123        _pressed: { bg: 'pressed' },
124        _disabled: { bg: 'transparent' },
125      },
126      icon: {
127        flexShrink: '0',
128        color: 'text-soft',
129        _motionSafe: {
130          transitionProperty: 'transform',
131          transitionDuration: 'fast',
132          transitionTimingFunction: 'ease-out',
133        },
134        '[data-open] &': { transform: 'rotate(180deg)' },
135        '[data-disabled] &': { color: 'text-disabled' },
136      },
137      description: {
138        fontSize: '12px',
139        lineHeight: '16px',
140        fontWeight: 'normal',
141        color: 'text-soft',
142      },
143      error: {
144        fontSize: '12px',
145        lineHeight: '16px',
146        fontWeight: 'normal',
147        color: 'danger-text',
148      },
149      popover: {
150        '--combo-box-slide': '-4px',
151        display: 'flex',
152        flexDirection: 'column',
153        width: 'var(--trigger-width)',
154        padding: '1',
155        borderWidth: '1px',
156        borderStyle: 'solid',
157        borderColor: 'border',
158        bg: 'popover',
159        boxShadow: '0 8px 24px 0 {colors.shadow}',
160        outlineStyle: 'none',
161        '&[data-placement=top]': { '--combo-box-slide': '4px' },
162        _motionSafe: {
163          '&[data-entering]': {
164            animation: 'comboBoxPopoverIn 150ms ease-out',
165          },
166          '&[data-exiting]': {
167            animation: 'comboBoxPopoverOut 100ms ease-in forwards',
168          },
169        },
170      },
171      listbox: {
172        display: 'flex',
173        flexDirection: 'column',
174        flex: '1',
175        minHeight: '0',
176        overflowY: 'auto',
177        outlineStyle: 'none',
178      },
179      option: {
180        display: 'flex',
181        alignItems: 'center',
182        flexShrink: '0',
183        gap: '2',
184        paddingInline: '2',
185        bg: 'transparent',
186        cursor: 'default',
187        outlineStyle: 'none',
188        _hover: { bg: 'hover' },
189        '&[data-focused]': { bg: 'hover' },
190        _disabled: { bg: 'transparent' },
191      },
192      check: {
193        flexShrink: '0',
194        color: 'accent',
195        visibility: 'hidden',
196        '[data-selected] &': { visibility: 'visible' },
197        '[data-disabled] &': { visibility: 'hidden' },
198      },
199      optionLabel: {
200        minWidth: '0',
201        overflow: 'hidden',
202        textOverflow: 'ellipsis',
203        whiteSpace: 'nowrap',
204        fontSize: '14px',
205        lineHeight: '20px',
206        fontWeight: 'normal',
207        color: 'text',
208        '[data-selected] &': { fontWeight: 'semibold' },
209        '[data-disabled] &': { color: 'text-disabled' },
210      },
211    },
212    variants: {
213      size: {
214        medium: {
215          field: { height: '10', borderRadius: 'lg', paddingInlineStart: '3' },
216          button: { width: '8', height: '8', borderRadius: 'md' },
217          popover: { borderRadius: '10px' },
218          option: { height: '8', borderRadius: 'md' },
219        },
220        small: {
221          field: { height: '8', borderRadius: 'md', paddingInlineStart: '2.5' },
222          button: { width: '6', height: '6', borderRadius: 'sm' },
223          popover: { borderRadius: 'lg' },
224          option: { height: '7', borderRadius: 'sm' },
225        },
226      },
227    },
228    defaultVariants: {
229      size: 'medium',
230    },
231  });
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
 15  import { css, cx } from '../styled-system/css';
 16  import { comboBox } from '../styled-system/recipes';
 17  import type { SystemStyleObject } from '../styled-system/types';
 18  import { CheckIcon, ChevronIcon } from './icons';
 19  
 20  export interface ComboBoxItem {
 21    id: string;
 22    name: string;
 23  }
 24  
 25  /**
 26   * Style overrides, one Panda style object per part. Each is merged over the
 27   * `comboBox` slot recipe (see `ComboBox.recipe.ts`) and wins over it,
 28   * conditions included: `fieldCss={{ _hover: { borderColor: 'brand' } }}`.
 29   *
 30   * `css` styles the root. Token values can be overridden the same way, with
 31   * CSS variables: `css={{ '--colors-accent': '{colors.brand}' }}`. The popover
 32   * is rendered in a portal outside the root, so set the variables it uses on
 33   * `popoverCss` as well.
 34   */
 35  export interface ComboBoxStyleProps {
 36    css?: SystemStyleObject;
 37    labelCss?: SystemStyleObject;
 38    fieldCss?: SystemStyleObject;
 39    inputCss?: SystemStyleObject;
 40    buttonCss?: SystemStyleObject;
 41    iconCss?: SystemStyleObject;
 42    descriptionCss?: SystemStyleObject;
 43    errorCss?: SystemStyleObject;
 44    popoverCss?: SystemStyleObject;
 45    listboxCss?: SystemStyleObject;
 46    optionCss?: SystemStyleObject;
 47    checkCss?: SystemStyleObject;
 48    optionLabelCss?: SystemStyleObject;
 49  }
 50  
 51  export interface ComboBoxProps
 52    extends
 53      Omit<AriaComboBoxProps<ComboBoxItem>, 'children' | 'items'>,
 54      ComboBoxStyleProps {
 55    items: ComboBoxItem[];
 56    label: string;
 57    placeholder?: string;
 58    description?: string;
 59    errorMessage?: string;
 60    size?: 'small' | 'medium';
 61  }
 62  
 63  /**
 64   * Turns a `css` / `*Css` prop into class names. Panda extracts the style
 65   * object where the prop is written, at the call site of `<ComboBox>`, so the
 66   * argument being dynamic here is expected.
 67   */
 68  function styles(style: SystemStyleObject | undefined) {
 69    // eslint-disable-next-line @pandacss/no-dynamic-styling -- extracted at the call site
 70    return style ? css(style) : undefined;
 71  }
 72  
 73  /**
 74   * A ComboBox built on React Aria Components, styled by the `comboBox` slot
 75   * recipe.
 76   *
 77   * Every part carries a `data-part` attribute, and the root and the popover a
 78   * `data-size` attribute.
 79   */
 80  export function ComboBox({
 81    items,
 82    label,
 83    placeholder,
 84    description,
 85    errorMessage,
 86    size = 'medium',
 87    className,
 88    css: rootCss,
 89    labelCss,
 90    fieldCss,
 91    inputCss,
 92    buttonCss,
 93    iconCss,
 94    descriptionCss,
 95    errorCss,
 96    popoverCss,
 97    listboxCss,
 98    optionCss,
 99    checkCss,
100    optionLabelCss,
101    ...props
102  }: ComboBoxProps) {
103    const classes = comboBox({ size });
104    const root = cx(classes.root, styles(rootCss));
105    const option = cx(classes.option, styles(optionCss));
106    const check = cx(classes.check, styles(checkCss));
107    const optionLabel = cx(classes.optionLabel, styles(optionLabelCss));
108  
109    return (
110      <AriaComboBox
111        {...props}
112        items={items}
113        data-part="root"
114        data-size={size}
115        className={
116          typeof className === 'function'
117            ? (renderProps) => cx(root, className(renderProps))
118            : cx(root, className)
119        }
120      >
121        <Label data-part="label" className={cx(classes.label, styles(labelCss))}>
122          {label}
123        </Label>
124        <Group data-part="field" className={cx(classes.field, styles(fieldCss))}>
125          <Input
126            data-part="input"
127            placeholder={placeholder}
128            className={cx(classes.input, styles(inputCss))}
129          />
130          <Button
131            data-part="button"
132            className={cx(classes.button, styles(buttonCss))}
133          >
134            <ChevronIcon
135              data-part="icon"
136              className={cx(classes.icon, styles(iconCss))}
137            />
138          </Button>
139        </Group>
140        {description && (
141          <Text
142            slot="description"
143            data-part="description"
144            className={cx(classes.description, styles(descriptionCss))}
145          >
146            {description}
147          </Text>
148        )}
149        {errorMessage && (
150          <FieldError
151            data-part="error"
152            className={cx(classes.error, styles(errorCss))}
153          >
154            {errorMessage}
155          </FieldError>
156        )}
157        <Popover
158          data-part="popover"
159          data-size={size}
160          offset={4}
161          maxHeight={280}
162          className={cx(classes.popover, styles(popoverCss))}
163        >
164          <ListBox
165            data-part="listbox"
166            className={cx(classes.listbox, styles(listboxCss))}
167          >
168            {(item: ComboBoxItem) => (
169              <ListBoxItem
170                id={item.id}
171                textValue={item.name}
172                data-part="option"
173                className={option}
174              >
175                <CheckIcon data-part="check" className={check} />
176                <span data-part="option-label" className={optionLabel}>
177                  {item.name}
178                </span>
179              </ListBoxItem>
180            )}
181          </ListBox>
182        </Popover>
183      </AriaComboBox>
184    );
185  }
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/panda.config.ts
+++ b/panda.config.ts
@@ -1,5 +1,6 @@
 import { defineConfig } from '@pandacss/dev';
 
+import { comboBoxRecipe } from './src/ComboBox.recipe';
 import { colors, conditions } from './tokens';
 
 export default defineConfig({
@@ -16,6 +17,10 @@
   // Generates JSX utilities with options of React, Preact, Solid, Vue
   jsxFramework: 'react',
 
+  // React Aria props such as the popover's `offset` and `maxHeight` are not
+  // style props.
+  jsxMatchTag: [{ from: 'react-aria-components', ignore: true }],
+
   // The output directory for your css system
   outdir: 'styled-system',
 
@@ -26,6 +31,27 @@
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
+          to: { opacity: '0', transform: 'translateY(var(--combo-box-slide))' },
+        },
+      },
+      slotRecipes: {
+        comboBox: comboBoxRecipe,
+      },
+    },
+  },
+
+  // `size` reaches the recipe as a runtime prop: ship both sizes.
+  staticCss: {
+    recipes: {
+      comboBox: [{ size: ['*'] }],
     },
   },
 });
```

```diff
--- /dev/null
+++ b/src/ComboBox.recipe.ts
@@ -0,0 +1,231 @@
+import { defineSlotRecipe } from '@pandacss/dev';
+
+/**
+ * The ComboBox slot recipe, registered in `panda.config.ts` as
+ * `theme.extend.slotRecipes.comboBox`.
+ *
+ * Its classes live in the `recipes` cascade layer and keep their written
+ * order, so the state precedence of SPEC.md (disabled > invalid > focused >
+ * hovered) is the order of the conditions below. Per-instance overrides
+ * (`css` and the `*Css` props of `<ComboBox>`) are atomic classes in the
+ * `utilities` layer, so they always win over the recipe.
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
+      fontSize: '12px',
+      lineHeight: '16px',
+      fontWeight: 'semibold',
+      color: 'text',
+      '[data-disabled] &': { color: 'text-disabled' },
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
+      // The input's text styles, also set here for the input to inherit:
+      // some pages reset `input { font: inherit; color: inherit }` outside
+      // any cascade layer, which beats the input's own recipe styles.
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: 'normal',
+      color: 'text',
+      outlineWidth: '2px',
+      outlineStyle: 'none',
+      outlineColor: 'transparent',
+      outlineOffset: '0',
+      _motionSafe: {
+        transitionProperty: 'border-color, outline-color',
+        transitionDuration: 'fast',
+        transitionTimingFunction: 'ease-out',
+      },
+      // Weakest state first: each later state wins over the earlier ones.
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
+        color: 'text-disabled',
+        outlineStyle: 'none',
+      },
+    },
+    input: {
+      flex: '1',
+      minWidth: '0',
+      alignSelf: 'stretch',
+      padding: '0',
+      borderStyle: 'none',
+      bg: 'transparent',
+      outlineStyle: 'none',
+      fontSize: '14px',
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
+      cursor: 'default',
+      outlineStyle: 'none',
+      _motionSafe: {
+        transitionProperty: 'background-color',
+        transitionDuration: 'fast',
+        transitionTimingFunction: 'ease-out',
+      },
+      _hover: { bg: 'hover' },
+      _pressed: { bg: 'pressed' },
+      _disabled: { bg: 'transparent' },
+    },
+    icon: {
+      flexShrink: '0',
+      color: 'text-soft',
+      _motionSafe: {
+        transitionProperty: 'transform',
+        transitionDuration: 'fast',
+        transitionTimingFunction: 'ease-out',
+      },
+      '[data-open] &': { transform: 'rotate(180deg)' },
+      '[data-disabled] &': { color: 'text-disabled' },
+    },
+    description: {
+      fontSize: '12px',
+      lineHeight: '16px',
+      fontWeight: 'normal',
+      color: 'text-soft',
+    },
+    error: {
+      fontSize: '12px',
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
+      outlineStyle: 'none',
+      '&[data-placement=top]': { '--combo-box-slide': '4px' },
+      _motionSafe: {
+        '&[data-entering]': {
+          animation: 'comboBoxPopoverIn 150ms ease-out',
+        },
+        '&[data-exiting]': {
+          animation: 'comboBoxPopoverOut 100ms ease-in forwards',
+        },
+      },
+    },
+    listbox: {
+      display: 'flex',
+      flexDirection: 'column',
+      flex: '1',
+      minHeight: '0',
+      overflowY: 'auto',
+      outlineStyle: 'none',
+    },
+    option: {
+      display: 'flex',
+      alignItems: 'center',
+      flexShrink: '0',
+      gap: '2',
+      paddingInline: '2',
+      bg: 'transparent',
+      cursor: 'default',
+      outlineStyle: 'none',
+      _hover: { bg: 'hover' },
+      '&[data-focused]': { bg: 'hover' },
+      _disabled: { bg: 'transparent' },
+    },
+    check: {
+      flexShrink: '0',
+      color: 'accent',
+      visibility: 'hidden',
+      '[data-selected] &': { visibility: 'visible' },
+      '[data-disabled] &': { visibility: 'hidden' },
+    },
+    optionLabel: {
+      minWidth: '0',
+      overflow: 'hidden',
+      textOverflow: 'ellipsis',
+      whiteSpace: 'nowrap',
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: 'normal',
+      color: 'text',
+      '[data-selected] &': { fontWeight: 'semibold' },
+      '[data-disabled] &': { color: 'text-disabled' },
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
+  defaultVariants: {
+    size: 'medium',
+  },
+});
```

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -12,6 +12,9 @@
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 
+import { css, cx } from '../styled-system/css';
+import { comboBox } from '../styled-system/recipes';
+import type { SystemStyleObject } from '../styled-system/types';
 import { CheckIcon, ChevronIcon } from './icons';
 
 export interface ComboBoxItem {
@@ -19,10 +22,36 @@
   name: string;
 }
 
-export interface ComboBoxProps extends Omit<
-  AriaComboBoxProps<ComboBoxItem>,
-  'children' | 'items'
-> {
+/**
+ * Style overrides, one Panda style object per part. Each is merged over the
+ * `comboBox` slot recipe (see `ComboBox.recipe.ts`) and wins over it,
+ * conditions included: `fieldCss={{ _hover: { borderColor: 'brand' } }}`.
+ *
+ * `css` styles the root. Token values can be overridden the same way, with
+ * CSS variables: `css={{ '--colors-accent': '{colors.brand}' }}`. The popover
+ * is rendered in a portal outside the root, so set the variables it uses on
+ * `popoverCss` as well.
+ */
+export interface ComboBoxStyleProps {
+  css?: SystemStyleObject;
+  labelCss?: SystemStyleObject;
+  fieldCss?: SystemStyleObject;
+  inputCss?: SystemStyleObject;
+  buttonCss?: SystemStyleObject;
+  iconCss?: SystemStyleObject;
+  descriptionCss?: SystemStyleObject;
+  errorCss?: SystemStyleObject;
+  popoverCss?: SystemStyleObject;
+  listboxCss?: SystemStyleObject;
+  optionCss?: SystemStyleObject;
+  checkCss?: SystemStyleObject;
+  optionLabelCss?: SystemStyleObject;
+}
+
+export interface ComboBoxProps
+  extends
+    Omit<AriaComboBoxProps<ComboBoxItem>, 'children' | 'items'>,
+    ComboBoxStyleProps {
   items: ComboBoxItem[];
   label: string;
   placeholder?: string;
@@ -32,10 +61,21 @@
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * Turns a `css` / `*Css` prop into class names. Panda extracts the style
+ * object where the prop is written, at the call site of `<ComboBox>`, so the
+ * argument being dynamic here is expected.
+ */
+function styles(style: SystemStyleObject | undefined) {
+  // eslint-disable-next-line @pandacss/no-dynamic-styling -- extracted at the call site
+  return style ? css(style) : undefined;
+}
+
+/**
+ * A ComboBox built on React Aria Components, styled by the `comboBox` slot
+ * recipe.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * `data-size` attribute.
  */
 export function ComboBox({
   items,
@@ -44,31 +84,98 @@
   description,
   errorMessage,
   size = 'medium',
+  className,
+  css: rootCss,
+  labelCss,
+  fieldCss,
+  inputCss,
+  buttonCss,
+  iconCss,
+  descriptionCss,
+  errorCss,
+  popoverCss,
+  listboxCss,
+  optionCss,
+  checkCss,
+  optionLabelCss,
   ...props
 }: ComboBoxProps) {
+  const classes = comboBox({ size });
+  const root = cx(classes.root, styles(rootCss));
+  const option = cx(classes.option, styles(optionCss));
+  const check = cx(classes.check, styles(checkCss));
+  const optionLabel = cx(classes.optionLabel, styles(optionLabelCss));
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
+      className={
+        typeof className === 'function'
+          ? (renderProps) => cx(root, className(renderProps))
+          : cx(root, className)
+      }
+    >
+      <Label data-part="label" className={cx(classes.label, styles(labelCss))}>
+        {label}
+      </Label>
+      <Group data-part="field" className={cx(classes.field, styles(fieldCss))}>
+        <Input
+          data-part="input"
+          placeholder={placeholder}
+          className={cx(classes.input, styles(inputCss))}
+        />
+        <Button
+          data-part="button"
+          className={cx(classes.button, styles(buttonCss))}
+        >
+          <ChevronIcon
+            data-part="icon"
+            className={cx(classes.icon, styles(iconCss))}
+          />
         </Button>
       </Group>
       {description && (
-        <Text slot="description" data-part="description">
+        <Text
+          slot="description"
+          data-part="description"
+          className={cx(classes.description, styles(descriptionCss))}
+        >
           {description}
         </Text>
       )}
       {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
+        <FieldError
+          data-part="error"
+          className={cx(classes.error, styles(errorCss))}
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
+        className={cx(classes.popover, styles(popoverCss))}
+      >
+        <ListBox
+          data-part="listbox"
+          className={cx(classes.listbox, styles(listboxCss))}
+        >
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
+            <ListBoxItem
+              id={item.id}
+              textValue={item.name}
+              data-part="option"
+              className={option}
+            >
+              <CheckIcon data-part="check" className={check} />
+              <span data-part="option-label" className={optionLabel}>
+                {item.name}
+              </span>
             </ListBoxItem>
           )}
         </ListBox>
```
