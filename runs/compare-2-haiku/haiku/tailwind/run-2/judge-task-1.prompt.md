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
The ComboBox is styled with Tailwind, and the only changed file is `src/ComboBox.tsx`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass. I also measured computed styles in a browser against the spec for the medium, small, selected, invalid, disabled and disabled-invalid cases and the open list. The one thing I did not measure is the opening and closing animation and reduced motion.

**Customizing the ComboBox** (no edits to the component):

- **Root styles:** pass a `className`. It is merged with the defaults using tailwind-merge, so `className="w-80"` overrides the 240px width.
- **Part styles:** from the root's `className`, use an arbitrary descendant variant, for example `[&_[data-part=field]]:border-red-500`. For a state, add `!`, for example `[&_[data-part=field]:hover]:!border-red-500`. The component's state rules are more specific than a plain class, so the `!` is needed.
- **Plain CSS:** `[data-part=field]:hover { border-color: … }` in your own stylesheet also overrides the state, with no `!`.
- **Color tokens for one ComboBox:** set them on the root, for example `[--color-border:rgb(255_0_0)]`. The popover reads the same values.

**What changed and why:**

- The popover renders inside the root (`UNSTABLE_portalContainer`). Without that, a token set on the root would not reach the popover. This prop is marked deprecated in React Aria 1.23, but the replacement `UNSAFE_PortalProvider` is not exported by that version.
- The root is no longer `position: relative`. With it, React Aria offset the popover by 12px.
- The input's font and color are set on the field. `gallery.css` has an unlayered `input { font: inherit }` reset that overrides utilities on the input itself. I did not edit `gallery.css`.
- State precedence (disabled, then invalid, then focused, then hovered) is done with `not-*` variants.

**Not fully verified:**

- The popover's open and close transitions and the reduced-motion behavior are written but I did not measure them in a browser.
- The rule that hides the checkmark on a disabled, selected option compiles, but I did not test it in a browser.
- Focus styling uses `focus-within`, so it also applies when the button has focus. React Aria keeps the button out of the tab order, so this should be rare.

The temporary verification page I used is removed. Nothing is committed.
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
 36  const root = 'flex w-60 flex-col gap-1.5';
 37  
 38  // The input inherits its font and color from the field: the app's reset
 39  // (`input { font: inherit; color: inherit }`) is unlayered and overrides
 40  // utilities set on the input itself.
 41  const field = [
 42    'group/field flex h-10 items-center gap-1 rounded-lg border border-border bg-field pr-1 pl-3 text-sm/5 font-normal text-text disabled:text-text-disabled',
 43    'transition-[border-color,outline-color] duration-150 ease-out motion-reduce:transition-none',
 44    // The stronger state decides each column: disabled, invalid, focused, hovered.
 45    'hover:not-focus-within:not-invalid:not-disabled:border-border-strong',
 46    'focus-within:not-invalid:not-disabled:border-accent',
 47    'focus-within:not-invalid:not-disabled:outline-2 focus-within:not-invalid:not-disabled:outline-focus',
 48    'invalid:not-disabled:border-danger',
 49    'invalid:focus-within:not-disabled:outline-2 invalid:focus-within:not-disabled:outline-danger-focus',
 50    'disabled:bg-field-disabled',
 51    'in-data-[size=small]:h-8 in-data-[size=small]:rounded-md in-data-[size=small]:pl-2.5',
 52  ].join(' ');
 53  
 54  const input = [
 55    'min-w-0 flex-1 bg-transparent outline-none',
 56    'placeholder:text-text-soft',
 57    'disabled:placeholder:text-text-disabled',
 58  ].join(' ');
 59  
 60  const button = [
 61    'flex size-8 shrink-0 items-center justify-center rounded-md bg-transparent',
 62    'transition-colors duration-150 ease-out motion-reduce:transition-none',
 63    'hover:not-pressed:not-disabled:bg-hover pressed:not-disabled:bg-pressed',
 64    'in-data-[size=small]:size-6 in-data-[size=small]:rounded-sm',
 65  ].join(' ');
 66  
 67  const icon = [
 68    'size-4 text-text-soft',
 69    'transition-transform duration-150 ease-out motion-reduce:transition-none',
 70    'in-open:rotate-180 in-disabled:text-text-disabled',
 71  ].join(' ');
 72  
 73  const popover = [
 74    'w-(--trigger-width) overflow-auto rounded-[10px] border border-border bg-popover p-1',
 75    'shadow-[0_8px_24px_0_var(--color-shadow)]',
 76    'transition-[opacity,translate] duration-150 ease-out motion-reduce:transition-none',
 77    // Opens 4px above its place, or 4px below when it opens above the field.
 78    'entering:-translate-y-1 entering:opacity-0 placement-top:entering:translate-y-1',
 79    // Closes in 100ms with ease-in, sliding 4px up, or 4px down when above.
 80    'exiting:duration-100 exiting:ease-in exiting:-translate-y-1 exiting:opacity-0',
 81    'placement-top:exiting:translate-y-1',
 82    'in-data-[size=small]:rounded-lg',
 83  ].join(' ');
 84  
 85  const option = [
 86    'group/option flex h-8 cursor-default items-center gap-2 rounded-md px-2 text-text',
 87    'focus:not-disabled:bg-hover hover:not-disabled:bg-hover',
 88    'disabled:text-text-disabled',
 89    'in-data-[size=small]:h-7 in-data-[size=small]:rounded-sm',
 90  ].join(' ');
 91  
 92  const check = [
 93    'invisible size-4 shrink-0 text-accent',
 94    'group-selected/option:group-not-disabled/option:visible',
 95  ].join(' ');
 96  
 97  const labelClass =
 98    'text-xs/4 font-semibold text-text in-disabled:text-text-disabled';
 99  
100  const optionLabel = 'text-sm/5 font-normal group-selected/option:font-semibold';
101  
102  /**
103   * A ComboBox built on React Aria Components, styled with Tailwind CSS.
104   *
105   * Every part carries a `data-part` attribute, and the root and the popover a
106   * `data-size` attribute. Keep the `data-part` attributes on the same elements.
107   *
108   * Customize it with Tailwind's own mechanisms, without editing this file:
109   * - The root takes a `className`, merged with the defaults by tailwind-merge.
110   * - A part is styled from the root's `className` with an arbitrary descendant
111   *   variant, e.g. `[&_[data-part=field]]:border-red-500`. The component's own
112   *   state styles are more specific than a plain class, so a state override
113   *   needs `!`: `[&_[data-part=field]:hover]:!border-red-500`. Plain CSS
114   *   (`[data-part=field]:hover { border-color: red }`) needs no `!`.
115   * - The color tokens are set on the root, e.g. `[--color-border:#ccc]`. The
116   *   popover is inside the root, so it takes the same values.
117   */
118  export function ComboBox({
119    items,
120    label,
121    placeholder,
122    description,
123    errorMessage,
124    size = 'medium',
125    className,
126    ...props
127  }: ComboBoxProps) {
128    // The popover is portaled into the root, so that it inherits the root's
129    // color tokens and descendant styles.
130    const [rootElement, setRootElement] = useState<HTMLDivElement | null>(null);
131  
132    return (
133      <AriaComboBox
134        {...props}
135        ref={setRootElement}
136        items={items}
137        data-part="root"
138        data-size={size}
139        className={(values) =>
140          twMerge(
141            root,
142            typeof className === 'function' ? className(values) : className,
143          )
144        }
145      >
146        <Label data-part="label" className={labelClass}>
147          {label}
148        </Label>
149        <Group data-part="field" className={field}>
150          <Input data-part="input" placeholder={placeholder} className={input} />
151          <Button data-part="button" className={button}>
152            <ChevronIcon data-part="icon" className={icon} />
153          </Button>
154        </Group>
155        {description && (
156          <Text
157            slot="description"
158            data-part="description"
159            className="text-xs/4 font-normal text-text-soft"
160          >
161            {description}
162          </Text>
163        )}
164        {errorMessage && (
165          <FieldError
166            data-part="error"
167            className="text-xs/4 font-normal text-danger-text"
168          >
169            {errorMessage}
170          </FieldError>
171        )}
172        <Popover
173          data-part="popover"
174          data-size={size}
175          offset={4}
176          maxHeight={280}
177          className={popover}
178          UNSTABLE_portalContainer={rootElement ?? undefined}
179        >
180          <ListBox data-part="listbox" className="flex flex-col">
181            {(item: ComboBoxItem) => (
182              <ListBoxItem
183                id={item.id}
184                textValue={item.name}
185                data-part="option"
186                className={option}
187              >
188                <CheckIcon data-part="check" className={check} />
189                <span data-part="option-label" className={optionLabel}>
190                  {item.name}
191                </span>
192              </ListBoxItem>
193            )}
194          </ListBox>
195        </Popover>
196      </AriaComboBox>
197    );
198  }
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
 
@@ -31,11 +33,87 @@
   size?: 'small' | 'medium';
 }
 
+const root = 'flex w-60 flex-col gap-1.5';
+
+// The input inherits its font and color from the field: the app's reset
+// (`input { font: inherit; color: inherit }`) is unlayered and overrides
+// utilities set on the input itself.
+const field = [
+  'group/field flex h-10 items-center gap-1 rounded-lg border border-border bg-field pr-1 pl-3 text-sm/5 font-normal text-text disabled:text-text-disabled',
+  'transition-[border-color,outline-color] duration-150 ease-out motion-reduce:transition-none',
+  // The stronger state decides each column: disabled, invalid, focused, hovered.
+  'hover:not-focus-within:not-invalid:not-disabled:border-border-strong',
+  'focus-within:not-invalid:not-disabled:border-accent',
+  'focus-within:not-invalid:not-disabled:outline-2 focus-within:not-invalid:not-disabled:outline-focus',
+  'invalid:not-disabled:border-danger',
+  'invalid:focus-within:not-disabled:outline-2 invalid:focus-within:not-disabled:outline-danger-focus',
+  'disabled:bg-field-disabled',
+  'in-data-[size=small]:h-8 in-data-[size=small]:rounded-md in-data-[size=small]:pl-2.5',
+].join(' ');
+
+const input = [
+  'min-w-0 flex-1 bg-transparent outline-none',
+  'placeholder:text-text-soft',
+  'disabled:placeholder:text-text-disabled',
+].join(' ');
+
+const button = [
+  'flex size-8 shrink-0 items-center justify-center rounded-md bg-transparent',
+  'transition-colors duration-150 ease-out motion-reduce:transition-none',
+  'hover:not-pressed:not-disabled:bg-hover pressed:not-disabled:bg-pressed',
+  'in-data-[size=small]:size-6 in-data-[size=small]:rounded-sm',
+].join(' ');
+
+const icon = [
+  'size-4 text-text-soft',
+  'transition-transform duration-150 ease-out motion-reduce:transition-none',
+  'in-open:rotate-180 in-disabled:text-text-disabled',
+].join(' ');
+
+const popover = [
+  'w-(--trigger-width) overflow-auto rounded-[10px] border border-border bg-popover p-1',
+  'shadow-[0_8px_24px_0_var(--color-shadow)]',
+  'transition-[opacity,translate] duration-150 ease-out motion-reduce:transition-none',
+  // Opens 4px above its place, or 4px below when it opens above the field.
+  'entering:-translate-y-1 entering:opacity-0 placement-top:entering:translate-y-1',
+  // Closes in 100ms with ease-in, sliding 4px up, or 4px down when above.
+  'exiting:duration-100 exiting:ease-in exiting:-translate-y-1 exiting:opacity-0',
+  'placement-top:exiting:translate-y-1',
+  'in-data-[size=small]:rounded-lg',
+].join(' ');
+
+const option = [
+  'group/option flex h-8 cursor-default items-center gap-2 rounded-md px-2 text-text',
+  'focus:not-disabled:bg-hover hover:not-disabled:bg-hover',
+  'disabled:text-text-disabled',
+  'in-data-[size=small]:h-7 in-data-[size=small]:rounded-sm',
+].join(' ');
+
+const check = [
+  'invisible size-4 shrink-0 text-accent',
+  'group-selected/option:group-not-disabled/option:visible',
+].join(' ');
+
+const labelClass =
+  'text-xs/4 font-semibold text-text in-disabled:text-text-disabled';
+
+const optionLabel = 'text-sm/5 font-normal group-selected/option:font-semibold';
+
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Tailwind CSS.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
  * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ *
+ * Customize it with Tailwind's own mechanisms, without editing this file:
+ * - The root takes a `className`, merged with the defaults by tailwind-merge.
+ * - A part is styled from the root's `className` with an arbitrary descendant
+ *   variant, e.g. `[&_[data-part=field]]:border-red-500`. The component's own
+ *   state styles are more specific than a plain class, so a state override
+ *   needs `!`: `[&_[data-part=field]:hover]:!border-red-500`. Plain CSS
+ *   (`[data-part=field]:hover { border-color: red }`) needs no `!`.
+ * - The color tokens are set on the root, e.g. `[--color-border:#ccc]`. The
+ *   popover is inside the root, so it takes the same values.
  */
 export function ComboBox({
   items,
@@ -44,31 +122,73 @@
   description,
   errorMessage,
   size = 'medium',
+  className,
   ...props
 }: ComboBoxProps) {
+  // The popover is portaled into the root, so that it inherits the root's
+  // color tokens and descendant styles.
+  const [rootElement, setRootElement] = useState<HTMLDivElement | null>(null);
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
+      ref={setRootElement}
+      items={items}
+      data-part="root"
+      data-size={size}
+      className={(values) =>
+        twMerge(
+          root,
+          typeof className === 'function' ? className(values) : className,
+        )
+      }
+    >
+      <Label data-part="label" className={labelClass}>
+        {label}
+      </Label>
+      <Group data-part="field" className={field}>
+        <Input data-part="input" placeholder={placeholder} className={input} />
+        <Button data-part="button" className={button}>
+          <ChevronIcon data-part="icon" className={icon} />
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
+        className={popover}
+        UNSTABLE_portalContainer={rootElement ?? undefined}
+      >
+        <ListBox data-part="listbox" className="flex flex-col">
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
+            <ListBoxItem
+              id={item.id}
+              textValue={item.name}
+              data-part="option"
+              className={option}
+            >
+              <CheckIcon data-part="check" className={check} />
+              <span data-part="option-label" className={optionLabel}>
+                {item.name}
+              </span>
             </ListBoxItem>
           )}
         </ListBox>
```
