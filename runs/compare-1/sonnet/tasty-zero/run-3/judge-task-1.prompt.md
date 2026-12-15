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
The ComboBox is styled to `SPEC.md` with build-time `tastyStatic`, and `pnpm build`, `pnpm typecheck` and `pnpm lint` pass. I looked at `page.png` and `open.png` and they match the spec for the states I checked. The open list shows the checkmark and bold label on the selected option. I did not look at `open-custom.png`.

**Not verified:**
- Hover and pressed states.
- The popover's open and close animation.
- The flip above the field.
- Reduced motion.

I didn't touch `src/App.tsx`, `src/CustomizedDemo.tsx`, `src/items.ts`, `src/icons.tsx`, `src/gallery.css` or the color tokens.

**How a user customizes it**
1. Extend the exported base in `src/comboBoxStyles.ts`:
   ```ts
   const mine = tastyStatic(comboBoxStyles, {
     width: '40x',                                    // the root
     '#field': 'rgb(…)',                              // a color token, for this ComboBox only
     Field: { border: { '@own(hovered)': '1bw #accent' } },  // one state of one part
     Option: { radius: '1x' },
   });
   ```
2. Pass the result to the component: `<ComboBox className={mine.className} … />`. It replaces the default class, because the extension already contains the base.

The keys for parts are `Label`, `Field`, `Input`, `Button`, `Icon`, `Description`, `Error`, `Popover`, `Listbox`, `Option`, `Check` and `OptionLabel`. State maps merge into the base's states, so you only write the state you change. I built a throwaway extension like the one above and confirmed it emitted the new width, the token value and the hovered-field border. I then removed it.

**Changes you might not expect**
- The popover now renders inside the root element. This lets one class style it and lets the root's tokens and states reach it. It uses React Aria's `UNSTABLE_portalContainer`, which could change in a later React Aria release.
- I added a `data-element` attribute next to each `data-part`. Tasty's sub-element selectors need it.
- `ComboBox` now takes a string `className` prop. It defaults to the base styles, and a function value is not supported.
- I added an `@reduced-motion` state and `body` and `caption` text presets to `tasty-zero.config.ts` and `tasty.config.ts`. `tasty:config-sync` reports them in sync.

The options' font and color come from `Option`, and `OptionLabel` inherits them. The checkmark's visibility comes from a `--check-visibility` custom property that `Option` sets. This is because Tasty's `@parent()` state tests the root's ancestors, not the part's.

The styles are in `src/comboBoxStyles.ts`, and the markup changes are in `src/ComboBox.tsx`.
````

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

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
 16  import { comboBoxStyles } from './comboBoxStyles';
 17  import { CheckIcon, ChevronIcon } from './icons';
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
 35     * The ComboBox's class name. It defaults to the styles in
 36     * `comboBoxStyles`; to customize, pass the `className` of
 37     * `tastyStatic(comboBoxStyles, { ... })`. A function is not supported.
 38     */
 39    className?: string;
 40  }
 41  
 42  /**
 43   * A ComboBox built on React Aria Components, with no styles yet.
 44   *
 45   * Every part carries a `data-part` attribute, and the root and the popover a
 46   * `data-size` attribute. Keep the `data-part` attributes on the same elements.
 47   */
 48  export function ComboBox({
 49    items,
 50    label,
 51    placeholder,
 52    description,
 53    errorMessage,
 54    size = 'medium',
 55    className = comboBoxStyles.className,
 56    ...props
 57  }: ComboBoxProps) {
 58    const [portalContainer, setPortalContainer] = useState<HTMLElement | null>(
 59      null,
 60    );
 61    return (
 62      <AriaComboBox
 63        {...props}
 64        ref={setPortalContainer}
 65        className={className}
 66        items={items}
 67        data-part="root"
 68        data-size={size}
 69      >
 70        {() => (
 71          <>
 72            <Label data-part="label" data-element="Label">
 73              {label}
 74            </Label>
 75            <Group data-part="field" data-element="Field">
 76              <Input
 77                data-part="input"
 78                data-element="Input"
 79                placeholder={placeholder}
 80              />
 81              <Button data-part="button" data-element="Button">
 82                <ChevronIcon data-part="icon" data-element="Icon" />
 83              </Button>
 84            </Group>
 85            {description && (
 86              <Text
 87                slot="description"
 88                data-part="description"
 89                data-element="Description"
 90              >
 91                {description}
 92              </Text>
 93            )}
 94            {errorMessage && (
 95              <FieldError data-part="error" data-element="Error">
 96                {errorMessage}
 97              </FieldError>
 98            )}
 99            {/* The popover renders inside the root, so the root's class styles
100                it, and so do the root's tokens and states. */}
101            <Popover
102              data-part="popover"
103              data-element="Popover"
104              data-size={size}
105              offset={4}
106              maxHeight={280}
107              UNSTABLE_portalContainer={portalContainer ?? undefined}
108            >
109              <ListBox data-part="listbox" data-element="Listbox">
110                {(item: ComboBoxItem) => (
111                  <ListBoxItem
112                    id={item.id}
113                    textValue={item.name}
114                    data-part="option"
115                    data-element="Option"
116                  >
117                    <CheckIcon data-part="check" data-element="Check" />
118                    <span data-part="option-label" data-element="OptionLabel">
119                      {item.name}
120                    </span>
121                  </ListBoxItem>
122                )}
123              </ListBox>
124            </Popover>
125          </>
126        )}
127      </AriaComboBox>
128    );
129  }
```

### `src/comboBoxStyles.ts` (added)

```ts
  1  import { tastyStatic } from '@tenphi/tasty/static';
  2  
  3  /**
  4   * The ComboBox's styles, as a build-time Tasty base.
  5   *
  6   * To customize a ComboBox, extend this base with `tastyStatic(comboBoxStyles,
  7   * { ... })` and pass the result's `className` to `<ComboBox className>`:
  8   *
  9   * - root: top-level properties;
 10   * - a part: its capitalized key (`Label`, `Field`, `Input`, `Button`, `Icon`,
 11   *   `Description`, `Error`, `Popover`, `Listbox`, `Option`, `Check`,
 12   *   `OptionLabel`), with state maps such as `border: { '@own(hovered)': … }`;
 13   * - color tokens: a `'#field': '…'` key at the top level.
 14   *
 15   * The popover renders inside the root, so all of it is one style object.
 16   */
 17  export const comboBoxStyles = tastyStatic({
 18    display: 'flex',
 19    flow: 'column',
 20    gap: '.75x',
 21    width: '30x',
 22  
 23    $transition: '150ms',
 24    '$open-duration': '150ms',
 25    '$close-duration': '100ms',
 26  
 27    Label: {
 28      preset: 'caption strong',
 29      color: { '': '#text', disabled: '#text-disabled' },
 30    },
 31  
 32    Field: {
 33      display: 'flex',
 34      flow: 'row',
 35      placeItems: 'center stretch',
 36      gap: '.5x',
 37      height: { '': '5x', 'size=small': '4x' },
 38      padding: {
 39        '': '1.5x left, .5x right',
 40        'size=small': '1.25x left, .5x right',
 41      },
 42      radius: { '': '1x', 'size=small': '1r' },
 43      border: {
 44        '': '1bw #border',
 45        '@own(hovered)': '1bw #border-strong',
 46        '@own(focus-within)': '1bw #accent',
 47        invalid: '1bw #danger',
 48        disabled: '1bw #border',
 49      },
 50      outline: {
 51        '': '.25x #clear / 0',
 52        '@own(focus-within)': '.25x #focus / 0',
 53        invalid: '.25x #clear / 0',
 54        'invalid & @own(focus-within)': '.25x #danger-focus / 0',
 55        disabled: '.25x #clear / 0',
 56      },
 57      fill: { '': '#field', disabled: '#field-disabled' },
 58      transition: {
 59        '': 'border ease-out, outline ease-out',
 60        '@reduced-motion': 'none',
 61      },
 62    },
 63  
 64    Input: {
 65      flexGrow: 1,
 66      width: 'min 0',
 67      padding: 0,
 68      border: 'none',
 69      outline: 'none',
 70      fill: '#clear',
 71      preset: 'body',
 72      color: { '': '#text', disabled: '#text-disabled' },
 73    },
 74  
 75    Placeholder: {
 76      $: '[data-element="Input"]::placeholder',
 77      color: { '': '#text-soft', disabled: '#text-disabled' },
 78    },
 79  
 80    Button: {
 81      display: 'grid',
 82      placeContent: 'center',
 83      flexShrink: 0,
 84      width: { '': '4x', 'size=small': '3x' },
 85      height: { '': '4x', 'size=small': '3x' },
 86      padding: 0,
 87      border: 'none',
 88      radius: { '': '1r', 'size=small': '.5x' },
 89      fill: {
 90        '': '#clear',
 91        '@own(hovered)': '#hover',
 92        '@own(pressed)': '#pressed',
 93        disabled: '#clear',
 94      },
 95      transition: { '': 'fill ease-out', '@reduced-motion': 'none' },
 96    },
 97  
 98    Icon: {
 99      color: { '': '#text-soft', disabled: '#text-disabled' },
100      rotate: { '': '0deg', open: '180deg' },
101      transition: { '': 'rotate ease-out', '@reduced-motion': 'none' },
102    },
103  
104    Description: {
105      preset: 'caption',
106      color: '#text-soft',
107    },
108  
109    Error: {
110      preset: 'caption',
111      color: '#danger-text',
112    },
113  
114    Popover: {
115      display: 'flex',
116      flow: 'column',
117      width: '$trigger-width',
118      padding: '.5x',
119      radius: { '': '1cr', 'size=small': '1x' },
120      border: '1bw #border',
121      fill: '#popover',
122      shadow: '0 1x 3x #shadow',
123      opacity: {
124        '': 1,
125        '@own(entering)': 0,
126        '@own(exiting)': 0,
127      },
128      translate: {
129        '': '0 0',
130        '@own(entering)': '0 -.5x',
131        '@own(exiting)': '0 -.5x',
132        '@own(entering & placement=top)': '0 .5x',
133        '@own(exiting & placement=top)': '0 .5x',
134      },
135      transition: {
136        '': 'opacity $open-duration ease-out, translate $open-duration ease-out',
137        '@own(exiting)':
138          'opacity $close-duration ease-in, translate $close-duration ease-in',
139        '@reduced-motion': 'none',
140      },
141    },
142  
143    Listbox: {
144      flexGrow: 1,
145      height: 'min 0',
146      overflow: 'auto',
147      outline: 'none',
148    },
149  
150    Option: {
151      display: 'flex',
152      flow: 'row',
153      placeItems: 'center stretch',
154      gap: '1x',
155      height: { '': '4x', 'size=small': '3.5x' },
156      padding: '1x left',
157      radius: { '': '1r', 'size=small': '.5x' },
158      outline: 'none',
159      preset: { '': 'body', '@own(selected)': 'body strong' },
160      color: { '': '#text', '@own(disabled)': '#text-disabled' },
161      '$check-visibility': {
162        '': 'hidden',
163        '@own(selected)': 'visible',
164        '@own(disabled)': 'hidden',
165      },
166      fill: {
167        '': '#clear',
168        '@own(hovered)': '#hover',
169        '@own(focused)': '#hover',
170        '@own(disabled)': '#clear',
171      },
172    },
173  
174    Check: {
175      flexShrink: 0,
176      color: '#accent',
177      visibility: '$check-visibility',
178    },
179  
180    OptionLabel: {
181      // Inherits its font and color from the option.
182      display: 'block',
183    },
184  });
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
11      '@reduced-motion': '@media(prefers-reduced-motion: reduce)',
12    },
13    presets: {
14      default: {
15        fontSize: '14px',
16        lineHeight: '20px',
17        fontWeight: '400',
18        boldFontWeight: '600',
19      },
20      body: {
21        fontSize: '14px',
22        lineHeight: '20px',
23        fontWeight: '400',
24        boldFontWeight: '600',
25      },
26      caption: {
27        fontSize: '12px',
28        lineHeight: '16px',
29        fontWeight: '400',
30        boldFontWeight: '600',
31      },
32    },
33    tokens: colorTokens,
34  } satisfies TastyZeroConfig;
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
12    states: ['@dark', '@high-contrast', '@reduced-motion'],
13    presets: ['default', 'body', 'caption'],
14  } satisfies TastyExtensionConfig & TastyValidationConfig;
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -1,3 +1,4 @@
+import { useState } from 'react';
 import {
   Button,
   ComboBox as AriaComboBox,
@@ -12,6 +13,7 @@
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 
+import { comboBoxStyles } from './comboBoxStyles';
 import { CheckIcon, ChevronIcon } from './icons';
 
 export interface ComboBoxItem {
@@ -21,7 +23,7 @@
 
 export interface ComboBoxProps extends Omit<
   AriaComboBoxProps<ComboBoxItem>,
-  'children' | 'items'
+  'children' | 'items' | 'className'
 > {
   items: ComboBoxItem[];
   label: string;
@@ -29,6 +31,12 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /**
+   * The ComboBox's class name. It defaults to the styles in
+   * `comboBoxStyles`; to customize, pass the `className` of
+   * `tastyStatic(comboBoxStyles, { ... })`. A function is not supported.
+   */
+  className?: string;
 }
 
 /**
@@ -44,35 +52,78 @@
   description,
   errorMessage,
   size = 'medium',
+  className = comboBoxStyles.className,
   ...props
 }: ComboBoxProps) {
+  const [portalContainer, setPortalContainer] = useState<HTMLElement | null>(
+    null,
+  );
   return (
-    <AriaComboBox {...props} items={items} data-part="root" data-size={size}>
-      <Label data-part="label">{label}</Label>
-      <Group data-part="field">
-        <Input data-part="input" placeholder={placeholder} />
-        <Button data-part="button">
-          <ChevronIcon data-part="icon" />
-        </Button>
-      </Group>
-      {description && (
-        <Text slot="description" data-part="description">
-          {description}
-        </Text>
-      )}
-      {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
-      )}
-      <Popover data-part="popover" data-size={size} offset={4} maxHeight={280}>
-        <ListBox data-part="listbox">
-          {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
-            </ListBoxItem>
+    <AriaComboBox
+      {...props}
+      ref={setPortalContainer}
+      className={className}
+      items={items}
+      data-part="root"
+      data-size={size}
+    >
+      {() => (
+        <>
+          <Label data-part="label" data-element="Label">
+            {label}
+          </Label>
+          <Group data-part="field" data-element="Field">
+            <Input
+              data-part="input"
+              data-element="Input"
+              placeholder={placeholder}
+            />
+            <Button data-part="button" data-element="Button">
+              <ChevronIcon data-part="icon" data-element="Icon" />
+            </Button>
+          </Group>
+          {description && (
+            <Text
+              slot="description"
+              data-part="description"
+              data-element="Description"
+            >
+              {description}
+            </Text>
           )}
-        </ListBox>
-      </Popover>
+          {errorMessage && (
+            <FieldError data-part="error" data-element="Error">
+              {errorMessage}
+            </FieldError>
+          )}
+          {/* The popover renders inside the root, so the root's class styles
+              it, and so do the root's tokens and states. */}
+          <Popover
+            data-part="popover"
+            data-element="Popover"
+            data-size={size}
+            offset={4}
+            maxHeight={280}
+            UNSTABLE_portalContainer={portalContainer ?? undefined}
+          >
+            <ListBox data-part="listbox" data-element="Listbox">
+              {(item: ComboBoxItem) => (
+                <ListBoxItem
+                  id={item.id}
+                  textValue={item.name}
+                  data-part="option"
+                  data-element="Option"
+                >
+                  <CheckIcon data-part="check" data-element="Check" />
+                  <span data-part="option-label" data-element="OptionLabel">
+                    {item.name}
+                  </span>
+                </ListBoxItem>
+              )}
+            </ListBox>
+          </Popover>
+        </>
+      )}
     </AriaComboBox>
   );
 }
```

```diff
--- /dev/null
+++ b/src/comboBoxStyles.ts
@@ -0,0 +1,184 @@
+import { tastyStatic } from '@tenphi/tasty/static';
+
+/**
+ * The ComboBox's styles, as a build-time Tasty base.
+ *
+ * To customize a ComboBox, extend this base with `tastyStatic(comboBoxStyles,
+ * { ... })` and pass the result's `className` to `<ComboBox className>`:
+ *
+ * - root: top-level properties;
+ * - a part: its capitalized key (`Label`, `Field`, `Input`, `Button`, `Icon`,
+ *   `Description`, `Error`, `Popover`, `Listbox`, `Option`, `Check`,
+ *   `OptionLabel`), with state maps such as `border: { '@own(hovered)': … }`;
+ * - color tokens: a `'#field': '…'` key at the top level.
+ *
+ * The popover renders inside the root, so all of it is one style object.
+ */
+export const comboBoxStyles = tastyStatic({
+  display: 'flex',
+  flow: 'column',
+  gap: '.75x',
+  width: '30x',
+
+  $transition: '150ms',
+  '$open-duration': '150ms',
+  '$close-duration': '100ms',
+
+  Label: {
+    preset: 'caption strong',
+    color: { '': '#text', disabled: '#text-disabled' },
+  },
+
+  Field: {
+    display: 'flex',
+    flow: 'row',
+    placeItems: 'center stretch',
+    gap: '.5x',
+    height: { '': '5x', 'size=small': '4x' },
+    padding: {
+      '': '1.5x left, .5x right',
+      'size=small': '1.25x left, .5x right',
+    },
+    radius: { '': '1x', 'size=small': '1r' },
+    border: {
+      '': '1bw #border',
+      '@own(hovered)': '1bw #border-strong',
+      '@own(focus-within)': '1bw #accent',
+      invalid: '1bw #danger',
+      disabled: '1bw #border',
+    },
+    outline: {
+      '': '.25x #clear / 0',
+      '@own(focus-within)': '.25x #focus / 0',
+      invalid: '.25x #clear / 0',
+      'invalid & @own(focus-within)': '.25x #danger-focus / 0',
+      disabled: '.25x #clear / 0',
+    },
+    fill: { '': '#field', disabled: '#field-disabled' },
+    transition: {
+      '': 'border ease-out, outline ease-out',
+      '@reduced-motion': 'none',
+    },
+  },
+
+  Input: {
+    flexGrow: 1,
+    width: 'min 0',
+    padding: 0,
+    border: 'none',
+    outline: 'none',
+    fill: '#clear',
+    preset: 'body',
+    color: { '': '#text', disabled: '#text-disabled' },
+  },
+
+  Placeholder: {
+    $: '[data-element="Input"]::placeholder',
+    color: { '': '#text-soft', disabled: '#text-disabled' },
+  },
+
+  Button: {
+    display: 'grid',
+    placeContent: 'center',
+    flexShrink: 0,
+    width: { '': '4x', 'size=small': '3x' },
+    height: { '': '4x', 'size=small': '3x' },
+    padding: 0,
+    border: 'none',
+    radius: { '': '1r', 'size=small': '.5x' },
+    fill: {
+      '': '#clear',
+      '@own(hovered)': '#hover',
+      '@own(pressed)': '#pressed',
+      disabled: '#clear',
+    },
+    transition: { '': 'fill ease-out', '@reduced-motion': 'none' },
+  },
+
+  Icon: {
+    color: { '': '#text-soft', disabled: '#text-disabled' },
+    rotate: { '': '0deg', open: '180deg' },
+    transition: { '': 'rotate ease-out', '@reduced-motion': 'none' },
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
+
+  Popover: {
+    display: 'flex',
+    flow: 'column',
+    width: '$trigger-width',
+    padding: '.5x',
+    radius: { '': '1cr', 'size=small': '1x' },
+    border: '1bw #border',
+    fill: '#popover',
+    shadow: '0 1x 3x #shadow',
+    opacity: {
+      '': 1,
+      '@own(entering)': 0,
+      '@own(exiting)': 0,
+    },
+    translate: {
+      '': '0 0',
+      '@own(entering)': '0 -.5x',
+      '@own(exiting)': '0 -.5x',
+      '@own(entering & placement=top)': '0 .5x',
+      '@own(exiting & placement=top)': '0 .5x',
+    },
+    transition: {
+      '': 'opacity $open-duration ease-out, translate $open-duration ease-out',
+      '@own(exiting)':
+        'opacity $close-duration ease-in, translate $close-duration ease-in',
+      '@reduced-motion': 'none',
+    },
+  },
+
+  Listbox: {
+    flexGrow: 1,
+    height: 'min 0',
+    overflow: 'auto',
+    outline: 'none',
+  },
+
+  Option: {
+    display: 'flex',
+    flow: 'row',
+    placeItems: 'center stretch',
+    gap: '1x',
+    height: { '': '4x', 'size=small': '3.5x' },
+    padding: '1x left',
+    radius: { '': '1r', 'size=small': '.5x' },
+    outline: 'none',
+    preset: { '': 'body', '@own(selected)': 'body strong' },
+    color: { '': '#text', '@own(disabled)': '#text-disabled' },
+    '$check-visibility': {
+      '': 'hidden',
+      '@own(selected)': 'visible',
+      '@own(disabled)': 'hidden',
+    },
+    fill: {
+      '': '#clear',
+      '@own(hovered)': '#hover',
+      '@own(focused)': '#hover',
+      '@own(disabled)': '#clear',
+    },
+  },
+
+  Check: {
+    flexShrink: 0,
+    color: '#accent',
+    visibility: '$check-visibility',
+  },
+
+  OptionLabel: {
+    // Inherits its font and color from the option.
+    display: 'block',
+  },
+});
```

```diff
--- a/tasty-zero.config.ts
+++ b/tasty-zero.config.ts
@@ -8,6 +8,27 @@
   states: {
     '@dark': '@media(prefers-color-scheme: dark)',
     '@high-contrast': '@media(prefers-contrast: more)',
+    '@reduced-motion': '@media(prefers-reduced-motion: reduce)',
+  },
+  presets: {
+    default: {
+      fontSize: '14px',
+      lineHeight: '20px',
+      fontWeight: '400',
+      boldFontWeight: '600',
+    },
+    body: {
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
   },
   tokens: colorTokens,
 } satisfies TastyZeroConfig;
```

```diff
--- a/tasty.config.ts
+++ b/tasty.config.ts
@@ -9,5 +9,6 @@
 export default {
   setup: './tasty-zero.config.ts',
   tokens: Object.keys(colorTokens),
-  states: ['@dark', '@high-contrast'],
+  states: ['@dark', '@high-contrast', '@reduced-motion'],
+  presets: ['default', 'body', 'caption'],
 } satisfies TastyExtensionConfig & TastyValidationConfig;
```
