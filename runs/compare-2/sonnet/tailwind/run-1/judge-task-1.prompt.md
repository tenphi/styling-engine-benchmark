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
The ComboBox in `src/ComboBox.tsx` is now styled with Tailwind to match `SPEC.md`. `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all run clean. I checked the screenshots by eye, including the disabled-invalid field, which now has the plain border. I didn't hover, press or focus anything, test the flip-above placement, or check the open and close animation. `pnpm build` was not run on its own; `pnpm screenshot` runs `vite build`.

**How to customize it**
- **Root and token colors:** pass `className` on `<ComboBox>`. It is merged with `tailwind-merge`, so your classes win. To change color tokens for one ComboBox, set them there, for example `className="[--color-border:...] [--color-accent:...]"`. The popover is rendered inside the root, so it gets those token values too.
- **Any other part:** pass `classNames`, an object keyed by part name: `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check`, `option-label`. Each value is merged after the defaults and wins.
- **One state of a part:** use that state's variant in the part's string. For example, `classNames={{ field: 'hovered:border-accent' }}` changes only the hovered border, and `classNames={{ option: 'selected:bg-accent-soft' }}` changes selected options.

There are no on/off props.

I made two choices you may want to check:
- **Popover placement:** to make tokens reach the popover, I render it inside the root through React Aria's `UNSTABLE_portalContainer`. That option is marked unstable, so it could change in a future React Aria release.
- **`className` type:** `className` is now a plain string, not React Aria's string-or-function type.

I also confirmed the disabled-invalid border by eye only. I fixed it by making the invalid border skip disabled fields.
```

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `src/ComboBox.tsx` (changed)

```tsx
  1  import { useState } from 'react';
  2  import { twMerge } from 'tailwind-merge';
  3  import {
  4    Button,
  5    ComboBox as AriaComboBox,
  6    FieldError,
  7    Group,
  8    Input,
  9    Label,
 10    ListBox,
 11    ListBoxItem,
 12    Popover,
 13    Text,
 14  } from 'react-aria-components';
 15  import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 16  
 17  import { CheckIcon, ChevronIcon } from './icons';
 18  
 19  export interface ComboBoxItem {
 20    id: string;
 21    name: string;
 22  }
 23  
 24  export type ComboBoxPart =
 25    | 'root'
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
 37    | 'option-label';
 38  
 39  export interface ComboBoxProps extends Omit<
 40    AriaComboBoxProps<ComboBoxItem>,
 41    'children' | 'items' | 'className'
 42  > {
 43    /** Classes for the root. Set color tokens here: `[--color-border:...]`. */
 44    className?: string;
 45    /**
 46     * Classes for each part, merged after the defaults, so they win.
 47     * Use any variant: `{ field: 'hover:border-accent' }`.
 48     */
 49    classNames?: Partial<Record<Exclude<ComboBoxPart, 'root'>, string>>;
 50    items: ComboBoxItem[];
 51    label: string;
 52    placeholder?: string;
 53    description?: string;
 54    errorMessage?: string;
 55    size?: 'small' | 'medium';
 56  }
 57  
 58  const sizes = {
 59    medium: {
 60      field: 'h-10 rounded-lg pl-3',
 61      button: 'size-8 rounded-md',
 62      popover: 'rounded-[10px]',
 63      option: 'h-8 rounded-md',
 64    },
 65    small: {
 66      field: 'h-8 rounded-md pl-2.5',
 67      button: 'size-6 rounded-sm',
 68      popover: 'rounded-lg',
 69      option: 'h-7 rounded-sm',
 70    },
 71  };
 72  
 73  const base = {
 74    root: 'group/root relative flex w-60 flex-col gap-1.5',
 75    label:
 76      'text-xs/4 font-semibold text-text group-data-disabled/root:text-text-disabled',
 77    field:
 78      'box-border flex items-center gap-1 border border-solid border-border bg-field pr-1 outline-0 outline-offset-0 transition-[border-color,outline-color] duration-150 ease-out outline-solid outline-transparent hovered:border-border-strong focus-within:border-accent focus-within:outline-2 focus-within:outline-focus group-data-invalid/root:not-group-data-disabled/root:border-danger group-data-invalid/root:focus-within:outline-danger-focus group-data-disabled/root:border-border group-data-disabled/root:bg-field-disabled group-data-disabled/root:outline-transparent motion-reduce:transition-none',
 79    input:
 80      'min-w-0 flex-1 border-0 bg-transparent p-0 text-sm/5 font-normal text-text outline-0 placeholder:text-text-soft disabled:text-text-disabled disabled:placeholder:text-text-disabled',
 81    button:
 82      'grid shrink-0 place-items-center border-0 bg-transparent p-0 text-text-soft outline-0 transition-colors duration-150 ease-out hovered:bg-hover pressed:bg-pressed group-data-disabled/root:bg-transparent group-data-disabled/root:text-text-disabled motion-reduce:transition-none',
 83    icon: 'transition-transform duration-150 ease-out group-data-open/root:rotate-180 motion-reduce:transition-none',
 84    description: 'text-xs/4 font-normal text-text-soft',
 85    error: 'text-xs/4 font-normal text-danger-text',
 86    popover:
 87      'box-border flex w-(--trigger-width) flex-col border border-solid border-border bg-popover p-1 shadow-[0_8px_24px_0_var(--color-shadow)] transition duration-150 ease-out entering:-translate-y-1 entering:opacity-0 exiting:-translate-y-1 exiting:opacity-0 exiting:duration-100 exiting:ease-in data-[placement=top]:entering:translate-y-1 data-[placement=top]:exiting:translate-y-1 motion-reduce:transition-none',
 88    listbox: 'min-h-0 flex-1 overflow-auto outline-0',
 89    option:
 90      'group/option flex cursor-default items-center gap-2 px-2 text-text outline-0 focused:bg-hover hovered:bg-hover disabled:bg-transparent disabled:text-text-disabled',
 91    check:
 92      'invisible shrink-0 text-accent group-data-selected/option:visible group-data-disabled/option:invisible',
 93    'option-label':
 94      'text-sm/5 font-normal group-data-selected/option:font-semibold group-data-disabled/option:text-text-disabled',
 95  };
 96  
 97  /**
 98   * A ComboBox built on React Aria Components, styled with Tailwind CSS.
 99   *
100   * Every part carries a `data-part` attribute, and the root and the popover a
101   * `data-size` attribute. Keep the `data-part` attributes on the same elements.
102   *
103   * The popover is rendered inside the root, so color tokens set on the root
104   * (`className="[--color-field:...]"`) reach it too.
105   */
106  export function ComboBox({
107    items,
108    label,
109    placeholder,
110    description,
111    errorMessage,
112    size = 'medium',
113    className,
114    classNames = {},
115    ...props
116  }: ComboBoxProps) {
117    const [container, setContainer] = useState<HTMLElement | null>(null);
118    const sz = sizes[size];
119    const styleOf = (part: keyof typeof base, extra = '') =>
120      twMerge(
121        base[part],
122        extra,
123        part === 'root' ? className : classNames[part as keyof typeof classNames],
124      );
125    return (
126      <AriaComboBox
127        {...props}
128        items={items}
129        data-part="root"
130        data-size={size}
131        className={styleOf('root')}
132        ref={setContainer}
133      >
134        <Label data-part="label" className={styleOf('label')}>
135          {label}
136        </Label>
137        <Group data-part="field" className={styleOf('field', sz.field)}>
138          <Input
139            data-part="input"
140            placeholder={placeholder}
141            className={styleOf('input')}
142          />
143          <Button data-part="button" className={styleOf('button', sz.button)}>
144            <ChevronIcon data-part="icon" className={styleOf('icon')} />
145          </Button>
146        </Group>
147        {description && (
148          <Text
149            slot="description"
150            data-part="description"
151            className={styleOf('description')}
152          >
153            {description}
154          </Text>
155        )}
156        {errorMessage && (
157          <FieldError data-part="error" className={styleOf('error')}>
158            {errorMessage}
159          </FieldError>
160        )}
161        <Popover
162          data-part="popover"
163          data-size={size}
164          offset={4}
165          maxHeight={280}
166          UNSTABLE_portalContainer={container ?? undefined}
167          className={styleOf('popover', sz.popover)}
168        >
169          <ListBox data-part="listbox" className={styleOf('listbox')}>
170            {(item: ComboBoxItem) => (
171              <ListBoxItem
172                id={item.id}
173                textValue={item.name}
174                data-part="option"
175                className={styleOf('option', sz.option)}
176              >
177                <CheckIcon data-part="check" className={styleOf('check')} />
178                <span
179                  data-part="option-label"
180                  className={styleOf('option-label')}
181                >
182                  {item.name}
183                </span>
184              </ListBoxItem>
185            )}
186          </ListBox>
187        </Popover>
188      </AriaComboBox>
189    );
190  }
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -1,3 +1,5 @@
+import { useState } from 'react';
+import { twMerge } from 'tailwind-merge';
 import {
   Button,
   ComboBox as AriaComboBox,
@@ -19,10 +21,32 @@
   name: string;
 }
 
+export type ComboBoxPart =
+  | 'root'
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
+  | 'option-label';
+
 export interface ComboBoxProps extends Omit<
   AriaComboBoxProps<ComboBoxItem>,
-  'children' | 'items'
+  'children' | 'items' | 'className'
 > {
+  /** Classes for the root. Set color tokens here: `[--color-border:...]`. */
+  className?: string;
+  /**
+   * Classes for each part, merged after the defaults, so they win.
+   * Use any variant: `{ field: 'hover:border-accent' }`.
+   */
+  classNames?: Partial<Record<Exclude<ComboBoxPart, 'root'>, string>>;
   items: ComboBoxItem[];
   label: string;
   placeholder?: string;
@@ -31,11 +55,53 @@
   size?: 'small' | 'medium';
 }
 
+const sizes = {
+  medium: {
+    field: 'h-10 rounded-lg pl-3',
+    button: 'size-8 rounded-md',
+    popover: 'rounded-[10px]',
+    option: 'h-8 rounded-md',
+  },
+  small: {
+    field: 'h-8 rounded-md pl-2.5',
+    button: 'size-6 rounded-sm',
+    popover: 'rounded-lg',
+    option: 'h-7 rounded-sm',
+  },
+};
+
+const base = {
+  root: 'group/root relative flex w-60 flex-col gap-1.5',
+  label:
+    'text-xs/4 font-semibold text-text group-data-disabled/root:text-text-disabled',
+  field:
+    'box-border flex items-center gap-1 border border-solid border-border bg-field pr-1 outline-0 outline-offset-0 transition-[border-color,outline-color] duration-150 ease-out outline-solid outline-transparent hovered:border-border-strong focus-within:border-accent focus-within:outline-2 focus-within:outline-focus group-data-invalid/root:not-group-data-disabled/root:border-danger group-data-invalid/root:focus-within:outline-danger-focus group-data-disabled/root:border-border group-data-disabled/root:bg-field-disabled group-data-disabled/root:outline-transparent motion-reduce:transition-none',
+  input:
+    'min-w-0 flex-1 border-0 bg-transparent p-0 text-sm/5 font-normal text-text outline-0 placeholder:text-text-soft disabled:text-text-disabled disabled:placeholder:text-text-disabled',
+  button:
+    'grid shrink-0 place-items-center border-0 bg-transparent p-0 text-text-soft outline-0 transition-colors duration-150 ease-out hovered:bg-hover pressed:bg-pressed group-data-disabled/root:bg-transparent group-data-disabled/root:text-text-disabled motion-reduce:transition-none',
+  icon: 'transition-transform duration-150 ease-out group-data-open/root:rotate-180 motion-reduce:transition-none',
+  description: 'text-xs/4 font-normal text-text-soft',
+  error: 'text-xs/4 font-normal text-danger-text',
+  popover:
+    'box-border flex w-(--trigger-width) flex-col border border-solid border-border bg-popover p-1 shadow-[0_8px_24px_0_var(--color-shadow)] transition duration-150 ease-out entering:-translate-y-1 entering:opacity-0 exiting:-translate-y-1 exiting:opacity-0 exiting:duration-100 exiting:ease-in data-[placement=top]:entering:translate-y-1 data-[placement=top]:exiting:translate-y-1 motion-reduce:transition-none',
+  listbox: 'min-h-0 flex-1 overflow-auto outline-0',
+  option:
+    'group/option flex cursor-default items-center gap-2 px-2 text-text outline-0 focused:bg-hover hovered:bg-hover disabled:bg-transparent disabled:text-text-disabled',
+  check:
+    'invisible shrink-0 text-accent group-data-selected/option:visible group-data-disabled/option:invisible',
+  'option-label':
+    'text-sm/5 font-normal group-data-selected/option:font-semibold group-data-disabled/option:text-text-disabled',
+};
+
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Tailwind CSS.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
  * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ *
+ * The popover is rendered inside the root, so color tokens set on the root
+ * (`className="[--color-field:...]"`) reach it too.
  */
 export function ComboBox({
   items,
@@ -44,31 +110,77 @@
   description,
   errorMessage,
   size = 'medium',
+  className,
+  classNames = {},
   ...props
 }: ComboBoxProps) {
+  const [container, setContainer] = useState<HTMLElement | null>(null);
+  const sz = sizes[size];
+  const styleOf = (part: keyof typeof base, extra = '') =>
+    twMerge(
+      base[part],
+      extra,
+      part === 'root' ? className : classNames[part as keyof typeof classNames],
+    );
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
+      className={styleOf('root')}
+      ref={setContainer}
+    >
+      <Label data-part="label" className={styleOf('label')}>
+        {label}
+      </Label>
+      <Group data-part="field" className={styleOf('field', sz.field)}>
+        <Input
+          data-part="input"
+          placeholder={placeholder}
+          className={styleOf('input')}
+        />
+        <Button data-part="button" className={styleOf('button', sz.button)}>
+          <ChevronIcon data-part="icon" className={styleOf('icon')} />
         </Button>
       </Group>
       {description && (
-        <Text slot="description" data-part="description">
+        <Text
+          slot="description"
+          data-part="description"
+          className={styleOf('description')}
+        >
           {description}
         </Text>
       )}
       {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
+        <FieldError data-part="error" className={styleOf('error')}>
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
+        UNSTABLE_portalContainer={container ?? undefined}
+        className={styleOf('popover', sz.popover)}
+      >
+        <ListBox data-part="listbox" className={styleOf('listbox')}>
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
+            <ListBoxItem
+              id={item.id}
+              textValue={item.name}
+              data-part="option"
+              className={styleOf('option', sz.option)}
+            >
+              <CheckIcon data-part="check" className={styleOf('check')} />
+              <span
+                data-part="option-label"
+                className={styleOf('option-label')}
+              >
+                {item.name}
+              </span>
             </ListBoxItem>
           )}
         </ListBox>
```
