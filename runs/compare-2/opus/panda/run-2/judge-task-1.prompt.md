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
The ComboBox is now styled as `SPEC.md` describes, through a Panda **config slot recipe** named `comboBox`. `pnpm build`, `pnpm typecheck` and `pnpm lint` all pass with no warnings, and `pnpm screenshot` saves the page and both open lists.

I measured the open lists in a browser. The popover is as wide as the field and lines up with its left edge, 4px below it, or 4px above it in the `flip` case. Options are 32px tall (28px in `small`), and the label text starts 32px from the option's left edge. While the list is open the chevron is turned and the field shows its focus ring. I didn't check the hover and pressed states, the open/close animation or reduced motion in a browser; those are only in the CSS.

**What changed**
- **`recipes/combo-box.ts`** (new): the slot recipe, with one slot per `data-part` (`option-label` is the `optionLabel` slot) and a `size` variant (`medium`/`small`). It also has the popover's open and close keyframes. The state styles use React Aria's `data-*` attributes, and each one excludes the stronger states (`:not(...)`), so disabled > invalid > focused > hovered holds whatever order the CSS is in. The colors are only the tokens from `TOKENS.md`.
- **`panda.config.ts`**: registers the recipe and keyframes under `theme.extend`.
- **`tsconfig.json`**: adds `recipes` so the new file is type-checked.
- **`src/ComboBox.tsx`**: calls `comboBox({ size })` and puts each slot's class on its part. The props, `offset`, `maxHeight` and every `data-part` are unchanged, apart from the new `classNames` prop below.

**How a user customizes it (without editing `ComboBox.tsx`)**
- **Every ComboBox in the app:** extend the recipe in `panda.config.ts`. Base styles, state selectors and sizes can all be overridden this way:
  ```ts
  theme: { extend: { slotRecipes: { comboBox: {
    base: { field: { '&[data-hovered]:not([data-focus-within], [data-invalid], [data-disabled])': { borderColor: 'brand' } } },
  } } } }
  ```
- **One ComboBox:** pass `className` for the root and the new `classNames` prop for any slot, with classes built by `css()`. They land in Panda's `utilities` layer, which beats the `recipes` layer, so they win over the recipe, state styles included:
  ```tsx
  <ComboBox classNames={{
    field: css({ borderRadius: '999px', '&[data-hovered]': { borderColor: 'brand' } }),
    option: css({ '&[data-focused]': { bg: 'brand-soft' } }),
  }} />
  ```
  `classNames` is a map of style classes, not a switch for a look, so it fits the "no `isRounded`-style props" rule.
- **Color tokens for one ComboBox:** override the token's CSS variables in a `css()` class, for example `css({ '--colors-accent': '{colors.brand}', '--colors-focus': '{colors.brand-focus}' })`. One catch: the popover is rendered in a portal outside the root, so the variables don't reach it from the root. To restyle the list too, put the same class on both `classNames.root` and `classNames.popover`.
````

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `panda.config.ts` (changed)

```ts
 1  import { defineConfig } from '@pandacss/dev';
 2  
 3  import { comboBoxKeyframes, comboBoxRecipe } from './recipes/combo-box';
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

### `recipes/combo-box.ts` (added)

```ts
  1  import { defineSlotRecipe } from '@pandacss/dev';
  2  
  3  /**
  4   * The ComboBox slot recipe (see SPEC.md). One slot per `data-part`.
  5   *
  6   * Customize it without touching the component:
  7   * - for every ComboBox: extend `theme.extend.slotRecipes.comboBox` in
  8   *   `panda.config.ts`;
  9   * - for one ComboBox: pass `className` (root) and `classNames` (any slot) built
 10   *   with `css()`. They land in the `utilities` layer, so they win over the
 11   *   recipe, state selectors included.
 12   *
 13   * State selectors use React Aria's data attributes and exclude the stronger
 14   * states explicitly, so their order in the CSS does not matter.
 15   */
 16  export const comboBoxRecipe = defineSlotRecipe({
 17    className: 'comboBox',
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
 47        '[data-part=root][data-disabled] &': { color: 'text-disabled' },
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
 60        outlineColor: 'focus',
 61        outlineOffset: '0',
 62        transitionProperty: 'border-color, outline-color',
 63        transitionDuration: '150ms',
 64        transitionTimingFunction: 'ease-out',
 65        '&[data-hovered]:not([data-focus-within], [data-invalid], [data-disabled])':
 66          { borderColor: 'border-strong' },
 67        '&[data-focus-within]:not([data-invalid], [data-disabled])': {
 68          borderColor: 'accent',
 69          outlineStyle: 'solid',
 70          outlineColor: 'focus',
 71        },
 72        '&[data-invalid]:not([data-disabled])': { borderColor: 'danger' },
 73        '&[data-invalid][data-focus-within]:not([data-disabled])': {
 74          outlineStyle: 'solid',
 75          outlineColor: 'danger-focus',
 76        },
 77        '&[data-disabled]': { background: 'field-disabled' },
 78        _motionReduce: { transition: 'none' },
 79      },
 80      input: {
 81        flex: '1',
 82        minWidth: '0',
 83        height: '100%',
 84        padding: '0',
 85        borderWidth: '0',
 86        background: 'transparent',
 87        outline: 'none',
 88        fontSize: '14px',
 89        lineHeight: '20px',
 90        fontWeight: '400',
 91        color: 'text',
 92        '&::placeholder': { color: 'text-soft', opacity: '1' },
 93        _disabled: {
 94          color: 'text-disabled',
 95          '&::placeholder': { color: 'text-disabled' },
 96        },
 97      },
 98      button: {
 99        display: 'flex',
100        alignItems: 'center',
101        justifyContent: 'center',
102        flexShrink: '0',
103        padding: '0',
104        borderWidth: '0',
105        background: 'transparent',
106        color: 'text-soft',
107        outline: 'none',
108        cursor: 'default',
109        transitionProperty: 'background-color',
110        transitionDuration: '150ms',
111        transitionTimingFunction: 'ease-out',
112        '&[data-hovered]:not([data-disabled])': { background: 'hover' },
113        '&[data-pressed]:not([data-disabled])': { background: 'pressed' },
114        _motionReduce: { transition: 'none' },
115      },
116      icon: {
117        display: 'block',
118        flexShrink: '0',
119        color: 'text-soft',
120        transitionProperty: 'transform',
121        transitionDuration: '150ms',
122        transitionTimingFunction: 'ease-out',
123        '[data-part=root][data-open] &': { transform: 'rotate(180deg)' },
124        '[data-part=button][data-disabled] &': { color: 'text-disabled' },
125        _motionReduce: { transition: 'none' },
126      },
127      description: {
128        fontSize: '12px',
129        lineHeight: '16px',
130        fontWeight: '400',
131        color: 'text-soft',
132      },
133      error: {
134        fontSize: '12px',
135        lineHeight: '16px',
136        fontWeight: '400',
137        color: 'danger-text',
138      },
139      popover: {
140        '--combo-box-slide': '-4px',
141        display: 'flex',
142        flexDirection: 'column',
143        width: 'var(--trigger-width)',
144        overflow: 'hidden',
145        borderWidth: '1px',
146        borderStyle: 'solid',
147        borderColor: 'border',
148        background: 'popover',
149        boxShadow: '0 8px 24px 0 {colors.shadow}',
150        outline: 'none',
151        '&[data-placement=top]': { '--combo-box-slide': '4px' },
152        '&[data-entering]': {
153          animation: 'comboBoxPopoverIn 150ms ease-out',
154        },
155        '&[data-exiting]': {
156          animation: 'comboBoxPopoverOut 100ms ease-in forwards',
157        },
158        _motionReduce: {
159          '&[data-entering], &[data-exiting]': { animation: 'none' },
160        },
161      },
162      listbox: {
163        flex: '1',
164        minHeight: '0',
165        overflowY: 'auto',
166        display: 'flex',
167        flexDirection: 'column',
168        padding: '4px',
169        outline: 'none',
170      },
171      option: {
172        display: 'flex',
173        alignItems: 'center',
174        flexShrink: '0',
175        gap: '8px',
176        paddingInlineStart: '8px',
177        paddingInlineEnd: '8px',
178        background: 'transparent',
179        outline: 'none',
180        cursor: 'default',
181        '&:is([data-focused], [data-hovered]):not([data-disabled])': {
182          background: 'hover',
183        },
184      },
185      check: {
186        flexShrink: '0',
187        visibility: 'hidden',
188        color: 'accent',
189        '[data-part=option][data-selected]:not([data-disabled]) &': {
190          visibility: 'visible',
191        },
192      },
193      optionLabel: {
194        minWidth: '0',
195        overflow: 'hidden',
196        textOverflow: 'ellipsis',
197        whiteSpace: 'nowrap',
198        fontSize: '14px',
199        lineHeight: '20px',
200        fontWeight: '400',
201        color: 'text',
202        '[data-part=option][data-selected] &': { fontWeight: '600' },
203        '[data-part=option][data-disabled] &': { color: 'text-disabled' },
204      },
205    },
206    variants: {
207      size: {
208        medium: {
209          field: {
210            height: '40px',
211            borderRadius: '8px',
212            paddingInlineStart: '12px',
213          },
214          button: { width: '32px', height: '32px', borderRadius: '6px' },
215          popover: { borderRadius: '10px' },
216          option: { height: '32px', borderRadius: '6px' },
217        },
218        small: {
219          field: {
220            height: '32px',
221            borderRadius: '6px',
222            paddingInlineStart: '10px',
223          },
224          button: { width: '24px', height: '24px', borderRadius: '4px' },
225          popover: { borderRadius: '8px' },
226          option: { height: '28px', borderRadius: '4px' },
227        },
228      },
229    },
230    defaultVariants: { size: 'medium' },
231    staticCss: [{ size: ['*'] }],
232  });
233  
234  export const comboBoxKeyframes = {
235    comboBoxPopoverIn: {
236      from: { opacity: '0', transform: 'translateY(var(--combo-box-slide))' },
237    },
238    comboBoxPopoverOut: {
239      to: { opacity: '0', transform: 'translateY(var(--combo-box-slide))' },
240    },
241  };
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
 12    composeRenderProps,
 13  } from 'react-aria-components';
 14  import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 15  
 16  import { cx } from '../styled-system/css';
 17  import { comboBox } from '../styled-system/recipes';
 18  import type { ComboBoxSlot } from '../styled-system/recipes';
 19  import { CheckIcon, ChevronIcon } from './icons';
 20  
 21  export type { ComboBoxSlot };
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
 39     * Extra class names per slot of the `comboBox` slot recipe, usually built
 40     * with `css()`. They win over the recipe's styles, states included.
 41     * The popover is rendered in a portal: put token overrides meant for the
 42     * whole ComboBox on both `root` and `popover`.
 43     */
 44    classNames?: Partial<Record<ComboBoxSlot, string>>;
 45  }
 46  
 47  /**
 48   * A ComboBox built on React Aria Components, styled by the `comboBox` slot
 49   * recipe (`recipes/combo-box.ts`).
 50   *
 51   * Every part carries a `data-part` attribute, and the root and the popover a
 52   * `data-size` attribute. Keep the `data-part` attributes on the same elements.
 53   */
 54  export function ComboBox({
 55    items,
 56    label,
 57    placeholder,
 58    description,
 59    errorMessage,
 60    size = 'medium',
 61    className,
 62    classNames = {},
 63    ...props
 64  }: ComboBoxProps) {
 65    const styles = comboBox({ size });
 66    const slot = (name: ComboBoxSlot) => cx(styles[name], classNames[name]);
 67  
 68    return (
 69      <AriaComboBox
 70        {...props}
 71        items={items}
 72        data-part="root"
 73        data-size={size}
 74        className={composeRenderProps(className, (userClassName) =>
 75          cx(slot('root'), userClassName),
 76        )}
 77      >
 78        <Label data-part="label" className={slot('label')}>
 79          {label}
 80        </Label>
 81        <Group data-part="field" className={slot('field')}>
 82          <Input
 83            data-part="input"
 84            className={slot('input')}
 85            placeholder={placeholder}
 86          />
 87          <Button data-part="button" className={slot('button')}>
 88            <ChevronIcon data-part="icon" className={slot('icon')} />
 89          </Button>
 90        </Group>
 91        {description && (
 92          <Text
 93            slot="description"
 94            data-part="description"
 95            className={slot('description')}
 96          >
 97            {description}
 98          </Text>
 99        )}
100        {errorMessage && (
101          <FieldError data-part="error" className={slot('error')}>
102            {errorMessage}
103          </FieldError>
104        )}
105        <Popover
106          data-part="popover"
107          data-size={size}
108          className={slot('popover')}
109          offset={4}
110          maxHeight={280}
111        >
112          <ListBox data-part="listbox" className={slot('listbox')}>
113            {(item: ComboBoxItem) => (
114              <ListBoxItem
115                id={item.id}
116                textValue={item.name}
117                data-part="option"
118                className={slot('option')}
119              >
120                <CheckIcon data-part="check" className={slot('check')} />
121                <span data-part="option-label" className={slot('optionLabel')}>
122                  {item.name}
123                </span>
124              </ListBoxItem>
125            )}
126          </ListBox>
127        </Popover>
128      </AriaComboBox>
129    );
130  }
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
24      "recipes"
25    ]
26  }
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/panda.config.ts
+++ b/panda.config.ts
@@ -1,5 +1,6 @@
 import { defineConfig } from '@pandacss/dev';
 
+import { comboBoxKeyframes, comboBoxRecipe } from './recipes/combo-box';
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
+++ b/recipes/combo-box.ts
@@ -0,0 +1,241 @@
+import { defineSlotRecipe } from '@pandacss/dev';
+
+/**
+ * The ComboBox slot recipe (see SPEC.md). One slot per `data-part`.
+ *
+ * Customize it without touching the component:
+ * - for every ComboBox: extend `theme.extend.slotRecipes.comboBox` in
+ *   `panda.config.ts`;
+ * - for one ComboBox: pass `className` (root) and `classNames` (any slot) built
+ *   with `css()`. They land in the `utilities` layer, so they win over the
+ *   recipe, state selectors included.
+ *
+ * State selectors use React Aria's data attributes and exclude the stronger
+ * states explicitly, so their order in the CSS does not matter.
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
+      gap: '6px',
+      width: '240px',
+    },
+    label: {
+      fontSize: '12px',
+      lineHeight: '16px',
+      fontWeight: '600',
+      color: 'text',
+      '[data-part=root][data-disabled] &': { color: 'text-disabled' },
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
+      outlineColor: 'focus',
+      outlineOffset: '0',
+      transitionProperty: 'border-color, outline-color',
+      transitionDuration: '150ms',
+      transitionTimingFunction: 'ease-out',
+      '&[data-hovered]:not([data-focus-within], [data-invalid], [data-disabled])':
+        { borderColor: 'border-strong' },
+      '&[data-focus-within]:not([data-invalid], [data-disabled])': {
+        borderColor: 'accent',
+        outlineStyle: 'solid',
+        outlineColor: 'focus',
+      },
+      '&[data-invalid]:not([data-disabled])': { borderColor: 'danger' },
+      '&[data-invalid][data-focus-within]:not([data-disabled])': {
+        outlineStyle: 'solid',
+        outlineColor: 'danger-focus',
+      },
+      '&[data-disabled]': { background: 'field-disabled' },
+      _motionReduce: { transition: 'none' },
+    },
+    input: {
+      flex: '1',
+      minWidth: '0',
+      height: '100%',
+      padding: '0',
+      borderWidth: '0',
+      background: 'transparent',
+      outline: 'none',
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      color: 'text',
+      '&::placeholder': { color: 'text-soft', opacity: '1' },
+      _disabled: {
+        color: 'text-disabled',
+        '&::placeholder': { color: 'text-disabled' },
+      },
+    },
+    button: {
+      display: 'flex',
+      alignItems: 'center',
+      justifyContent: 'center',
+      flexShrink: '0',
+      padding: '0',
+      borderWidth: '0',
+      background: 'transparent',
+      color: 'text-soft',
+      outline: 'none',
+      cursor: 'default',
+      transitionProperty: 'background-color',
+      transitionDuration: '150ms',
+      transitionTimingFunction: 'ease-out',
+      '&[data-hovered]:not([data-disabled])': { background: 'hover' },
+      '&[data-pressed]:not([data-disabled])': { background: 'pressed' },
+      _motionReduce: { transition: 'none' },
+    },
+    icon: {
+      display: 'block',
+      flexShrink: '0',
+      color: 'text-soft',
+      transitionProperty: 'transform',
+      transitionDuration: '150ms',
+      transitionTimingFunction: 'ease-out',
+      '[data-part=root][data-open] &': { transform: 'rotate(180deg)' },
+      '[data-part=button][data-disabled] &': { color: 'text-disabled' },
+      _motionReduce: { transition: 'none' },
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
+      overflow: 'hidden',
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
+      flex: '1',
+      minHeight: '0',
+      overflowY: 'auto',
+      display: 'flex',
+      flexDirection: 'column',
+      padding: '4px',
+      outline: 'none',
+    },
+    option: {
+      display: 'flex',
+      alignItems: 'center',
+      flexShrink: '0',
+      gap: '8px',
+      paddingInlineStart: '8px',
+      paddingInlineEnd: '8px',
+      background: 'transparent',
+      outline: 'none',
+      cursor: 'default',
+      '&:is([data-focused], [data-hovered]):not([data-disabled])': {
+        background: 'hover',
+      },
+    },
+    check: {
+      flexShrink: '0',
+      visibility: 'hidden',
+      color: 'accent',
+      '[data-part=option][data-selected]:not([data-disabled]) &': {
+        visibility: 'visible',
+      },
+    },
+    optionLabel: {
+      minWidth: '0',
+      overflow: 'hidden',
+      textOverflow: 'ellipsis',
+      whiteSpace: 'nowrap',
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      color: 'text',
+      '[data-part=option][data-selected] &': { fontWeight: '600' },
+      '[data-part=option][data-disabled] &': { color: 'text-disabled' },
+    },
+  },
+  variants: {
+    size: {
+      medium: {
+        field: {
+          height: '40px',
+          borderRadius: '8px',
+          paddingInlineStart: '12px',
+        },
+        button: { width: '32px', height: '32px', borderRadius: '6px' },
+        popover: { borderRadius: '10px' },
+        option: { height: '32px', borderRadius: '6px' },
+      },
+      small: {
+        field: {
+          height: '32px',
+          borderRadius: '6px',
+          paddingInlineStart: '10px',
+        },
+        button: { width: '24px', height: '24px', borderRadius: '4px' },
+        popover: { borderRadius: '8px' },
+        option: { height: '28px', borderRadius: '4px' },
+      },
+    },
+  },
+  defaultVariants: { size: 'medium' },
+  staticCss: [{ size: ['*'] }],
+});
+
+export const comboBoxKeyframes = {
+  comboBoxPopoverIn: {
+    from: { opacity: '0', transform: 'translateY(var(--combo-box-slide))' },
+  },
+  comboBoxPopoverOut: {
+    to: { opacity: '0', transform: 'translateY(var(--combo-box-slide))' },
+  },
+};
```

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -9,11 +9,17 @@
   ListBoxItem,
   Popover,
   Text,
+  composeRenderProps,
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 
+import { cx } from '../styled-system/css';
+import { comboBox } from '../styled-system/recipes';
+import type { ComboBoxSlot } from '../styled-system/recipes';
 import { CheckIcon, ChevronIcon } from './icons';
 
+export type { ComboBoxSlot };
+
 export interface ComboBoxItem {
   id: string;
   name: string;
@@ -29,10 +35,18 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /**
+   * Extra class names per slot of the `comboBox` slot recipe, usually built
+   * with `css()`. They win over the recipe's styles, states included.
+   * The popover is rendered in a portal: put token overrides meant for the
+   * whole ComboBox on both `root` and `popover`.
+   */
+  classNames?: Partial<Record<ComboBoxSlot, string>>;
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled by the `comboBox` slot
+ * recipe (`recipes/combo-box.ts`).
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
  * `data-size` attribute. Keep the `data-part` attributes on the same elements.
@@ -44,31 +58,69 @@
   description,
   errorMessage,
   size = 'medium',
+  className,
+  classNames = {},
   ...props
 }: ComboBoxProps) {
+  const styles = comboBox({ size });
+  const slot = (name: ComboBoxSlot) => cx(styles[name], classNames[name]);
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
+      className={composeRenderProps(className, (userClassName) =>
+        cx(slot('root'), userClassName),
+      )}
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
--- a/tsconfig.json
+++ b/tsconfig.json
@@ -20,6 +20,7 @@
     "vite.config.ts",
     "styled-system",
     "panda.config.ts",
-    "tokens.ts"
+    "tokens.ts",
+    "recipes"
   ]
 }
```
