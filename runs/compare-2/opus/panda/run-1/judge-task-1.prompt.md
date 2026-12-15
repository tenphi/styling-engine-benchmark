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
The ComboBox is now styled to match `SPEC.md`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass. I measured every state in a browser: sizes, colors, focus rings, transitions, the open list, the flipped popover, and selected and disabled options. The built CSS uses only colors from `TOKENS.md`.

**What I changed**
- **`src/theme/comboBox.recipe.ts`** (new): a Panda slot recipe called `comboBox`. Its slots are the spec's parts (`root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check`, `optionLabel`), and it has a `size` variant for `medium` and `small`. All animations are skipped when the user prefers reduced motion.
- **`panda.config.ts`**: registers the recipe, adds the popover's open and close animations, and adds named states that follow React Aria's attributes. They include `_hovered`, `_focused`, `_comboBoxDisabled`, `_comboBoxOpen`, `_optionSelected`, `_optionDisabled` and `_placementTop`.
- **`src/ComboBox.tsx`**: same behavior, `data-part` attributes, `offset` and `maxHeight`. It applies the recipe and accepts one style prop per part.

**How a user customizes the ComboBox**
1. **For one ComboBox**, pass Panda style objects through the `css` prop (or `rootCss`) for the root and one `<part>Css` prop for each part: `labelCss`, `fieldCss`, `inputCss`, `buttonCss`, `iconCss`, `descriptionCss`, `errorCss`, `popoverCss`, `listboxCss`, `optionCss`, `checkCss` and `optionLabelCss`. Panda builds the CSS where the component is used, and these styles always override the defaults.
   ```tsx
   <ComboBox
     fieldCss={{ borderRadius: 'full', _hovered: { borderColor: 'brand' } }}
     optionLabelCss={{ _optionSelected: { color: 'brand' } }}
   />
   ```
2. **To change color tokens for one ComboBox**, set the token's variable in those same props, for example `css={{ '--colors-accent': '{colors.brand}', '--colors-focus': '{colors.brand-focus}' }}`. The list is drawn outside the ComboBox in the page, so it doesn't pick up values set on the root. Put the same overrides in `popoverCss` as well to recolor the list.
3. **For every ComboBox**, change the recipe in `panda.config.ts` under `theme.extend.slotRecipes.comboBox`. You can change base styles, states and sizes there.

**Things to know**
- **Input text styles:** `src/gallery.css` sets `input { font: inherit; color: inherit }` without a cascade layer, so it overrides every Panda style. That's why the field sets the input's font and color and the input inherits them. In this gallery, `inputCss` can't change the input's font or text color; use `fieldCss` instead. Its placeholder styles still work.
- **Button while open:** React Aria marks the button as pressed while the list is open, so it keeps the `pressed` background then. You can see this in `screenshots/open.png`.
- **Test edit reverted:** I edited `CustomizedDemo.tsx` temporarily to check that the overrides above produce CSS, then restored it. The emitted rules were correct, and in the browser the token override recolored the checkmark and the hover override changed the field's border.
````

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `panda.config.ts` (changed)

```ts
 1  import { defineConfig } from '@pandacss/dev';
 2  
 3  import { comboBoxRecipe } from './src/theme/comboBox.recipe';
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
24      extend: {
25        ...conditions,
26        // React Aria Components states, from their data attributes.
27        hovered: '&[data-hovered]',
28        focused: '&[data-focused]',
29        entering: '&[data-entering]',
30        exiting: '&[data-exiting]',
31        placementTop: '&[data-placement=top]',
32        // A part, by the state of the ComboBox or of the option around it.
33        comboBoxDisabled: '[data-part=root][data-disabled] &',
34        comboBoxOpen: '[data-part=root][data-open] &',
35        optionSelected: '[data-part=option][data-selected] &',
36        optionDisabled: '[data-part=option][data-disabled] &',
37      },
38    },
39  
40    theme: {
41      extend: {
42        semanticTokens: { colors },
43        keyframes: {
44          comboBoxPopoverIn: {
45            from: { opacity: '0', translate: '0 var(--combobox-slide)' },
46          },
47          comboBoxPopoverOut: {
48            to: { opacity: '0', translate: '0 var(--combobox-slide)' },
49          },
50        },
51        slotRecipes: { comboBox: comboBoxRecipe },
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
 26   * Style overrides for one ComboBox, one prop per part. Each takes a Panda
 27   * style object, conditions included, and wins over the `comboBox` recipe.
 28   */
 29  export interface ComboBoxStyleProps {
 30    /** Styles of the root. Color token overrides here apply to every part but the popover and its list. */
 31    css?: SystemStyleObject;
 32    /** Styles of the root, like `css`. */
 33    rootCss?: SystemStyleObject;
 34    labelCss?: SystemStyleObject;
 35    fieldCss?: SystemStyleObject;
 36    inputCss?: SystemStyleObject;
 37    buttonCss?: SystemStyleObject;
 38    iconCss?: SystemStyleObject;
 39    descriptionCss?: SystemStyleObject;
 40    errorCss?: SystemStyleObject;
 41    /** Styles of the popover. It renders in a portal: put color token overrides for the list here too. */
 42    popoverCss?: SystemStyleObject;
 43    listboxCss?: SystemStyleObject;
 44    optionCss?: SystemStyleObject;
 45    checkCss?: SystemStyleObject;
 46    optionLabelCss?: SystemStyleObject;
 47  }
 48  
 49  export interface ComboBoxProps
 50    extends
 51      Omit<AriaComboBoxProps<ComboBoxItem>, 'children' | 'items'>,
 52      ComboBoxStyleProps {
 53    items: ComboBoxItem[];
 54    label: string;
 55    placeholder?: string;
 56    description?: string;
 57    errorMessage?: string;
 58    size?: 'small' | 'medium';
 59  }
 60  
 61  /**
 62   * Adds the atomic classes of style overrides to a slot class of the recipe.
 63   * The `utilities` layer outranks the `recipes` layer, so the overrides win.
 64   */
 65  function withCss(
 66    slotClass: string,
 67    ...styles: (SystemStyleObject | undefined)[]
 68  ) {
 69    // Panda extracts the styles where the ComboBox is used: the `css` and
 70    // `*Css` props at the call site. Here they are only turned into classes.
 71    // eslint-disable-next-line @pandacss/no-dynamic-styling
 72    return cx(slotClass, css(...styles));
 73  }
 74  
 75  /**
 76   * A ComboBox built on React Aria Components, styled by the `comboBox` slot
 77   * recipe of the Panda config.
 78   *
 79   * Every part carries a `data-part` attribute, and the root and the popover a
 80   * `data-size` attribute.
 81   */
 82  export function ComboBox({
 83    items,
 84    label,
 85    placeholder,
 86    description,
 87    errorMessage,
 88    size = 'medium',
 89    className,
 90    css: cssProp,
 91    rootCss,
 92    labelCss,
 93    fieldCss,
 94    inputCss,
 95    buttonCss,
 96    iconCss,
 97    descriptionCss,
 98    errorCss,
 99    popoverCss,
100    listboxCss,
101    optionCss,
102    checkCss,
103    optionLabelCss,
104    ...props
105  }: ComboBoxProps) {
106    const classes = comboBox({ size });
107    const rootClassName = withCss(classes.root, cssProp, rootCss);
108  
109    return (
110      <AriaComboBox
111        {...props}
112        items={items}
113        data-part="root"
114        data-size={size}
115        className={
116          typeof className === 'function'
117            ? (renderProps) => cx(rootClassName, className(renderProps))
118            : cx(rootClassName, className)
119        }
120      >
121        <Label data-part="label" className={withCss(classes.label, labelCss)}>
122          {label}
123        </Label>
124        <Group data-part="field" className={withCss(classes.field, fieldCss)}>
125          <Input
126            data-part="input"
127            placeholder={placeholder}
128            className={withCss(classes.input, inputCss)}
129          />
130          <Button
131            data-part="button"
132            className={withCss(classes.button, buttonCss)}
133          >
134            <ChevronIcon
135              data-part="icon"
136              className={withCss(classes.icon, iconCss)}
137            />
138          </Button>
139        </Group>
140        {description && (
141          <Text
142            slot="description"
143            data-part="description"
144            className={withCss(classes.description, descriptionCss)}
145          >
146            {description}
147          </Text>
148        )}
149        {errorMessage && (
150          <FieldError
151            data-part="error"
152            className={withCss(classes.error, errorCss)}
153          >
154            {errorMessage}
155          </FieldError>
156        )}
157        <Popover
158          data-part="popover"
159          data-size={size}
160          offset={4}
161          maxHeight={280}
162          className={withCss(classes.popover, popoverCss)}
163        >
164          <ListBox
165            data-part="listbox"
166            className={withCss(classes.listbox, listboxCss)}
167          >
168            {(item: ComboBoxItem) => (
169              <ListBoxItem
170                id={item.id}
171                textValue={item.name}
172                data-part="option"
173                className={withCss(classes.option, optionCss)}
174              >
175                <CheckIcon
176                  data-part="check"
177                  className={withCss(classes.check, checkCss)}
178                />
179                <span
180                  data-part="option-label"
181                  className={withCss(classes.optionLabel, optionLabelCss)}
182                >
183                  {item.name}
184                </span>
185              </ListBoxItem>
186            )}
187          </ListBox>
188        </Popover>
189      </AriaComboBox>
190    );
191  }
```

### `src/theme/comboBox.recipe.ts` (added)

```ts
  1  import { defineSlotRecipe } from '@pandacss/dev';
  2  
  3  /**
  4   * The ComboBox slot recipe, registered in `panda.config.ts` as `comboBox`.
  5   *
  6   * Its slots are the `data-part` names of `src/ComboBox.tsx` (in camelCase:
  7   * `option-label` is `optionLabel`). Customize it for every ComboBox under
  8   * `theme.extend.slotRecipes.comboBox` in the Panda config, or for one
  9   * ComboBox with its `css` and `<slot>Css` props.
 10   *
 11   * States use React Aria's data attributes through the conditions in
 12   * `panda.config.ts`: `_hovered`, `_focused`, `_comboBoxDisabled`,
 13   * `_comboBoxOpen`, `_optionSelected`, `_optionDisabled`, `_entering`,
 14   * `_exiting` and `_placementTop`, plus Panda's `_focusWithin`, `_invalid`,
 15   * `_disabled`, `_pressed`, `_selected` and `_placeholder`.
 16   */
 17  export const comboBoxRecipe = defineSlotRecipe({
 18    className: 'combobox',
 19    description: 'A ComboBox built on React Aria Components',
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
 39        gap: '1.5',
 40        width: '60',
 41      },
 42      label: {
 43        fontSize: 'xs',
 44        lineHeight: '16px',
 45        fontWeight: 'semibold',
 46        color: 'text',
 47        _comboBoxDisabled: { color: 'text-disabled' },
 48      },
 49      field: {
 50        display: 'flex',
 51        alignItems: 'center',
 52        gap: '1',
 53        paddingInlineEnd: '1',
 54        borderWidth: '1px',
 55        borderStyle: 'solid',
 56        borderColor: 'border',
 57        background: 'field',
 58        // The input inherits its text styles from the field.
 59        fontSize: 'sm',
 60        lineHeight: '20px',
 61        fontWeight: 'normal',
 62        color: 'text',
 63        outlineWidth: '2px',
 64        outlineStyle: 'none',
 65        outlineColor: 'focus',
 66        outlineOffset: '0',
 67        _motionSafe: {
 68          transitionProperty: 'border-color, outline-color',
 69          transitionDuration: 'fast',
 70          transitionTimingFunction: 'ease-out',
 71        },
 72        // From the weakest state to the strongest: a later state wins.
 73        _hovered: { borderColor: 'border-strong' },
 74        _focusWithin: {
 75          borderColor: 'accent',
 76          outlineStyle: 'solid',
 77          outlineColor: 'focus',
 78        },
 79        _invalid: { borderColor: 'danger', outlineColor: 'danger-focus' },
 80        _disabled: {
 81          borderColor: 'border',
 82          background: 'field-disabled',
 83          outlineStyle: 'none',
 84          color: 'text-disabled',
 85        },
 86      },
 87      input: {
 88        flex: '1',
 89        minWidth: '0',
 90        height: '100%',
 91        padding: '0',
 92        borderWidth: '0',
 93        background: 'none',
 94        outline: 'none',
 95        font: 'inherit',
 96        color: 'inherit',
 97        _placeholder: { color: 'text-soft' },
 98        _disabled: { _placeholder: { color: 'text-disabled' } },
 99      },
100      button: {
101        display: 'flex',
102        alignItems: 'center',
103        justifyContent: 'center',
104        flexShrink: '0',
105        padding: '0',
106        borderWidth: '0',
107        background: 'none',
108        cursor: 'default',
109        outline: 'none',
110        _motionSafe: {
111          transitionProperty: 'background-color',
112          transitionDuration: 'fast',
113          transitionTimingFunction: 'ease-out',
114        },
115        _hovered: { background: 'hover' },
116        _pressed: { background: 'pressed' },
117        _disabled: { background: 'none' },
118      },
119      icon: {
120        flexShrink: '0',
121        color: 'text-soft',
122        _motionSafe: {
123          transitionProperty: 'transform',
124          transitionDuration: 'fast',
125          transitionTimingFunction: 'ease-out',
126        },
127        _comboBoxOpen: { transform: 'rotate(180deg)' },
128        _comboBoxDisabled: { color: 'text-disabled' },
129      },
130      description: {
131        fontSize: 'xs',
132        lineHeight: '16px',
133        fontWeight: 'normal',
134        color: 'text-soft',
135      },
136      error: {
137        fontSize: 'xs',
138        lineHeight: '16px',
139        fontWeight: 'normal',
140        color: 'danger-text',
141      },
142      popover: {
143        '--combobox-slide': '-4px',
144        display: 'flex',
145        flexDirection: 'column',
146        width: 'var(--trigger-width)',
147        borderWidth: '1px',
148        borderStyle: 'solid',
149        borderColor: 'border',
150        background: 'popover',
151        boxShadow: '0 8px 24px 0 {colors.shadow}',
152        overflow: 'hidden',
153        outline: 'none',
154        _placementTop: { '--combobox-slide': '4px' },
155        _entering: {
156          _motionSafe: {
157            animationName: 'comboBoxPopoverIn',
158            animationDuration: 'fast',
159            animationTimingFunction: 'ease-out',
160          },
161        },
162        _exiting: {
163          _motionSafe: {
164            animationName: 'comboBoxPopoverOut',
165            animationDuration: 'faster',
166            animationTimingFunction: 'ease-in',
167            animationFillMode: 'forwards',
168          },
169        },
170      },
171      listbox: {
172        display: 'flex',
173        flexDirection: 'column',
174        flex: '1',
175        minHeight: '0',
176        padding: '1',
177        overflowY: 'auto',
178        outline: 'none',
179      },
180      option: {
181        display: 'flex',
182        alignItems: 'center',
183        gap: '2',
184        flexShrink: '0',
185        paddingInline: '2',
186        background: 'none',
187        cursor: 'default',
188        outline: 'none',
189        _hovered: { background: 'hover' },
190        _focused: { background: 'hover' },
191        _disabled: { background: 'none' },
192      },
193      check: {
194        flexShrink: '0',
195        visibility: 'hidden',
196        color: 'accent',
197        _optionSelected: { visibility: 'visible' },
198        _optionDisabled: { visibility: 'hidden' },
199      },
200      optionLabel: {
201        minWidth: '0',
202        overflow: 'hidden',
203        textOverflow: 'ellipsis',
204        whiteSpace: 'nowrap',
205        fontSize: 'sm',
206        lineHeight: '20px',
207        fontWeight: 'normal',
208        color: 'text',
209        _optionSelected: { fontWeight: 'semibold' },
210        _optionDisabled: { color: 'text-disabled' },
211      },
212    },
213    variants: {
214      size: {
215        medium: {
216          field: { height: '10', borderRadius: 'lg', paddingInlineStart: '3' },
217          button: { width: '8', height: '8', borderRadius: 'md' },
218          popover: { borderRadius: '10px' },
219          option: { height: '8', borderRadius: 'md' },
220        },
221        small: {
222          field: { height: '8', borderRadius: 'md', paddingInlineStart: '2.5' },
223          button: { width: '6', height: '6', borderRadius: 'sm' },
224          popover: { borderRadius: 'lg' },
225          option: { height: '7', borderRadius: 'sm' },
226        },
227      },
228    },
229    defaultVariants: { size: 'medium' },
230    // The size is a runtime prop of the component: emit both sizes.
231    staticCss: [{ size: ['*'] }],
232  });
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/panda.config.ts
+++ b/panda.config.ts
@@ -1,5 +1,6 @@
 import { defineConfig } from '@pandacss/dev';
 
+import { comboBoxRecipe } from './src/theme/comboBox.recipe';
 import { colors, conditions } from './tokens';
 
 export default defineConfig({
@@ -20,12 +21,34 @@
   outdir: 'styled-system',
 
   conditions: {
-    extend: conditions,
+    extend: {
+      ...conditions,
+      // React Aria Components states, from their data attributes.
+      hovered: '&[data-hovered]',
+      focused: '&[data-focused]',
+      entering: '&[data-entering]',
+      exiting: '&[data-exiting]',
+      placementTop: '&[data-placement=top]',
+      // A part, by the state of the ComboBox or of the option around it.
+      comboBoxDisabled: '[data-part=root][data-disabled] &',
+      comboBoxOpen: '[data-part=root][data-open] &',
+      optionSelected: '[data-part=option][data-selected] &',
+      optionDisabled: '[data-part=option][data-disabled] &',
+    },
   },
 
   theme: {
     extend: {
       semanticTokens: { colors },
+      keyframes: {
+        comboBoxPopoverIn: {
+          from: { opacity: '0', translate: '0 var(--combobox-slide)' },
+        },
+        comboBoxPopoverOut: {
+          to: { opacity: '0', translate: '0 var(--combobox-slide)' },
+        },
+      },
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
@@ -19,10 +22,34 @@
   name: string;
 }
 
-export interface ComboBoxProps extends Omit<
-  AriaComboBoxProps<ComboBoxItem>,
-  'children' | 'items'
-> {
+/**
+ * Style overrides for one ComboBox, one prop per part. Each takes a Panda
+ * style object, conditions included, and wins over the `comboBox` recipe.
+ */
+export interface ComboBoxStyleProps {
+  /** Styles of the root. Color token overrides here apply to every part but the popover and its list. */
+  css?: SystemStyleObject;
+  /** Styles of the root, like `css`. */
+  rootCss?: SystemStyleObject;
+  labelCss?: SystemStyleObject;
+  fieldCss?: SystemStyleObject;
+  inputCss?: SystemStyleObject;
+  buttonCss?: SystemStyleObject;
+  iconCss?: SystemStyleObject;
+  descriptionCss?: SystemStyleObject;
+  errorCss?: SystemStyleObject;
+  /** Styles of the popover. It renders in a portal: put color token overrides for the list here too. */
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
@@ -32,10 +59,25 @@
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * Adds the atomic classes of style overrides to a slot class of the recipe.
+ * The `utilities` layer outranks the `recipes` layer, so the overrides win.
+ */
+function withCss(
+  slotClass: string,
+  ...styles: (SystemStyleObject | undefined)[]
+) {
+  // Panda extracts the styles where the ComboBox is used: the `css` and
+  // `*Css` props at the call site. Here they are only turned into classes.
+  // eslint-disable-next-line @pandacss/no-dynamic-styling
+  return cx(slotClass, css(...styles));
+}
+
+/**
+ * A ComboBox built on React Aria Components, styled by the `comboBox` slot
+ * recipe of the Panda config.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * `data-size` attribute.
  */
 export function ComboBox({
   items,
@@ -44,31 +86,102 @@
   description,
   errorMessage,
   size = 'medium',
+  className,
+  css: cssProp,
+  rootCss,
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
+  const rootClassName = withCss(classes.root, cssProp, rootCss);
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
+          ? (renderProps) => cx(rootClassName, className(renderProps))
+          : cx(rootClassName, className)
+      }
+    >
+      <Label data-part="label" className={withCss(classes.label, labelCss)}>
+        {label}
+      </Label>
+      <Group data-part="field" className={withCss(classes.field, fieldCss)}>
+        <Input
+          data-part="input"
+          placeholder={placeholder}
+          className={withCss(classes.input, inputCss)}
+        />
+        <Button
+          data-part="button"
+          className={withCss(classes.button, buttonCss)}
+        >
+          <ChevronIcon
+            data-part="icon"
+            className={withCss(classes.icon, iconCss)}
+          />
         </Button>
       </Group>
       {description && (
-        <Text slot="description" data-part="description">
+        <Text
+          slot="description"
+          data-part="description"
+          className={withCss(classes.description, descriptionCss)}
+        >
           {description}
         </Text>
       )}
       {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
+        <FieldError
+          data-part="error"
+          className={withCss(classes.error, errorCss)}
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
+        className={withCss(classes.popover, popoverCss)}
+      >
+        <ListBox
+          data-part="listbox"
+          className={withCss(classes.listbox, listboxCss)}
+        >
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
+            <ListBoxItem
+              id={item.id}
+              textValue={item.name}
+              data-part="option"
+              className={withCss(classes.option, optionCss)}
+            >
+              <CheckIcon
+                data-part="check"
+                className={withCss(classes.check, checkCss)}
+              />
+              <span
+                data-part="option-label"
+                className={withCss(classes.optionLabel, optionLabelCss)}
+              >
+                {item.name}
+              </span>
             </ListBoxItem>
           )}
         </ListBox>
```

```diff
--- /dev/null
+++ b/src/theme/comboBox.recipe.ts
@@ -0,0 +1,232 @@
+import { defineSlotRecipe } from '@pandacss/dev';
+
+/**
+ * The ComboBox slot recipe, registered in `panda.config.ts` as `comboBox`.
+ *
+ * Its slots are the `data-part` names of `src/ComboBox.tsx` (in camelCase:
+ * `option-label` is `optionLabel`). Customize it for every ComboBox under
+ * `theme.extend.slotRecipes.comboBox` in the Panda config, or for one
+ * ComboBox with its `css` and `<slot>Css` props.
+ *
+ * States use React Aria's data attributes through the conditions in
+ * `panda.config.ts`: `_hovered`, `_focused`, `_comboBoxDisabled`,
+ * `_comboBoxOpen`, `_optionSelected`, `_optionDisabled`, `_entering`,
+ * `_exiting` and `_placementTop`, plus Panda's `_focusWithin`, `_invalid`,
+ * `_disabled`, `_pressed`, `_selected` and `_placeholder`.
+ */
+export const comboBoxRecipe = defineSlotRecipe({
+  className: 'combobox',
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
+      gap: '1.5',
+      width: '60',
+    },
+    label: {
+      fontSize: 'xs',
+      lineHeight: '16px',
+      fontWeight: 'semibold',
+      color: 'text',
+      _comboBoxDisabled: { color: 'text-disabled' },
+    },
+    field: {
+      display: 'flex',
+      alignItems: 'center',
+      gap: '1',
+      paddingInlineEnd: '1',
+      borderWidth: '1px',
+      borderStyle: 'solid',
+      borderColor: 'border',
+      background: 'field',
+      // The input inherits its text styles from the field.
+      fontSize: 'sm',
+      lineHeight: '20px',
+      fontWeight: 'normal',
+      color: 'text',
+      outlineWidth: '2px',
+      outlineStyle: 'none',
+      outlineColor: 'focus',
+      outlineOffset: '0',
+      _motionSafe: {
+        transitionProperty: 'border-color, outline-color',
+        transitionDuration: 'fast',
+        transitionTimingFunction: 'ease-out',
+      },
+      // From the weakest state to the strongest: a later state wins.
+      _hovered: { borderColor: 'border-strong' },
+      _focusWithin: {
+        borderColor: 'accent',
+        outlineStyle: 'solid',
+        outlineColor: 'focus',
+      },
+      _invalid: { borderColor: 'danger', outlineColor: 'danger-focus' },
+      _disabled: {
+        borderColor: 'border',
+        background: 'field-disabled',
+        outlineStyle: 'none',
+        color: 'text-disabled',
+      },
+    },
+    input: {
+      flex: '1',
+      minWidth: '0',
+      height: '100%',
+      padding: '0',
+      borderWidth: '0',
+      background: 'none',
+      outline: 'none',
+      font: 'inherit',
+      color: 'inherit',
+      _placeholder: { color: 'text-soft' },
+      _disabled: { _placeholder: { color: 'text-disabled' } },
+    },
+    button: {
+      display: 'flex',
+      alignItems: 'center',
+      justifyContent: 'center',
+      flexShrink: '0',
+      padding: '0',
+      borderWidth: '0',
+      background: 'none',
+      cursor: 'default',
+      outline: 'none',
+      _motionSafe: {
+        transitionProperty: 'background-color',
+        transitionDuration: 'fast',
+        transitionTimingFunction: 'ease-out',
+      },
+      _hovered: { background: 'hover' },
+      _pressed: { background: 'pressed' },
+      _disabled: { background: 'none' },
+    },
+    icon: {
+      flexShrink: '0',
+      color: 'text-soft',
+      _motionSafe: {
+        transitionProperty: 'transform',
+        transitionDuration: 'fast',
+        transitionTimingFunction: 'ease-out',
+      },
+      _comboBoxOpen: { transform: 'rotate(180deg)' },
+      _comboBoxDisabled: { color: 'text-disabled' },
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
+      '--combobox-slide': '-4px',
+      display: 'flex',
+      flexDirection: 'column',
+      width: 'var(--trigger-width)',
+      borderWidth: '1px',
+      borderStyle: 'solid',
+      borderColor: 'border',
+      background: 'popover',
+      boxShadow: '0 8px 24px 0 {colors.shadow}',
+      overflow: 'hidden',
+      outline: 'none',
+      _placementTop: { '--combobox-slide': '4px' },
+      _entering: {
+        _motionSafe: {
+          animationName: 'comboBoxPopoverIn',
+          animationDuration: 'fast',
+          animationTimingFunction: 'ease-out',
+        },
+      },
+      _exiting: {
+        _motionSafe: {
+          animationName: 'comboBoxPopoverOut',
+          animationDuration: 'faster',
+          animationTimingFunction: 'ease-in',
+          animationFillMode: 'forwards',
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
+      paddingInline: '2',
+      background: 'none',
+      cursor: 'default',
+      outline: 'none',
+      _hovered: { background: 'hover' },
+      _focused: { background: 'hover' },
+      _disabled: { background: 'none' },
+    },
+    check: {
+      flexShrink: '0',
+      visibility: 'hidden',
+      color: 'accent',
+      _optionSelected: { visibility: 'visible' },
+      _optionDisabled: { visibility: 'hidden' },
+    },
+    optionLabel: {
+      minWidth: '0',
+      overflow: 'hidden',
+      textOverflow: 'ellipsis',
+      whiteSpace: 'nowrap',
+      fontSize: 'sm',
+      lineHeight: '20px',
+      fontWeight: 'normal',
+      color: 'text',
+      _optionSelected: { fontWeight: 'semibold' },
+      _optionDisabled: { color: 'text-disabled' },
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
+  defaultVariants: { size: 'medium' },
+  // The size is a runtime prop of the component: emit both sizes.
+  staticCss: [{ size: ['*'] }],
+});
```
