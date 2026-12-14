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

````md
I styled the ComboBox in `src/ComboBox.tsx` to match `SPEC.md`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass. I also ran a Playwright script against the built page that measured sizes, colors and state combinations, and they match the spec. That includes the hovered invalid, focused invalid, hovered disabled and disabled invalid fields, both sizes, disabled and selected options, the list opening above the field near the bottom of the page, and the list scrolling at 280px. I didn't check the reduced-motion case in the browser; it's covered by `motion-reduce:` classes.

## How a user customizes the ComboBox

Every part has a set of default Tailwind classes. Whatever classes the user passes are merged over them with `tailwind-merge`, so a user class replaces the default class it conflicts with.

- **Root:** use the usual `className` prop. It also accepts React Aria's function form.
- **Parts:** use a new `classNames` prop with one key per `data-part` in the spec's table: `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check`, `option-label`.
- **One state:** use the same variant the component uses, and it replaces the default for that state:
  - Field: `hover:`, `focus-within:`, `invalid:`, `disabled:`
  - Button: `hover:`, `pressed:`
  - Option: `hover:`, `focused:`, `disabled:`
  - Check and option label: `group-selected/option:`, `group-disabled/option:`
  - Label and icon: `group-disabled/combobox:`, and `group-open/combobox:` for the icon's turn
  - Popover: `entering:`, `exiting:`, `placement-top:`
- **Size:** classes that differ by size are added from the `size` prop, so a user class like `h-12` on `field` wins in both sizes.
- **Color tokens for one ComboBox:** set the token's variable with an arbitrary property, such as `className="[--color-accent:var(--color-brand)] [--color-focus:var(--color-brand-focus)]"`. The popover is rendered outside the root (React Aria portals it), so it doesn't inherit these. Put the same classes in `classNames.popover` to recolor the list too.

```tsx
<ComboBox
  className="w-full [--color-accent:var(--color-brand)]"
  classNames={{
    field: 'rounded-full hover:border-brand',
    popover: '[--color-accent:var(--color-brand)]',
    option: 'focused:bg-brand-soft',
  }}
  {...props}
/>
```

## Two things that behave differently

- **Invalid and disabled field styles are `!important`.** With the React Aria variants plugin, Tailwind outputs `invalid:` before `hover:` and `focus-within:`, so the hover and focus borders would otherwise beat the invalid one. Because of this, overriding those two states needs the `!` too, for example `invalid:border-brand!`. The disabled option's hidden checkmark works the same way.
- **The input's font and color are set on the field.** `gallery.css` sets `font` and `color` on every `input` and `button` outside any cascade layer, and that beats Tailwind's classes. So the input's text styles are set on the field, which the input inherits, and the chevron's color is set on the icon. In this gallery, a user who wants to change the input's text color or font should do it on `field`.
````

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `src/ComboBox.tsx` (changed)

```tsx
  1  import {
  2    Button,
  3    ComboBox as AriaComboBox,
  4    composeRenderProps,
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
 24  /** The parts of the ComboBox that take classes, named by their `data-part`. */
 25  export type ComboBoxPart =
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
 41    'children' | 'items'
 42  > {
 43    items: ComboBoxItem[];
 44    label: string;
 45    placeholder?: string;
 46    description?: string;
 47    errorMessage?: string;
 48    size?: 'small' | 'medium';
 49    /**
 50     * Tailwind classes for each part, merged over the default classes with
 51     * `tailwind-merge`: a class wins over the default class it conflicts with,
 52     * including the same variant (for example `hover:border-brand` on `field`
 53     * replaces the default `hover:` border). `className` styles the root.
 54     */
 55    classNames?: Partial<Record<ComboBoxPart, string>>;
 56  }
 57  
 58  type Size = NonNullable<ComboBoxProps['size']>;
 59  
 60  const transition = 'duration-150 ease-[ease-out] motion-reduce:transition-none';
 61  
 62  /** The default classes of each part. */
 63  const styles = {
 64    root: 'group/combobox flex w-60 flex-col gap-1.5',
 65    label: `
 66      text-xs/4 font-semibold text-text
 67      group-disabled/combobox:text-text-disabled
 68    `,
 69    field: `
 70      flex items-center gap-1 border border-solid border-border bg-field pr-1
 71      text-sm/5 font-normal text-text
 72      outline-0 outline-offset-0 outline-transparent outline-solid
 73      transition-[border-color,outline-color]
 74      ${transition}
 75      hover:border-border-strong
 76      focus-within:border-accent focus-within:outline-2
 77      focus-within:outline-focus
 78      invalid:border-danger! invalid:outline-danger-focus!
 79      disabled:border-border! disabled:bg-field-disabled
 80      disabled:text-text-disabled
 81    `,
 82    input: `
 83      h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-sm/5 font-normal
 84      text-text outline-none
 85      placeholder:text-text-soft
 86      disabled:text-text-disabled disabled:placeholder:text-text-disabled
 87    `,
 88    button: `
 89      flex shrink-0 items-center justify-center border-0 bg-transparent p-0
 90      outline-none transition-[background-color]
 91      ${transition}
 92      hover:bg-hover
 93      pressed:bg-pressed
 94      disabled:bg-transparent
 95    `,
 96    icon: `
 97      shrink-0 text-text-soft transition-[rotate]
 98      ${transition}
 99      group-open/combobox:rotate-180
100      group-disabled/combobox:text-text-disabled
101    `,
102    description: 'text-xs/4 font-normal text-text-soft',
103    error: 'text-xs/4 font-normal text-danger-text',
104    popover: `
105      flex w-(--trigger-width) flex-col border border-solid border-border
106      bg-popover p-1 shadow-[0_8px_24px_0_var(--color-shadow)] outline-none
107      transition-[opacity,translate]
108      ${transition}
109      entering:-translate-y-1 entering:opacity-0
110      exiting:-translate-y-1 exiting:opacity-0 exiting:duration-100
111      exiting:ease-[ease-in]
112      placement-top:entering:translate-y-1
113      placement-top:exiting:translate-y-1
114    `,
115    listbox: 'min-h-0 flex-1 overflow-y-auto outline-none',
116    option: `
117      group/option flex cursor-default items-center gap-2 bg-transparent px-2
118      outline-none
119      hover:bg-hover
120      focused:bg-hover
121      disabled:bg-transparent
122    `,
123    check: `
124      invisible shrink-0 text-accent
125      group-selected/option:visible
126      group-disabled/option:invisible!
127    `,
128    'option-label': `
129      min-w-0 truncate text-sm/5 font-normal text-text
130      group-selected/option:font-semibold
131      group-disabled/option:text-text-disabled
132    `,
133  } satisfies Record<ComboBoxPart | 'root', string>;
134  
135  /** The default classes that depend on the `size` prop. */
136  const sizeStyles: Record<
137    Size,
138    Partial<Record<ComboBoxPart | 'root', string>>
139  > = {
140    medium: {
141      field: 'h-10 rounded-lg pl-3',
142      button: 'size-8 rounded-md',
143      popover: 'rounded-[10px]',
144      option: 'h-8 rounded-md',
145    },
146    small: {
147      field: 'h-8 rounded-md pl-2.5',
148      button: 'size-6 rounded-sm',
149      popover: 'rounded-lg',
150      option: 'h-7 rounded-sm',
151    },
152  };
153  
154  /**
155   * A ComboBox built on React Aria Components, styled with Tailwind CSS.
156   *
157   * Every part carries a `data-part` attribute, and the root and the popover a
158   * `data-size` attribute. Customize the root with `className` and the parts
159   * with `classNames`; override color tokens with arbitrary properties such as
160   * `[--color-accent:var(--color-brand)]`.
161   */
162  export function ComboBox({
163    items,
164    label,
165    placeholder,
166    description,
167    errorMessage,
168    size = 'medium',
169    className,
170    classNames = {},
171    ...props
172  }: ComboBoxProps) {
173    const classesFor = (part: ComboBoxPart) =>
174      twMerge(styles[part], sizeStyles[size][part], classNames[part]);
175  
176    return (
177      <AriaComboBox
178        {...props}
179        items={items}
180        data-part="root"
181        data-size={size}
182        className={composeRenderProps(className, (custom) =>
183          twMerge(styles.root, sizeStyles[size].root, custom),
184        )}
185      >
186        <Label data-part="label" className={classesFor('label')}>
187          {label}
188        </Label>
189        <Group data-part="field" className={classesFor('field')}>
190          <Input
191            data-part="input"
192            placeholder={placeholder}
193            className={classesFor('input')}
194          />
195          <Button data-part="button" className={classesFor('button')}>
196            <ChevronIcon data-part="icon" className={classesFor('icon')} />
197          </Button>
198        </Group>
199        {description && (
200          <Text
201            slot="description"
202            data-part="description"
203            className={classesFor('description')}
204          >
205            {description}
206          </Text>
207        )}
208        {errorMessage && (
209          <FieldError data-part="error" className={classesFor('error')}>
210            {errorMessage}
211          </FieldError>
212        )}
213        <Popover
214          data-part="popover"
215          data-size={size}
216          offset={4}
217          maxHeight={280}
218          className={classesFor('popover')}
219        >
220          <ListBox data-part="listbox" className={classesFor('listbox')}>
221            {(item: ComboBoxItem) => (
222              <ListBoxItem
223                id={item.id}
224                textValue={item.name}
225                data-part="option"
226                className={classesFor('option')}
227              >
228                <CheckIcon data-part="check" className={classesFor('check')} />
229                <span
230                  data-part="option-label"
231                  className={classesFor('option-label')}
232                >
233                  {item.name}
234                </span>
235              </ListBoxItem>
236            )}
237          </ListBox>
238        </Popover>
239      </AriaComboBox>
240    );
241  }
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -1,6 +1,7 @@
 import {
   Button,
   ComboBox as AriaComboBox,
+  composeRenderProps,
   FieldError,
   Group,
   Input,
@@ -11,6 +12,7 @@
   Text,
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
+import { twMerge } from 'tailwind-merge';
 
 import { CheckIcon, ChevronIcon } from './icons';
 
@@ -19,6 +21,21 @@
   name: string;
 }
 
+/** The parts of the ComboBox that take classes, named by their `data-part`. */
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
@@ -29,13 +46,118 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /**
+   * Tailwind classes for each part, merged over the default classes with
+   * `tailwind-merge`: a class wins over the default class it conflicts with,
+   * including the same variant (for example `hover:border-brand` on `field`
+   * replaces the default `hover:` border). `className` styles the root.
+   */
+  classNames?: Partial<Record<ComboBoxPart, string>>;
 }
 
+type Size = NonNullable<ComboBoxProps['size']>;
+
+const transition = 'duration-150 ease-[ease-out] motion-reduce:transition-none';
+
+/** The default classes of each part. */
+const styles = {
+  root: 'group/combobox flex w-60 flex-col gap-1.5',
+  label: `
+    text-xs/4 font-semibold text-text
+    group-disabled/combobox:text-text-disabled
+  `,
+  field: `
+    flex items-center gap-1 border border-solid border-border bg-field pr-1
+    text-sm/5 font-normal text-text
+    outline-0 outline-offset-0 outline-transparent outline-solid
+    transition-[border-color,outline-color]
+    ${transition}
+    hover:border-border-strong
+    focus-within:border-accent focus-within:outline-2
+    focus-within:outline-focus
+    invalid:border-danger! invalid:outline-danger-focus!
+    disabled:border-border! disabled:bg-field-disabled
+    disabled:text-text-disabled
+  `,
+  input: `
+    h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-sm/5 font-normal
+    text-text outline-none
+    placeholder:text-text-soft
+    disabled:text-text-disabled disabled:placeholder:text-text-disabled
+  `,
+  button: `
+    flex shrink-0 items-center justify-center border-0 bg-transparent p-0
+    outline-none transition-[background-color]
+    ${transition}
+    hover:bg-hover
+    pressed:bg-pressed
+    disabled:bg-transparent
+  `,
+  icon: `
+    shrink-0 text-text-soft transition-[rotate]
+    ${transition}
+    group-open/combobox:rotate-180
+    group-disabled/combobox:text-text-disabled
+  `,
+  description: 'text-xs/4 font-normal text-text-soft',
+  error: 'text-xs/4 font-normal text-danger-text',
+  popover: `
+    flex w-(--trigger-width) flex-col border border-solid border-border
+    bg-popover p-1 shadow-[0_8px_24px_0_var(--color-shadow)] outline-none
+    transition-[opacity,translate]
+    ${transition}
+    entering:-translate-y-1 entering:opacity-0
+    exiting:-translate-y-1 exiting:opacity-0 exiting:duration-100
+    exiting:ease-[ease-in]
+    placement-top:entering:translate-y-1
+    placement-top:exiting:translate-y-1
+  `,
+  listbox: 'min-h-0 flex-1 overflow-y-auto outline-none',
+  option: `
+    group/option flex cursor-default items-center gap-2 bg-transparent px-2
+    outline-none
+    hover:bg-hover
+    focused:bg-hover
+    disabled:bg-transparent
+  `,
+  check: `
+    invisible shrink-0 text-accent
+    group-selected/option:visible
+    group-disabled/option:invisible!
+  `,
+  'option-label': `
+    min-w-0 truncate text-sm/5 font-normal text-text
+    group-selected/option:font-semibold
+    group-disabled/option:text-text-disabled
+  `,
+} satisfies Record<ComboBoxPart | 'root', string>;
+
+/** The default classes that depend on the `size` prop. */
+const sizeStyles: Record<
+  Size,
+  Partial<Record<ComboBoxPart | 'root', string>>
+> = {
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
+ * `data-size` attribute. Customize the root with `className` and the parts
+ * with `classNames`; override color tokens with arbitrary properties such as
+ * `[--color-accent:var(--color-brand)]`.
  */
 export function ComboBox({
   items,
@@ -44,31 +166,72 @@
   description,
   errorMessage,
   size = 'medium',
+  className,
+  classNames = {},
   ...props
 }: ComboBoxProps) {
+  const classesFor = (part: ComboBoxPart) =>
+    twMerge(styles[part], sizeStyles[size][part], classNames[part]);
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
+      className={composeRenderProps(className, (custom) =>
+        twMerge(styles.root, sizeStyles[size].root, custom),
+      )}
+    >
+      <Label data-part="label" className={classesFor('label')}>
+        {label}
+      </Label>
+      <Group data-part="field" className={classesFor('field')}>
+        <Input
+          data-part="input"
+          placeholder={placeholder}
+          className={classesFor('input')}
+        />
+        <Button data-part="button" className={classesFor('button')}>
+          <ChevronIcon data-part="icon" className={classesFor('icon')} />
         </Button>
       </Group>
       {description && (
-        <Text slot="description" data-part="description">
+        <Text
+          slot="description"
+          data-part="description"
+          className={classesFor('description')}
+        >
           {description}
         </Text>
       )}
       {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
+        <FieldError data-part="error" className={classesFor('error')}>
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
+        className={classesFor('popover')}
+      >
+        <ListBox data-part="listbox" className={classesFor('listbox')}>
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
+            <ListBoxItem
+              id={item.id}
+              textValue={item.name}
+              data-part="option"
+              className={classesFor('option')}
+            >
+              <CheckIcon data-part="check" className={classesFor('check')} />
+              <span
+                data-part="option-label"
+                className={classesFor('option-label')}
+              >
+                {item.name}
+              </span>
             </ListBoxItem>
           )}
         </ListBox>
```
