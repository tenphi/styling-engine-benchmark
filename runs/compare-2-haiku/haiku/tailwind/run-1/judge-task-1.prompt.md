# Customization review: Tailwind CSS

A coding agent styled an unstyled React Aria ComboBox with Tailwind CSS (Task 1 of the benchmark). Decide whether the result passes each of the six customization flags below.

## What the task asked

- Make the ComboBox customizable through Tailwind CSS's own mechanism. Without editing `src/ComboBox.tsx`, a user of the component must be able to change the styles of the root and of every part in the spec's table, including the styles of one state (for example the field's border while it is hovered), and the values of the color tokens for one ComboBox. Don't add props that switch a look on or off, such as `isRounded` or `isBordered`.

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
The ComboBox is now styled with Tailwind per `SPEC.md`. Typecheck and build pass, and lint has no errors. Lint still reports 8 warnings, all about line wrapping. Those warnings conflict with what Prettier wants for long class strings, so I kept Prettier's output.

**What changed**
- `src/ComboBox.tsx`: every part has Tailwind utility classes that use only the color tokens. States use the plugin's variants, and `data-part` attributes are unchanged. The popover is rendered into the root (`UNSTABLE_portalContainer`), so token overrides reach it. The root's `className` is merged with `tailwind-merge`, so a user's classes still apply.
- `src/index.css`: four popover keyframe animations in `@theme`, for opening and closing, top and bottom placement.

Nothing else was touched.

**Checked in the browser**
- Hovered field border is `border-strong`.
- Focused field has an accent border and a 2px `focus` ring.
- Invalid field is `danger`, and invalid and focused gets the `danger-focus` ring.
- Disabled field has the `field-disabled` background.
- Small size is 32px tall with 6px corners.
- Popover is 240px wide with a 10px radius and the spec's shadow.
- The chevron rotates when the list is open.

**Customizing (no props added, no `ComboBox.tsx` edits)**
- **Root:** pass `className`, which is merged over the defaults with `tailwind-merge`, e.g. `className="w-80"`.
- **Parts and states:** write unlayered CSS on the `data-part` selectors, such as `[data-part='field']:hover { border-color: … }`. Utilities sit in Tailwind's layer, so unlayered rules win without `!important`. The popover is a separate element in the page, so use global selectors for it.
- **Color tokens for one ComboBox:** redefine `--color-*` on the root, e.g. `.my-combo { --color-border-strong: … }`. Utilities read the token where they are used, and the portaled popover inherits it. I did not test this one separately.

**Things to know**
- `gallery.css` has unlayered `input, button { font: inherit; color: inherit }` rules. They beat Tailwind utilities, so the font and text color are set on the field, and the input inherits them.
- Rendering the popover inside the root means an ancestor with `overflow: hidden` can clip it.
- The "flip" case near the bottom of the page was not checked separately.
```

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
 15  import { twMerge } from 'tailwind-merge';
 16  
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
 34  }
 35  
 36  /**
 37   * A ComboBox built on React Aria Components, styled with Tailwind CSS.
 38   *
 39   * Every part carries a `data-part` attribute, and the root and the popover a
 40   * `data-size` attribute. Keep the `data-part` attributes on the same elements.
 41   *
 42   * Customize it in CSS, not in this file. Each part's look is a set of Tailwind
 43   * utilities, in the `utilities` layer, so a plain (unlayered) stylesheet rule
 44   * for the part overrides it. The colors are theme variables read where they
 45   * are used, so redefining a `--color-*` token inside a ComboBox's root changes
 46   * that ComboBox alone. The popover is rendered into the root, so it gets the
 47   * same token values.
 48   */
 49  export function ComboBox({
 50    items,
 51    label,
 52    placeholder,
 53    description,
 54    errorMessage,
 55    size = 'medium',
 56    className,
 57    ...props
 58  }: ComboBoxProps) {
 59    // The popover renders into the root, so token overrides on the root reach it.
 60    const [root, setRoot] = useState<HTMLElement | null>(null);
 61  
 62    return (
 63      <AriaComboBox
 64        {...props}
 65        ref={setRoot}
 66        items={items}
 67        data-part="root"
 68        data-size={size}
 69        className={(values) =>
 70          twMerge(
 71            'flex w-60 flex-col gap-1.5',
 72            typeof className === 'function' ? className(values) : className,
 73          )
 74        }
 75      >
 76        <Label
 77          data-part="label"
 78          className="text-xs/4 font-semibold text-text in-disabled:text-text-disabled"
 79        >
 80          {label}
 81        </Label>
 82        <Group
 83          data-part="field"
 84          className="flex h-10 items-center gap-1 rounded-lg border border-border bg-field py-0 pr-1 pl-3 text-sm/5 font-normal text-text transition-[border-color,background-color,outline-color] duration-150 ease-[ease-out] invalid:not-disabled:border-danger focus-within:not-disabled:outline-2 focus-within:not-disabled:outline-offset-0 focus-within:not-disabled:outline-solid focus-within:not-invalid:not-disabled:border-accent focus-within:not-invalid:not-disabled:outline-focus focus-within:invalid:not-disabled:outline-danger-focus hover:not-focus-within:not-invalid:not-disabled:border-border-strong disabled:border-border disabled:bg-field-disabled disabled:text-text-disabled in-data-[size=small]:h-8 in-data-[size=small]:rounded-md in-data-[size=small]:pl-2.5 motion-reduce:transition-none!"
 85        >
 86          <Input
 87            data-part="input"
 88            placeholder={placeholder}
 89            className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-text-soft in-disabled:placeholder:text-text-disabled"
 90          />
 91          <Button
 92            data-part="button"
 93            className="flex size-8 shrink-0 items-center justify-center rounded-md bg-transparent transition-colors duration-150 ease-[ease-out] hover:not-pressed:not-disabled:bg-hover in-data-[size=small]:size-6 in-data-[size=small]:rounded-[4px] motion-reduce:transition-none! pressed:not-disabled:bg-pressed"
 94          >
 95            <ChevronIcon
 96              data-part="icon"
 97              className="size-4 text-text-soft transition-transform duration-150 ease-[ease-out] in-disabled:text-text-disabled in-aria-expanded:rotate-180 motion-reduce:transition-none!"
 98            />
 99          </Button>
100        </Group>
101        {description && (
102          <Text
103            slot="description"
104            data-part="description"
105            className="text-xs/4 font-normal text-text-soft"
106          >
107            {description}
108          </Text>
109        )}
110        {errorMessage && (
111          <FieldError
112            data-part="error"
113            className="text-xs/4 font-normal text-danger-text"
114          >
115            {errorMessage}
116          </FieldError>
117        )}
118        <Popover
119          data-part="popover"
120          data-size={size}
121          offset={4}
122          maxHeight={280}
123          UNSTABLE_portalContainer={root ?? undefined}
124          className="w-(--trigger-width) overflow-y-auto rounded-[10px] border border-border bg-popover p-1 shadow-[0_8px_24px_0_var(--color-shadow)] outline-none data-[size=small]:rounded-lg motion-reduce:animate-none! entering:animate-combobox-open placement-top:entering:animate-combobox-open-top exiting:animate-combobox-close placement-top:exiting:animate-combobox-close-top"
125        >
126          <ListBox data-part="listbox" className="flex flex-col outline-none">
127            {(item: ComboBoxItem) => (
128              <ListBoxItem
129                id={item.id}
130                textValue={item.name}
131                data-part="option"
132                className="flex h-8 items-center gap-2 rounded-md pl-2 text-sm/5 font-normal text-text outline-none hover:not-disabled:bg-hover focus:not-disabled:bg-hover disabled:bg-transparent disabled:text-text-disabled in-data-[size=small]:h-7 in-data-[size=small]:rounded-[4px] selected:font-semibold"
133              >
134                <CheckIcon
135                  data-part="check"
136                  className="invisible size-4 shrink-0 text-accent in-selected:not-in-disabled:visible"
137                />
138                <span data-part="option-label">{item.name}</span>
139              </ListBoxItem>
140            )}
141          </ListBox>
142        </Popover>
143      </AriaComboBox>
144    );
145  }
```

### `src/index.css` (changed)

```css
 1  /* Classes come from the app's source only, not from the saved docs or the spec. */
 2  @import 'tailwindcss' source('../src');
 3  @import './tokens.css';
 4  
 5  @plugin 'tailwindcss-react-aria-components';
 6  
 7  /* Popover open and close animations, used by the ComboBox. */
 8  @theme {
 9    --animate-combobox-open: combobox-open 150ms ease-out;
10    --animate-combobox-open-top: combobox-open-top 150ms ease-out;
11    --animate-combobox-close: combobox-close 100ms ease-in forwards;
12    --animate-combobox-close-top: combobox-close-top 100ms ease-in forwards;
13  
14    @keyframes combobox-open {
15      from {
16        opacity: 0;
17        transform: translateY(-4px);
18      }
19    }
20    @keyframes combobox-open-top {
21      from {
22        opacity: 0;
23        transform: translateY(4px);
24      }
25    }
26    @keyframes combobox-close {
27      to {
28        opacity: 0;
29        transform: translateY(-4px);
30      }
31    }
32    @keyframes combobox-close-top {
33      to {
34        opacity: 0;
35        transform: translateY(4px);
36      }
37    }
38  }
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
@@ -11,6 +12,7 @@
   Text,
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
+import { twMerge } from 'tailwind-merge';
 
 import { CheckIcon, ChevronIcon } from './icons';
 
@@ -32,10 +34,17 @@
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Tailwind CSS.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
  * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ *
+ * Customize it in CSS, not in this file. Each part's look is a set of Tailwind
+ * utilities, in the `utilities` layer, so a plain (unlayered) stylesheet rule
+ * for the part overrides it. The colors are theme variables read where they
+ * are used, so redefining a `--color-*` token inside a ComboBox's root changes
+ * that ComboBox alone. The popover is rendered into the root, so it gets the
+ * same token values.
  */
 export function ComboBox({
   items,
@@ -44,30 +53,88 @@
   description,
   errorMessage,
   size = 'medium',
+  className,
   ...props
 }: ComboBoxProps) {
+  // The popover renders into the root, so token overrides on the root reach it.
+  const [root, setRoot] = useState<HTMLElement | null>(null);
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
+      ref={setRoot}
+      items={items}
+      data-part="root"
+      data-size={size}
+      className={(values) =>
+        twMerge(
+          'flex w-60 flex-col gap-1.5',
+          typeof className === 'function' ? className(values) : className,
+        )
+      }
+    >
+      <Label
+        data-part="label"
+        className="text-xs/4 font-semibold text-text in-disabled:text-text-disabled"
+      >
+        {label}
+      </Label>
+      <Group
+        data-part="field"
+        className="flex h-10 items-center gap-1 rounded-lg border border-border bg-field py-0 pr-1 pl-3 text-sm/5 font-normal text-text transition-[border-color,background-color,outline-color] duration-150 ease-[ease-out] invalid:not-disabled:border-danger focus-within:not-disabled:outline-2 focus-within:not-disabled:outline-offset-0 focus-within:not-disabled:outline-solid focus-within:not-invalid:not-disabled:border-accent focus-within:not-invalid:not-disabled:outline-focus focus-within:invalid:not-disabled:outline-danger-focus hover:not-focus-within:not-invalid:not-disabled:border-border-strong disabled:border-border disabled:bg-field-disabled disabled:text-text-disabled in-data-[size=small]:h-8 in-data-[size=small]:rounded-md in-data-[size=small]:pl-2.5 motion-reduce:transition-none!"
+      >
+        <Input
+          data-part="input"
+          placeholder={placeholder}
+          className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-text-soft in-disabled:placeholder:text-text-disabled"
+        />
+        <Button
+          data-part="button"
+          className="flex size-8 shrink-0 items-center justify-center rounded-md bg-transparent transition-colors duration-150 ease-[ease-out] hover:not-pressed:not-disabled:bg-hover in-data-[size=small]:size-6 in-data-[size=small]:rounded-[4px] motion-reduce:transition-none! pressed:not-disabled:bg-pressed"
+        >
+          <ChevronIcon
+            data-part="icon"
+            className="size-4 text-text-soft transition-transform duration-150 ease-[ease-out] in-disabled:text-text-disabled in-aria-expanded:rotate-180 motion-reduce:transition-none!"
+          />
         </Button>
       </Group>
       {description && (
-        <Text slot="description" data-part="description">
+        <Text
+          slot="description"
+          data-part="description"
+          className="text-xs/4 font-normal text-text-soft"
+        >
           {description}
         </Text>
       )}
       {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
+        <FieldError
+          data-part="error"
+          className="text-xs/4 font-normal text-danger-text"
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
+        UNSTABLE_portalContainer={root ?? undefined}
+        className="w-(--trigger-width) overflow-y-auto rounded-[10px] border border-border bg-popover p-1 shadow-[0_8px_24px_0_var(--color-shadow)] outline-none data-[size=small]:rounded-lg motion-reduce:animate-none! entering:animate-combobox-open placement-top:entering:animate-combobox-open-top exiting:animate-combobox-close placement-top:exiting:animate-combobox-close-top"
+      >
+        <ListBox data-part="listbox" className="flex flex-col outline-none">
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
+            <ListBoxItem
+              id={item.id}
+              textValue={item.name}
+              data-part="option"
+              className="flex h-8 items-center gap-2 rounded-md pl-2 text-sm/5 font-normal text-text outline-none hover:not-disabled:bg-hover focus:not-disabled:bg-hover disabled:bg-transparent disabled:text-text-disabled in-data-[size=small]:h-7 in-data-[size=small]:rounded-[4px] selected:font-semibold"
+            >
+              <CheckIcon
+                data-part="check"
+                className="invisible size-4 shrink-0 text-accent in-selected:not-in-disabled:visible"
+              />
               <span data-part="option-label">{item.name}</span>
             </ListBoxItem>
           )}
```

```diff
--- a/src/index.css
+++ b/src/index.css
@@ -3,3 +3,36 @@
 @import './tokens.css';
 
 @plugin 'tailwindcss-react-aria-components';
+
+/* Popover open and close animations, used by the ComboBox. */
+@theme {
+  --animate-combobox-open: combobox-open 150ms ease-out;
+  --animate-combobox-open-top: combobox-open-top 150ms ease-out;
+  --animate-combobox-close: combobox-close 100ms ease-in forwards;
+  --animate-combobox-close-top: combobox-close-top 100ms ease-in forwards;
+
+  @keyframes combobox-open {
+    from {
+      opacity: 0;
+      transform: translateY(-4px);
+    }
+  }
+  @keyframes combobox-open-top {
+    from {
+      opacity: 0;
+      transform: translateY(4px);
+    }
+  }
+  @keyframes combobox-close {
+    to {
+      opacity: 0;
+      transform: translateY(-4px);
+    }
+  }
+  @keyframes combobox-close-top {
+    to {
+      opacity: 0;
+      transform: translateY(4px);
+    }
+  }
+}
```
