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
The ComboBox is now styled with a Panda slot recipe, and `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass. I checked the open list and the gallery states in the screenshots. I did not test the token-override path in a browser.

**What changed**
- **`comboBox.recipe.ts`** (new): a `defineSlotRecipe` with one slot per `data-part` in the spec, plus a `size` variant for medium and small. Every colour is one of the tokens in `TOKENS.md`. The states are nested selectors driven by React Aria's data attributes, ordered so disabled > invalid > focused > hovered. The popover's open and close animations are keyframes.
- **`panda.config.ts`**: registers the recipe under `theme.extend.slotRecipes`, adds the keyframes, and sets `staticCss` so both sizes are emitted even though the size is passed at runtime.
- **`src/ComboBox.tsx`**: applies the recipe classes to each part and keeps every `data-part`, `data-size`, `offset={4}` and `maxHeight={280}`. Behaviour and other props are unchanged.

**How a user customizes it**
1. **Styles for every ComboBox (any root or part, any state):** edit the slot's block in `comboBox.recipe.ts`, for example `field['&[data-hovered]'] = { borderColor: ... }`, then run `pnpm prepare`. This is the Panda config route and does not touch the component.
2. **Colour tokens for one ComboBox:** pass a `css()` class as `className`, e.g. `className={css({ '--colors-border': 'red' })}`. The popover is portaled out of the root, so the class is applied to both the root and the popover. Use it only for custom properties, because root layout styles would also land on the popover.

**Things to be aware of**
- `className` is a new prop. It is the only one I added, and it does not switch a look on or off.
- The `className` token override is untested in a browser. The gallery has no case that sets it, and I did not change `App.tsx`.
- The `outline` uses the keyword `transparent` when unfocused, so the focus ring colour can transition. I read the spec's "transparent background" as a keyword and not a colour value.
- The chevron rotation is driven by `aria-expanded` on the button. The screenshots show it rotated when open.
```

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `comboBox.recipe.ts` (added)

```ts
  1  import { defineSlotRecipe } from '@pandacss/dev';
  2  
  3  /*
  4   * The ComboBox styles, as a Panda slot recipe. The slot names are the
  5   * `data-part` names of SPEC.md. Colors are the semantic tokens of TOKENS.md.
  6   *
  7   * To change the look of every ComboBox, edit this file and run `pnpm prepare`.
  8   * States are nested selectors on the slot. The React Aria data attributes
  9   * (`data-hovered`, `data-focus-within`, `data-invalid`, `data-disabled`, ...)
 10   * drive them. Later rules win over earlier ones, so the stronger state comes
 11   * last: disabled, invalid, focused, hovered.
 12   */
 13  
 14  const transitionMs = 150;
 15  
 16  export const comboBox = defineSlotRecipe({
 17    className: 'combo-box',
 18    slots: [
 19      'root',
 20      'label',
 21      'field',
 22      'input',
 23      'button',
 24      'icon',
 25      'description',
 26      'error',
 27      'popover',
 28      'listbox',
 29      'option',
 30      'check',
 31      'optionLabel',
 32    ],
 33    base: {
 34      root: {
 35        display: 'flex',
 36        flexDirection: 'column',
 37        gap: '6px',
 38        width: '240px',
 39      },
 40      label: {
 41        fontSize: '12px',
 42        lineHeight: '16px',
 43        fontWeight: '600',
 44        color: 'text',
 45        '[data-disabled] &': { color: 'text-disabled' },
 46      },
 47      field: {
 48        display: 'flex',
 49        alignItems: 'center',
 50        gap: '4px',
 51        boxSizing: 'border-box',
 52        borderWidth: '1px',
 53        borderStyle: 'solid',
 54        borderColor: 'border',
 55        backgroundColor: 'field',
 56        paddingRight: '4px',
 57        outline: '2px solid transparent',
 58        outlineOffset: '0px',
 59        transition: `border-color ${transitionMs}ms ease-out, outline-color ${transitionMs}ms ease-out`,
 60        '&[data-hovered]': { borderColor: 'border-strong' },
 61        '&[data-focus-within]': { borderColor: 'accent', outlineColor: 'focus' },
 62        '&[data-invalid]': { borderColor: 'danger' },
 63        '&[data-invalid][data-focus-within]': { outlineColor: 'danger-focus' },
 64        '&[data-disabled]': {
 65          borderColor: 'border',
 66          backgroundColor: 'field-disabled',
 67          outlineColor: 'transparent',
 68        },
 69        '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
 70      },
 71      input: {
 72        flex: '1',
 73        minWidth: '0',
 74        alignSelf: 'stretch',
 75        margin: '0',
 76        padding: '0',
 77        border: 'none',
 78        outline: 'none',
 79        background: 'transparent',
 80        fontSize: '14px',
 81        lineHeight: '20px',
 82        fontWeight: '400',
 83        color: 'text',
 84        '&::placeholder': { color: 'text-soft' },
 85        '&:disabled': { color: 'text-disabled' },
 86        '&:disabled::placeholder': { color: 'text-disabled' },
 87      },
 88      button: {
 89        display: 'flex',
 90        alignItems: 'center',
 91        justifyContent: 'center',
 92        flexShrink: '0',
 93        margin: '0',
 94        padding: '0',
 95        borderWidth: '0',
 96        backgroundColor: 'transparent',
 97        cursor: 'pointer',
 98        transition: `background-color ${transitionMs}ms ease-out`,
 99        '&[data-hovered]': { backgroundColor: 'hover' },
100        '&[data-pressed]': { backgroundColor: 'pressed' },
101        '&[data-disabled]': { backgroundColor: 'transparent', cursor: 'default' },
102        '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
103      },
104      icon: {
105        flexShrink: '0',
106        color: 'text-soft',
107        transition: `transform ${transitionMs}ms ease-out, color ${transitionMs}ms ease-out`,
108        '[data-disabled] &': { color: 'text-disabled' },
109        '[aria-expanded="true"] &': { transform: 'rotate(180deg)' },
110        '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
111      },
112      description: {
113        fontSize: '12px',
114        lineHeight: '16px',
115        fontWeight: '400',
116        color: 'text-soft',
117      },
118      error: {
119        fontSize: '12px',
120        lineHeight: '16px',
121        fontWeight: '400',
122        color: 'danger-text',
123      },
124      popover: {
125        // React Aria sets --trigger-width to the width of the field.
126        width: 'var(--trigger-width)',
127        boxSizing: 'border-box',
128        display: 'flex',
129        flexDirection: 'column',
130        overflow: 'hidden',
131        borderWidth: '1px',
132        borderStyle: 'solid',
133        borderColor: 'border',
134        backgroundColor: 'popover',
135        boxShadow: '0px 8px 24px 0px {colors.shadow}',
136        // The distance the popover slides: 4px up when it opens below the
137        // field, 4px down when it opens above it.
138        '--combo-box-slide': '-4px',
139        '&[data-placement="top"]': { '--combo-box-slide': '4px' },
140        animation: `comboBoxIn ${transitionMs}ms ease-out`,
141        '&[data-exiting]': { animation: 'comboBoxOut 100ms ease-in forwards' },
142        '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
143      },
144      listbox: {
145        display: 'flex',
146        flexDirection: 'column',
147        flex: '1 1 auto',
148        minHeight: '0',
149        boxSizing: 'border-box',
150        padding: '4px',
151        overflowY: 'auto',
152        outline: 'none',
153      },
154      option: {
155        display: 'flex',
156        alignItems: 'center',
157        boxSizing: 'border-box',
158        paddingLeft: '8px',
159        paddingRight: '8px',
160        color: 'text',
161        cursor: 'default',
162        outline: 'none',
163        backgroundColor: 'transparent',
164        '&[data-focused]': { backgroundColor: 'hover' },
165        '&[data-hovered]': { backgroundColor: 'hover' },
166        '&[data-disabled]': { backgroundColor: 'transparent' },
167      },
168      check: {
169        flexShrink: '0',
170        width: '16px',
171        height: '16px',
172        marginRight: '8px',
173        visibility: 'hidden',
174        color: 'accent',
175        '[data-selected]:not([data-disabled]) &': { visibility: 'visible' },
176      },
177      optionLabel: {
178        flex: '1',
179        minWidth: '0',
180        fontSize: '14px',
181        lineHeight: '20px',
182        fontWeight: '400',
183        color: 'text',
184        '[data-selected] &': { fontWeight: '600' },
185        '[data-disabled] &': { color: 'text-disabled' },
186      },
187    },
188    variants: {
189      size: {
190        medium: {
191          field: { height: '40px', borderRadius: '8px', paddingLeft: '12px' },
192          button: { width: '32px', height: '32px', borderRadius: '6px' },
193          popover: { borderRadius: '10px' },
194          option: { height: '32px', borderRadius: '6px' },
195        },
196        small: {
197          field: { height: '32px', borderRadius: '6px', paddingLeft: '10px' },
198          button: { width: '24px', height: '24px', borderRadius: '4px' },
199          popover: { borderRadius: '8px' },
200          option: { height: '28px', borderRadius: '4px' },
201        },
202      },
203    },
204    defaultVariants: {
205      size: 'medium',
206    },
207  });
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
27    // Emit the CSS of every ComboBox size, since the size is passed at runtime.
28    staticCss: {
29      recipes: {
30        comboBox: [{ size: ['medium', 'small'] }],
31      },
32    },
33  
34    theme: {
35      extend: {
36        semanticTokens: { colors },
37        slotRecipes: { comboBox },
38        keyframes: {
39          // The popover's open and close animations. `--combo-box-slide` is set
40          // on the popover: -4px when it opens below the field, 4px above it.
41          comboBoxIn: {
42            from: {
43              opacity: '0',
44              transform: 'translateY(var(--combo-box-slide))',
45            },
46            to: { opacity: '1', transform: 'translateY(0)' },
47          },
48          comboBoxOut: {
49            from: { opacity: '1', transform: 'translateY(0)' },
50            to: {
51              opacity: '0',
52              transform: 'translateY(var(--combo-box-slide))',
53            },
54          },
55        },
56      },
57    },
58  });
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
 17  
 18  import { CheckIcon, ChevronIcon } from './icons';
 19  
 20  export interface ComboBoxItem {
 21    id: string;
 22    name: string;
 23  }
 24  
 25  export interface ComboBoxProps extends Omit<
 26    AriaComboBoxProps<ComboBoxItem>,
 27    'children' | 'items' | 'className'
 28  > {
 29    items: ComboBoxItem[];
 30    label: string;
 31    placeholder?: string;
 32    description?: string;
 33    errorMessage?: string;
 34    size?: 'small' | 'medium';
 35    /**
 36     * A Panda CSS class (`css({...})`), added to the root and to the popover.
 37     * The popover is portaled out of the root, so a class that sets color
 38     * tokens (`'--colors-border': ...`) reaches both. Use it for token values.
 39     */
 40    className?: string;
 41  }
 42  
 43  /**
 44   * A ComboBox built on React Aria Components, styled by the `comboBox` slot
 45   * recipe in `comboBox.recipe.ts`.
 46   *
 47   * Every part carries a `data-part` attribute, and the root and the popover a
 48   * `data-size` attribute. Keep the `data-part` attributes on the same elements.
 49   */
 50  export function ComboBox({
 51    items,
 52    label,
 53    placeholder,
 54    description,
 55    errorMessage,
 56    size = 'medium',
 57    className,
 58    ...props
 59  }: ComboBoxProps) {
 60    const styles = comboBox({ size });
 61  
 62    return (
 63      <AriaComboBox
 64        {...props}
 65        items={items}
 66        className={cx(styles.root, className)}
 67        data-part="root"
 68        data-size={size}
 69      >
 70        <Label className={styles.label} data-part="label">
 71          {label}
 72        </Label>
 73        <Group className={styles.field} data-part="field">
 74          <Input
 75            className={styles.input}
 76            data-part="input"
 77            placeholder={placeholder}
 78          />
 79          <Button className={styles.button} data-part="button">
 80            <ChevronIcon className={styles.icon} data-part="icon" />
 81          </Button>
 82        </Group>
 83        {description && (
 84          <Text
 85            slot="description"
 86            className={styles.description}
 87            data-part="description"
 88          >
 89            {description}
 90          </Text>
 91        )}
 92        {errorMessage && (
 93          <FieldError className={styles.error} data-part="error">
 94            {errorMessage}
 95          </FieldError>
 96        )}
 97        <Popover
 98          className={cx(styles.popover, className)}
 99          data-part="popover"
100          data-size={size}
101          offset={4}
102          maxHeight={280}
103        >
104          <ListBox className={styles.listbox} data-part="listbox">
105            {(item: ComboBoxItem) => (
106              <ListBoxItem
107                id={item.id}
108                textValue={item.name}
109                className={styles.option}
110                data-part="option"
111              >
112                <CheckIcon className={styles.check} data-part="check" />
113                <span className={styles.optionLabel} data-part="option-label">
114                  {item.name}
115                </span>
116              </ListBoxItem>
117            )}
118          </ListBox>
119        </Popover>
120      </AriaComboBox>
121    );
122  }
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- /dev/null
+++ b/comboBox.recipe.ts
@@ -0,0 +1,207 @@
+import { defineSlotRecipe } from '@pandacss/dev';
+
+/*
+ * The ComboBox styles, as a Panda slot recipe. The slot names are the
+ * `data-part` names of SPEC.md. Colors are the semantic tokens of TOKENS.md.
+ *
+ * To change the look of every ComboBox, edit this file and run `pnpm prepare`.
+ * States are nested selectors on the slot. The React Aria data attributes
+ * (`data-hovered`, `data-focus-within`, `data-invalid`, `data-disabled`, ...)
+ * drive them. Later rules win over earlier ones, so the stronger state comes
+ * last: disabled, invalid, focused, hovered.
+ */
+
+const transitionMs = 150;
+
+export const comboBox = defineSlotRecipe({
+  className: 'combo-box',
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
+      boxSizing: 'border-box',
+      borderWidth: '1px',
+      borderStyle: 'solid',
+      borderColor: 'border',
+      backgroundColor: 'field',
+      paddingRight: '4px',
+      outline: '2px solid transparent',
+      outlineOffset: '0px',
+      transition: `border-color ${transitionMs}ms ease-out, outline-color ${transitionMs}ms ease-out`,
+      '&[data-hovered]': { borderColor: 'border-strong' },
+      '&[data-focus-within]': { borderColor: 'accent', outlineColor: 'focus' },
+      '&[data-invalid]': { borderColor: 'danger' },
+      '&[data-invalid][data-focus-within]': { outlineColor: 'danger-focus' },
+      '&[data-disabled]': {
+        borderColor: 'border',
+        backgroundColor: 'field-disabled',
+        outlineColor: 'transparent',
+      },
+      '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
+    },
+    input: {
+      flex: '1',
+      minWidth: '0',
+      alignSelf: 'stretch',
+      margin: '0',
+      padding: '0',
+      border: 'none',
+      outline: 'none',
+      background: 'transparent',
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      color: 'text',
+      '&::placeholder': { color: 'text-soft' },
+      '&:disabled': { color: 'text-disabled' },
+      '&:disabled::placeholder': { color: 'text-disabled' },
+    },
+    button: {
+      display: 'flex',
+      alignItems: 'center',
+      justifyContent: 'center',
+      flexShrink: '0',
+      margin: '0',
+      padding: '0',
+      borderWidth: '0',
+      backgroundColor: 'transparent',
+      cursor: 'pointer',
+      transition: `background-color ${transitionMs}ms ease-out`,
+      '&[data-hovered]': { backgroundColor: 'hover' },
+      '&[data-pressed]': { backgroundColor: 'pressed' },
+      '&[data-disabled]': { backgroundColor: 'transparent', cursor: 'default' },
+      '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
+    },
+    icon: {
+      flexShrink: '0',
+      color: 'text-soft',
+      transition: `transform ${transitionMs}ms ease-out, color ${transitionMs}ms ease-out`,
+      '[data-disabled] &': { color: 'text-disabled' },
+      '[aria-expanded="true"] &': { transform: 'rotate(180deg)' },
+      '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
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
+      // React Aria sets --trigger-width to the width of the field.
+      width: 'var(--trigger-width)',
+      boxSizing: 'border-box',
+      display: 'flex',
+      flexDirection: 'column',
+      overflow: 'hidden',
+      borderWidth: '1px',
+      borderStyle: 'solid',
+      borderColor: 'border',
+      backgroundColor: 'popover',
+      boxShadow: '0px 8px 24px 0px {colors.shadow}',
+      // The distance the popover slides: 4px up when it opens below the
+      // field, 4px down when it opens above it.
+      '--combo-box-slide': '-4px',
+      '&[data-placement="top"]': { '--combo-box-slide': '4px' },
+      animation: `comboBoxIn ${transitionMs}ms ease-out`,
+      '&[data-exiting]': { animation: 'comboBoxOut 100ms ease-in forwards' },
+      '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
+    },
+    listbox: {
+      display: 'flex',
+      flexDirection: 'column',
+      flex: '1 1 auto',
+      minHeight: '0',
+      boxSizing: 'border-box',
+      padding: '4px',
+      overflowY: 'auto',
+      outline: 'none',
+    },
+    option: {
+      display: 'flex',
+      alignItems: 'center',
+      boxSizing: 'border-box',
+      paddingLeft: '8px',
+      paddingRight: '8px',
+      color: 'text',
+      cursor: 'default',
+      outline: 'none',
+      backgroundColor: 'transparent',
+      '&[data-focused]': { backgroundColor: 'hover' },
+      '&[data-hovered]': { backgroundColor: 'hover' },
+      '&[data-disabled]': { backgroundColor: 'transparent' },
+    },
+    check: {
+      flexShrink: '0',
+      width: '16px',
+      height: '16px',
+      marginRight: '8px',
+      visibility: 'hidden',
+      color: 'accent',
+      '[data-selected]:not([data-disabled]) &': { visibility: 'visible' },
+    },
+    optionLabel: {
+      flex: '1',
+      minWidth: '0',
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
+  defaultVariants: {
+    size: 'medium',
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
@@ -23,9 +24,35 @@
     extend: conditions,
   },
 
+  // Emit the CSS of every ComboBox size, since the size is passed at runtime.
+  staticCss: {
+    recipes: {
+      comboBox: [{ size: ['medium', 'small'] }],
+    },
+  },
+
   theme: {
     extend: {
       semanticTokens: { colors },
+      slotRecipes: { comboBox },
+      keyframes: {
+        // The popover's open and close animations. `--combo-box-slide` is set
+        // on the popover: -4px when it opens below the field, 4px above it.
+        comboBoxIn: {
+          from: {
+            opacity: '0',
+            transform: 'translateY(var(--combo-box-slide))',
+          },
+          to: { opacity: '1', transform: 'translateY(0)' },
+        },
+        comboBoxOut: {
+          from: { opacity: '1', transform: 'translateY(0)' },
+          to: {
+            opacity: '0',
+            transform: 'translateY(var(--combo-box-slide))',
+          },
+        },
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
 
+import { comboBox } from '../styled-system/recipes';
+import { cx } from '../styled-system/css';
+
 import { CheckIcon, ChevronIcon } from './icons';
 
 export interface ComboBoxItem {
@@ -21,7 +24,7 @@
 
 export interface ComboBoxProps extends Omit<
   AriaComboBoxProps<ComboBoxItem>,
-  'children' | 'items'
+  'children' | 'items' | 'className'
 > {
   items: ComboBoxItem[];
   label: string;
@@ -29,10 +32,17 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /**
+   * A Panda CSS class (`css({...})`), added to the root and to the popover.
+   * The popover is portaled out of the root, so a class that sets color
+   * tokens (`'--colors-border': ...`) reaches both. Use it for token values.
+   */
+  className?: string;
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled by the `comboBox` slot
+ * recipe in `comboBox.recipe.ts`.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
  * `data-size` attribute. Keep the `data-part` attributes on the same elements.
@@ -44,31 +54,65 @@
   description,
   errorMessage,
   size = 'medium',
+  className,
   ...props
 }: ComboBoxProps) {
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
+      items={items}
+      className={cx(styles.root, className)}
+      data-part="root"
+      data-size={size}
+    >
+      <Label className={styles.label} data-part="label">
+        {label}
+      </Label>
+      <Group className={styles.field} data-part="field">
+        <Input
+          className={styles.input}
+          data-part="input"
+          placeholder={placeholder}
+        />
+        <Button className={styles.button} data-part="button">
+          <ChevronIcon className={styles.icon} data-part="icon" />
         </Button>
       </Group>
       {description && (
-        <Text slot="description" data-part="description">
+        <Text
+          slot="description"
+          className={styles.description}
+          data-part="description"
+        >
           {description}
         </Text>
       )}
       {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
+        <FieldError className={styles.error} data-part="error">
+          {errorMessage}
+        </FieldError>
       )}
-      <Popover data-part="popover" data-size={size} offset={4} maxHeight={280}>
-        <ListBox data-part="listbox">
+      <Popover
+        className={cx(styles.popover, className)}
+        data-part="popover"
+        data-size={size}
+        offset={4}
+        maxHeight={280}
+      >
+        <ListBox className={styles.listbox} data-part="listbox">
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
+            <ListBoxItem
+              id={item.id}
+              textValue={item.name}
+              className={styles.option}
+              data-part="option"
+            >
+              <CheckIcon className={styles.check} data-part="check" />
+              <span className={styles.optionLabel} data-part="option-label">
+                {item.name}
+              </span>
             </ListBoxItem>
           )}
         </ListBox>
```
