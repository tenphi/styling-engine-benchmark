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
I styled the ComboBox in `src/ComboBox.tsx` to match `SPEC.md`. `pnpm build`, `pnpm typecheck` and `pnpm lint` all pass, and `pnpm screenshot` produced the page and open-list screenshots. I also measured the page in a browser: sizes, corner radii, padding, colors for each state, the 32px label offset in options, and the popover's position, width, shadow and flip to above the field all match the spec.

**How a user customizes the ComboBox**

You pass Tailwind classes. They are merged with the built-in classes using `tailwind-merge`, so a class you pass replaces the built-in class it conflicts with, including one under the same state prefix.

- **The root:** use `className`, for example `className="w-full"`.
- **Any other part:** use `classNames`, keyed by the part's `data-part` name: `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check`, `option-label`.
- **One state:** use the same state prefix the component uses:
  - `classNames={{ field: 'data-hovered:border-brand rounded-full' }}` changes only the hovered border.
  - `classNames={{ option: 'data-focused:bg-brand-soft' }}` changes only the focused option.
  - React Aria's other states use the `tailwindcss-react-aria-components` prefixes, such as `pressed:`, `disabled:` and `focus-within:`.
- **Color tokens for one ComboBox:** override the token's CSS variable with an arbitrary-property class, for example `className="[--color-accent:var(--color-brand)] [--color-focus:var(--color-brand-focus)]"`. The list is rendered outside the root, so to recolor it you also add the same classes to `classNames.popover`.
- **Size:** the `size` prop picks the `medium` or `small` sizes, which can also be overridden through `classNames`.

There are no on/off look props.

**Things to know**

- **Invalid border:** it is `invalid:not-disabled:border-danger`. This is so it wins over the hovered and focused borders but not the disabled one. To change it, use that full prefix; a plain `invalid:border-…` won't take effect. This is noted in the props' doc comment.
- **Hover and focus prefixes:** I used `data-hovered:` and `data-focused:` (attributes React Aria sets) instead of the plugin's `hovered:` and `focused:`. The project's linter reports the plugin's versions as unknown classes.
- **Field text styles:** `src/gallery.css` makes inputs inherit their font and color, and it overrides Tailwind's classes. So I also set the input's text size, weight and color on the field, and the input inherits the right values.
- **Behavior and markup:** behavior, props, `offset={4}`, `maxHeight={280}` and every `data-part` attribute are unchanged. The props `className` and `classNames` are new. `className` now takes a string instead of React Aria's function form.
- **Untouched files:** I didn't change any of the files you said not to.
```

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `src/ComboBox.tsx` (changed)

```tsx
  1  import { clsx } from 'clsx';
  2  import type { ClassValue } from 'clsx';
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
 16  import { twMerge } from 'tailwind-merge';
 17  
 18  import { CheckIcon, ChevronIcon } from './icons';
 19  
 20  export interface ComboBoxItem {
 21    id: string;
 22    name: string;
 23  }
 24  
 25  /** The parts of the ComboBox, by their `data-part` attribute, except the root. */
 26  export type ComboBoxPart =
 27    | 'label'
 28    | 'field'
 29    | 'input'
 30    | 'button'
 31    | 'icon'
 32    | 'description'
 33    | 'error'
 34    | 'popover'
 35    | 'listbox'
 36    | 'option'
 37    | 'check'
 38    | 'option-label';
 39  
 40  export interface ComboBoxProps extends Omit<
 41    AriaComboBoxProps<ComboBoxItem>,
 42    'children' | 'items' | 'className'
 43  > {
 44    items: ComboBoxItem[];
 45    label: string;
 46    placeholder?: string;
 47    description?: string;
 48    errorMessage?: string;
 49    size?: 'small' | 'medium';
 50    /**
 51     * Tailwind classes for the root. They are merged with the default classes
 52     * with `tailwind-merge`, so a class replaces the default class it conflicts
 53     * with, also within a state variant (`data-hovered:`, `disabled:`…).
 54     */
 55    className?: string;
 56    /**
 57     * Tailwind classes for each part, merged like `className`. The popover is
 58     * rendered in a portal, outside the root: to change a color token in the
 59     * list, set it on `popover` too. The field's invalid border is
 60     * `invalid:not-disabled:border-danger`, so that it beats the hovered and
 61     * focused borders but not the disabled one: override it with the same
 62     * variants.
 63     */
 64    classNames?: Partial<Record<ComboBoxPart, string>>;
 65  }
 66  
 67  function cn(...inputs: ClassValue[]) {
 68    return twMerge(clsx(inputs));
 69  }
 70  
 71  const motion = 'duration-150 ease-out motion-reduce:transition-none';
 72  
 73  /** The default classes of each part. */
 74  const styles = {
 75    root: 'group/combobox flex w-60 flex-col gap-1.5',
 76    label: cn(
 77      'text-xs/4 font-semibold text-text',
 78      'group-disabled/combobox:text-text-disabled',
 79    ),
 80    field: cn(
 81      'flex items-center gap-1 border border-solid border-border bg-field pr-1',
 82      // The input's text styles, also set here for inputs that inherit them.
 83      `
 84        text-sm/5 font-normal text-text
 85        disabled:text-text-disabled
 86      `,
 87      'outline-0 outline-offset-0 outline-transparent outline-solid',
 88      'transition-[border-color,outline-color]',
 89      motion,
 90      'data-hovered:border-border-strong',
 91      `
 92        focus-within:border-accent focus-within:outline-2
 93        focus-within:outline-focus
 94      `,
 95      // Invalid beats focused and hovered, disabled beats everything.
 96      'invalid:not-disabled:border-danger',
 97      'invalid:focus-within:outline-danger-focus',
 98      'disabled:border-border disabled:bg-field-disabled disabled:outline-0',
 99    ),
100    input: cn(
101      `
102        h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-sm/5 font-normal
103        text-text
104      `,
105      `
106        outline-none
107        placeholder:text-text-soft
108      `,
109      `
110        disabled:text-text-disabled
111        disabled:placeholder:text-text-disabled
112      `,
113    ),
114    button: cn(
115      `
116        flex shrink-0 cursor-default items-center justify-center border-0
117        bg-transparent p-0 outline-none
118      `,
119      'transition-[background-color]',
120      motion,
121      `
122        disabled:bg-transparent
123        data-hovered:bg-hover
124        pressed:bg-pressed
125      `,
126    ),
127    icon: cn(
128      'size-4 shrink-0 text-text-soft transition-[rotate]',
129      motion,
130      `
131        group-open/combobox:rotate-180
132        group-disabled/combobox:text-text-disabled
133      `,
134    ),
135    description: 'text-xs/4 font-normal text-text-soft',
136    error: 'text-xs/4 font-normal text-danger-text',
137    popover: cn(
138      `
139        flex w-(--trigger-width) flex-col overflow-hidden border border-solid
140        border-border bg-popover
141      `,
142      'shadow-[0_8px_24px_0_var(--color-shadow)]',
143      'transition-[opacity,translate]',
144      motion,
145      'entering:-translate-y-1 entering:opacity-0',
146      `
147        exiting:-translate-y-1 exiting:opacity-0 exiting:duration-100
148        exiting:ease-in
149      `,
150      `
151        placement-top:entering:translate-y-1
152        placement-top:exiting:translate-y-1
153      `,
154    ),
155    listbox: 'flex min-h-0 flex-col overflow-y-auto p-1 outline-none',
156    option: cn(
157      `
158        group/option flex cursor-default items-center gap-2 bg-transparent px-2
159        outline-none
160      `,
161      `
162        disabled:bg-transparent
163        data-focused:bg-hover
164        data-hovered:bg-hover
165      `,
166    ),
167    check: cn(
168      'invisible size-4 shrink-0 text-accent',
169      `
170        group-disabled/option:invisible
171        group-selected/option:visible
172      `,
173    ),
174    'option-label': cn(
175      'min-w-0 truncate text-sm/5 font-normal text-text',
176      `
177        group-disabled/option:text-text-disabled
178        group-selected/option:font-semibold
179      `,
180    ),
181  } satisfies Record<ComboBoxPart | 'root', string>;
182  
183  /** The classes that depend on the `size` prop. */
184  const sizes = {
185    medium: {
186      field: 'h-10 rounded-lg pl-3',
187      button: 'size-8 rounded-md',
188      popover: 'rounded-[10px]',
189      option: 'h-8 rounded-md',
190    },
191    small: {
192      field: 'h-8 rounded-md pl-2.5',
193      button: 'size-6 rounded-sm',
194      popover: 'rounded-lg',
195      option: 'h-7 rounded-sm',
196    },
197  } satisfies Record<string, Partial<Record<ComboBoxPart, string>>>;
198  
199  /**
200   * A ComboBox built on React Aria Components, styled with Tailwind CSS.
201   *
202   * Every part carries a `data-part` attribute, and the root and the popover a
203   * `data-size` attribute. Customize the root with `className` and the other
204   * parts with `classNames`.
205   */
206  export function ComboBox({
207    items,
208    label,
209    placeholder,
210    description,
211    errorMessage,
212    size = 'medium',
213    className,
214    classNames = {},
215    ...props
216  }: ComboBoxProps) {
217    const sized: Partial<Record<ComboBoxPart, string>> = sizes[size];
218    const part = (name: ComboBoxPart) =>
219      cn(styles[name], sized[name], classNames[name]);
220  
221    return (
222      <AriaComboBox
223        {...props}
224        items={items}
225        className={cn(styles.root, className)}
226        data-part="root"
227        data-size={size}
228      >
229        <Label className={part('label')} data-part="label">
230          {label}
231        </Label>
232        <Group className={part('field')} data-part="field">
233          <Input
234            className={part('input')}
235            data-part="input"
236            placeholder={placeholder}
237          />
238          <Button className={part('button')} data-part="button">
239            <ChevronIcon className={part('icon')} data-part="icon" />
240          </Button>
241        </Group>
242        {description && (
243          <Text
244            slot="description"
245            className={part('description')}
246            data-part="description"
247          >
248            {description}
249          </Text>
250        )}
251        {errorMessage && (
252          <FieldError className={part('error')} data-part="error">
253            {errorMessage}
254          </FieldError>
255        )}
256        <Popover
257          className={part('popover')}
258          data-part="popover"
259          data-size={size}
260          offset={4}
261          maxHeight={280}
262        >
263          <ListBox className={part('listbox')} data-part="listbox">
264            {(item: ComboBoxItem) => (
265              <ListBoxItem
266                id={item.id}
267                textValue={item.name}
268                className={part('option')}
269                data-part="option"
270              >
271                <CheckIcon className={part('check')} data-part="check" />
272                <span className={part('option-label')} data-part="option-label">
273                  {item.name}
274                </span>
275              </ListBoxItem>
276            )}
277          </ListBox>
278        </Popover>
279      </AriaComboBox>
280    );
281  }
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -1,3 +1,5 @@
+import { clsx } from 'clsx';
+import type { ClassValue } from 'clsx';
 import {
   Button,
   ComboBox as AriaComboBox,
@@ -11,6 +13,7 @@
   Text,
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
+import { twMerge } from 'tailwind-merge';
 
 import { CheckIcon, ChevronIcon } from './icons';
 
@@ -19,9 +22,24 @@
   name: string;
 }
 
+/** The parts of the ComboBox, by their `data-part` attribute, except the root. */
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
-  'children' | 'items'
+  'children' | 'items' | 'className'
 > {
   items: ComboBoxItem[];
   label: string;
@@ -29,13 +47,161 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /**
+   * Tailwind classes for the root. They are merged with the default classes
+   * with `tailwind-merge`, so a class replaces the default class it conflicts
+   * with, also within a state variant (`data-hovered:`, `disabled:`…).
+   */
+  className?: string;
+  /**
+   * Tailwind classes for each part, merged like `className`. The popover is
+   * rendered in a portal, outside the root: to change a color token in the
+   * list, set it on `popover` too. The field's invalid border is
+   * `invalid:not-disabled:border-danger`, so that it beats the hovered and
+   * focused borders but not the disabled one: override it with the same
+   * variants.
+   */
+  classNames?: Partial<Record<ComboBoxPart, string>>;
+}
+
+function cn(...inputs: ClassValue[]) {
+  return twMerge(clsx(inputs));
 }
 
+const motion = 'duration-150 ease-out motion-reduce:transition-none';
+
+/** The default classes of each part. */
+const styles = {
+  root: 'group/combobox flex w-60 flex-col gap-1.5',
+  label: cn(
+    'text-xs/4 font-semibold text-text',
+    'group-disabled/combobox:text-text-disabled',
+  ),
+  field: cn(
+    'flex items-center gap-1 border border-solid border-border bg-field pr-1',
+    // The input's text styles, also set here for inputs that inherit them.
+    `
+      text-sm/5 font-normal text-text
+      disabled:text-text-disabled
+    `,
+    'outline-0 outline-offset-0 outline-transparent outline-solid',
+    'transition-[border-color,outline-color]',
+    motion,
+    'data-hovered:border-border-strong',
+    `
+      focus-within:border-accent focus-within:outline-2
+      focus-within:outline-focus
+    `,
+    // Invalid beats focused and hovered, disabled beats everything.
+    'invalid:not-disabled:border-danger',
+    'invalid:focus-within:outline-danger-focus',
+    'disabled:border-border disabled:bg-field-disabled disabled:outline-0',
+  ),
+  input: cn(
+    `
+      h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-sm/5 font-normal
+      text-text
+    `,
+    `
+      outline-none
+      placeholder:text-text-soft
+    `,
+    `
+      disabled:text-text-disabled
+      disabled:placeholder:text-text-disabled
+    `,
+  ),
+  button: cn(
+    `
+      flex shrink-0 cursor-default items-center justify-center border-0
+      bg-transparent p-0 outline-none
+    `,
+    'transition-[background-color]',
+    motion,
+    `
+      disabled:bg-transparent
+      data-hovered:bg-hover
+      pressed:bg-pressed
+    `,
+  ),
+  icon: cn(
+    'size-4 shrink-0 text-text-soft transition-[rotate]',
+    motion,
+    `
+      group-open/combobox:rotate-180
+      group-disabled/combobox:text-text-disabled
+    `,
+  ),
+  description: 'text-xs/4 font-normal text-text-soft',
+  error: 'text-xs/4 font-normal text-danger-text',
+  popover: cn(
+    `
+      flex w-(--trigger-width) flex-col overflow-hidden border border-solid
+      border-border bg-popover
+    `,
+    'shadow-[0_8px_24px_0_var(--color-shadow)]',
+    'transition-[opacity,translate]',
+    motion,
+    'entering:-translate-y-1 entering:opacity-0',
+    `
+      exiting:-translate-y-1 exiting:opacity-0 exiting:duration-100
+      exiting:ease-in
+    `,
+    `
+      placement-top:entering:translate-y-1
+      placement-top:exiting:translate-y-1
+    `,
+  ),
+  listbox: 'flex min-h-0 flex-col overflow-y-auto p-1 outline-none',
+  option: cn(
+    `
+      group/option flex cursor-default items-center gap-2 bg-transparent px-2
+      outline-none
+    `,
+    `
+      disabled:bg-transparent
+      data-focused:bg-hover
+      data-hovered:bg-hover
+    `,
+  ),
+  check: cn(
+    'invisible size-4 shrink-0 text-accent',
+    `
+      group-disabled/option:invisible
+      group-selected/option:visible
+    `,
+  ),
+  'option-label': cn(
+    'min-w-0 truncate text-sm/5 font-normal text-text',
+    `
+      group-disabled/option:text-text-disabled
+      group-selected/option:font-semibold
+    `,
+  ),
+} satisfies Record<ComboBoxPart | 'root', string>;
+
+/** The classes that depend on the `size` prop. */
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
+} satisfies Record<string, Partial<Record<ComboBoxPart, string>>>;
+
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Tailwind CSS.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * `data-size` attribute. Customize the root with `className` and the other
+ * parts with `classNames`.
  */
 export function ComboBox({
   items,
@@ -44,31 +210,68 @@
   description,
   errorMessage,
   size = 'medium',
+  className,
+  classNames = {},
   ...props
 }: ComboBoxProps) {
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
+      items={items}
+      className={cn(styles.root, className)}
+      data-part="root"
+      data-size={size}
+    >
+      <Label className={part('label')} data-part="label">
+        {label}
+      </Label>
+      <Group className={part('field')} data-part="field">
+        <Input
+          className={part('input')}
+          data-part="input"
+          placeholder={placeholder}
+        />
+        <Button className={part('button')} data-part="button">
+          <ChevronIcon className={part('icon')} data-part="icon" />
         </Button>
       </Group>
       {description && (
-        <Text slot="description" data-part="description">
+        <Text
+          slot="description"
+          className={part('description')}
+          data-part="description"
+        >
           {description}
         </Text>
       )}
       {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
+        <FieldError className={part('error')} data-part="error">
+          {errorMessage}
+        </FieldError>
       )}
-      <Popover data-part="popover" data-size={size} offset={4} maxHeight={280}>
-        <ListBox data-part="listbox">
+      <Popover
+        className={part('popover')}
+        data-part="popover"
+        data-size={size}
+        offset={4}
+        maxHeight={280}
+      >
+        <ListBox className={part('listbox')} data-part="listbox">
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
+            <ListBoxItem
+              id={item.id}
+              textValue={item.name}
+              className={part('option')}
+              data-part="option"
+            >
+              <CheckIcon className={part('check')} data-part="check" />
+              <span className={part('option-label')} data-part="option-label">
+                {item.name}
+              </span>
             </ListBoxItem>
           )}
         </ListBox>
```
