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
The ComboBox in `src/ComboBox.tsx` is now styled to match `SPEC.md`. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` ran. I also measured the page in a browser:
- **Matches the spec:** both sizes, every field state and every combination of states, the popover's position and opening above the field, the option layout, and the selected and disabled options.
- **Not measured:** the opening and closing animations and reduced motion. I only checked those in the generated CSS.

**How a user customizes it** (all without editing `ComboBox.tsx`):

- **Root:** pass Tailwind classes in the existing `className` prop.
- **Every other part:** pass classes in a new `classNames` prop, keyed by the part's `data-part` name, e.g. `classNames={{ field: '…', popover: '…', 'option-label': '…' }}`. Your classes are merged over the defaults with `tailwind-merge`, so a class replaces the default for the same utility and the same variant: `h-12` replaces `h-10`, and `hover:border-brand` replaces `hover:border-border-strong`.
- **One state:** use the same variant the default uses:
  - Field states: `hover:`, `has-focus:` (the input has focus), `has-data-invalid:`, `data-disabled:`. They're unusual, but Tailwind sorts them in the spec's order of strength (hovered, then focused, then invalid, then disabled). So each state is one class, the stronger state still wins, and the variants you'd expect (`focus-within:`, `invalid:`) would sort the other way round.
  - Button: `hover:` and `pressed:`.
  - Option: `hover:`, `focus:`, `disabled:`.
  - Parts inside an option: `group-selected/option:` and `group-disabled/option:`.
  - Parts that follow the whole ComboBox: `group-disabled/combobox:` and `group-open/combobox:`.
- **Color tokens for one ComboBox:** set them on the root, e.g. `className="[--color-accent:var(--color-brand)] [--color-focus:var(--color-brand-focus)]"`. This also reaches the list, because the popover now renders inside the root element instead of at the end of the page. I checked that an accent set on the root colors the checkmark in the open list.

**Things to know:**
- **Input text:** its font and color are set on the field, and the input inherits them. The page's `gallery.css` resets `input { font: inherit; color: inherit }` outside Tailwind's layers, and that would override classes put on the input. So to change the input text, put the classes on `field`. The placeholder color is still on `input`.
- **Chevron color:** it is set on the icon rather than the button, for the same reason.
- **Disabled option's checkmark:** it is hidden with `opacity-0`, because a selected option's `visible` class would otherwise win.
- **Pressed button while open:** React Aria marks the button as pressed while the list is open. So in that state it shows the `pressed` fill, as in the screenshot.
```

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `src/ComboBox.tsx` (changed)

```tsx
  1  import { useState } from 'react';
  2  import {
  3    Button,
  4    ComboBox as AriaComboBox,
  5    composeRenderProps,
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
 16  import { clsx } from 'clsx';
 17  import type { ClassValue } from 'clsx';
 18  import { twMerge } from 'tailwind-merge';
 19  
 20  import { CheckIcon, ChevronIcon } from './icons';
 21  
 22  export interface ComboBoxItem {
 23    id: string;
 24    name: string;
 25  }
 26  
 27  /** The parts of the ComboBox below the root, named by their `data-part`. */
 28  export type ComboBoxPart =
 29    | 'label'
 30    | 'field'
 31    | 'input'
 32    | 'button'
 33    | 'icon'
 34    | 'description'
 35    | 'error'
 36    | 'popover'
 37    | 'listbox'
 38    | 'option'
 39    | 'check'
 40    | 'option-label';
 41  
 42  export interface ComboBoxProps extends Omit<
 43    AriaComboBoxProps<ComboBoxItem>,
 44    'children' | 'items'
 45  > {
 46    items: ComboBoxItem[];
 47    label: string;
 48    placeholder?: string;
 49    description?: string;
 50    errorMessage?: string;
 51    size?: 'small' | 'medium';
 52    /**
 53     * Tailwind classes for each part, merged over the default classes with
 54     * `tailwind-merge`: a class replaces the default class of the same
 55     * utility and variant (for example `hover:border-brand` replaces
 56     * `hover:border-border-strong`). The root takes `className`.
 57     */
 58    classNames?: Partial<Record<ComboBoxPart, string>>;
 59  }
 60  
 61  function cn(...classes: ClassValue[]) {
 62    return twMerge(clsx(classes));
 63  }
 64  
 65  /*
 66   * The default classes of each part. The root is the Tailwind group
 67   * `group/combobox` and each option the group `group/option`, so that the
 68   * parts inside them can be styled by their state.
 69   *
 70   * The field's states use variants that Tailwind sorts in the spec's order
 71   * of strength, so each state is one class and the stronger state wins:
 72   * `hover:` < `has-focus:` (the input has focus) < `has-data-invalid:` <
 73   * `data-disabled:`.
 74   *
 75   * The input's font and color are set on the field and inherited: the page
 76   * may reset `input { font: inherit; color: inherit }` outside any layer,
 77   * which would beat utilities set on the input itself. The chevron's color is
 78   * set on the icon for the same reason.
 79   */
 80  const styles = {
 81    root: 'group/combobox flex w-60 flex-col gap-1.5',
 82    label: `
 83      text-xs/4 font-semibold text-text
 84      group-disabled/combobox:text-text-disabled
 85    `,
 86    field: `
 87      flex items-center gap-1 border border-solid border-border bg-field pr-1
 88      text-sm/5 font-normal text-text
 89      outline-2 outline-offset-0 outline-transparent
 90      transition-[border-color,outline-color] duration-150 ease-out
 91      hover:border-border-strong
 92      has-focus:border-accent has-focus:outline-focus
 93      has-data-invalid:border-danger
 94      has-data-invalid:has-focus:outline-danger-focus
 95      data-disabled:border-border data-disabled:bg-field-disabled
 96      data-disabled:text-text-disabled data-disabled:outline-transparent
 97      motion-reduce:transition-none
 98    `,
 99    input: `
100      h-full min-w-0 flex-1 border-0 bg-transparent p-0 outline-none
101      placeholder:text-text-soft
102      disabled:placeholder:text-text-disabled
103    `,
104    button: `
105      flex shrink-0 items-center justify-center border-0 bg-transparent p-0
106      outline-none transition-[background-color] duration-150 ease-out
107      hover:bg-hover
108      pressed:bg-pressed
109      disabled:bg-transparent
110      motion-reduce:transition-none
111    `,
112    icon: `
113      shrink-0 text-text-soft transition-[rotate] duration-150 ease-out
114      group-open/combobox:rotate-180
115      group-disabled/combobox:text-text-disabled
116      motion-reduce:transition-none
117    `,
118    description: 'text-xs/4 font-normal text-text-soft',
119    error: 'text-xs/4 font-normal text-danger-text',
120    popover: `
121      flex w-(--trigger-width) flex-col overflow-hidden border border-solid
122      border-border bg-popover shadow-[0_8px_24px_0] shadow-shadow
123      transition-[opacity,translate] duration-150 ease-out
124      entering:-translate-y-1 entering:opacity-0
125      exiting:-translate-y-1 exiting:opacity-0 exiting:duration-100 exiting:ease-in
126      placement-top:entering:translate-y-1 placement-top:exiting:translate-y-1
127      motion-reduce:transition-none
128    `,
129    listbox: 'flex min-h-0 flex-1 flex-col overflow-auto p-1 outline-none',
130    option: `
131      group/option flex shrink-0 cursor-default items-center gap-2 bg-transparent
132      px-2 text-text outline-none
133      hover:bg-hover
134      focus:bg-hover
135      disabled:bg-transparent
136    `,
137    check: `
138      invisible shrink-0 text-accent
139      group-selected/option:visible
140      group-disabled/option:opacity-0
141    `,
142    'option-label': `
143      min-w-0 truncate text-sm/5 font-normal text-text
144      group-selected/option:font-semibold
145      group-disabled/option:text-text-disabled
146    `,
147  };
148  
149  /** The classes that change with the `size` prop. */
150  const sizes = {
151    medium: {
152      field: 'h-10 rounded-lg pl-3',
153      button: 'size-8 rounded-md',
154      popover: 'rounded-[10px]',
155      option: 'h-8 rounded-md',
156    },
157    small: {
158      field: 'h-8 rounded-md pl-2.5',
159      button: 'size-6 rounded-sm',
160      popover: 'rounded-lg',
161      option: 'h-7 rounded-sm',
162    },
163  };
164  
165  /**
166   * A ComboBox built on React Aria Components, styled with Tailwind CSS.
167   *
168   * Every part carries a `data-part` attribute, and the root and the popover a
169   * `data-size` attribute. Style the root with `className` and the other parts
170   * with `classNames`. The popover renders inside the root, so the color tokens
171   * set on the root (for example `[--color-accent:var(--color-brand)]`) apply
172   * to every part, the list included.
173   */
174  export function ComboBox({
175    items,
176    label,
177    placeholder,
178    description,
179    errorMessage,
180    size = 'medium',
181    className,
182    classNames = {},
183    ...props
184  }: ComboBoxProps) {
185    const [root, setRoot] = useState<HTMLDivElement | null>(null);
186    const sized: Partial<Record<ComboBoxPart, string>> = sizes[size];
187    const part = (name: ComboBoxPart) =>
188      cn(styles[name], sized[name], classNames[name]);
189  
190    return (
191      <AriaComboBox
192        {...props}
193        ref={setRoot}
194        items={items}
195        data-part="root"
196        data-size={size}
197        className={composeRenderProps(className, (className) =>
198          cn(styles.root, className),
199        )}
200      >
201        <Label data-part="label" className={part('label')}>
202          {label}
203        </Label>
204        <Group data-part="field" className={part('field')}>
205          <Input
206            data-part="input"
207            placeholder={placeholder}
208            className={part('input')}
209          />
210          <Button data-part="button" className={part('button')}>
211            <ChevronIcon data-part="icon" className={part('icon')} />
212          </Button>
213        </Group>
214        {description && (
215          <Text
216            slot="description"
217            data-part="description"
218            className={part('description')}
219          >
220            {description}
221          </Text>
222        )}
223        {errorMessage && (
224          <FieldError data-part="error" className={part('error')}>
225            {errorMessage}
226          </FieldError>
227        )}
228        <Popover
229          data-part="popover"
230          data-size={size}
231          offset={4}
232          maxHeight={280}
233          UNSTABLE_portalContainer={root ?? undefined}
234          className={part('popover')}
235        >
236          <ListBox data-part="listbox" className={part('listbox')}>
237            {(item: ComboBoxItem) => (
238              <ListBoxItem
239                id={item.id}
240                textValue={item.name}
241                data-part="option"
242                className={part('option')}
243              >
244                <CheckIcon data-part="check" className={part('check')} />
245                <span data-part="option-label" className={part('option-label')}>
246                  {item.name}
247                </span>
248              </ListBoxItem>
249            )}
250          </ListBox>
251        </Popover>
252      </AriaComboBox>
253    );
254  }
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -1,6 +1,8 @@
+import { useState } from 'react';
 import {
   Button,
   ComboBox as AriaComboBox,
+  composeRenderProps,
   FieldError,
   Group,
   Input,
@@ -11,6 +13,9 @@
   Text,
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
+import { clsx } from 'clsx';
+import type { ClassValue } from 'clsx';
+import { twMerge } from 'tailwind-merge';
 
 import { CheckIcon, ChevronIcon } from './icons';
 
@@ -19,6 +24,21 @@
   name: string;
 }
 
+/** The parts of the ComboBox below the root, named by their `data-part`. */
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
+  | 'option-label';
+
 export interface ComboBoxProps extends Omit<
   AriaComboBoxProps<ComboBoxItem>,
   'children' | 'items'
@@ -29,13 +49,127 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /**
+   * Tailwind classes for each part, merged over the default classes with
+   * `tailwind-merge`: a class replaces the default class of the same
+   * utility and variant (for example `hover:border-brand` replaces
+   * `hover:border-border-strong`). The root takes `className`.
+   */
+  classNames?: Partial<Record<ComboBoxPart, string>>;
+}
+
+function cn(...classes: ClassValue[]) {
+  return twMerge(clsx(classes));
 }
 
+/*
+ * The default classes of each part. The root is the Tailwind group
+ * `group/combobox` and each option the group `group/option`, so that the
+ * parts inside them can be styled by their state.
+ *
+ * The field's states use variants that Tailwind sorts in the spec's order
+ * of strength, so each state is one class and the stronger state wins:
+ * `hover:` < `has-focus:` (the input has focus) < `has-data-invalid:` <
+ * `data-disabled:`.
+ *
+ * The input's font and color are set on the field and inherited: the page
+ * may reset `input { font: inherit; color: inherit }` outside any layer,
+ * which would beat utilities set on the input itself. The chevron's color is
+ * set on the icon for the same reason.
+ */
+const styles = {
+  root: 'group/combobox flex w-60 flex-col gap-1.5',
+  label: `
+    text-xs/4 font-semibold text-text
+    group-disabled/combobox:text-text-disabled
+  `,
+  field: `
+    flex items-center gap-1 border border-solid border-border bg-field pr-1
+    text-sm/5 font-normal text-text
+    outline-2 outline-offset-0 outline-transparent
+    transition-[border-color,outline-color] duration-150 ease-out
+    hover:border-border-strong
+    has-focus:border-accent has-focus:outline-focus
+    has-data-invalid:border-danger
+    has-data-invalid:has-focus:outline-danger-focus
+    data-disabled:border-border data-disabled:bg-field-disabled
+    data-disabled:text-text-disabled data-disabled:outline-transparent
+    motion-reduce:transition-none
+  `,
+  input: `
+    h-full min-w-0 flex-1 border-0 bg-transparent p-0 outline-none
+    placeholder:text-text-soft
+    disabled:placeholder:text-text-disabled
+  `,
+  button: `
+    flex shrink-0 items-center justify-center border-0 bg-transparent p-0
+    outline-none transition-[background-color] duration-150 ease-out
+    hover:bg-hover
+    pressed:bg-pressed
+    disabled:bg-transparent
+    motion-reduce:transition-none
+  `,
+  icon: `
+    shrink-0 text-text-soft transition-[rotate] duration-150 ease-out
+    group-open/combobox:rotate-180
+    group-disabled/combobox:text-text-disabled
+    motion-reduce:transition-none
+  `,
+  description: 'text-xs/4 font-normal text-text-soft',
+  error: 'text-xs/4 font-normal text-danger-text',
+  popover: `
+    flex w-(--trigger-width) flex-col overflow-hidden border border-solid
+    border-border bg-popover shadow-[0_8px_24px_0] shadow-shadow
+    transition-[opacity,translate] duration-150 ease-out
+    entering:-translate-y-1 entering:opacity-0
+    exiting:-translate-y-1 exiting:opacity-0 exiting:duration-100 exiting:ease-in
+    placement-top:entering:translate-y-1 placement-top:exiting:translate-y-1
+    motion-reduce:transition-none
+  `,
+  listbox: 'flex min-h-0 flex-1 flex-col overflow-auto p-1 outline-none',
+  option: `
+    group/option flex shrink-0 cursor-default items-center gap-2 bg-transparent
+    px-2 text-text outline-none
+    hover:bg-hover
+    focus:bg-hover
+    disabled:bg-transparent
+  `,
+  check: `
+    invisible shrink-0 text-accent
+    group-selected/option:visible
+    group-disabled/option:opacity-0
+  `,
+  'option-label': `
+    min-w-0 truncate text-sm/5 font-normal text-text
+    group-selected/option:font-semibold
+    group-disabled/option:text-text-disabled
+  `,
+};
+
+/** The classes that change with the `size` prop. */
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
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Tailwind CSS.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * `data-size` attribute. Style the root with `className` and the other parts
+ * with `classNames`. The popover renders inside the root, so the color tokens
+ * set on the root (for example `[--color-accent:var(--color-brand)]`) apply
+ * to every part, the list included.
  */
 export function ComboBox({
   items,
@@ -44,31 +178,73 @@
   description,
   errorMessage,
   size = 'medium',
+  className,
+  classNames = {},
   ...props
 }: ComboBoxProps) {
+  const [root, setRoot] = useState<HTMLDivElement | null>(null);
+  const sized: Partial<Record<ComboBoxPart, string>> = sizes[size];
+  const part = (name: ComboBoxPart) =>
+    cn(styles[name], sized[name], classNames[name]);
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
+      className={composeRenderProps(className, (className) =>
+        cn(styles.root, className),
+      )}
+    >
+      <Label data-part="label" className={part('label')}>
+        {label}
+      </Label>
+      <Group data-part="field" className={part('field')}>
+        <Input
+          data-part="input"
+          placeholder={placeholder}
+          className={part('input')}
+        />
+        <Button data-part="button" className={part('button')}>
+          <ChevronIcon data-part="icon" className={part('icon')} />
         </Button>
       </Group>
       {description && (
-        <Text slot="description" data-part="description">
+        <Text
+          slot="description"
+          data-part="description"
+          className={part('description')}
+        >
           {description}
         </Text>
       )}
       {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
+        <FieldError data-part="error" className={part('error')}>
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
+        className={part('popover')}
+      >
+        <ListBox data-part="listbox" className={part('listbox')}>
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
+            <ListBoxItem
+              id={item.id}
+              textValue={item.name}
+              data-part="option"
+              className={part('option')}
+            >
+              <CheckIcon data-part="check" className={part('check')} />
+              <span data-part="option-label" className={part('option-label')}>
+                {item.name}
+              </span>
             </ListBoxItem>
           )}
         </ListBox>
```
