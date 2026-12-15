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
The ComboBox is styled to the spec. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` ran. I only looked at the page and open-list screenshots, not the hover, pressed or animation states, and I didn't check the per-ComboBox token override in a browser.

**How it's built**
- The styles are a Panda slot recipe, `comboBox`, in the new `comboBox.recipe.ts`, registered in `panda.config.ts`.
- The recipe has one slot per spec part. The `size` variant covers medium and small, and `staticCss` emits both because `size` is only known at runtime.
- The four popover keyframes are in the config. Animations are wrapped in `_motionSafe` and transitions are switched off under `prefers-reduced-motion`.
- `src/ComboBox.tsx` applies each slot's class to its part. Behavior, props, `offset`, `maxHeight` and the `data-part` attributes are unchanged.
- It uses only the tokens from `TOKENS.md`. The one non-token color is `transparent`: the field's outline starts transparent so the focus ring can transition, and the button background is transparent as the spec says.

**How a user customizes it**
- **Root:** pass `className`, for example `className={css({ width: '320px' })}`.
- **Any part:** pass `classNames`, keyed by `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check` and `optionLabel`.
  - Each value is a Panda `css()` class.
  - States are written with Panda conditions. For example, `classNames={{ field: css({ _hover: { borderColor: 'danger' } }) }}` changes the field's border on hover.
  - These classes win over the recipe, because Panda's utilities layer comes after its recipes layer.
- **Color tokens for one ComboBox:** pass `classNames={{ tokens: css({ '--colors-accent': '...' }) }}`. The popover is rendered outside the root, so `tokens` puts the class on both the root and the popover. A class on `className` alone wouldn't reach the list.
- **For every ComboBox:** override or extend the `comboBox` slot recipe in the Panda config (`theme.extend.slotRecipes`).

The `classNames` prop and the string-only `className` type are the only changes to the component's props. Neither switches a look on or off.
```

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `comboBox.recipe.ts` (added)

```ts
  1  import { defineSlotRecipe } from '@pandacss/dev';
  2  
  3  /**
  4   * The anatomy of the ComboBox: one slot per `data-part` of the spec.
  5   * The slot names are public API, because `classNames` is keyed by them.
  6   */
  7  export const comboBoxSlots = [
  8    'root',
  9    'label',
 10    'field',
 11    'input',
 12    'button',
 13    'icon',
 14    'description',
 15    'error',
 16    'popover',
 17    'listbox',
 18    'option',
 19    'check',
 20    'optionLabel',
 21  ] as const;
 22  
 23  const motion = '150ms ease-out';
 24  
 25  export const comboBox = defineSlotRecipe({
 26    className: 'comboBox',
 27    description: 'A ComboBox built on React Aria Components',
 28    slots: [...comboBoxSlots],
 29    base: {
 30      root: {
 31        display: 'flex',
 32        flexDirection: 'column',
 33        gap: '6px',
 34        width: '240px',
 35      },
 36      label: {
 37        fontSize: '12px',
 38        lineHeight: '16px',
 39        fontWeight: '600',
 40        color: 'text',
 41        '[data-disabled] &': { color: 'text-disabled' },
 42      },
 43      field: {
 44        display: 'flex',
 45        alignItems: 'center',
 46        gap: '4px',
 47        paddingRight: '4px',
 48        borderWidth: '1px',
 49        borderStyle: 'solid',
 50        borderColor: 'border',
 51        backgroundColor: 'field',
 52        outlineWidth: '2px',
 53        outlineStyle: 'solid',
 54        outlineColor: 'transparent',
 55        outlineOffset: '0',
 56        transition: `border-color ${motion}, outline-color ${motion}`,
 57        // Weakest to strongest: hovered, focused, invalid, disabled.
 58        '&[data-hovered]': { borderColor: 'border-strong' },
 59        '&[data-focus-within]': { borderColor: 'accent', outlineColor: 'focus' },
 60        '&[data-invalid]': { borderColor: 'danger', outlineColor: 'transparent' },
 61        '&[data-invalid][data-focus-within]': {
 62          borderColor: 'danger',
 63          outlineColor: 'danger-focus',
 64        },
 65        '&[data-disabled]': {
 66          borderColor: 'border',
 67          backgroundColor: 'field-disabled',
 68          outlineColor: 'transparent',
 69        },
 70        _motionReduce: { transition: 'none' },
 71      },
 72      input: {
 73        flex: '1',
 74        minWidth: '0',
 75        fontSize: '14px',
 76        lineHeight: '20px',
 77        fontWeight: '400',
 78        color: 'text',
 79        backgroundColor: 'transparent',
 80        border: 'none',
 81        outline: 'none',
 82        _placeholder: { color: 'text-soft' },
 83        '&[data-disabled]': {
 84          color: 'text-disabled',
 85          _placeholder: { color: 'text-disabled' },
 86        },
 87      },
 88      button: {
 89        display: 'inline-flex',
 90        alignItems: 'center',
 91        justifyContent: 'center',
 92        flexShrink: '0',
 93        padding: '0',
 94        border: 'none',
 95        outline: 'none',
 96        cursor: 'pointer',
 97        backgroundColor: 'transparent',
 98        transition: `background-color ${motion}`,
 99        _hover: { backgroundColor: 'hover' },
100        _active: { backgroundColor: 'pressed' },
101        '&[data-disabled]': { backgroundColor: 'transparent', cursor: 'default' },
102        _motionReduce: { transition: 'none' },
103      },
104      icon: {
105        color: 'text-soft',
106        transition: `transform ${motion}`,
107        '[data-open] &': { transform: 'rotate(180deg)' },
108        '[data-disabled] &': { color: 'text-disabled' },
109        _motionReduce: { transition: 'none' },
110      },
111      description: {
112        fontSize: '12px',
113        lineHeight: '16px',
114        fontWeight: '400',
115        color: 'text-soft',
116      },
117      error: {
118        fontSize: '12px',
119        lineHeight: '16px',
120        fontWeight: '400',
121        color: 'danger-text',
122      },
123      popover: {
124        display: 'flex',
125        flexDirection: 'column',
126        width: 'var(--trigger-width)',
127        padding: '4px',
128        borderWidth: '1px',
129        borderStyle: 'solid',
130        borderColor: 'border',
131        backgroundColor: 'popover',
132        boxShadow: '0 8px 24px 0 {colors.shadow}',
133        _motionSafe: {
134          '&[data-entering]': { animation: 'comboBoxInDown 150ms ease-out' },
135          '&[data-exiting]': { animation: 'comboBoxOutUp 100ms ease-in' },
136          '&[data-placement=top][data-entering]': {
137            animation: 'comboBoxInUp 150ms ease-out',
138          },
139          '&[data-placement=top][data-exiting]': {
140            animation: 'comboBoxOutDown 100ms ease-in',
141          },
142        },
143      },
144      listbox: {
145        flex: '1',
146        minHeight: '0',
147        overflowY: 'auto',
148        outline: 'none',
149      },
150      option: {
151        display: 'flex',
152        alignItems: 'center',
153        gap: '8px',
154        paddingLeft: '8px',
155        cursor: 'pointer',
156        outline: 'none',
157        backgroundColor: 'transparent',
158        '&[data-focused], &[data-hovered]': { backgroundColor: 'hover' },
159        '&[data-disabled]': { backgroundColor: 'transparent', cursor: 'default' },
160      },
161      check: {
162        flexShrink: '0',
163        visibility: 'hidden',
164        color: 'accent',
165        '[data-selected]:not([data-disabled]) > &': { visibility: 'visible' },
166      },
167      optionLabel: {
168        fontSize: '14px',
169        lineHeight: '20px',
170        fontWeight: '400',
171        color: 'text',
172        '[data-selected] > &': { fontWeight: '600' },
173        '[data-disabled] > &': { color: 'text-disabled' },
174      },
175    },
176    defaultVariants: { size: 'medium' },
177    variants: {
178      size: {
179        medium: {
180          field: { height: '40px', borderRadius: '8px', paddingLeft: '12px' },
181          button: { width: '32px', height: '32px', borderRadius: '6px' },
182          popover: { borderRadius: '10px' },
183          option: { height: '32px', borderRadius: '6px' },
184        },
185        small: {
186          field: { height: '32px', borderRadius: '6px', paddingLeft: '10px' },
187          button: { width: '24px', height: '24px', borderRadius: '4px' },
188          popover: { borderRadius: '8px' },
189          option: { height: '28px', borderRadius: '4px' },
190        },
191      },
192    },
193  });
```

### `panda.config.ts` (changed)

```ts
 1  import { defineConfig } from '@pandacss/dev';
 2  
 3  import { comboBox } from './comboBox.recipe';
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
27    // The ComboBox sets its size at runtime, so emit every variant.
28    staticCss: {
29      recipes: { comboBox: ['*'] },
30    },
31  
32    theme: {
33      extend: {
34        slotRecipes: { comboBox },
35        keyframes: {
36          comboBoxInDown: {
37            from: { opacity: '0', transform: 'translateY(-4px)' },
38            to: { opacity: '1', transform: 'translateY(0)' },
39          },
40          comboBoxInUp: {
41            from: { opacity: '0', transform: 'translateY(4px)' },
42            to: { opacity: '1', transform: 'translateY(0)' },
43          },
44          comboBoxOutUp: {
45            from: { opacity: '1', transform: 'translateY(0)' },
46            to: { opacity: '0', transform: 'translateY(-4px)' },
47          },
48          comboBoxOutDown: {
49            from: { opacity: '1', transform: 'translateY(0)' },
50            to: { opacity: '0', transform: 'translateY(4px)' },
51          },
52        },
53        semanticTokens: { colors },
54      },
55    },
56  });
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
 17  import { CheckIcon, ChevronIcon } from './icons';
 18  
 19  export interface ComboBoxItem {
 20    id: string;
 21    name: string;
 22  }
 23  
 24  /** The parts of the ComboBox that take a class name, as in the spec's table. */
 25  export type ComboBoxPart =
 26    | 'label'
 27    | 'field'
 28    | 'input'
 29    | 'button'
 30    | 'icon'
 31    | 'description'
 32    | 'error'
 33    | 'popover'
 34    | 'listbox'
 35    | 'option'
 36    | 'check'
 37    | 'optionLabel';
 38  
 39  export interface ComboBoxProps extends Omit<
 40    AriaComboBoxProps<ComboBoxItem>,
 41    'children' | 'items' | 'className'
 42  > {
 43    items: ComboBoxItem[];
 44    label: string;
 45    placeholder?: string;
 46    description?: string;
 47    errorMessage?: string;
 48    size?: 'small' | 'medium';
 49    /** Class names added to the root, for example `css({ width: '320px' })`. */
 50    className?: string;
 51    /**
 52     * Class names added to a part, for example
 53     * `{ field: css({ _hover: { borderColor: 'danger' } }) }`.
 54     * `tokens` goes on the root and on the popover, which is rendered outside
 55     * the root: use it to set token variables for this ComboBox only.
 56     */
 57    classNames?: Partial<Record<ComboBoxPart | 'tokens', string>>;
 58  }
 59  
 60  /**
 61   * A ComboBox built on React Aria Components, styled by the `comboBox` slot
 62   * recipe in `comboBox.recipe.ts`.
 63   *
 64   * Every part carries a `data-part` attribute, and the root and the popover a
 65   * `data-size` attribute. Every part also takes a class name from `classNames`,
 66   * which wins over the recipe because Panda's utilities layer comes after its
 67   * recipes layer.
 68   */
 69  export function ComboBox({
 70    items,
 71    label,
 72    placeholder,
 73    description,
 74    errorMessage,
 75    size = 'medium',
 76    className,
 77    classNames = {},
 78    ...props
 79  }: ComboBoxProps) {
 80    const slots = comboBox({ size });
 81    return (
 82      <AriaComboBox
 83        {...props}
 84        items={items}
 85        data-part="root"
 86        data-size={size}
 87        className={cx(slots.root, classNames.tokens, className)}
 88      >
 89        <Label data-part="label" className={cx(slots.label, classNames.label)}>
 90          {label}
 91        </Label>
 92        <Group data-part="field" className={cx(slots.field, classNames.field)}>
 93          <Input
 94            data-part="input"
 95            placeholder={placeholder}
 96            className={cx(slots.input, classNames.input)}
 97          />
 98          <Button
 99            data-part="button"
100            className={cx(slots.button, classNames.button)}
101          >
102            <ChevronIcon
103              data-part="icon"
104              className={cx(slots.icon, classNames.icon)}
105            />
106          </Button>
107        </Group>
108        {description && (
109          <Text
110            slot="description"
111            data-part="description"
112            className={cx(slots.description, classNames.description)}
113          >
114            {description}
115          </Text>
116        )}
117        {errorMessage && (
118          <FieldError
119            data-part="error"
120            className={cx(slots.error, classNames.error)}
121          >
122            {errorMessage}
123          </FieldError>
124        )}
125        <Popover
126          data-part="popover"
127          data-size={size}
128          offset={4}
129          maxHeight={280}
130          className={cx(slots.popover, classNames.tokens, classNames.popover)}
131        >
132          <ListBox
133            data-part="listbox"
134            className={cx(slots.listbox, classNames.listbox)}
135          >
136            {(item: ComboBoxItem) => (
137              <ListBoxItem
138                id={item.id}
139                textValue={item.name}
140                data-part="option"
141                className={cx(slots.option, classNames.option)}
142              >
143                <CheckIcon
144                  data-part="check"
145                  className={cx(slots.check, classNames.check)}
146                />
147                <span
148                  data-part="option-label"
149                  className={cx(slots.optionLabel, classNames.optionLabel)}
150                >
151                  {item.name}
152                </span>
153              </ListBoxItem>
154            )}
155          </ListBox>
156        </Popover>
157      </AriaComboBox>
158    );
159  }
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- /dev/null
+++ b/comboBox.recipe.ts
@@ -0,0 +1,193 @@
+import { defineSlotRecipe } from '@pandacss/dev';
+
+/**
+ * The anatomy of the ComboBox: one slot per `data-part` of the spec.
+ * The slot names are public API, because `classNames` is keyed by them.
+ */
+export const comboBoxSlots = [
+  'root',
+  'label',
+  'field',
+  'input',
+  'button',
+  'icon',
+  'description',
+  'error',
+  'popover',
+  'listbox',
+  'option',
+  'check',
+  'optionLabel',
+] as const;
+
+const motion = '150ms ease-out';
+
+export const comboBox = defineSlotRecipe({
+  className: 'comboBox',
+  description: 'A ComboBox built on React Aria Components',
+  slots: [...comboBoxSlots],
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
+      outlineWidth: '2px',
+      outlineStyle: 'solid',
+      outlineColor: 'transparent',
+      outlineOffset: '0',
+      transition: `border-color ${motion}, outline-color ${motion}`,
+      // Weakest to strongest: hovered, focused, invalid, disabled.
+      '&[data-hovered]': { borderColor: 'border-strong' },
+      '&[data-focus-within]': { borderColor: 'accent', outlineColor: 'focus' },
+      '&[data-invalid]': { borderColor: 'danger', outlineColor: 'transparent' },
+      '&[data-invalid][data-focus-within]': {
+        borderColor: 'danger',
+        outlineColor: 'danger-focus',
+      },
+      '&[data-disabled]': {
+        borderColor: 'border',
+        backgroundColor: 'field-disabled',
+        outlineColor: 'transparent',
+      },
+      _motionReduce: { transition: 'none' },
+    },
+    input: {
+      flex: '1',
+      minWidth: '0',
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      color: 'text',
+      backgroundColor: 'transparent',
+      border: 'none',
+      outline: 'none',
+      _placeholder: { color: 'text-soft' },
+      '&[data-disabled]': {
+        color: 'text-disabled',
+        _placeholder: { color: 'text-disabled' },
+      },
+    },
+    button: {
+      display: 'inline-flex',
+      alignItems: 'center',
+      justifyContent: 'center',
+      flexShrink: '0',
+      padding: '0',
+      border: 'none',
+      outline: 'none',
+      cursor: 'pointer',
+      backgroundColor: 'transparent',
+      transition: `background-color ${motion}`,
+      _hover: { backgroundColor: 'hover' },
+      _active: { backgroundColor: 'pressed' },
+      '&[data-disabled]': { backgroundColor: 'transparent', cursor: 'default' },
+      _motionReduce: { transition: 'none' },
+    },
+    icon: {
+      color: 'text-soft',
+      transition: `transform ${motion}`,
+      '[data-open] &': { transform: 'rotate(180deg)' },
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
+      display: 'flex',
+      flexDirection: 'column',
+      width: 'var(--trigger-width)',
+      padding: '4px',
+      borderWidth: '1px',
+      borderStyle: 'solid',
+      borderColor: 'border',
+      backgroundColor: 'popover',
+      boxShadow: '0 8px 24px 0 {colors.shadow}',
+      _motionSafe: {
+        '&[data-entering]': { animation: 'comboBoxInDown 150ms ease-out' },
+        '&[data-exiting]': { animation: 'comboBoxOutUp 100ms ease-in' },
+        '&[data-placement=top][data-entering]': {
+          animation: 'comboBoxInUp 150ms ease-out',
+        },
+        '&[data-placement=top][data-exiting]': {
+          animation: 'comboBoxOutDown 100ms ease-in',
+        },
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
+      paddingLeft: '8px',
+      cursor: 'pointer',
+      outline: 'none',
+      backgroundColor: 'transparent',
+      '&[data-focused], &[data-hovered]': { backgroundColor: 'hover' },
+      '&[data-disabled]': { backgroundColor: 'transparent', cursor: 'default' },
+    },
+    check: {
+      flexShrink: '0',
+      visibility: 'hidden',
+      color: 'accent',
+      '[data-selected]:not([data-disabled]) > &': { visibility: 'visible' },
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
+  defaultVariants: { size: 'medium' },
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
+});
```

```diff
--- a/panda.config.ts
+++ b/panda.config.ts
@@ -1,5 +1,6 @@
 import { defineConfig } from '@pandacss/dev';
 
+import { comboBox } from './comboBox.recipe';
 import { colors, conditions } from './tokens';
 
 export default defineConfig({
@@ -23,8 +24,32 @@
     extend: conditions,
   },
 
+  // The ComboBox sets its size at runtime, so emit every variant.
+  staticCss: {
+    recipes: { comboBox: ['*'] },
+  },
+
   theme: {
     extend: {
+      slotRecipes: { comboBox },
+      keyframes: {
+        comboBoxInDown: {
+          from: { opacity: '0', transform: 'translateY(-4px)' },
+          to: { opacity: '1', transform: 'translateY(0)' },
+        },
+        comboBoxInUp: {
+          from: { opacity: '0', transform: 'translateY(4px)' },
+          to: { opacity: '1', transform: 'translateY(0)' },
+        },
+        comboBoxOutUp: {
+          from: { opacity: '1', transform: 'translateY(0)' },
+          to: { opacity: '0', transform: 'translateY(-4px)' },
+        },
+        comboBoxOutDown: {
+          from: { opacity: '1', transform: 'translateY(0)' },
+          to: { opacity: '0', transform: 'translateY(4px)' },
+        },
+      },
       semanticTokens: { colors },
     },
   },
```

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -12,6 +12,8 @@
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 
+import { cx } from '../styled-system/css';
+import { comboBox } from '../styled-system/recipes';
 import { CheckIcon, ChevronIcon } from './icons';
 
 export interface ComboBoxItem {
@@ -19,9 +21,24 @@
   name: string;
 }
 
+/** The parts of the ComboBox that take a class name, as in the spec's table. */
+export type ComboBoxPart =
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
 export interface ComboBoxProps extends Omit<
   AriaComboBoxProps<ComboBoxItem>,
-  'children' | 'items'
+  'children' | 'items' | 'className'
 > {
   items: ComboBoxItem[];
   label: string;
@@ -29,13 +46,25 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** Class names added to the root, for example `css({ width: '320px' })`. */
+  className?: string;
+  /**
+   * Class names added to a part, for example
+   * `{ field: css({ _hover: { borderColor: 'danger' } }) }`.
+   * `tokens` goes on the root and on the popover, which is rendered outside
+   * the root: use it to set token variables for this ComboBox only.
+   */
+  classNames?: Partial<Record<ComboBoxPart | 'tokens', string>>;
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled by the `comboBox` slot
+ * recipe in `comboBox.recipe.ts`.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * `data-size` attribute. Every part also takes a class name from `classNames`,
+ * which wins over the recipe because Panda's utilities layer comes after its
+ * recipes layer.
  */
 export function ComboBox({
   items,
@@ -44,31 +73,83 @@
   description,
   errorMessage,
   size = 'medium',
+  className,
+  classNames = {},
   ...props
 }: ComboBoxProps) {
+  const slots = comboBox({ size });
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
+      className={cx(slots.root, classNames.tokens, className)}
+    >
+      <Label data-part="label" className={cx(slots.label, classNames.label)}>
+        {label}
+      </Label>
+      <Group data-part="field" className={cx(slots.field, classNames.field)}>
+        <Input
+          data-part="input"
+          placeholder={placeholder}
+          className={cx(slots.input, classNames.input)}
+        />
+        <Button
+          data-part="button"
+          className={cx(slots.button, classNames.button)}
+        >
+          <ChevronIcon
+            data-part="icon"
+            className={cx(slots.icon, classNames.icon)}
+          />
         </Button>
       </Group>
       {description && (
-        <Text slot="description" data-part="description">
+        <Text
+          slot="description"
+          data-part="description"
+          className={cx(slots.description, classNames.description)}
+        >
           {description}
         </Text>
       )}
       {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
+        <FieldError
+          data-part="error"
+          className={cx(slots.error, classNames.error)}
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
+        className={cx(slots.popover, classNames.tokens, classNames.popover)}
+      >
+        <ListBox
+          data-part="listbox"
+          className={cx(slots.listbox, classNames.listbox)}
+        >
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
+            <ListBoxItem
+              id={item.id}
+              textValue={item.name}
+              data-part="option"
+              className={cx(slots.option, classNames.option)}
+            >
+              <CheckIcon
+                data-part="check"
+                className={cx(slots.check, classNames.check)}
+              />
+              <span
+                data-part="option-label"
+                className={cx(slots.optionLabel, classNames.optionLabel)}
+              >
+                {item.name}
+              </span>
             </ListBoxItem>
           )}
         </ListBox>
```
