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
The ComboBox is styled to `SPEC.md` with Panda CSS. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` ran. I only looked at `screenshots/open.png` (selected option, chevron turned, popover under the field); I didn't view `page.png` or `open-custom.png`. I haven't seen the popover close or open above the field, or the disabled, invalid and reduced-motion states.

The styles live in a `comboBox` slot recipe in `comboBox.recipe.ts`, registered in `panda.config.ts`. It has one slot per spec part. The size comes from a `size` variant (`medium` by default), and the colors are only your semantic tokens. The popover animation uses four keyframes added to the config. `src/ComboBox.tsx` now takes class names from the recipe, with every `data-part`, `offset` and `maxHeight` kept.

**How to customize it**
- **Root or one part:** pass `className` for the root, or `classNames={{ field: css({...}), option: css({...}), ... }}`. The keys are `root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check` and `optionLabel`. `classNames` is the one prop I added.
- **One state:** put the Panda condition in that `css()` call, for example `css({ '&[data-hovered]': { borderColor: 'accent' } })` for the field. These classes sit in Panda's `utilities` layer, which beats the recipe's `recipes` layer, so they win without `!important`.
- **Color tokens for one ComboBox:** override the CSS variable on the root, for example `css({ '--colors-border': 'var(--colors-brand)' })`. The popover is portaled outside the root, so give it the same override through `classNames.popover`.
- **Every ComboBox:** extend `theme.slotRecipes.comboBox` in a preset or config.

One choice you may want to check: the field's focus ring is a transparent 0px outline in the default state, so the ring color can transition in. It looks the same as "none".
```

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `comboBox.recipe.ts` (added)

```ts
  1  import { defineSlotRecipe } from '@pandacss/dev';
  2  
  3  /**
  4   * The ComboBox's styles, one slot per `data-part` of SPEC.md.
  5   * Colors are semantic tokens only. React Aria's state attributes
  6   * (`data-hovered`, `data-focus-within`, ...) drive the states.
  7   */
  8  export const comboBoxRecipe = defineSlotRecipe({
  9    className: 'comboBox',
 10    description: 'The ComboBox',
 11    slots: [
 12      'root',
 13      'label',
 14      'field',
 15      'input',
 16      'button',
 17      'icon',
 18      'description',
 19      'error',
 20      'popover',
 21      'listbox',
 22      'option',
 23      'check',
 24      'optionLabel',
 25    ],
 26    base: {
 27      root: {
 28        display: 'flex',
 29        flexDirection: 'column',
 30        gap: '6px',
 31        width: '240px',
 32      },
 33      label: {
 34        fontSize: '12px',
 35        lineHeight: '16px',
 36        fontWeight: '600',
 37        color: 'text',
 38        '[data-disabled] &': { color: 'text-disabled' },
 39      },
 40      field: {
 41        display: 'flex',
 42        alignItems: 'center',
 43        gap: '4px',
 44        paddingRight: '4px',
 45        borderWidth: '1px',
 46        borderStyle: 'solid',
 47        borderColor: 'border',
 48        backgroundColor: 'field',
 49        outlineWidth: '0px',
 50        outlineStyle: 'solid',
 51        outlineColor: 'transparent',
 52        outlineOffset: '0px',
 53        transitionProperty: 'border-color, outline-color',
 54        transitionDuration: '150ms',
 55        transitionTimingFunction: 'ease-out',
 56        // Weakest to strongest: later rules win.
 57        '&[data-hovered]': { borderColor: 'border-strong' },
 58        '&[data-focus-within]': {
 59          borderColor: 'accent',
 60          outlineWidth: '2px',
 61          outlineColor: 'focus',
 62        },
 63        '&[data-invalid]': { borderColor: 'danger', outlineWidth: '0px' },
 64        '&[data-invalid][data-focus-within]': {
 65          borderColor: 'danger',
 66          outlineWidth: '2px',
 67          outlineColor: 'danger-focus',
 68        },
 69        '&[data-disabled]': {
 70          borderColor: 'border',
 71          backgroundColor: 'field-disabled',
 72          outlineWidth: '0px',
 73          outlineColor: 'transparent',
 74        },
 75        _motionReduce: { transition: 'none' },
 76      },
 77      input: {
 78        flex: '1',
 79        minWidth: '0',
 80        alignSelf: 'stretch',
 81        padding: '0',
 82        margin: '0',
 83        border: 'none',
 84        backgroundColor: 'transparent',
 85        outline: 'none',
 86        fontSize: '14px',
 87        lineHeight: '20px',
 88        fontWeight: '400',
 89        color: 'text',
 90        _placeholder: { color: 'text-soft' },
 91        '&:disabled, &[data-disabled]': {
 92          color: 'text-disabled',
 93          WebkitTextFillColor: 'currentColor',
 94        },
 95        '&:disabled::placeholder, &[data-disabled]::placeholder': {
 96          color: 'text-disabled',
 97          WebkitTextFillColor: 'currentColor',
 98        },
 99        _focus: { outline: 'none' },
100      },
101      button: {
102        display: 'flex',
103        alignItems: 'center',
104        justifyContent: 'center',
105        flexShrink: '0',
106        padding: '0',
107        border: 'none',
108        backgroundColor: 'transparent',
109        cursor: 'default',
110        outline: 'none',
111        transitionProperty: 'background-color',
112        transitionDuration: '150ms',
113        transitionTimingFunction: 'ease-out',
114        '&[data-hovered]': { backgroundColor: 'hover' },
115        '&[data-pressed]': { backgroundColor: 'pressed' },
116        '&[data-disabled], &:disabled': { backgroundColor: 'transparent' },
117        _motionReduce: { transition: 'none' },
118      },
119      icon: {
120        flexShrink: '0',
121        color: 'text-soft',
122        transitionProperty: 'transform',
123        transitionDuration: '150ms',
124        transitionTimingFunction: 'ease-out',
125        '[aria-expanded=true] &': { transform: 'rotate(180deg)' },
126        '[data-disabled] &, [disabled] &': { color: 'text-disabled' },
127        _motionReduce: { transition: 'none' },
128      },
129      description: {
130        fontSize: '12px',
131        lineHeight: '16px',
132        fontWeight: '400',
133        color: 'text-soft',
134      },
135      error: {
136        fontSize: '12px',
137        lineHeight: '16px',
138        fontWeight: '400',
139        color: 'danger-text',
140      },
141      popover: {
142        display: 'flex',
143        flexDirection: 'column',
144        width: 'var(--trigger-width)',
145        padding: '4px',
146        borderWidth: '1px',
147        borderStyle: 'solid',
148        borderColor: 'border',
149        backgroundColor: 'popover',
150        boxShadow: '0 8px 24px {colors.shadow}',
151        '&[data-entering][data-placement=bottom]': {
152          animation: 'comboBoxInDown 150ms ease-out',
153        },
154        '&[data-exiting][data-placement=bottom]': {
155          animation: 'comboBoxOutUp 100ms ease-in forwards',
156        },
157        '&[data-entering][data-placement=top]': {
158          animation: 'comboBoxInUp 150ms ease-out',
159        },
160        '&[data-exiting][data-placement=top]': {
161          animation: 'comboBoxOutDown 100ms ease-in forwards',
162        },
163        _motionReduce: {
164          '&[data-entering], &[data-exiting]': { animation: 'none' },
165        },
166      },
167      listbox: {
168        flex: '1',
169        minHeight: '0',
170        overflowY: 'auto',
171        outline: 'none',
172      },
173      option: {
174        display: 'flex',
175        alignItems: 'center',
176        gap: '8px',
177        paddingInline: '8px',
178        cursor: 'default',
179        outline: 'none',
180        backgroundColor: 'transparent',
181        '&[data-hovered], &[data-focused]': { backgroundColor: 'hover' },
182        '&[data-disabled]': { backgroundColor: 'transparent' },
183      },
184      check: {
185        flexShrink: '0',
186        visibility: 'hidden',
187        color: 'accent',
188        '[data-selected] &': { visibility: 'visible' },
189        '[data-disabled] &': { visibility: 'hidden' },
190      },
191      optionLabel: {
192        fontSize: '14px',
193        lineHeight: '20px',
194        fontWeight: '400',
195        color: 'text',
196        '[data-selected] &': { fontWeight: '600' },
197        '[data-disabled] &': { color: 'text-disabled' },
198      },
199    },
200    variants: {
201      size: {
202        medium: {
203          field: { height: '40px', borderRadius: '8px', paddingLeft: '12px' },
204          button: { width: '32px', height: '32px', borderRadius: '6px' },
205          popover: { borderRadius: '10px' },
206          option: { height: '32px', borderRadius: '6px' },
207        },
208        small: {
209          field: { height: '32px', borderRadius: '6px', paddingLeft: '10px' },
210          button: { width: '24px', height: '24px', borderRadius: '4px' },
211          popover: { borderRadius: '8px' },
212          option: { height: '28px', borderRadius: '4px' },
213        },
214      },
215    },
216    defaultVariants: { size: 'medium' },
217  });
```

### `panda.config.ts` (changed)

```ts
 1  import { defineConfig } from '@pandacss/dev';
 2  
 3  import { comboBoxRecipe } from './comboBox.recipe';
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
27    // Every size variant of the ComboBox is chosen at runtime.
28    staticCss: { recipes: { comboBox: ['*'] } },
29  
30    theme: {
31      extend: {
32        semanticTokens: { colors },
33        slotRecipes: { comboBox: comboBoxRecipe },
34        keyframes: {
35          comboBoxInDown: {
36            from: { opacity: '0', transform: 'translateY(-4px)' },
37            to: { opacity: '1', transform: 'translateY(0)' },
38          },
39          comboBoxOutUp: {
40            from: { opacity: '1', transform: 'translateY(0)' },
41            to: { opacity: '0', transform: 'translateY(-4px)' },
42          },
43          comboBoxInUp: {
44            from: { opacity: '0', transform: 'translateY(4px)' },
45            to: { opacity: '1', transform: 'translateY(0)' },
46          },
47          comboBoxOutDown: {
48            from: { opacity: '1', transform: 'translateY(0)' },
49            to: { opacity: '0', transform: 'translateY(4px)' },
50          },
51        },
52      },
53    },
54  });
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
 34    /** Extra class names per part, e.g. `css({ _hover: { borderColor: 'accent' } })`. */
 35    classNames?: Partial<Record<ComboBoxPart, string>>;
 36  }
 37  
 38  export type ComboBoxPart = keyof ReturnType<typeof comboBox>;
 39  
 40  /**
 41   * A ComboBox built on React Aria Components, styled by the `comboBox` slot recipe.
 42   *
 43   * Every part carries a `data-part` attribute, and the root and the popover a
 44   * `data-size` attribute. Keep the `data-part` attributes on the same elements.
 45   */
 46  export function ComboBox({
 47    items,
 48    label,
 49    placeholder,
 50    description,
 51    errorMessage,
 52    size = 'medium',
 53    className,
 54    classNames = {},
 55    ...props
 56  }: ComboBoxProps) {
 57    const slots = comboBox({ size });
 58    const cls = (part: ComboBoxPart) => cx(slots[part], classNames[part]);
 59    return (
 60      <AriaComboBox
 61        {...props}
 62        items={items}
 63        data-part="root"
 64        data-size={size}
 65        className={
 66          typeof className === 'function'
 67            ? (values) => cx(cls('root'), className(values))
 68            : cx(cls('root'), className)
 69        }
 70      >
 71        <Label data-part="label" className={cls('label')}>
 72          {label}
 73        </Label>
 74        <Group data-part="field" className={cls('field')}>
 75          <Input
 76            data-part="input"
 77            className={cls('input')}
 78            placeholder={placeholder}
 79          />
 80          <Button data-part="button" className={cls('button')}>
 81            <ChevronIcon data-part="icon" className={cls('icon')} />
 82          </Button>
 83        </Group>
 84        {description && (
 85          <Text
 86            slot="description"
 87            data-part="description"
 88            className={cls('description')}
 89          >
 90            {description}
 91          </Text>
 92        )}
 93        {errorMessage && (
 94          <FieldError data-part="error" className={cls('error')}>
 95            {errorMessage}
 96          </FieldError>
 97        )}
 98        <Popover
 99          data-part="popover"
100          data-size={size}
101          className={cls('popover')}
102          offset={4}
103          maxHeight={280}
104        >
105          <ListBox data-part="listbox" className={cls('listbox')}>
106            {(item: ComboBoxItem) => (
107              <ListBoxItem
108                id={item.id}
109                textValue={item.name}
110                data-part="option"
111                className={cls('option')}
112              >
113                <CheckIcon data-part="check" className={cls('check')} />
114                <span data-part="option-label" className={cls('optionLabel')}>
115                  {item.name}
116                </span>
117              </ListBoxItem>
118            )}
119          </ListBox>
120        </Popover>
121      </AriaComboBox>
122    );
123  }
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- /dev/null
+++ b/comboBox.recipe.ts
@@ -0,0 +1,217 @@
+import { defineSlotRecipe } from '@pandacss/dev';
+
+/**
+ * The ComboBox's styles, one slot per `data-part` of SPEC.md.
+ * Colors are semantic tokens only. React Aria's state attributes
+ * (`data-hovered`, `data-focus-within`, ...) drive the states.
+ */
+export const comboBoxRecipe = defineSlotRecipe({
+  className: 'comboBox',
+  description: 'The ComboBox',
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
+      outlineWidth: '0px',
+      outlineStyle: 'solid',
+      outlineColor: 'transparent',
+      outlineOffset: '0px',
+      transitionProperty: 'border-color, outline-color',
+      transitionDuration: '150ms',
+      transitionTimingFunction: 'ease-out',
+      // Weakest to strongest: later rules win.
+      '&[data-hovered]': { borderColor: 'border-strong' },
+      '&[data-focus-within]': {
+        borderColor: 'accent',
+        outlineWidth: '2px',
+        outlineColor: 'focus',
+      },
+      '&[data-invalid]': { borderColor: 'danger', outlineWidth: '0px' },
+      '&[data-invalid][data-focus-within]': {
+        borderColor: 'danger',
+        outlineWidth: '2px',
+        outlineColor: 'danger-focus',
+      },
+      '&[data-disabled]': {
+        borderColor: 'border',
+        backgroundColor: 'field-disabled',
+        outlineWidth: '0px',
+        outlineColor: 'transparent',
+      },
+      _motionReduce: { transition: 'none' },
+    },
+    input: {
+      flex: '1',
+      minWidth: '0',
+      alignSelf: 'stretch',
+      padding: '0',
+      margin: '0',
+      border: 'none',
+      backgroundColor: 'transparent',
+      outline: 'none',
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      color: 'text',
+      _placeholder: { color: 'text-soft' },
+      '&:disabled, &[data-disabled]': {
+        color: 'text-disabled',
+        WebkitTextFillColor: 'currentColor',
+      },
+      '&:disabled::placeholder, &[data-disabled]::placeholder': {
+        color: 'text-disabled',
+        WebkitTextFillColor: 'currentColor',
+      },
+      _focus: { outline: 'none' },
+    },
+    button: {
+      display: 'flex',
+      alignItems: 'center',
+      justifyContent: 'center',
+      flexShrink: '0',
+      padding: '0',
+      border: 'none',
+      backgroundColor: 'transparent',
+      cursor: 'default',
+      outline: 'none',
+      transitionProperty: 'background-color',
+      transitionDuration: '150ms',
+      transitionTimingFunction: 'ease-out',
+      '&[data-hovered]': { backgroundColor: 'hover' },
+      '&[data-pressed]': { backgroundColor: 'pressed' },
+      '&[data-disabled], &:disabled': { backgroundColor: 'transparent' },
+      _motionReduce: { transition: 'none' },
+    },
+    icon: {
+      flexShrink: '0',
+      color: 'text-soft',
+      transitionProperty: 'transform',
+      transitionDuration: '150ms',
+      transitionTimingFunction: 'ease-out',
+      '[aria-expanded=true] &': { transform: 'rotate(180deg)' },
+      '[data-disabled] &, [disabled] &': { color: 'text-disabled' },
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
+      backgroundColor: 'popover',
+      boxShadow: '0 8px 24px {colors.shadow}',
+      '&[data-entering][data-placement=bottom]': {
+        animation: 'comboBoxInDown 150ms ease-out',
+      },
+      '&[data-exiting][data-placement=bottom]': {
+        animation: 'comboBoxOutUp 100ms ease-in forwards',
+      },
+      '&[data-entering][data-placement=top]': {
+        animation: 'comboBoxInUp 150ms ease-out',
+      },
+      '&[data-exiting][data-placement=top]': {
+        animation: 'comboBoxOutDown 100ms ease-in forwards',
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
+      paddingInline: '8px',
+      cursor: 'default',
+      outline: 'none',
+      backgroundColor: 'transparent',
+      '&[data-hovered], &[data-focused]': { backgroundColor: 'hover' },
+      '&[data-disabled]': { backgroundColor: 'transparent' },
+    },
+    check: {
+      flexShrink: '0',
+      visibility: 'hidden',
+      color: 'accent',
+      '[data-selected] &': { visibility: 'visible' },
+      '[data-disabled] &': { visibility: 'hidden' },
+    },
+    optionLabel: {
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      color: 'text',
+      '[data-selected] &': { fontWeight: '600' },
+      '[data-disabled] &': { color: 'text-disabled' },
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
```

```diff
--- a/panda.config.ts
+++ b/panda.config.ts
@@ -1,5 +1,6 @@
 import { defineConfig } from '@pandacss/dev';
 
+import { comboBoxRecipe } from './comboBox.recipe';
 import { colors, conditions } from './tokens';
 
 export default defineConfig({
@@ -23,9 +24,31 @@
     extend: conditions,
   },
 
+  // Every size variant of the ComboBox is chosen at runtime.
+  staticCss: { recipes: { comboBox: ['*'] } },
+
   theme: {
     extend: {
       semanticTokens: { colors },
+      slotRecipes: { comboBox: comboBoxRecipe },
+      keyframes: {
+        comboBoxInDown: {
+          from: { opacity: '0', transform: 'translateY(-4px)' },
+          to: { opacity: '1', transform: 'translateY(0)' },
+        },
+        comboBoxOutUp: {
+          from: { opacity: '1', transform: 'translateY(0)' },
+          to: { opacity: '0', transform: 'translateY(-4px)' },
+        },
+        comboBoxInUp: {
+          from: { opacity: '0', transform: 'translateY(4px)' },
+          to: { opacity: '1', transform: 'translateY(0)' },
+        },
+        comboBoxOutDown: {
+          from: { opacity: '1', transform: 'translateY(0)' },
+          to: { opacity: '0', transform: 'translateY(4px)' },
+        },
+      },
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
@@ -29,10 +31,14 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** Extra class names per part, e.g. `css({ _hover: { borderColor: 'accent' } })`. */
+  classNames?: Partial<Record<ComboBoxPart, string>>;
 }
 
+export type ComboBoxPart = keyof ReturnType<typeof comboBox>;
+
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled by the `comboBox` slot recipe.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
  * `data-size` attribute. Keep the `data-part` attributes on the same elements.
@@ -44,31 +50,70 @@
   description,
   errorMessage,
   size = 'medium',
+  className,
+  classNames = {},
   ...props
 }: ComboBoxProps) {
+  const slots = comboBox({ size });
+  const cls = (part: ComboBoxPart) => cx(slots[part], classNames[part]);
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
+          ? (values) => cx(cls('root'), className(values))
+          : cx(cls('root'), className)
+      }
+    >
+      <Label data-part="label" className={cls('label')}>
+        {label}
+      </Label>
+      <Group data-part="field" className={cls('field')}>
+        <Input
+          data-part="input"
+          className={cls('input')}
+          placeholder={placeholder}
+        />
+        <Button data-part="button" className={cls('button')}>
+          <ChevronIcon data-part="icon" className={cls('icon')} />
         </Button>
       </Group>
       {description && (
-        <Text slot="description" data-part="description">
+        <Text
+          slot="description"
+          data-part="description"
+          className={cls('description')}
+        >
           {description}
         </Text>
       )}
       {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
+        <FieldError data-part="error" className={cls('error')}>
+          {errorMessage}
+        </FieldError>
       )}
-      <Popover data-part="popover" data-size={size} offset={4} maxHeight={280}>
-        <ListBox data-part="listbox">
+      <Popover
+        data-part="popover"
+        data-size={size}
+        className={cls('popover')}
+        offset={4}
+        maxHeight={280}
+      >
+        <ListBox data-part="listbox" className={cls('listbox')}>
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
+            <ListBoxItem
+              id={item.id}
+              textValue={item.name}
+              data-part="option"
+              className={cls('option')}
+            >
+              <CheckIcon data-part="check" className={cls('check')} />
+              <span data-part="option-label" className={cls('optionLabel')}>
+                {item.name}
+              </span>
             </ListBoxItem>
           )}
         </ListBox>
```
