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
The ComboBox is styled to `SPEC.md` with a Panda slot recipe. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass. I looked at the open-list and page screenshots, and they match the spec. I did not check the closing animation, the opens-above-the-field animation, or reduced motion in a browser.

**How it is built**
- The `comboBox` slot recipe is in `comboBox.recipe.ts` and is registered in `panda.config.ts`. It has one slot per `data-part` and uses only the tokens from `TOKENS.md`.
- Sizes and states are selectors on the `data-size`, `data-hovered`, `data-focus-within`, `data-invalid`, `data-disabled`, `data-open`, `data-selected` and `data-placement` attributes. The recipe has no variant props.
- The four open/close animations are keyframes in the config.
- `src/ComboBox.tsx` applies the recipe's classes to each part. It keeps all `data-part` attributes, `offset={4}` and `maxHeight={280}`.

**How a user customizes it**
- **Per part, without editing the component:** pass `classNames`, an object keyed by part name (`root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check`, `optionLabel`). Each value is a class string, usually from `css()`. The root also accepts `className`.
- **Why overrides win:** they are Panda utilities, which sit in a later cascade layer than the recipe.
- **One state:** use the state's selector, for example `classNames={{ field: css({ '&[data-hovered]': { borderColor: 'brand' } }) }}`.
- **Color tokens for one ComboBox:** override the CSS variables on the root, for example `classNames={{ root: css({ '--colors-accent': '{colors.brand}' }) }}`.
- **For every ComboBox:** edit the `comboBox` recipe in the config, or override it in a preset.

The spec says the input text starts 12px "after" the field's left border. I read that as 12px of padding inside the border (10px for `small`).
```

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `comboBox.recipe.ts` (added)

```ts
  1  import { defineSlotRecipe } from '@pandacss/dev';
  2  
  3  const ease150 = '150ms ease-out';
  4  
  5  /**
  6   * The ComboBox slot recipe. One slot per `data-part`. Sizes are read from the
  7   * `data-size` attribute (set on the root and on the popover), so the recipe
  8   * needs no variant prop.
  9   */
 10  export const comboBoxRecipe = defineSlotRecipe({
 11    className: 'comboBox',
 12    description: 'A ComboBox built on React Aria Components',
 13    slots: [
 14      'root',
 15      'label',
 16      'field',
 17      'input',
 18      'button',
 19      'icon',
 20      'description',
 21      'error',
 22      'popover',
 23      'listbox',
 24      'option',
 25      'check',
 26      'optionLabel',
 27    ],
 28    base: {
 29      root: {
 30        display: 'flex',
 31        flexDirection: 'column',
 32        gap: '6px',
 33        width: '240px',
 34      },
 35      label: {
 36        fontSize: '12px',
 37        lineHeight: '16px',
 38        fontWeight: '600',
 39        color: 'text',
 40        '[data-part="root"][data-disabled] &': { color: 'text-disabled' },
 41      },
 42      field: {
 43        display: 'flex',
 44        alignItems: 'center',
 45        gap: '4px',
 46        height: '40px',
 47        paddingInlineStart: '12px',
 48        paddingInlineEnd: '4px',
 49        borderWidth: '1px',
 50        borderStyle: 'solid',
 51        borderColor: 'border',
 52        rounded: '8px',
 53        background: 'field',
 54        outlineWidth: '2px',
 55        outlineStyle: 'solid',
 56        outlineColor: 'transparent',
 57        outlineOffset: '0px',
 58        transition: `border-color ${ease150}, outline-color ${ease150}`,
 59        '[data-size="small"] &': {
 60          height: '32px',
 61          rounded: '6px',
 62          paddingInlineStart: '10px',
 63        },
 64        // Strongest state first: disabled, invalid, focused, hovered.
 65        '&[data-hovered]:not([data-disabled], [data-invalid], [data-focus-within])':
 66          { borderColor: 'border-strong' },
 67        '&[data-focus-within]:not([data-disabled], [data-invalid])': {
 68          borderColor: 'accent',
 69          outlineColor: 'focus',
 70        },
 71        '&[data-invalid]:not([data-disabled])': { borderColor: 'danger' },
 72        '&[data-invalid][data-focus-within]:not([data-disabled])': {
 73          outlineColor: 'danger-focus',
 74        },
 75        '&[data-disabled]': {
 76          borderColor: 'border',
 77          background: 'field-disabled',
 78          outlineColor: 'transparent',
 79        },
 80        _motionReduce: { transition: 'none' },
 81      },
 82      input: {
 83        flex: '1',
 84        minWidth: '0',
 85        padding: '0',
 86        border: 'none',
 87        background: 'transparent',
 88        outline: 'none',
 89        fontSize: '14px',
 90        lineHeight: '20px',
 91        fontWeight: '400',
 92        color: 'text',
 93        '&::placeholder': { color: 'text-soft' },
 94        '&[data-disabled]': { color: 'text-disabled' },
 95        '&[data-disabled]::placeholder': { color: 'text-disabled' },
 96      },
 97      button: {
 98        display: 'flex',
 99        alignItems: 'center',
100        justifyContent: 'center',
101        flexShrink: '0',
102        width: '32px',
103        height: '32px',
104        padding: '0',
105        border: 'none',
106        outline: 'none',
107        rounded: '6px',
108        background: 'transparent',
109        color: 'text-soft',
110        cursor: 'pointer',
111        transition: `background-color ${ease150}`,
112        '[data-size="small"] &': {
113          width: '24px',
114          height: '24px',
115          rounded: '4px',
116        },
117        '&[data-hovered]:not([data-disabled])': { background: 'hover' },
118        '&[data-pressed]:not([data-disabled])': { background: 'pressed' },
119        '&[data-disabled]': {
120          background: 'transparent',
121          color: 'text-disabled',
122          cursor: 'default',
123        },
124        _motionReduce: { transition: 'none' },
125      },
126      icon: {
127        display: 'block',
128        flexShrink: '0',
129        transition: `transform ${ease150}`,
130        '[data-part="root"][data-open] &': { transform: 'rotate(180deg)' },
131        _motionReduce: { transition: 'none' },
132      },
133      description: {
134        fontSize: '12px',
135        lineHeight: '16px',
136        fontWeight: '400',
137        color: 'text-soft',
138      },
139      error: {
140        fontSize: '12px',
141        lineHeight: '16px',
142        fontWeight: '400',
143        color: 'danger-text',
144      },
145      popover: {
146        display: 'flex',
147        flexDirection: 'column',
148        width: 'var(--trigger-width)',
149        padding: '4px',
150        borderWidth: '1px',
151        borderStyle: 'solid',
152        borderColor: 'border',
153        rounded: '10px',
154        background: 'popover',
155        boxShadow: '0 8px 24px 0 {colors.shadow}',
156        '&[data-size="small"]': { rounded: '8px' },
157        '&[data-placement="bottom"]': {
158          '&[data-entering]': {
159            animation: 'comboBoxInBottom 150ms ease-out',
160          },
161          '&[data-exiting]': {
162            animation: 'comboBoxOutBottom 100ms ease-in forwards',
163          },
164        },
165        '&[data-placement="top"]': {
166          '&[data-entering]': { animation: 'comboBoxInTop 150ms ease-out' },
167          '&[data-exiting]': {
168            animation: 'comboBoxOutTop 100ms ease-in forwards',
169          },
170        },
171        _motionReduce: {
172          '&[data-entering], &[data-exiting]': { animation: 'none' },
173        },
174      },
175      listbox: {
176        flex: '1',
177        minHeight: '0',
178        overflowY: 'auto',
179        outline: 'none',
180      },
181      option: {
182        display: 'flex',
183        alignItems: 'center',
184        gap: '8px',
185        height: '32px',
186        paddingInlineStart: '8px',
187        paddingInlineEnd: '8px',
188        rounded: '6px',
189        background: 'transparent',
190        color: 'text',
191        cursor: 'pointer',
192        outline: 'none',
193        '[data-part="popover"][data-size="small"] &': {
194          height: '28px',
195          rounded: '4px',
196        },
197        '&[data-hovered], &[data-focused]': { background: 'hover' },
198        '&[data-disabled]': {
199          background: 'transparent',
200          color: 'text-disabled',
201          cursor: 'default',
202        },
203      },
204      check: {
205        flexShrink: '0',
206        visibility: 'hidden',
207        color: 'accent',
208        '[data-part="option"][data-selected]:not([data-disabled]) &': {
209          visibility: 'visible',
210        },
211      },
212      optionLabel: {
213        fontSize: '14px',
214        lineHeight: '20px',
215        fontWeight: '400',
216        '[data-part="option"][data-selected] &': { fontWeight: '600' },
217      },
218    },
219  });
220  
221  export const comboBoxKeyframes = {
222    comboBoxInBottom: {
223      from: { opacity: '0', transform: 'translateY(-4px)' },
224      to: { opacity: '1', transform: 'translateY(0)' },
225    },
226    comboBoxInTop: {
227      from: { opacity: '0', transform: 'translateY(4px)' },
228      to: { opacity: '1', transform: 'translateY(0)' },
229    },
230    comboBoxOutBottom: {
231      from: { opacity: '1', transform: 'translateY(0)' },
232      to: { opacity: '0', transform: 'translateY(-4px)' },
233    },
234    comboBoxOutTop: {
235      from: { opacity: '1', transform: 'translateY(0)' },
236      to: { opacity: '0', transform: 'translateY(4px)' },
237    },
238  };
```

### `panda.config.ts` (changed)

```ts
 1  import { defineConfig } from '@pandacss/dev';
 2  
 3  import { comboBoxKeyframes, comboBoxRecipe } from './comboBox.recipe';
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
 15  import { comboBox } from '../styled-system/recipes';
 16  import { cx } from '../styled-system/css';
 17  import { CheckIcon, ChevronIcon } from './icons';
 18  
 19  export interface ComboBoxItem {
 20    id: string;
 21    name: string;
 22  }
 23  
 24  export interface ComboBoxProps extends Omit<
 25    AriaComboBoxProps<ComboBoxItem>,
 26    'children' | 'items'
 27  > {
 28    items: ComboBoxItem[];
 29    label: string;
 30    placeholder?: string;
 31    description?: string;
 32    errorMessage?: string;
 33    size?: 'small' | 'medium';
 34    /**
 35     * Extra class names per part, e.g. `css({ ... })` results. They are
 36     * utilities, so they win over the recipe. The root also takes `className`.
 37     */
 38    classNames?: Partial<Record<ComboBoxPart, string>>;
 39  }
 40  
 41  export type ComboBoxPart =
 42    | 'root'
 43    | 'label'
 44    | 'field'
 45    | 'input'
 46    | 'button'
 47    | 'icon'
 48    | 'description'
 49    | 'error'
 50    | 'popover'
 51    | 'listbox'
 52    | 'option'
 53    | 'check'
 54    | 'optionLabel';
 55  
 56  /**
 57   * A ComboBox built on React Aria Components, styled by the `comboBox` slot recipe.
 58   *
 59   * Every part carries a `data-part` attribute, and the root and the popover a
 60   * `data-size` attribute. Keep the `data-part` attributes on the same elements.
 61   */
 62  export function ComboBox({
 63    items,
 64    label,
 65    placeholder,
 66    description,
 67    errorMessage,
 68    size = 'medium',
 69    classNames = {},
 70    className,
 71    ...props
 72  }: ComboBoxProps) {
 73    const c = comboBox();
 74    return (
 75      <AriaComboBox
 76        {...props}
 77        items={items}
 78        data-part="root"
 79        data-size={size}
 80        className={(renderProps) =>
 81          cx(
 82            c.root,
 83            typeof className === 'function' ? className(renderProps) : className,
 84            classNames.root,
 85          )
 86        }
 87      >
 88        <Label data-part="label" className={cx(c.label, classNames.label)}>
 89          {label}
 90        </Label>
 91        <Group data-part="field" className={cx(c.field, classNames.field)}>
 92          <Input
 93            data-part="input"
 94            placeholder={placeholder}
 95            className={cx(c.input, classNames.input)}
 96          />
 97          <Button data-part="button" className={cx(c.button, classNames.button)}>
 98            <ChevronIcon
 99              data-part="icon"
100              className={cx(c.icon, classNames.icon)}
101            />
102          </Button>
103        </Group>
104        {description && (
105          <Text
106            slot="description"
107            data-part="description"
108            className={cx(c.description, classNames.description)}
109          >
110            {description}
111          </Text>
112        )}
113        {errorMessage && (
114          <FieldError data-part="error" className={cx(c.error, classNames.error)}>
115            {errorMessage}
116          </FieldError>
117        )}
118        <Popover
119          data-part="popover"
120          data-size={size}
121          offset={4}
122          maxHeight={280}
123          className={cx(c.popover, classNames.popover)}
124        >
125          <ListBox
126            data-part="listbox"
127            className={cx(c.listbox, classNames.listbox)}
128          >
129            {(item: ComboBoxItem) => (
130              <ListBoxItem
131                id={item.id}
132                textValue={item.name}
133                data-part="option"
134                className={cx(c.option, classNames.option)}
135              >
136                <CheckIcon
137                  data-part="check"
138                  className={cx(c.check, classNames.check)}
139                />
140                <span
141                  data-part="option-label"
142                  className={cx(c.optionLabel, classNames.optionLabel)}
143                >
144                  {item.name}
145                </span>
146              </ListBoxItem>
147            )}
148          </ListBox>
149        </Popover>
150      </AriaComboBox>
151    );
152  }
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- /dev/null
+++ b/comboBox.recipe.ts
@@ -0,0 +1,238 @@
+import { defineSlotRecipe } from '@pandacss/dev';
+
+const ease150 = '150ms ease-out';
+
+/**
+ * The ComboBox slot recipe. One slot per `data-part`. Sizes are read from the
+ * `data-size` attribute (set on the root and on the popover), so the recipe
+ * needs no variant prop.
+ */
+export const comboBoxRecipe = defineSlotRecipe({
+  className: 'comboBox',
+  description: 'A ComboBox built on React Aria Components',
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
+      '[data-part="root"][data-disabled] &': { color: 'text-disabled' },
+    },
+    field: {
+      display: 'flex',
+      alignItems: 'center',
+      gap: '4px',
+      height: '40px',
+      paddingInlineStart: '12px',
+      paddingInlineEnd: '4px',
+      borderWidth: '1px',
+      borderStyle: 'solid',
+      borderColor: 'border',
+      rounded: '8px',
+      background: 'field',
+      outlineWidth: '2px',
+      outlineStyle: 'solid',
+      outlineColor: 'transparent',
+      outlineOffset: '0px',
+      transition: `border-color ${ease150}, outline-color ${ease150}`,
+      '[data-size="small"] &': {
+        height: '32px',
+        rounded: '6px',
+        paddingInlineStart: '10px',
+      },
+      // Strongest state first: disabled, invalid, focused, hovered.
+      '&[data-hovered]:not([data-disabled], [data-invalid], [data-focus-within])':
+        { borderColor: 'border-strong' },
+      '&[data-focus-within]:not([data-disabled], [data-invalid])': {
+        borderColor: 'accent',
+        outlineColor: 'focus',
+      },
+      '&[data-invalid]:not([data-disabled])': { borderColor: 'danger' },
+      '&[data-invalid][data-focus-within]:not([data-disabled])': {
+        outlineColor: 'danger-focus',
+      },
+      '&[data-disabled]': {
+        borderColor: 'border',
+        background: 'field-disabled',
+        outlineColor: 'transparent',
+      },
+      _motionReduce: { transition: 'none' },
+    },
+    input: {
+      flex: '1',
+      minWidth: '0',
+      padding: '0',
+      border: 'none',
+      background: 'transparent',
+      outline: 'none',
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      color: 'text',
+      '&::placeholder': { color: 'text-soft' },
+      '&[data-disabled]': { color: 'text-disabled' },
+      '&[data-disabled]::placeholder': { color: 'text-disabled' },
+    },
+    button: {
+      display: 'flex',
+      alignItems: 'center',
+      justifyContent: 'center',
+      flexShrink: '0',
+      width: '32px',
+      height: '32px',
+      padding: '0',
+      border: 'none',
+      outline: 'none',
+      rounded: '6px',
+      background: 'transparent',
+      color: 'text-soft',
+      cursor: 'pointer',
+      transition: `background-color ${ease150}`,
+      '[data-size="small"] &': {
+        width: '24px',
+        height: '24px',
+        rounded: '4px',
+      },
+      '&[data-hovered]:not([data-disabled])': { background: 'hover' },
+      '&[data-pressed]:not([data-disabled])': { background: 'pressed' },
+      '&[data-disabled]': {
+        background: 'transparent',
+        color: 'text-disabled',
+        cursor: 'default',
+      },
+      _motionReduce: { transition: 'none' },
+    },
+    icon: {
+      display: 'block',
+      flexShrink: '0',
+      transition: `transform ${ease150}`,
+      '[data-part="root"][data-open] &': { transform: 'rotate(180deg)' },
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
+      display: 'flex',
+      flexDirection: 'column',
+      width: 'var(--trigger-width)',
+      padding: '4px',
+      borderWidth: '1px',
+      borderStyle: 'solid',
+      borderColor: 'border',
+      rounded: '10px',
+      background: 'popover',
+      boxShadow: '0 8px 24px 0 {colors.shadow}',
+      '&[data-size="small"]': { rounded: '8px' },
+      '&[data-placement="bottom"]': {
+        '&[data-entering]': {
+          animation: 'comboBoxInBottom 150ms ease-out',
+        },
+        '&[data-exiting]': {
+          animation: 'comboBoxOutBottom 100ms ease-in forwards',
+        },
+      },
+      '&[data-placement="top"]': {
+        '&[data-entering]': { animation: 'comboBoxInTop 150ms ease-out' },
+        '&[data-exiting]': {
+          animation: 'comboBoxOutTop 100ms ease-in forwards',
+        },
+      },
+      _motionReduce: {
+        '&[data-entering], &[data-exiting]': { animation: 'none' },
+      },
+    },
+    listbox: {
+      flex: '1',
+      minHeight: '0',
+      overflowY: 'auto',
+      outline: 'none',
+    },
+    option: {
+      display: 'flex',
+      alignItems: 'center',
+      gap: '8px',
+      height: '32px',
+      paddingInlineStart: '8px',
+      paddingInlineEnd: '8px',
+      rounded: '6px',
+      background: 'transparent',
+      color: 'text',
+      cursor: 'pointer',
+      outline: 'none',
+      '[data-part="popover"][data-size="small"] &': {
+        height: '28px',
+        rounded: '4px',
+      },
+      '&[data-hovered], &[data-focused]': { background: 'hover' },
+      '&[data-disabled]': {
+        background: 'transparent',
+        color: 'text-disabled',
+        cursor: 'default',
+      },
+    },
+    check: {
+      flexShrink: '0',
+      visibility: 'hidden',
+      color: 'accent',
+      '[data-part="option"][data-selected]:not([data-disabled]) &': {
+        visibility: 'visible',
+      },
+    },
+    optionLabel: {
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      '[data-part="option"][data-selected] &': { fontWeight: '600' },
+    },
+  },
+});
+
+export const comboBoxKeyframes = {
+  comboBoxInBottom: {
+    from: { opacity: '0', transform: 'translateY(-4px)' },
+    to: { opacity: '1', transform: 'translateY(0)' },
+  },
+  comboBoxInTop: {
+    from: { opacity: '0', transform: 'translateY(4px)' },
+    to: { opacity: '1', transform: 'translateY(0)' },
+  },
+  comboBoxOutBottom: {
+    from: { opacity: '1', transform: 'translateY(0)' },
+    to: { opacity: '0', transform: 'translateY(-4px)' },
+  },
+  comboBoxOutTop: {
+    from: { opacity: '1', transform: 'translateY(0)' },
+    to: { opacity: '0', transform: 'translateY(4px)' },
+  },
+};
```

```diff
--- a/panda.config.ts
+++ b/panda.config.ts
@@ -1,5 +1,6 @@
 import { defineConfig } from '@pandacss/dev';
 
+import { comboBoxKeyframes, comboBoxRecipe } from './comboBox.recipe';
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
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -12,6 +12,8 @@
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 
+import { comboBox } from '../styled-system/recipes';
+import { cx } from '../styled-system/css';
 import { CheckIcon, ChevronIcon } from './icons';
 
 export interface ComboBoxItem {
@@ -29,10 +31,30 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /**
+   * Extra class names per part, e.g. `css({ ... })` results. They are
+   * utilities, so they win over the recipe. The root also takes `className`.
+   */
+  classNames?: Partial<Record<ComboBoxPart, string>>;
 }
 
+export type ComboBoxPart =
+  | 'root'
+  | 'label'
+  | 'field'
+  | 'input'
+  | 'button'
+  | 'icon'
+  | 'description'
+  | 'error'
+  | 'popover'
+  | 'listbox'
+  | 'option'
+  | 'check'
+  | 'optionLabel';
+
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled by the `comboBox` slot recipe.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
  * `data-size` attribute. Keep the `data-part` attributes on the same elements.
@@ -44,31 +66,83 @@
   description,
   errorMessage,
   size = 'medium',
+  classNames = {},
+  className,
   ...props
 }: ComboBoxProps) {
+  const c = comboBox();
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
+      className={(renderProps) =>
+        cx(
+          c.root,
+          typeof className === 'function' ? className(renderProps) : className,
+          classNames.root,
+        )
+      }
+    >
+      <Label data-part="label" className={cx(c.label, classNames.label)}>
+        {label}
+      </Label>
+      <Group data-part="field" className={cx(c.field, classNames.field)}>
+        <Input
+          data-part="input"
+          placeholder={placeholder}
+          className={cx(c.input, classNames.input)}
+        />
+        <Button data-part="button" className={cx(c.button, classNames.button)}>
+          <ChevronIcon
+            data-part="icon"
+            className={cx(c.icon, classNames.icon)}
+          />
         </Button>
       </Group>
       {description && (
-        <Text slot="description" data-part="description">
+        <Text
+          slot="description"
+          data-part="description"
+          className={cx(c.description, classNames.description)}
+        >
           {description}
         </Text>
       )}
       {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
+        <FieldError data-part="error" className={cx(c.error, classNames.error)}>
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
+        className={cx(c.popover, classNames.popover)}
+      >
+        <ListBox
+          data-part="listbox"
+          className={cx(c.listbox, classNames.listbox)}
+        >
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
+            <ListBoxItem
+              id={item.id}
+              textValue={item.name}
+              data-part="option"
+              className={cx(c.option, classNames.option)}
+            >
+              <CheckIcon
+                data-part="check"
+                className={cx(c.check, classNames.check)}
+              />
+              <span
+                data-part="option-label"
+                className={cx(c.optionLabel, classNames.optionLabel)}
+              >
+                {item.name}
+              </span>
             </ListBoxItem>
           )}
         </ListBox>
```
