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
The ComboBox is now styled to `SPEC.md`. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass clean, and `pnpm screenshot` saved new screenshots. I also checked the computed styles in a browser against the spec, and they matched:
- **Field:** heights, corner radii and padding for both sizes, and the border, background and focus ring in every state, including the combined ones (hovered invalid, focused invalid, disabled invalid).
- **Popover:** 4px below the field and as wide as it, flips above near the bottom of the page, and the long list scrolls inside 280px.
- **Options:** label text starts 32px in; a disabled option is `text-disabled`.

I didn't measure the open/close animations or the reduced-motion behaviour in the browser; they're written to the spec but untested.

**How it's built:** the styles are a Panda config slot recipe, `comboBox`, in `src/combo-box.recipe.ts`. It's registered in `panda.config.ts` along with two keyframes for the popover. It has one slot per `data-part` and a `size` variant. All `data-part` attributes, the `offset` and `maxHeight` are unchanged.

## How a user customizes the ComboBox

**Every ComboBox:** extend the recipe in `panda.config.ts`. Panda merges it into the existing recipe:
```ts
theme: { extend: { slotRecipes: { comboBox: {
  base: { field: { borderRadius: '0' } },
  variants: { size: { small: { option: { height: '24px' } } } },
} } } }
```

**One ComboBox:** pass `css` for the root, or `<slot>Css` for a part: `labelCss`, `fieldCss`, `inputCss`, `buttonCss`, `iconCss`, `descriptionCss`, `errorCss`, `popoverCss`, `listboxCss`, `optionCss`, `checkCss`, `optionLabelCss`. Panda picks these up where the component is used, and they always win over the recipe.
- **One state:** states use React Aria's data attributes, so you key on those: `fieldCss={{ '&[data-hovered]': { borderColor: 'brand' } }}`.
- **Color tokens:** set the token's variable, for example `css={{ '--colors-accent': '{colors.brand}' }}`. The popover is rendered outside the root, so put the same override in `popoverCss` too, or it won't reach the list.

Three things to know:
- **Lint rule turned off in one place:** inside the component, Panda's linter warns about the `css(...)` calls that turn these props into classes. That's the pattern Panda's docs recommend, so I turned the rule off for that block, with a comment explaining why.
- **The gallery's CSS overrides the input's text styles:** `gallery.css` has an unlayered `input { font: inherit; color: inherit }` rule, which beats any Panda style. So the input's font and color are also set on the field, and the input inherits them. On this page, `inputCss` can't change the input's font or text color; use `fieldCss` for those.
- **A state override in `<slot>Css` beats every state in the recipe:** for example, a hover border set this way also shows on a hovered disabled field. To avoid that, guard the selector, e.g. `'&[data-hovered]:not([data-disabled])'`.
````

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `panda.config.ts` (changed)

```ts
 1  import { defineConfig } from '@pandacss/dev';
 2  
 3  import { comboBoxKeyframes, comboBoxRecipe } from './src/combo-box.recipe';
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
 35    /** Styles for the root, merged over the `comboBox` recipe. */
 36    css?: SystemStyleObject;
 37    labelCss?: SystemStyleObject;
 38    fieldCss?: SystemStyleObject;
 39    inputCss?: SystemStyleObject;
 40    buttonCss?: SystemStyleObject;
 41    iconCss?: SystemStyleObject;
 42    descriptionCss?: SystemStyleObject;
 43    errorCss?: SystemStyleObject;
 44    /**
 45     * The popover renders in a portal, outside the root: set token overrides
 46     * (`'--colors-accent'`, …) here as well as in `css`.
 47     */
 48    popoverCss?: SystemStyleObject;
 49    listboxCss?: SystemStyleObject;
 50    optionCss?: SystemStyleObject;
 51    checkCss?: SystemStyleObject;
 52    optionLabelCss?: SystemStyleObject;
 53  }
 54  
 55  /**
 56   * A ComboBox built on React Aria Components, styled by the `comboBox` slot
 57   * recipe (`src/combo-box.recipe.ts`).
 58   *
 59   * Customize every ComboBox by extending the recipe in `panda.config.ts`, or
 60   * one ComboBox with `css` (root) and the `<slot>Css` props.
 61   *
 62   * Every part carries a `data-part` attribute, and the root and the popover a
 63   * `data-size` attribute. Keep the `data-part` attributes on the same elements.
 64   */
 65  export function ComboBox({
 66    items,
 67    label,
 68    placeholder,
 69    description,
 70    errorMessage,
 71    size = 'medium',
 72    className,
 73    css: rootCss,
 74    labelCss,
 75    fieldCss,
 76    inputCss,
 77    buttonCss,
 78    iconCss,
 79    descriptionCss,
 80    errorCss,
 81    popoverCss,
 82    listboxCss,
 83    optionCss,
 84    checkCss,
 85    optionLabelCss,
 86    ...props
 87  }: ComboBoxProps) {
 88    /*
 89     * The `css` and `<slot>Css` props are read where <ComboBox> is used: Panda
 90     * extracts `css` and every `*Css` prop at the call site, and css() here only
 91     * turns them into class names. See "Passing styles to custom components".
 92     */
 93    /* eslint-disable @pandacss/no-dynamic-styling */
 94    const classes = comboBox({ size });
 95    const rootClass = cx(classes.root, css(rootCss));
 96  
 97    return (
 98      <AriaComboBox
 99        {...props}
100        items={items}
101        data-part="root"
102        data-size={size}
103        className={
104          typeof className === 'function'
105            ? (values) => cx(rootClass, className(values))
106            : cx(rootClass, className)
107        }
108      >
109        <Label data-part="label" className={cx(classes.label, css(labelCss))}>
110          {label}
111        </Label>
112        <Group data-part="field" className={cx(classes.field, css(fieldCss))}>
113          <Input
114            data-part="input"
115            placeholder={placeholder}
116            className={cx(classes.input, css(inputCss))}
117          />
118          <Button
119            data-part="button"
120            className={cx(classes.button, css(buttonCss))}
121          >
122            <ChevronIcon
123              data-part="icon"
124              className={cx(classes.icon, css(iconCss))}
125            />
126          </Button>
127        </Group>
128        {description && (
129          <Text
130            slot="description"
131            data-part="description"
132            className={cx(classes.description, css(descriptionCss))}
133          >
134            {description}
135          </Text>
136        )}
137        {errorMessage && (
138          <FieldError
139            data-part="error"
140            className={cx(classes.error, css(errorCss))}
141          >
142            {errorMessage}
143          </FieldError>
144        )}
145        <Popover
146          data-part="popover"
147          data-size={size}
148          offset={4}
149          maxHeight={280}
150          className={cx(classes.popover, css(popoverCss))}
151        >
152          <ListBox
153            data-part="listbox"
154            className={cx(classes.listbox, css(listboxCss))}
155          >
156            {(item: ComboBoxItem) => (
157              <ListBoxItem
158                id={item.id}
159                textValue={item.name}
160                data-part="option"
161                className={cx(classes.option, css(optionCss))}
162              >
163                <CheckIcon
164                  data-part="check"
165                  className={cx(classes.check, css(checkCss))}
166                />
167                <span
168                  data-part="option-label"
169                  className={cx(classes.optionLabel, css(optionLabelCss))}
170                >
171                  {item.name}
172                </span>
173              </ListBoxItem>
174            )}
175          </ListBox>
176        </Popover>
177      </AriaComboBox>
178    );
179    /* eslint-enable @pandacss/no-dynamic-styling */
180  }
```

### `src/combo-box.recipe.ts` (added)

```ts
  1  import { defineKeyframes, defineSlotRecipe } from '@pandacss/dev';
  2  
  3  /**
  4   * The ComboBox's styles, as a config slot recipe (`comboBox` in
  5   * `styled-system/recipes`). Each slot is one `data-part` of `SPEC.md`.
  6   *
  7   * Customize it without touching `src/ComboBox.tsx`:
  8   *
  9   * - For every ComboBox: extend `theme.extend.slotRecipes.comboBox` in
 10   *   `panda.config.ts`. Panda deep-merges it into this recipe.
 11   * - For one ComboBox: pass `css` (root) or `<slot>Css` (`fieldCss`,
 12   *   `optionLabelCss`, …) to `<ComboBox>`. Those styles land in the
 13   *   `utilities` layer, which always beats this recipe's `recipes` layer.
 14   *
 15   * State selectors use React Aria's data attributes (`data-hovered`,
 16   * `data-focus-within`, …), so an override of one state uses the same key,
 17   * for example `fieldCss={{ '&[data-hovered]': { borderColor: 'brand' } }}`.
 18   */
 19  
 20  /** Selectors for a part whose ComboBox (the root) is in a state. */
 21  const rootDisabled = '[data-part=root][data-disabled] &';
 22  const rootOpen = '[data-part=root][data-open] &';
 23  
 24  const transition = (property: string) => ({
 25    transitionProperty: property,
 26    transitionDuration: '150ms',
 27    transitionTimingFunction: 'ease-out',
 28    _motionReduce: { transition: 'none' },
 29  });
 30  
 31  export const comboBoxKeyframes = defineKeyframes({
 32    comboBoxEnter: {
 33      from: { opacity: 0, transform: 'translateY(var(--combo-box-slide))' },
 34    },
 35    comboBoxExit: {
 36      to: { opacity: 0, transform: 'translateY(var(--combo-box-slide))' },
 37    },
 38  });
 39  
 40  export const comboBoxRecipe = defineSlotRecipe({
 41    className: 'combo-box',
 42    description: 'A ComboBox built on React Aria Components',
 43    slots: [
 44      'root',
 45      'label',
 46      'field',
 47      'input',
 48      'button',
 49      'icon',
 50      'description',
 51      'error',
 52      'popover',
 53      'listbox',
 54      'option',
 55      'check',
 56      'optionLabel',
 57    ],
 58    base: {
 59      root: {
 60        display: 'flex',
 61        flexDirection: 'column',
 62        gap: '6px',
 63        width: '240px',
 64      },
 65      label: {
 66        fontSize: '12px',
 67        lineHeight: '16px',
 68        fontWeight: '600',
 69        color: 'text',
 70        [rootDisabled]: { color: 'text-disabled' },
 71      },
 72      field: {
 73        display: 'flex',
 74        alignItems: 'center',
 75        gap: '4px',
 76        paddingInlineStart: '12px',
 77        paddingInlineEnd: '4px',
 78        borderWidth: '1px',
 79        borderStyle: 'solid',
 80        borderColor: 'border',
 81        background: 'field',
 82        // The input's text, also set here: a page's unlayered reset such as
 83        // `input { font: inherit; color: inherit }` beats any layered style, so
 84        // the input inherits these from the field.
 85        fontSize: '14px',
 86        lineHeight: '20px',
 87        fontWeight: '400',
 88        color: 'text',
 89        outlineWidth: '2px',
 90        outlineStyle: 'solid',
 91        outlineColor: 'transparent',
 92        outlineOffset: '0',
 93        ...transition('border-color, outline-color'),
 94        // One rule per state, guarded so the strongest state wins:
 95        // disabled, then invalid, then focused, then hovered.
 96        '&[data-hovered]:not([data-disabled], [data-invalid], [data-focus-within])':
 97          { borderColor: 'border-strong' },
 98        '&[data-focus-within]:not([data-disabled], [data-invalid])': {
 99          borderColor: 'accent',
100          outlineColor: 'focus',
101        },
102        '&[data-invalid]:not([data-disabled])': { borderColor: 'danger' },
103        '&[data-invalid][data-focus-within]:not([data-disabled])': {
104          outlineColor: 'danger-focus',
105        },
106        '&[data-disabled]': {
107          background: 'field-disabled',
108          color: 'text-disabled',
109        },
110      },
111      input: {
112        flex: '1',
113        minWidth: '0',
114        height: '100%',
115        padding: '0',
116        border: 'none',
117        background: 'transparent',
118        outline: 'none',
119        fontSize: '14px',
120        lineHeight: '20px',
121        fontWeight: '400',
122        color: 'text',
123        _placeholder: { color: 'text-soft' },
124        _disabled: {
125          color: 'text-disabled',
126          _placeholder: { color: 'text-disabled' },
127        },
128      },
129      button: {
130        display: 'flex',
131        alignItems: 'center',
132        justifyContent: 'center',
133        flexShrink: '0',
134        padding: '0',
135        border: 'none',
136        background: 'transparent',
137        color: 'text-soft',
138        cursor: 'default',
139        ...transition('background-color'),
140        '&[data-hovered]:not([data-disabled], [data-pressed])': {
141          background: 'hover',
142        },
143        '&[data-pressed]:not([data-disabled])': { background: 'pressed' },
144        '&[data-disabled]': { color: 'text-disabled' },
145      },
146      icon: {
147        display: 'block',
148        flexShrink: '0',
149        color: 'text-soft',
150        [rootDisabled]: { color: 'text-disabled' },
151        ...transition('transform'),
152        [rootOpen]: { transform: 'rotate(180deg)' },
153      },
154      description: {
155        fontSize: '12px',
156        lineHeight: '16px',
157        fontWeight: '400',
158        color: 'text-soft',
159      },
160      error: {
161        fontSize: '12px',
162        lineHeight: '16px',
163        fontWeight: '400',
164        color: 'danger-text',
165      },
166      popover: {
167        '--combo-box-slide': '-4px',
168        display: 'flex',
169        flexDirection: 'column',
170        width: 'var(--trigger-width)',
171        padding: '4px',
172        borderWidth: '1px',
173        borderStyle: 'solid',
174        borderColor: 'border',
175        background: 'popover',
176        boxShadow: '0 8px 24px 0 {colors.shadow}',
177        outline: 'none',
178        '&[data-placement=top]': { '--combo-box-slide': '4px' },
179        '&[data-entering]': {
180          animation: 'comboBoxEnter 150ms ease-out',
181        },
182        '&[data-exiting]': {
183          animation: 'comboBoxExit 100ms ease-in forwards',
184        },
185        _motionReduce: {
186          '&[data-entering], &[data-exiting]': { animation: 'none' },
187        },
188      },
189      listbox: {
190        display: 'flex',
191        flexDirection: 'column',
192        flex: '1',
193        minHeight: '0',
194        overflowY: 'auto',
195        outline: 'none',
196      },
197      option: {
198        display: 'flex',
199        alignItems: 'center',
200        flexShrink: '0',
201        gap: '8px',
202        paddingInline: '8px',
203        background: 'transparent',
204        color: 'text',
205        cursor: 'default',
206        outline: 'none',
207        '&:is([data-hovered], [data-focused]):not([data-disabled])': {
208          background: 'hover',
209        },
210        '&[data-disabled]': { color: 'text-disabled' },
211      },
212      check: {
213        flexShrink: '0',
214        visibility: 'hidden',
215        color: 'accent',
216        '[data-selected]:not([data-disabled]) > &': { visibility: 'visible' },
217      },
218      optionLabel: {
219        minWidth: '0',
220        overflow: 'hidden',
221        textOverflow: 'ellipsis',
222        whiteSpace: 'nowrap',
223        fontSize: '14px',
224        lineHeight: '20px',
225        fontWeight: '400',
226        '[data-selected] > &': { fontWeight: '600' },
227      },
228    },
229    variants: {
230      size: {
231        medium: {
232          field: { height: '40px', borderRadius: '8px' },
233          button: { width: '32px', height: '32px', borderRadius: '6px' },
234          popover: { borderRadius: '10px' },
235          option: { height: '32px', borderRadius: '6px' },
236        },
237        small: {
238          field: {
239            height: '32px',
240            borderRadius: '6px',
241            paddingInlineStart: '10px',
242          },
243          button: { width: '24px', height: '24px', borderRadius: '4px' },
244          popover: { borderRadius: '8px' },
245          option: { height: '28px', borderRadius: '4px' },
246        },
247      },
248    },
249    defaultVariants: { size: 'medium' },
250    // `size` reaches the recipe as a runtime value: emit both sizes.
251    staticCss: [{ size: ['*'] }],
252  });
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/panda.config.ts
+++ b/panda.config.ts
@@ -1,5 +1,6 @@
 import { defineConfig } from '@pandacss/dev';
 
+import { comboBoxKeyframes, comboBoxRecipe } from './src/combo-box.recipe';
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
@@ -12,6 +12,9 @@
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 
+import { css, cx } from '../styled-system/css';
+import { comboBox } from '../styled-system/recipes';
+import type { SystemStyleObject } from '../styled-system/types';
 import { CheckIcon, ChevronIcon } from './icons';
 
 export interface ComboBoxItem {
@@ -29,10 +32,32 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /** Styles for the root, merged over the `comboBox` recipe. */
+  css?: SystemStyleObject;
+  labelCss?: SystemStyleObject;
+  fieldCss?: SystemStyleObject;
+  inputCss?: SystemStyleObject;
+  buttonCss?: SystemStyleObject;
+  iconCss?: SystemStyleObject;
+  descriptionCss?: SystemStyleObject;
+  errorCss?: SystemStyleObject;
+  /**
+   * The popover renders in a portal, outside the root: set token overrides
+   * (`'--colors-accent'`, …) here as well as in `css`.
+   */
+  popoverCss?: SystemStyleObject;
+  listboxCss?: SystemStyleObject;
+  optionCss?: SystemStyleObject;
+  checkCss?: SystemStyleObject;
+  optionLabelCss?: SystemStyleObject;
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled by the `comboBox` slot
+ * recipe (`src/combo-box.recipe.ts`).
+ *
+ * Customize every ComboBox by extending the recipe in `panda.config.ts`, or
+ * one ComboBox with `css` (root) and the `<slot>Css` props.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
  * `data-size` attribute. Keep the `data-part` attributes on the same elements.
@@ -44,35 +69,112 @@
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
+  /*
+   * The `css` and `<slot>Css` props are read where <ComboBox> is used: Panda
+   * extracts `css` and every `*Css` prop at the call site, and css() here only
+   * turns them into class names. See "Passing styles to custom components".
+   */
+  /* eslint-disable @pandacss/no-dynamic-styling */
+  const classes = comboBox({ size });
+  const rootClass = cx(classes.root, css(rootCss));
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
+          ? (values) => cx(rootClass, className(values))
+          : cx(rootClass, className)
+      }
+    >
+      <Label data-part="label" className={cx(classes.label, css(labelCss))}>
+        {label}
+      </Label>
+      <Group data-part="field" className={cx(classes.field, css(fieldCss))}>
+        <Input
+          data-part="input"
+          placeholder={placeholder}
+          className={cx(classes.input, css(inputCss))}
+        />
+        <Button
+          data-part="button"
+          className={cx(classes.button, css(buttonCss))}
+        >
+          <ChevronIcon
+            data-part="icon"
+            className={cx(classes.icon, css(iconCss))}
+          />
         </Button>
       </Group>
       {description && (
-        <Text slot="description" data-part="description">
+        <Text
+          slot="description"
+          data-part="description"
+          className={cx(classes.description, css(descriptionCss))}
+        >
           {description}
         </Text>
       )}
       {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
+        <FieldError
+          data-part="error"
+          className={cx(classes.error, css(errorCss))}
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
+        className={cx(classes.popover, css(popoverCss))}
+      >
+        <ListBox
+          data-part="listbox"
+          className={cx(classes.listbox, css(listboxCss))}
+        >
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
+            <ListBoxItem
+              id={item.id}
+              textValue={item.name}
+              data-part="option"
+              className={cx(classes.option, css(optionCss))}
+            >
+              <CheckIcon
+                data-part="check"
+                className={cx(classes.check, css(checkCss))}
+              />
+              <span
+                data-part="option-label"
+                className={cx(classes.optionLabel, css(optionLabelCss))}
+              >
+                {item.name}
+              </span>
             </ListBoxItem>
           )}
         </ListBox>
       </Popover>
     </AriaComboBox>
   );
+  /* eslint-enable @pandacss/no-dynamic-styling */
 }
```

```diff
--- /dev/null
+++ b/src/combo-box.recipe.ts
@@ -0,0 +1,252 @@
+import { defineKeyframes, defineSlotRecipe } from '@pandacss/dev';
+
+/**
+ * The ComboBox's styles, as a config slot recipe (`comboBox` in
+ * `styled-system/recipes`). Each slot is one `data-part` of `SPEC.md`.
+ *
+ * Customize it without touching `src/ComboBox.tsx`:
+ *
+ * - For every ComboBox: extend `theme.extend.slotRecipes.comboBox` in
+ *   `panda.config.ts`. Panda deep-merges it into this recipe.
+ * - For one ComboBox: pass `css` (root) or `<slot>Css` (`fieldCss`,
+ *   `optionLabelCss`, …) to `<ComboBox>`. Those styles land in the
+ *   `utilities` layer, which always beats this recipe's `recipes` layer.
+ *
+ * State selectors use React Aria's data attributes (`data-hovered`,
+ * `data-focus-within`, …), so an override of one state uses the same key,
+ * for example `fieldCss={{ '&[data-hovered]': { borderColor: 'brand' } }}`.
+ */
+
+/** Selectors for a part whose ComboBox (the root) is in a state. */
+const rootDisabled = '[data-part=root][data-disabled] &';
+const rootOpen = '[data-part=root][data-open] &';
+
+const transition = (property: string) => ({
+  transitionProperty: property,
+  transitionDuration: '150ms',
+  transitionTimingFunction: 'ease-out',
+  _motionReduce: { transition: 'none' },
+});
+
+export const comboBoxKeyframes = defineKeyframes({
+  comboBoxEnter: {
+    from: { opacity: 0, transform: 'translateY(var(--combo-box-slide))' },
+  },
+  comboBoxExit: {
+    to: { opacity: 0, transform: 'translateY(var(--combo-box-slide))' },
+  },
+});
+
+export const comboBoxRecipe = defineSlotRecipe({
+  className: 'combo-box',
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
+      [rootDisabled]: { color: 'text-disabled' },
+    },
+    field: {
+      display: 'flex',
+      alignItems: 'center',
+      gap: '4px',
+      paddingInlineStart: '12px',
+      paddingInlineEnd: '4px',
+      borderWidth: '1px',
+      borderStyle: 'solid',
+      borderColor: 'border',
+      background: 'field',
+      // The input's text, also set here: a page's unlayered reset such as
+      // `input { font: inherit; color: inherit }` beats any layered style, so
+      // the input inherits these from the field.
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      color: 'text',
+      outlineWidth: '2px',
+      outlineStyle: 'solid',
+      outlineColor: 'transparent',
+      outlineOffset: '0',
+      ...transition('border-color, outline-color'),
+      // One rule per state, guarded so the strongest state wins:
+      // disabled, then invalid, then focused, then hovered.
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
+        background: 'field-disabled',
+        color: 'text-disabled',
+      },
+    },
+    input: {
+      flex: '1',
+      minWidth: '0',
+      height: '100%',
+      padding: '0',
+      border: 'none',
+      background: 'transparent',
+      outline: 'none',
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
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
+      border: 'none',
+      background: 'transparent',
+      color: 'text-soft',
+      cursor: 'default',
+      ...transition('background-color'),
+      '&[data-hovered]:not([data-disabled], [data-pressed])': {
+        background: 'hover',
+      },
+      '&[data-pressed]:not([data-disabled])': { background: 'pressed' },
+      '&[data-disabled]': { color: 'text-disabled' },
+    },
+    icon: {
+      display: 'block',
+      flexShrink: '0',
+      color: 'text-soft',
+      [rootDisabled]: { color: 'text-disabled' },
+      ...transition('transform'),
+      [rootOpen]: { transform: 'rotate(180deg)' },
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
+      padding: '4px',
+      borderWidth: '1px',
+      borderStyle: 'solid',
+      borderColor: 'border',
+      background: 'popover',
+      boxShadow: '0 8px 24px 0 {colors.shadow}',
+      outline: 'none',
+      '&[data-placement=top]': { '--combo-box-slide': '4px' },
+      '&[data-entering]': {
+        animation: 'comboBoxEnter 150ms ease-out',
+      },
+      '&[data-exiting]': {
+        animation: 'comboBoxExit 100ms ease-in forwards',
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
+      overflowY: 'auto',
+      outline: 'none',
+    },
+    option: {
+      display: 'flex',
+      alignItems: 'center',
+      flexShrink: '0',
+      gap: '8px',
+      paddingInline: '8px',
+      background: 'transparent',
+      color: 'text',
+      cursor: 'default',
+      outline: 'none',
+      '&:is([data-hovered], [data-focused]):not([data-disabled])': {
+        background: 'hover',
+      },
+      '&[data-disabled]': { color: 'text-disabled' },
+    },
+    check: {
+      flexShrink: '0',
+      visibility: 'hidden',
+      color: 'accent',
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
+    },
+  },
+  variants: {
+    size: {
+      medium: {
+        field: { height: '40px', borderRadius: '8px' },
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
+  // `size` reaches the recipe as a runtime value: emit both sizes.
+  staticCss: [{ size: ['*'] }],
+});
```
