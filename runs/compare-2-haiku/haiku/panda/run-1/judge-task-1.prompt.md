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
The ComboBox is styled with Panda CSS as `SPEC.md` describes. `pnpm typecheck`, `pnpm lint` and `pnpm build` pass, and `pnpm screenshot` saved the page and both open lists. I checked the screenshots by eye; I did not measure pixel positions against the spec.

**What changed**
- **`comboBox.recipe.ts` (new):** a Panda slot recipe `comboBox` with a slot for each `data-part` in the spec, and a `size` variant with the medium and small values. It also holds the popover's open and close keyframes.
- **`panda.config.ts`:** registers the recipe and keyframes under `theme.extend`, and adds `staticCss` for every `size`, since the component passes size as a runtime prop.
- **`src/ComboBox.tsx`:** applies the recipe classes to each part. Props, `data-part` and `data-size` attributes, `offset={4}` and `maxHeight={280}` are unchanged. The popover now portals into an empty `display: contents` container inside the root instead of `document.body`, so a token scope on the ComboBox reaches the list. The root also still accepts a `className`.

Untouched, as the task required: `App.tsx`, `CustomizedDemo.tsx`, `items.ts`, `icons.tsx`, `gallery.css`, `tokens.ts`.

**How a user customizes it**
- **Styles of any part or state:** edit the slot in `comboBox.recipe.ts`. For example, the field's hovered border is `field` → `'&:hover:not(...)'` → `borderColor`. This changes every ComboBox, not one instance.
- **Size variants:** the `medium` and `small` blocks in the recipe.
- **Color tokens for one ComboBox:** define a theme in `panda.config.ts` under `themes` with the overridden semantic tokens, add its name to `staticCss.themes`, then wrap the ComboBox in an element with `data-panda-theme="<name>"`. Because the popover now sits inside the ComboBox's DOM, it inherits the theme. I did not test this end to end.

**Choices and caveats**
- State precedence (disabled > invalid > focused > hovered) is written as mutually exclusive selectors with `:not(...)` guards, so it does not depend on CSS order. I checked the states in the gallery screenshots, not exhaustively.
- Animations and transitions sit under Panda's `_motionSafe` condition, so reduced motion turns them all off.
- The field's 12px and 4px spacings are measured inside the 1px border (CSS padding). If the spec means from the outer border edge, the values are 1px off.
- The popover-in-root approach relies on React Aria's `UNSTABLE_portalContainer` prop, which is marked unstable and may change in a future release.
```

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `comboBox.recipe.ts` (added)

```ts
  1  // The ComboBox's look, as a Panda slot recipe. It is the customization point:
  2  // change a part's styles, or one of its states, here. The slot names are the
  3  // `data-part` names of SPEC.md, in camelCase.
  4  import { defineSlotRecipe } from '@pandacss/dev';
  5  
  6  export const comboBoxRecipe = defineSlotRecipe({
  7    className: 'combo-box',
  8    slots: [
  9      'root',
 10      'label',
 11      'field',
 12      'input',
 13      'button',
 14      'icon',
 15      'description',
 16      'error',
 17      'popover',
 18      'listbox',
 19      'option',
 20      'check',
 21      'optionLabel',
 22    ],
 23    base: {
 24      root: {
 25        display: 'flex',
 26        flexDirection: 'column',
 27        gap: '6px',
 28        width: '240px',
 29      },
 30      label: {
 31        fontSize: '12px',
 32        lineHeight: '16px',
 33        fontWeight: 600,
 34        color: 'text',
 35        '[data-disabled] &': { color: 'text-disabled' },
 36      },
 37      field: {
 38        display: 'flex',
 39        alignItems: 'center',
 40        gap: '4px',
 41        paddingInlineEnd: '4px',
 42        boxSizing: 'border-box',
 43        border: '1px solid',
 44        borderColor: 'border',
 45        bg: 'field',
 46        // Transparent until focused, so the ring can fade in without a jump.
 47        outline: '2px solid transparent',
 48        outlineOffset: '0',
 49        _motionSafe: {
 50          transition: 'border-color 150ms ease-out, outline-color 150ms ease-out',
 51        },
 52        // Each state below excludes the stronger states, so the rules never
 53        // overlap and their order does not matter.
 54        '&:hover:not([data-disabled]):not([data-invalid]):not(:focus-within)': {
 55          borderColor: 'border-strong',
 56        },
 57        '&:focus-within:not([data-disabled]):not([data-invalid])': {
 58          borderColor: 'accent',
 59          outlineColor: 'focus',
 60        },
 61        '&[data-invalid]:not([data-disabled])': {
 62          borderColor: 'danger',
 63        },
 64        '&[data-invalid]:not([data-disabled]):focus-within': {
 65          outlineColor: 'danger-focus',
 66        },
 67        '&[data-disabled]': {
 68          bg: 'field-disabled',
 69          borderColor: 'border',
 70        },
 71      },
 72      input: {
 73        flex: '1 1 auto',
 74        minWidth: 0,
 75        margin: 0,
 76        padding: 0,
 77        border: 'none',
 78        outline: 'none',
 79        bg: 'transparent',
 80        fontSize: '14px',
 81        lineHeight: '20px',
 82        fontWeight: 400,
 83        color: 'text',
 84        _placeholder: { color: 'text-soft' },
 85        _disabled: {
 86          color: 'text-disabled',
 87          _placeholder: { color: 'text-disabled' },
 88        },
 89      },
 90      button: {
 91        display: 'flex',
 92        alignItems: 'center',
 93        justifyContent: 'center',
 94        flexShrink: 0,
 95        margin: 0,
 96        padding: 0,
 97        border: 'none',
 98        bg: 'transparent',
 99        color: 'text-soft',
100        cursor: 'pointer',
101        _motionSafe: { transition: 'background-color 150ms ease-out' },
102        '&:hover:not(:disabled, [data-disabled], [data-pressed])': {
103          bg: 'hover',
104        },
105        '&[data-pressed]:not(:disabled, [data-disabled])': {
106          bg: 'pressed',
107        },
108        '&:disabled, &[data-disabled]': {
109          bg: 'transparent',
110          cursor: 'default',
111        },
112      },
113      icon: {
114        width: '16px',
115        height: '16px',
116        flexShrink: 0,
117        color: 'text-soft',
118        '[data-disabled] &': { color: 'text-disabled' },
119        _motionSafe: { transition: 'transform 150ms ease-out' },
120        '[aria-expanded="true"] &': { transform: 'rotate(180deg)' },
121      },
122      description: {
123        fontSize: '12px',
124        lineHeight: '16px',
125        fontWeight: 400,
126        color: 'text-soft',
127      },
128      error: {
129        fontSize: '12px',
130        lineHeight: '16px',
131        fontWeight: 400,
132        color: 'danger-text',
133      },
134      popover: {
135        display: 'flex',
136        flexDirection: 'column',
137        boxSizing: 'border-box',
138        width: 'var(--trigger-width)',
139        border: '1px solid',
140        borderColor: 'border',
141        bg: 'popover',
142        boxShadow: '0 8px 24px 0 {colors.shadow}',
143        outline: 'none',
144        // The popover slides 4px: up from below when it opens above the field,
145        // down from above when it opens below.
146        '--cb-slide': '-4px',
147        '&[data-placement="top"]': { '--cb-slide': '4px' },
148        _motionSafe: {
149          '&[data-entering]': { animation: 'comboBoxIn 150ms ease-out' },
150          '&[data-exiting]': {
151            animation: 'comboBoxOut 100ms ease-in forwards',
152          },
153        },
154      },
155      listbox: {
156        display: 'flex',
157        flexDirection: 'column',
158        flex: '1 1 auto',
159        minHeight: 0,
160        padding: '4px',
161        overflowY: 'auto',
162        outline: 'none',
163      },
164      option: {
165        display: 'flex',
166        alignItems: 'center',
167        gap: '8px',
168        paddingInline: '8px',
169        boxSizing: 'border-box',
170        bg: 'transparent',
171        cursor: 'default',
172        outline: 'none',
173        '&:is(:hover, [data-focused]):not([data-disabled])': {
174          bg: 'hover',
175        },
176      },
177      check: {
178        width: '16px',
179        height: '16px',
180        flexShrink: 0,
181        color: 'accent',
182        visibility: 'hidden',
183        '[data-selected]:not([data-disabled]) &': { visibility: 'visible' },
184      },
185      optionLabel: {
186        flex: '1 1 auto',
187        minWidth: 0,
188        fontSize: '14px',
189        lineHeight: '20px',
190        fontWeight: 400,
191        color: 'text',
192        '[data-selected] &': { fontWeight: 600 },
193        '[data-disabled] &': { color: 'text-disabled' },
194      },
195    },
196    variants: {
197      size: {
198        medium: {
199          field: {
200            height: '40px',
201            borderRadius: '8px',
202            paddingInlineStart: '12px',
203          },
204          button: { width: '32px', height: '32px', borderRadius: '6px' },
205          popover: { borderRadius: '10px' },
206          option: { height: '32px', borderRadius: '6px' },
207        },
208        small: {
209          field: {
210            height: '32px',
211            borderRadius: '6px',
212            paddingInlineStart: '10px',
213          },
214          button: { width: '24px', height: '24px', borderRadius: '4px' },
215          popover: { borderRadius: '8px' },
216          option: { height: '28px', borderRadius: '4px' },
217        },
218      },
219    },
220    defaultVariants: {
221      size: 'medium',
222    },
223  });
224  
225  // The popover's open and close animations. The distance comes from
226  // `--cb-slide`, which the popover sets from its placement.
227  export const comboBoxKeyframes = {
228    comboBoxIn: {
229      from: { opacity: '0', transform: 'translateY(var(--cb-slide))' },
230      to: { opacity: '1', transform: 'translateY(0)' },
231    },
232    comboBoxOut: {
233      from: { opacity: '1', transform: 'translateY(0)' },
234      to: { opacity: '0', transform: 'translateY(var(--cb-slide))' },
235    },
236  };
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
27    // Emit every size of the ComboBox, since the component passes its size as a
28    // runtime prop.
29    staticCss: {
30      recipes: {
31        comboBox: [{ size: ['*'] }],
32      },
33    },
34  
35    theme: {
36      extend: {
37        semanticTokens: { colors },
38        slotRecipes: { comboBox: comboBoxRecipe },
39        keyframes: comboBoxKeyframes,
40      },
41    },
42  });
```

### `src/ComboBox.tsx` (changed)

```tsx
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
 16  import { css, cx } from '../styled-system/css';
 17  import { comboBox } from '../styled-system/recipes';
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
 35  }
 36  
 37  /**
 38   * A ComboBox built on React Aria Components, styled by the `comboBox` slot
 39   * recipe in `comboBox.recipe.ts`.
 40   *
 41   * Every part carries a `data-part` attribute, and the root and the popover a
 42   * `data-size` attribute. Keep the `data-part` attributes on the same elements.
 43   */
 44  export function ComboBox({
 45    items,
 46    label,
 47    placeholder,
 48    description,
 49    errorMessage,
 50    size = 'medium',
 51    className,
 52    ...props
 53  }: ComboBoxProps) {
 54    const classes = comboBox({ size });
 55    // React Aria portals the popover to document.body. This empty container
 56    // keeps it inside the ComboBox's DOM, so a theme or token scope set on the
 57    // ComboBox (`data-panda-theme`, or CSS variables) reaches the list too.
 58    const [portal, setPortal] = useState<HTMLDivElement | null>(null);
 59  
 60    return (
 61      <AriaComboBox
 62        {...props}
 63        items={items}
 64        data-part="root"
 65        data-size={size}
 66        className={(values) =>
 67          cx(
 68            classes.root,
 69            typeof className === 'function' ? className(values) : className,
 70          )
 71        }
 72      >
 73        <Label data-part="label" className={classes.label}>
 74          {label}
 75        </Label>
 76        <Group data-part="field" className={classes.field}>
 77          <Input
 78            data-part="input"
 79            placeholder={placeholder}
 80            className={classes.input}
 81          />
 82          <Button data-part="button" className={classes.button}>
 83            <ChevronIcon data-part="icon" className={classes.icon} />
 84          </Button>
 85        </Group>
 86        {description && (
 87          <Text
 88            slot="description"
 89            data-part="description"
 90            className={classes.description}
 91          >
 92            {description}
 93          </Text>
 94        )}
 95        {errorMessage && (
 96          <FieldError data-part="error" className={classes.error}>
 97            {errorMessage}
 98          </FieldError>
 99        )}
100        <div ref={setPortal} className={css({ display: 'contents' })} />
101        <Popover
102          data-part="popover"
103          data-size={size}
104          offset={4}
105          maxHeight={280}
106          className={classes.popover}
107          UNSTABLE_portalContainer={portal ?? undefined}
108        >
109          <ListBox data-part="listbox" className={classes.listbox}>
110            {(item: ComboBoxItem) => (
111              <ListBoxItem
112                id={item.id}
113                textValue={item.name}
114                data-part="option"
115                className={classes.option}
116              >
117                <CheckIcon data-part="check" className={classes.check} />
118                <span data-part="option-label" className={classes.optionLabel}>
119                  {item.name}
120                </span>
121              </ListBoxItem>
122            )}
123          </ListBox>
124        </Popover>
125      </AriaComboBox>
126    );
127  }
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- /dev/null
+++ b/comboBox.recipe.ts
@@ -0,0 +1,236 @@
+// The ComboBox's look, as a Panda slot recipe. It is the customization point:
+// change a part's styles, or one of its states, here. The slot names are the
+// `data-part` names of SPEC.md, in camelCase.
+import { defineSlotRecipe } from '@pandacss/dev';
+
+export const comboBoxRecipe = defineSlotRecipe({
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
+      fontWeight: 600,
+      color: 'text',
+      '[data-disabled] &': { color: 'text-disabled' },
+    },
+    field: {
+      display: 'flex',
+      alignItems: 'center',
+      gap: '4px',
+      paddingInlineEnd: '4px',
+      boxSizing: 'border-box',
+      border: '1px solid',
+      borderColor: 'border',
+      bg: 'field',
+      // Transparent until focused, so the ring can fade in without a jump.
+      outline: '2px solid transparent',
+      outlineOffset: '0',
+      _motionSafe: {
+        transition: 'border-color 150ms ease-out, outline-color 150ms ease-out',
+      },
+      // Each state below excludes the stronger states, so the rules never
+      // overlap and their order does not matter.
+      '&:hover:not([data-disabled]):not([data-invalid]):not(:focus-within)': {
+        borderColor: 'border-strong',
+      },
+      '&:focus-within:not([data-disabled]):not([data-invalid])': {
+        borderColor: 'accent',
+        outlineColor: 'focus',
+      },
+      '&[data-invalid]:not([data-disabled])': {
+        borderColor: 'danger',
+      },
+      '&[data-invalid]:not([data-disabled]):focus-within': {
+        outlineColor: 'danger-focus',
+      },
+      '&[data-disabled]': {
+        bg: 'field-disabled',
+        borderColor: 'border',
+      },
+    },
+    input: {
+      flex: '1 1 auto',
+      minWidth: 0,
+      margin: 0,
+      padding: 0,
+      border: 'none',
+      outline: 'none',
+      bg: 'transparent',
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: 400,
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
+      flexShrink: 0,
+      margin: 0,
+      padding: 0,
+      border: 'none',
+      bg: 'transparent',
+      color: 'text-soft',
+      cursor: 'pointer',
+      _motionSafe: { transition: 'background-color 150ms ease-out' },
+      '&:hover:not(:disabled, [data-disabled], [data-pressed])': {
+        bg: 'hover',
+      },
+      '&[data-pressed]:not(:disabled, [data-disabled])': {
+        bg: 'pressed',
+      },
+      '&:disabled, &[data-disabled]': {
+        bg: 'transparent',
+        cursor: 'default',
+      },
+    },
+    icon: {
+      width: '16px',
+      height: '16px',
+      flexShrink: 0,
+      color: 'text-soft',
+      '[data-disabled] &': { color: 'text-disabled' },
+      _motionSafe: { transition: 'transform 150ms ease-out' },
+      '[aria-expanded="true"] &': { transform: 'rotate(180deg)' },
+    },
+    description: {
+      fontSize: '12px',
+      lineHeight: '16px',
+      fontWeight: 400,
+      color: 'text-soft',
+    },
+    error: {
+      fontSize: '12px',
+      lineHeight: '16px',
+      fontWeight: 400,
+      color: 'danger-text',
+    },
+    popover: {
+      display: 'flex',
+      flexDirection: 'column',
+      boxSizing: 'border-box',
+      width: 'var(--trigger-width)',
+      border: '1px solid',
+      borderColor: 'border',
+      bg: 'popover',
+      boxShadow: '0 8px 24px 0 {colors.shadow}',
+      outline: 'none',
+      // The popover slides 4px: up from below when it opens above the field,
+      // down from above when it opens below.
+      '--cb-slide': '-4px',
+      '&[data-placement="top"]': { '--cb-slide': '4px' },
+      _motionSafe: {
+        '&[data-entering]': { animation: 'comboBoxIn 150ms ease-out' },
+        '&[data-exiting]': {
+          animation: 'comboBoxOut 100ms ease-in forwards',
+        },
+      },
+    },
+    listbox: {
+      display: 'flex',
+      flexDirection: 'column',
+      flex: '1 1 auto',
+      minHeight: 0,
+      padding: '4px',
+      overflowY: 'auto',
+      outline: 'none',
+    },
+    option: {
+      display: 'flex',
+      alignItems: 'center',
+      gap: '8px',
+      paddingInline: '8px',
+      boxSizing: 'border-box',
+      bg: 'transparent',
+      cursor: 'default',
+      outline: 'none',
+      '&:is(:hover, [data-focused]):not([data-disabled])': {
+        bg: 'hover',
+      },
+    },
+    check: {
+      width: '16px',
+      height: '16px',
+      flexShrink: 0,
+      color: 'accent',
+      visibility: 'hidden',
+      '[data-selected]:not([data-disabled]) &': { visibility: 'visible' },
+    },
+    optionLabel: {
+      flex: '1 1 auto',
+      minWidth: 0,
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: 400,
+      color: 'text',
+      '[data-selected] &': { fontWeight: 600 },
+      '[data-disabled] &': { color: 'text-disabled' },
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
+  defaultVariants: {
+    size: 'medium',
+  },
+});
+
+// The popover's open and close animations. The distance comes from
+// `--cb-slide`, which the popover sets from its placement.
+export const comboBoxKeyframes = {
+  comboBoxIn: {
+    from: { opacity: '0', transform: 'translateY(var(--cb-slide))' },
+    to: { opacity: '1', transform: 'translateY(0)' },
+  },
+  comboBoxOut: {
+    from: { opacity: '1', transform: 'translateY(0)' },
+    to: { opacity: '0', transform: 'translateY(var(--cb-slide))' },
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
@@ -23,9 +24,19 @@
     extend: conditions,
   },
 
+  // Emit every size of the ComboBox, since the component passes its size as a
+  // runtime prop.
+  staticCss: {
+    recipes: {
+      comboBox: [{ size: ['*'] }],
+    },
+  },
+
   theme: {
     extend: {
       semanticTokens: { colors },
+      slotRecipes: { comboBox: comboBoxRecipe },
+      keyframes: comboBoxKeyframes,
     },
   },
 });
```

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -1,3 +1,4 @@
+import { useState } from 'react';
 import {
   Button,
   ComboBox as AriaComboBox,
@@ -12,6 +13,8 @@
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 
+import { css, cx } from '../styled-system/css';
+import { comboBox } from '../styled-system/recipes';
 import { CheckIcon, ChevronIcon } from './icons';
 
 export interface ComboBoxItem {
@@ -32,7 +35,8 @@
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled by the `comboBox` slot
+ * recipe in `comboBox.recipe.ts`.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
  * `data-size` attribute. Keep the `data-part` attributes on the same elements.
@@ -44,31 +48,76 @@
   description,
   errorMessage,
   size = 'medium',
+  className,
   ...props
 }: ComboBoxProps) {
+  const classes = comboBox({ size });
+  // React Aria portals the popover to document.body. This empty container
+  // keeps it inside the ComboBox's DOM, so a theme or token scope set on the
+  // ComboBox (`data-panda-theme`, or CSS variables) reaches the list too.
+  const [portal, setPortal] = useState<HTMLDivElement | null>(null);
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
+          classes.root,
+          typeof className === 'function' ? className(values) : className,
+        )
+      }
+    >
+      <Label data-part="label" className={classes.label}>
+        {label}
+      </Label>
+      <Group data-part="field" className={classes.field}>
+        <Input
+          data-part="input"
+          placeholder={placeholder}
+          className={classes.input}
+        />
+        <Button data-part="button" className={classes.button}>
+          <ChevronIcon data-part="icon" className={classes.icon} />
         </Button>
       </Group>
       {description && (
-        <Text slot="description" data-part="description">
+        <Text
+          slot="description"
+          data-part="description"
+          className={classes.description}
+        >
           {description}
         </Text>
       )}
       {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
+        <FieldError data-part="error" className={classes.error}>
+          {errorMessage}
+        </FieldError>
       )}
-      <Popover data-part="popover" data-size={size} offset={4} maxHeight={280}>
-        <ListBox data-part="listbox">
+      <div ref={setPortal} className={css({ display: 'contents' })} />
+      <Popover
+        data-part="popover"
+        data-size={size}
+        offset={4}
+        maxHeight={280}
+        className={classes.popover}
+        UNSTABLE_portalContainer={portal ?? undefined}
+      >
+        <ListBox data-part="listbox" className={classes.listbox}>
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
+            <ListBoxItem
+              id={item.id}
+              textValue={item.name}
+              data-part="option"
+              className={classes.option}
+            >
+              <CheckIcon data-part="check" className={classes.check} />
+              <span data-part="option-label" className={classes.optionLabel}>
+                {item.name}
+              </span>
             </ListBoxItem>
           )}
         </ListBox>
```
