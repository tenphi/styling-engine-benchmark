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
The ComboBox is now styled to `SPEC.md`. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` ran. I looked at the page and open-list screenshots. They show the sizes, invalid and disabled fields, the checkmark and the hover fill. I did not check the open and close animations, or the hovered and pressed states, in a browser.

**How it's built**
- The styles are a Panda slot recipe, `comboBox`, in `comboBox.recipe.ts`. It is registered in `panda.config.ts` together with the popover keyframes.
- It has one slot per `data-part` in the spec table, and a `size` variant for `medium` and `small`.
- States use React Aria's data attributes, such as `data-hovered`, `data-focus-within`, `data-invalid` and `data-selected`.
- Reduced motion turns off the transitions and the open and close animations.
- `src/ComboBox.tsx` applies each slot's class to its element. The `data-part` attributes, props, `offset` and `maxHeight` are unchanged.

**How a user customizes it**
- **Parts and states:** pass a `classNames` prop with one Panda `css()` class per part. The keys are `root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check` and `optionLabel`. These classes land in Panda's `utilities` layer, so they beat the recipe. State styles work the same way:
  ```tsx
  <ComboBox
    classNames={{
      root: css({ width: '320px' }),
      field: css({ _hover: { borderColor: 'brand' }, borderRadius: '999px' }),
    }}
  />
  ```
  `_hover` matches the real pointer hover. To target React Aria's own state attributes, write `'&[data-focus-within]'`, `'&[data-invalid]'` and so on.
- **Color tokens for one ComboBox:** pass `classNames.theme`, for example `css({ '--colors-accent': 'var(--colors-brand)' })`. It is applied to both the root and the popover, because the popover renders outside the root.
- **Defaults for every ComboBox:** edit the `comboBox` slot recipe in the config. A plain `className` on the root still works as well.

I treated "12px from the border to the input text" as 12px of padding inside the 1px border.
````

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `comboBox.recipe.ts` (added)

```ts
  1  import { defineSlotRecipe } from '@pandacss/dev';
  2  
  3  /**
  4   * The ComboBox's styles, one slot per `data-part` of SPEC.md.
  5   * React Aria marks states with data attributes (`data-hovered`,
  6   * `data-focus-within`, `data-invalid`, ...), so the states below use those.
  7   * Later rules win over earlier ones, which gives the spec's order of
  8   * strength: disabled, invalid, focused, hovered.
  9   */
 10  export const comboBoxRecipe = defineSlotRecipe({
 11    className: 'combo-box',
 12    description: 'ComboBox, one slot per data-part',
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
 40        '[data-disabled] &': { color: 'text-disabled' },
 41      },
 42      field: {
 43        display: 'flex',
 44        alignItems: 'center',
 45        gap: '4px',
 46        paddingRight: '4px',
 47        borderWidth: '1px',
 48        borderStyle: 'solid',
 49        borderColor: 'border',
 50        backgroundColor: 'field',
 51        outlineWidth: '0',
 52        outlineStyle: 'solid',
 53        outlineColor: 'transparent',
 54        outlineOffset: '0',
 55        transitionProperty: 'border-color, outline-color',
 56        transitionDuration: '150ms',
 57        transitionTimingFunction: 'ease-out',
 58        '&[data-hovered]': { borderColor: 'border-strong' },
 59        '&[data-focus-within]': {
 60          borderColor: 'accent',
 61          outlineWidth: '2px',
 62          outlineColor: 'focus',
 63        },
 64        '&[data-invalid], [data-invalid] &': { borderColor: 'danger' },
 65        '&[data-focus-within][data-invalid], [data-invalid] &[data-focus-within]':
 66          {
 67            outlineColor: 'danger-focus',
 68          },
 69        '&[data-disabled], [data-disabled] &': {
 70          borderColor: 'border',
 71          backgroundColor: 'field-disabled',
 72          outlineWidth: '0',
 73          outlineColor: 'transparent',
 74        },
 75        _motionReduce: { transition: 'none' },
 76      },
 77      input: {
 78        flex: '1',
 79        minWidth: '0',
 80        height: '100%',
 81        padding: '0',
 82        border: 'none',
 83        outline: 'none',
 84        backgroundColor: 'transparent',
 85        fontSize: '14px',
 86        lineHeight: '20px',
 87        fontWeight: '400',
 88        color: 'text',
 89        _placeholder: { color: 'text-soft' },
 90        '&:disabled': {
 91          color: 'text-disabled',
 92          '&::placeholder': { color: 'text-disabled' },
 93        },
 94      },
 95      button: {
 96        display: 'flex',
 97        alignItems: 'center',
 98        justifyContent: 'center',
 99        flex: 'none',
100        padding: '0',
101        border: 'none',
102        backgroundColor: 'transparent',
103        cursor: 'pointer',
104        transitionProperty: 'background-color',
105        transitionDuration: '150ms',
106        transitionTimingFunction: 'ease-out',
107        '&[data-hovered]': { backgroundColor: 'hover' },
108        '&[data-pressed]': { backgroundColor: 'pressed' },
109        '&[data-disabled], &:disabled': {
110          backgroundColor: 'transparent',
111          cursor: 'default',
112        },
113        _motionReduce: { transition: 'none' },
114      },
115      icon: {
116        flex: 'none',
117        color: 'text-soft',
118        transitionProperty: 'transform',
119        transitionDuration: '150ms',
120        transitionTimingFunction: 'ease-out',
121        '[aria-expanded=true] > &': { transform: 'rotate(180deg)' },
122        '[data-disabled] &': { color: 'text-disabled' },
123        _motionReduce: { transition: 'none' },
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
138        width: 'var(--trigger-width)',
139        display: 'flex',
140        flexDirection: 'column',
141        padding: '4px',
142        borderWidth: '1px',
143        borderStyle: 'solid',
144        borderColor: 'border',
145        backgroundColor: 'popover',
146        boxShadow: '0 8px 24px 0 {colors.shadow}',
147        '&[data-entering]': {
148          animation: 'combo-box-in-down 150ms ease-out',
149          '&[data-placement=top]': {
150            animation: 'combo-box-in-up 150ms ease-out',
151          },
152          _motionReduce: { animation: 'none' },
153        },
154        '&[data-exiting]': {
155          animation: 'combo-box-out-up 100ms ease-in forwards',
156          '&[data-placement=top]': {
157            animation: 'combo-box-out-down 100ms ease-in forwards',
158          },
159          _motionReduce: { animation: 'none' },
160        },
161      },
162      listbox: {
163        flex: '1',
164        minHeight: '0',
165        overflowY: 'auto',
166        outline: 'none',
167      },
168      option: {
169        display: 'flex',
170        alignItems: 'center',
171        gap: '8px',
172        paddingInline: '8px',
173        cursor: 'default',
174        outline: 'none',
175        '&[data-hovered], &[data-focused]': { backgroundColor: 'hover' },
176        '&[data-disabled]': { backgroundColor: 'transparent' },
177      },
178      check: {
179        flex: 'none',
180        visibility: 'hidden',
181        color: 'accent',
182        '[data-selected] > &': { visibility: 'visible' },
183        '[data-disabled] > &': { visibility: 'hidden' },
184      },
185      optionLabel: {
186        fontSize: '14px',
187        lineHeight: '20px',
188        fontWeight: '400',
189        color: 'text',
190        '[data-selected] > &': { fontWeight: '600' },
191        '[data-disabled] > &': { color: 'text-disabled' },
192      },
193    },
194    variants: {
195      size: {
196        medium: {
197          field: { height: '40px', borderRadius: '8px', paddingLeft: '12px' },
198          button: { width: '32px', height: '32px', borderRadius: '6px' },
199          popover: { borderRadius: '10px' },
200          option: { height: '32px', borderRadius: '6px' },
201        },
202        small: {
203          field: { height: '32px', borderRadius: '6px', paddingLeft: '10px' },
204          button: { width: '24px', height: '24px', borderRadius: '4px' },
205          popover: { borderRadius: '8px' },
206          option: { height: '28px', borderRadius: '4px' },
207        },
208      },
209    },
210    defaultVariants: { size: 'medium' },
211  });
212  
213  const slide = (from: string, to: string, fromO: number, toO: number) => ({
214    from: { opacity: fromO, transform: `translateY(${from})` },
215    to: { opacity: toO, transform: `translateY(${to})` },
216  });
217  
218  export const comboBoxKeyframes = {
219    'combo-box-in-down': slide('-4px', '0', 0, 1),
220    'combo-box-in-up': slide('4px', '0', 0, 1),
221    'combo-box-out-up': slide('0', '-4px', 1, 0),
222    'combo-box-out-down': slide('0', '4px', 1, 0),
223  };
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
  2    composeRenderProps,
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
 16  import { comboBox } from '../styled-system/recipes';
 17  import { cx } from '../styled-system/css';
 18  import { CheckIcon, ChevronIcon } from './icons';
 19  
 20  export interface ComboBoxItem {
 21    id: string;
 22    name: string;
 23  }
 24  
 25  export interface ComboBoxProps extends Omit<
 26    AriaComboBoxProps<ComboBoxItem>,
 27    'children' | 'items'
 28  > {
 29    items: ComboBoxItem[];
 30    label: string;
 31    placeholder?: string;
 32    description?: string;
 33    errorMessage?: string;
 34    size?: 'small' | 'medium';
 35    /**
 36     * Extra class names, one per part, usually made with Panda's `css()`.
 37     * They land in the `utilities` layer, so they win over the recipe: any
 38     * style, in any state, can be changed. `theme` goes on the root and on the
 39     * popover (which is rendered outside the root): use it to set color token
 40     * variables, e.g. `css({ '--colors-accent': 'var(--colors-brand)' })`.
 41     */
 42    classNames?: Partial<Record<ComboBoxPart | 'theme', string>>;
 43  }
 44  
 45  export type ComboBoxPart =
 46    | 'root'
 47    | 'label'
 48    | 'field'
 49    | 'input'
 50    | 'button'
 51    | 'icon'
 52    | 'description'
 53    | 'error'
 54    | 'popover'
 55    | 'listbox'
 56    | 'option'
 57    | 'check'
 58    | 'optionLabel';
 59  
 60  /**
 61   * A ComboBox built on React Aria Components, styled by the `comboBox` slot
 62   * recipe in `comboBox.recipe.ts`.
 63   *
 64   * Every part carries a `data-part` attribute, and the root and the popover a
 65   * `data-size` attribute. Keep the `data-part` attributes on the same elements.
 66   */
 67  export function ComboBox({
 68    items,
 69    label,
 70    placeholder,
 71    description,
 72    errorMessage,
 73    size = 'medium',
 74    classNames = {},
 75    ...props
 76  }: ComboBoxProps) {
 77    const c = comboBox({ size });
 78    return (
 79      <AriaComboBox
 80        {...props}
 81        items={items}
 82        data-part="root"
 83        data-size={size}
 84        className={composeRenderProps(props.className, (className) =>
 85          cx(c.root, classNames.theme, classNames.root, className),
 86        )}
 87      >
 88        <Label data-part="label" className={cx(c.label, classNames.label)}>
 89          {label}
 90        </Label>
 91        <Group data-part="field" className={cx(c.field, classNames.field)}>
 92          <Input
 93            data-part="input"
 94            className={cx(c.input, classNames.input)}
 95            placeholder={placeholder}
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
123          className={cx(c.popover, classNames.theme, classNames.popover)}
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
@@ -0,0 +1,223 @@
+import { defineSlotRecipe } from '@pandacss/dev';
+
+/**
+ * The ComboBox's styles, one slot per `data-part` of SPEC.md.
+ * React Aria marks states with data attributes (`data-hovered`,
+ * `data-focus-within`, `data-invalid`, ...), so the states below use those.
+ * Later rules win over earlier ones, which gives the spec's order of
+ * strength: disabled, invalid, focused, hovered.
+ */
+export const comboBoxRecipe = defineSlotRecipe({
+  className: 'combo-box',
+  description: 'ComboBox, one slot per data-part',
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
+      '[data-disabled] &': { color: 'text-disabled' },
+    },
+    field: {
+      display: 'flex',
+      alignItems: 'center',
+      gap: '4px',
+      paddingRight: '4px',
+      borderWidth: '1px',
+      borderStyle: 'solid',
+      borderColor: 'border',
+      backgroundColor: 'field',
+      outlineWidth: '0',
+      outlineStyle: 'solid',
+      outlineColor: 'transparent',
+      outlineOffset: '0',
+      transitionProperty: 'border-color, outline-color',
+      transitionDuration: '150ms',
+      transitionTimingFunction: 'ease-out',
+      '&[data-hovered]': { borderColor: 'border-strong' },
+      '&[data-focus-within]': {
+        borderColor: 'accent',
+        outlineWidth: '2px',
+        outlineColor: 'focus',
+      },
+      '&[data-invalid], [data-invalid] &': { borderColor: 'danger' },
+      '&[data-focus-within][data-invalid], [data-invalid] &[data-focus-within]':
+        {
+          outlineColor: 'danger-focus',
+        },
+      '&[data-disabled], [data-disabled] &': {
+        borderColor: 'border',
+        backgroundColor: 'field-disabled',
+        outlineWidth: '0',
+        outlineColor: 'transparent',
+      },
+      _motionReduce: { transition: 'none' },
+    },
+    input: {
+      flex: '1',
+      minWidth: '0',
+      height: '100%',
+      padding: '0',
+      border: 'none',
+      outline: 'none',
+      backgroundColor: 'transparent',
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      color: 'text',
+      _placeholder: { color: 'text-soft' },
+      '&:disabled': {
+        color: 'text-disabled',
+        '&::placeholder': { color: 'text-disabled' },
+      },
+    },
+    button: {
+      display: 'flex',
+      alignItems: 'center',
+      justifyContent: 'center',
+      flex: 'none',
+      padding: '0',
+      border: 'none',
+      backgroundColor: 'transparent',
+      cursor: 'pointer',
+      transitionProperty: 'background-color',
+      transitionDuration: '150ms',
+      transitionTimingFunction: 'ease-out',
+      '&[data-hovered]': { backgroundColor: 'hover' },
+      '&[data-pressed]': { backgroundColor: 'pressed' },
+      '&[data-disabled], &:disabled': {
+        backgroundColor: 'transparent',
+        cursor: 'default',
+      },
+      _motionReduce: { transition: 'none' },
+    },
+    icon: {
+      flex: 'none',
+      color: 'text-soft',
+      transitionProperty: 'transform',
+      transitionDuration: '150ms',
+      transitionTimingFunction: 'ease-out',
+      '[aria-expanded=true] > &': { transform: 'rotate(180deg)' },
+      '[data-disabled] &': { color: 'text-disabled' },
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
+      width: 'var(--trigger-width)',
+      display: 'flex',
+      flexDirection: 'column',
+      padding: '4px',
+      borderWidth: '1px',
+      borderStyle: 'solid',
+      borderColor: 'border',
+      backgroundColor: 'popover',
+      boxShadow: '0 8px 24px 0 {colors.shadow}',
+      '&[data-entering]': {
+        animation: 'combo-box-in-down 150ms ease-out',
+        '&[data-placement=top]': {
+          animation: 'combo-box-in-up 150ms ease-out',
+        },
+        _motionReduce: { animation: 'none' },
+      },
+      '&[data-exiting]': {
+        animation: 'combo-box-out-up 100ms ease-in forwards',
+        '&[data-placement=top]': {
+          animation: 'combo-box-out-down 100ms ease-in forwards',
+        },
+        _motionReduce: { animation: 'none' },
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
+      paddingInline: '8px',
+      cursor: 'default',
+      outline: 'none',
+      '&[data-hovered], &[data-focused]': { backgroundColor: 'hover' },
+      '&[data-disabled]': { backgroundColor: 'transparent' },
+    },
+    check: {
+      flex: 'none',
+      visibility: 'hidden',
+      color: 'accent',
+      '[data-selected] > &': { visibility: 'visible' },
+      '[data-disabled] > &': { visibility: 'hidden' },
+    },
+    optionLabel: {
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      color: 'text',
+      '[data-selected] > &': { fontWeight: '600' },
+      '[data-disabled] > &': { color: 'text-disabled' },
+    },
+  },
+  variants: {
+    size: {
+      medium: {
+        field: { height: '40px', borderRadius: '8px', paddingLeft: '12px' },
+        button: { width: '32px', height: '32px', borderRadius: '6px' },
+        popover: { borderRadius: '10px' },
+        option: { height: '32px', borderRadius: '6px' },
+      },
+      small: {
+        field: { height: '32px', borderRadius: '6px', paddingLeft: '10px' },
+        button: { width: '24px', height: '24px', borderRadius: '4px' },
+        popover: { borderRadius: '8px' },
+        option: { height: '28px', borderRadius: '4px' },
+      },
+    },
+  },
+  defaultVariants: { size: 'medium' },
+});
+
+const slide = (from: string, to: string, fromO: number, toO: number) => ({
+  from: { opacity: fromO, transform: `translateY(${from})` },
+  to: { opacity: toO, transform: `translateY(${to})` },
+});
+
+export const comboBoxKeyframes = {
+  'combo-box-in-down': slide('-4px', '0', 0, 1),
+  'combo-box-in-up': slide('4px', '0', 0, 1),
+  'combo-box-out-up': slide('0', '-4px', 1, 0),
+  'combo-box-out-down': slide('0', '4px', 1, 0),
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
@@ -1,4 +1,5 @@
 import {
+  composeRenderProps,
   Button,
   ComboBox as AriaComboBox,
   FieldError,
@@ -12,6 +13,8 @@
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 
+import { comboBox } from '../styled-system/recipes';
+import { cx } from '../styled-system/css';
 import { CheckIcon, ChevronIcon } from './icons';
 
 export interface ComboBoxItem {
@@ -29,10 +32,34 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /**
+   * Extra class names, one per part, usually made with Panda's `css()`.
+   * They land in the `utilities` layer, so they win over the recipe: any
+   * style, in any state, can be changed. `theme` goes on the root and on the
+   * popover (which is rendered outside the root): use it to set color token
+   * variables, e.g. `css({ '--colors-accent': 'var(--colors-brand)' })`.
+   */
+  classNames?: Partial<Record<ComboBoxPart | 'theme', string>>;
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
+ * A ComboBox built on React Aria Components, styled by the `comboBox` slot
+ * recipe in `comboBox.recipe.ts`.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
  * `data-size` attribute. Keep the `data-part` attributes on the same elements.
@@ -44,31 +71,78 @@
   description,
   errorMessage,
   size = 'medium',
+  classNames = {},
   ...props
 }: ComboBoxProps) {
+  const c = comboBox({ size });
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
+      className={composeRenderProps(props.className, (className) =>
+        cx(c.root, classNames.theme, classNames.root, className),
+      )}
+    >
+      <Label data-part="label" className={cx(c.label, classNames.label)}>
+        {label}
+      </Label>
+      <Group data-part="field" className={cx(c.field, classNames.field)}>
+        <Input
+          data-part="input"
+          className={cx(c.input, classNames.input)}
+          placeholder={placeholder}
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
+        className={cx(c.popover, classNames.theme, classNames.popover)}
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
