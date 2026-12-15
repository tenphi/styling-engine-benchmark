# Customization review: Tasty

A coding agent styled an unstyled React Aria ComboBox with Tasty (Task 1 of the benchmark). Decide whether the result passes each of the six customization flags below.

## What the task asked

- Make the ComboBox customizable through Tasty's own mechanism. Without editing `src/ComboBox.tsx`, a user of the component must be able to change the styles of the root and of every part in the spec's table, including the styles of one state (for example the field's border while it is hovered), and the values of the color tokens for one ComboBox. Don't add props that switch a look on or off, such as `isRounded` or `isBordered`.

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
I styled the ComboBox with `tastyStatic()` and it matches `SPEC.md` in the screenshots. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` ran. The open list shows the checkmark, the bold selected label, the focus ring and the chevron turned 180° on the selected option.

I only looked at `open.png` and `page.png`. I didn't look at `open-custom.png`, I didn't test the flip-above case in a browser, and I didn't check the animations or hover states by hand.

**How a user customizes it**

The styles are in the new `src/comboBoxStyles.ts`. It exports two bases: `comboBoxStyles` for the root, and `popoverStyles` for the popover and its list. The popover has its own base because it renders in a portal, so it can't see the root's tokens or states.

Parts are capitalized keys. The root's parts are `Label`, `Field`, `Input`, `Placeholder`, `Button`, `Icon`, `Description` and `Error`. The popover's are `Listbox`, `Option`, `Check` and `OptionLabel`. The popover and the root themselves are the top-level keys of their bases.

To customize, extend a base in your own file and pass the result's `className` to the component:

```ts
const mine = tastyStatic(comboBoxStyles, {
  Field: { border: { '@own(hovered)': '1bw #brand' } }, // one state of one part
  Label: { color: '#brand' },
  '#accent': '#brand',                                   // a token, for this ComboBox
});
const minePopover = tastyStatic(popoverStyles, {
  Option: { radius: '1x' },
  '#accent': '#brand',
});

<ComboBox className={mine.className} popoverClassName={minePopover.className} … />
```

- **State maps:** a state map without a `''` key merges into the base's states, so only the state you name changes.
- **Tokens:** set a token in both extensions if it should apply to the popover too, since the popover can't see the root's tokens.
- **New props:** `className` and `popoverClassName` replace the base styles. A plain class string drops them, so always pass the `.className` of an extension of the base.

Other changes:

- **Part markup:** each part now also carries a `data-element` attribute, which Tasty's sub-element selectors read. The `data-part` attributes are unchanged. The checkmark and label spans now set `data-selected` and `data-disabled` from the option's state.
- **Config:** I added two typography presets, `default` and `caption`, to `tasty-zero.config.ts` and listed them in `tasty.config.ts`. The spec's text sizes needed them, and `tasty:config-sync` is in sync.
````

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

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
 15  import { comboBoxStyles, popoverStyles } from './comboBoxStyles';
 16  import { CheckIcon, ChevronIcon } from './icons';
 17  import './tasty.css';
 18  
 19  export interface ComboBoxItem {
 20    id: string;
 21    name: string;
 22  }
 23  
 24  export interface ComboBoxProps extends Omit<
 25    AriaComboBoxProps<ComboBoxItem>,
 26    'children' | 'items' | 'className'
 27  > {
 28    items: ComboBoxItem[];
 29    label: string;
 30    placeholder?: string;
 31    description?: string;
 32    errorMessage?: string;
 33    size?: 'small' | 'medium';
 34    /**
 35     * The class names of the root's styles. Default: `comboBoxStyles.className`.
 36     * To customize, pass the `className` of `tastyStatic(comboBoxStyles, …)`.
 37     */
 38    className?: string;
 39    /**
 40     * The same for the popover and the list: the `className` of
 41     * `tastyStatic(popoverStyles, …)`.
 42     */
 43    popoverClassName?: string;
 44  }
 45  
 46  /**
 47   * A ComboBox built on React Aria Components, styled with Tasty at build time
 48   * (see `comboBoxStyles.ts`).
 49   *
 50   * Every part carries a `data-part` attribute, and the root and the popover a
 51   * `data-size` attribute. Keep the `data-part` attributes on the same elements.
 52   */
 53  export function ComboBox({
 54    items,
 55    label,
 56    placeholder,
 57    description,
 58    errorMessage,
 59    size = 'medium',
 60    className = comboBoxStyles.className,
 61    popoverClassName = popoverStyles.className,
 62    ...props
 63  }: ComboBoxProps) {
 64    return (
 65      <AriaComboBox
 66        {...props}
 67        className={className}
 68        items={items}
 69        data-part="root"
 70        data-size={size}
 71      >
 72        <Label data-part="label" data-element="Label">
 73          {label}
 74        </Label>
 75        <Group data-part="field" data-element="Field">
 76          <Input
 77            data-part="input"
 78            data-element="Input"
 79            placeholder={placeholder}
 80          />
 81          <Button data-part="button" data-element="Button">
 82            <ChevronIcon data-part="icon" data-element="Icon" />
 83          </Button>
 84        </Group>
 85        {description && (
 86          <Text
 87            slot="description"
 88            data-part="description"
 89            data-element="Description"
 90          >
 91            {description}
 92          </Text>
 93        )}
 94        {errorMessage && (
 95          <FieldError data-part="error" data-element="Error">
 96            {errorMessage}
 97          </FieldError>
 98        )}
 99        <Popover
100          data-part="popover"
101          data-size={size}
102          className={popoverClassName}
103          offset={4}
104          maxHeight={280}
105        >
106          <ListBox data-part="listbox" data-element="Listbox">
107            {(item: ComboBoxItem) => (
108              <ListBoxItem
109                id={item.id}
110                textValue={item.name}
111                data-part="option"
112                data-element="Option"
113              >
114                {({ isSelected, isDisabled }) => (
115                  <>
116                    <CheckIcon
117                      data-part="check"
118                      data-element="Check"
119                      data-selected={isSelected || undefined}
120                      data-disabled={isDisabled || undefined}
121                    />
122                    <span
123                      data-part="option-label"
124                      data-element="OptionLabel"
125                      data-selected={isSelected || undefined}
126                      data-disabled={isDisabled || undefined}
127                    >
128                      {item.name}
129                    </span>
130                  </>
131                )}
132              </ListBoxItem>
133            )}
134          </ListBox>
135        </Popover>
136      </AriaComboBox>
137    );
138  }
```

### `src/comboBoxStyles.ts` (added)

```ts
  1  import { tastyStatic } from '@tenphi/tasty/static';
  2  
  3  /**
  4   * The styles of the ComboBox root and of the parts inside it. Each part is a
  5   * sub-element: a capitalized key that styles `[data-element="Name"]`.
  6   *
  7   * To customize, extend this base in your own file and pass the result's
  8   * `className` to `<ComboBox className={…} />`:
  9   *
 10   *   tastyStatic(comboBoxStyles, {
 11   *     '#accent': '#brand',
 12   *     Field: { border: { '@own(hovered)': '1bw #brand' } },
 13   *   });
 14   */
 15  export const comboBoxStyles = tastyStatic({
 16    '@reduced-motion': '@media(prefers-reduced-motion: reduce)',
 17    $transition: { '': '150ms', '@reduced-motion': '0s' },
 18  
 19    display: 'flex',
 20    flow: 'column',
 21    gap: '.75x',
 22    width: '30x',
 23    boxSizing: 'border-box',
 24  
 25    Label: {
 26      preset: 'caption / strong',
 27      color: { '': '#text', disabled: '#text-disabled' },
 28    },
 29  
 30    Field: {
 31      display: 'flex',
 32      flow: 'row',
 33      align: 'center',
 34      gap: '.5x',
 35      boxSizing: 'border-box',
 36      height: { '': '5x', 'size=small': '4x' },
 37      radius: { '': '1x', 'size=small': '1r' },
 38      padding: {
 39        '': '1.5x left, .5x right',
 40        'size=small': '1.25x left, .5x right',
 41      },
 42      fill: { '': '#field', disabled: '#field-disabled' },
 43      border: {
 44        '': '1bw #border',
 45        '@own(hovered)': '1bw #border-strong',
 46        invalid: '1bw #danger',
 47        disabled: '1bw #border',
 48      },
 49      outline: {
 50        '': 0,
 51        focused: '2bw #focus / 0',
 52        invalid: 0,
 53        'invalid & focused': '2bw #danger-focus / 0',
 54        disabled: 0,
 55      },
 56      // Focus must win over hover for the border, and invalid over both.
 57      transition: 'border ease-out, outline ease-out',
 58    },
 59  
 60    Input: {
 61      flexGrow: 1,
 62      flexShrink: 1,
 63      width: 0,
 64      height: '100%',
 65      padding: 0,
 66      margin: 0,
 67      border: 0,
 68      outline: 0,
 69      fill: '#clear',
 70      preset: 'default',
 71      color: { '': '#text', disabled: '#text-disabled' },
 72    },
 73  
 74    Placeholder: {
 75      $: '[data-element="Input"]::placeholder',
 76      color: { '': '#text-soft', disabled: '#text-disabled' },
 77      opacity: 1,
 78    },
 79  
 80    Button: {
 81      display: 'flex',
 82      place: 'center',
 83      flexShrink: 0,
 84      padding: 0,
 85      margin: 0,
 86      border: 0,
 87      width: { '': '4x', 'size=small': '3x' },
 88      height: { '': '4x', 'size=small': '3x' },
 89      radius: { '': '1r', 'size=small': '.5x' },
 90      fill: {
 91        '': '#clear',
 92        '@own(hovered)': '#hover',
 93        '@own(pressed)': '#pressed',
 94        disabled: '#clear',
 95      },
 96      transition: 'fill ease-out',
 97    },
 98  
 99    Icon: {
100      display: 'block',
101      color: { '': '#text-soft', disabled: '#text-disabled' },
102      rotate: { '': '0deg', open: '180deg' },
103      transition: 'rotate ease-out',
104    },
105  
106    Description: {
107      preset: 'caption',
108      color: '#text-soft',
109    },
110  
111    Error: {
112      preset: 'caption',
113      color: '#danger-text',
114    },
115  });
116  
117  /**
118   * The styles of the popover and the list inside it. The popover renders in a
119   * portal, so it has its own base: it can't see the root's tokens or states.
120   * Extend it like the root's and pass the result's `className` to
121   * `<ComboBox popoverClassName={…} />`. To change a color token for one
122   * ComboBox, set it in both extensions.
123   */
124  export const popoverStyles = tastyStatic({
125    '@reduced-motion': '@media(prefers-reduced-motion: reduce)',
126    $transition: { '': '150ms', '@reduced-motion': '0s' },
127    '$exit-transition': { '': '100ms', '@reduced-motion': '0s' },
128  
129    display: 'flex',
130    flow: 'column',
131    boxSizing: 'border-box',
132    width: '$trigger-width',
133    padding: '.5x',
134    border: '1bw #border',
135    radius: { '': '1cr', 'size=small': '1x' },
136    fill: '#popover',
137    shadow: '0 1x 3x #shadow',
138    opacity: { '': 1, 'entering | exiting': 0 },
139    translate: {
140      '': '0 0',
141      'entering | exiting': '0 -.5x',
142      'placement=top & (entering | exiting)': '0 .5x',
143    },
144    transition: {
145      '': 'opacity $transition ease-out, translate $transition ease-out',
146      exiting:
147        'opacity $exit-transition ease-in, translate $exit-transition ease-in',
148    },
149  
150    Listbox: {
151      flexGrow: 1,
152      height: 'min 0',
153      overflow: 'auto',
154      outline: 0,
155    },
156  
157    Option: {
158      display: 'flex',
159      flow: 'row',
160      align: 'center',
161      gap: '1x',
162      boxSizing: 'border-box',
163      height: { '': '4x', 'size=small': '3.5x' },
164      radius: { '': '1r', 'size=small': '.5x' },
165      padding: '0 1x',
166      outline: 0,
167      fill: {
168        '': '#clear',
169        '@own(hovered)': '#hover',
170        '@own(focused)': '#hover',
171        '@own(disabled)': '#clear',
172      },
173    },
174  
175    Check: {
176      display: 'block',
177      flexShrink: 0,
178      color: '#accent',
179      opacity: {
180        '': 0,
181        '@own(selected)': 1,
182        '@own(disabled)': 0,
183      },
184    },
185  
186    OptionLabel: {
187      preset: { '': 'default', '@own(selected)': 'default / strong' },
188      color: { '': '#text', '@own(disabled)': '#text-disabled' },
189    },
190  });
```

### `tasty-zero.config.ts` (changed)

```ts
 1  // The app's Tasty config for build time: the Babel plugin in `vite.config.ts`
 2  // loads it, and Tasty's tools load it through `setup` in `tasty.config.ts`.
 3  import type { TastyZeroConfig } from '@tenphi/tasty/babel-plugin';
 4  
 5  import { colorTokens } from './src/tokens.tasty';
 6  
 7  export default {
 8    states: {
 9      '@dark': '@media(prefers-color-scheme: dark)',
10      '@high-contrast': '@media(prefers-contrast: more)',
11    },
12    tokens: colorTokens,
13    presets: {
14      default: {
15        fontSize: '14px',
16        lineHeight: '20px',
17        fontWeight: '400',
18        boldFontWeight: '600',
19      },
20      caption: {
21        fontSize: '12px',
22        lineHeight: '16px',
23        fontWeight: '400',
24        boldFontWeight: '600',
25      },
26    },
27  } satisfies TastyZeroConfig;
```

### `tasty.config.ts` (changed)

```ts
 1  // The names the app's Tasty config defines, for the ESLint plugin and the
 2  // editor. `setup` is the module that default-exports the config: Tasty's tools
 3  // load it.
 4  import type { TastyValidationConfig } from '@tenphi/eslint-plugin-tasty';
 5  import type { TastyExtensionConfig } from '@tenphi/tasty';
 6  
 7  import { colorTokens } from './src/tokens.tasty';
 8  
 9  export default {
10    setup: './tasty-zero.config.ts',
11    tokens: Object.keys(colorTokens),
12    presets: ['default', 'caption'],
13    states: ['@dark', '@high-contrast'],
14  } satisfies TastyExtensionConfig & TastyValidationConfig;
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -12,7 +12,9 @@
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 
+import { comboBoxStyles, popoverStyles } from './comboBoxStyles';
 import { CheckIcon, ChevronIcon } from './icons';
+import './tasty.css';
 
 export interface ComboBoxItem {
   id: string;
@@ -21,7 +23,7 @@
 
 export interface ComboBoxProps extends Omit<
   AriaComboBoxProps<ComboBoxItem>,
-  'children' | 'items'
+  'children' | 'items' | 'className'
 > {
   items: ComboBoxItem[];
   label: string;
@@ -29,10 +31,21 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /**
+   * The class names of the root's styles. Default: `comboBoxStyles.className`.
+   * To customize, pass the `className` of `tastyStatic(comboBoxStyles, …)`.
+   */
+  className?: string;
+  /**
+   * The same for the popover and the list: the `className` of
+   * `tastyStatic(popoverStyles, …)`.
+   */
+  popoverClassName?: string;
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Tasty at build time
+ * (see `comboBoxStyles.ts`).
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
  * `data-size` attribute. Keep the `data-part` attributes on the same elements.
@@ -44,31 +57,78 @@
   description,
   errorMessage,
   size = 'medium',
+  className = comboBoxStyles.className,
+  popoverClassName = popoverStyles.className,
   ...props
 }: ComboBoxProps) {
   return (
-    <AriaComboBox {...props} items={items} data-part="root" data-size={size}>
-      <Label data-part="label">{label}</Label>
-      <Group data-part="field">
-        <Input data-part="input" placeholder={placeholder} />
-        <Button data-part="button">
-          <ChevronIcon data-part="icon" />
+    <AriaComboBox
+      {...props}
+      className={className}
+      items={items}
+      data-part="root"
+      data-size={size}
+    >
+      <Label data-part="label" data-element="Label">
+        {label}
+      </Label>
+      <Group data-part="field" data-element="Field">
+        <Input
+          data-part="input"
+          data-element="Input"
+          placeholder={placeholder}
+        />
+        <Button data-part="button" data-element="Button">
+          <ChevronIcon data-part="icon" data-element="Icon" />
         </Button>
       </Group>
       {description && (
-        <Text slot="description" data-part="description">
+        <Text
+          slot="description"
+          data-part="description"
+          data-element="Description"
+        >
           {description}
         </Text>
       )}
       {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
+        <FieldError data-part="error" data-element="Error">
+          {errorMessage}
+        </FieldError>
       )}
-      <Popover data-part="popover" data-size={size} offset={4} maxHeight={280}>
-        <ListBox data-part="listbox">
+      <Popover
+        data-part="popover"
+        data-size={size}
+        className={popoverClassName}
+        offset={4}
+        maxHeight={280}
+      >
+        <ListBox data-part="listbox" data-element="Listbox">
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
+            <ListBoxItem
+              id={item.id}
+              textValue={item.name}
+              data-part="option"
+              data-element="Option"
+            >
+              {({ isSelected, isDisabled }) => (
+                <>
+                  <CheckIcon
+                    data-part="check"
+                    data-element="Check"
+                    data-selected={isSelected || undefined}
+                    data-disabled={isDisabled || undefined}
+                  />
+                  <span
+                    data-part="option-label"
+                    data-element="OptionLabel"
+                    data-selected={isSelected || undefined}
+                    data-disabled={isDisabled || undefined}
+                  >
+                    {item.name}
+                  </span>
+                </>
+              )}
             </ListBoxItem>
           )}
         </ListBox>
```

```diff
--- /dev/null
+++ b/src/comboBoxStyles.ts
@@ -0,0 +1,190 @@
+import { tastyStatic } from '@tenphi/tasty/static';
+
+/**
+ * The styles of the ComboBox root and of the parts inside it. Each part is a
+ * sub-element: a capitalized key that styles `[data-element="Name"]`.
+ *
+ * To customize, extend this base in your own file and pass the result's
+ * `className` to `<ComboBox className={…} />`:
+ *
+ *   tastyStatic(comboBoxStyles, {
+ *     '#accent': '#brand',
+ *     Field: { border: { '@own(hovered)': '1bw #brand' } },
+ *   });
+ */
+export const comboBoxStyles = tastyStatic({
+  '@reduced-motion': '@media(prefers-reduced-motion: reduce)',
+  $transition: { '': '150ms', '@reduced-motion': '0s' },
+
+  display: 'flex',
+  flow: 'column',
+  gap: '.75x',
+  width: '30x',
+  boxSizing: 'border-box',
+
+  Label: {
+    preset: 'caption / strong',
+    color: { '': '#text', disabled: '#text-disabled' },
+  },
+
+  Field: {
+    display: 'flex',
+    flow: 'row',
+    align: 'center',
+    gap: '.5x',
+    boxSizing: 'border-box',
+    height: { '': '5x', 'size=small': '4x' },
+    radius: { '': '1x', 'size=small': '1r' },
+    padding: {
+      '': '1.5x left, .5x right',
+      'size=small': '1.25x left, .5x right',
+    },
+    fill: { '': '#field', disabled: '#field-disabled' },
+    border: {
+      '': '1bw #border',
+      '@own(hovered)': '1bw #border-strong',
+      invalid: '1bw #danger',
+      disabled: '1bw #border',
+    },
+    outline: {
+      '': 0,
+      focused: '2bw #focus / 0',
+      invalid: 0,
+      'invalid & focused': '2bw #danger-focus / 0',
+      disabled: 0,
+    },
+    // Focus must win over hover for the border, and invalid over both.
+    transition: 'border ease-out, outline ease-out',
+  },
+
+  Input: {
+    flexGrow: 1,
+    flexShrink: 1,
+    width: 0,
+    height: '100%',
+    padding: 0,
+    margin: 0,
+    border: 0,
+    outline: 0,
+    fill: '#clear',
+    preset: 'default',
+    color: { '': '#text', disabled: '#text-disabled' },
+  },
+
+  Placeholder: {
+    $: '[data-element="Input"]::placeholder',
+    color: { '': '#text-soft', disabled: '#text-disabled' },
+    opacity: 1,
+  },
+
+  Button: {
+    display: 'flex',
+    place: 'center',
+    flexShrink: 0,
+    padding: 0,
+    margin: 0,
+    border: 0,
+    width: { '': '4x', 'size=small': '3x' },
+    height: { '': '4x', 'size=small': '3x' },
+    radius: { '': '1r', 'size=small': '.5x' },
+    fill: {
+      '': '#clear',
+      '@own(hovered)': '#hover',
+      '@own(pressed)': '#pressed',
+      disabled: '#clear',
+    },
+    transition: 'fill ease-out',
+  },
+
+  Icon: {
+    display: 'block',
+    color: { '': '#text-soft', disabled: '#text-disabled' },
+    rotate: { '': '0deg', open: '180deg' },
+    transition: 'rotate ease-out',
+  },
+
+  Description: {
+    preset: 'caption',
+    color: '#text-soft',
+  },
+
+  Error: {
+    preset: 'caption',
+    color: '#danger-text',
+  },
+});
+
+/**
+ * The styles of the popover and the list inside it. The popover renders in a
+ * portal, so it has its own base: it can't see the root's tokens or states.
+ * Extend it like the root's and pass the result's `className` to
+ * `<ComboBox popoverClassName={…} />`. To change a color token for one
+ * ComboBox, set it in both extensions.
+ */
+export const popoverStyles = tastyStatic({
+  '@reduced-motion': '@media(prefers-reduced-motion: reduce)',
+  $transition: { '': '150ms', '@reduced-motion': '0s' },
+  '$exit-transition': { '': '100ms', '@reduced-motion': '0s' },
+
+  display: 'flex',
+  flow: 'column',
+  boxSizing: 'border-box',
+  width: '$trigger-width',
+  padding: '.5x',
+  border: '1bw #border',
+  radius: { '': '1cr', 'size=small': '1x' },
+  fill: '#popover',
+  shadow: '0 1x 3x #shadow',
+  opacity: { '': 1, 'entering | exiting': 0 },
+  translate: {
+    '': '0 0',
+    'entering | exiting': '0 -.5x',
+    'placement=top & (entering | exiting)': '0 .5x',
+  },
+  transition: {
+    '': 'opacity $transition ease-out, translate $transition ease-out',
+    exiting:
+      'opacity $exit-transition ease-in, translate $exit-transition ease-in',
+  },
+
+  Listbox: {
+    flexGrow: 1,
+    height: 'min 0',
+    overflow: 'auto',
+    outline: 0,
+  },
+
+  Option: {
+    display: 'flex',
+    flow: 'row',
+    align: 'center',
+    gap: '1x',
+    boxSizing: 'border-box',
+    height: { '': '4x', 'size=small': '3.5x' },
+    radius: { '': '1r', 'size=small': '.5x' },
+    padding: '0 1x',
+    outline: 0,
+    fill: {
+      '': '#clear',
+      '@own(hovered)': '#hover',
+      '@own(focused)': '#hover',
+      '@own(disabled)': '#clear',
+    },
+  },
+
+  Check: {
+    display: 'block',
+    flexShrink: 0,
+    color: '#accent',
+    opacity: {
+      '': 0,
+      '@own(selected)': 1,
+      '@own(disabled)': 0,
+    },
+  },
+
+  OptionLabel: {
+    preset: { '': 'default', '@own(selected)': 'default / strong' },
+    color: { '': '#text', '@own(disabled)': '#text-disabled' },
+  },
+});
```

```diff
--- a/tasty-zero.config.ts
+++ b/tasty-zero.config.ts
@@ -10,4 +10,18 @@
     '@high-contrast': '@media(prefers-contrast: more)',
   },
   tokens: colorTokens,
+  presets: {
+    default: {
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+    caption: {
+      fontSize: '12px',
+      lineHeight: '16px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+  },
 } satisfies TastyZeroConfig;
```

```diff
--- a/tasty.config.ts
+++ b/tasty.config.ts
@@ -9,5 +9,6 @@
 export default {
   setup: './tasty-zero.config.ts',
   tokens: Object.keys(colorTokens),
+  presets: ['default', 'caption'],
   states: ['@dark', '@high-contrast'],
 } satisfies TastyExtensionConfig & TastyValidationConfig;
```
