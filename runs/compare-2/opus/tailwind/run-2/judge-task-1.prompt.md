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
I've styled the ComboBox in `src/ComboBox.tsx` to match `SPEC.md`. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass and Prettier reports no changes. I looked at the screenshots: every gallery state renders as the spec describes, and the open list (`open.png`) has the right check, weight, hover fill and shadow. I didn't screenshot hover, the open/close animation, the list opening above the field, or custom classes in a running page. I only checked the class merging itself, in Node.

**How a user customizes it** (without touching `ComboBox.tsx`):

- **Root:** pass Tailwind classes in `className`, e.g. `className="w-full"`.
- **Each part:** pass `classNames`, one key per `data-part` (`option-label` is `optionLabel`):
  ```tsx
  <ComboBox
    className="w-full"
    classNames={{
      field: 'rounded-full hover:border-brand',
      option: 'focus:bg-brand-soft',
      optionLabel: 'group-selected/option:font-bold',
    }}
  />
  ```
  User classes are merged after the defaults with `tailwind-merge`. A class replaces the default that has the same utility and the same variant, so `hover:border-brand` replaces only the hovered border. States use the React Aria plugin's variants (`hover:`, `focus:`, `focus-within:`, `pressed:`, `invalid:`, `disabled:`, `entering:`, `exiting:`, `placement-top:`). Parts inside the root can use `group-open/combobox:` and `group-disabled/combobox:`, and parts inside an option can use `group-selected/option:` and `group-disabled/option:`.
- **Color tokens for one ComboBox:** override a theme variable with an arbitrary property, e.g. `[--color-accent:var(--color-brand)] [--color-focus:var(--color-brand-focus)]`. The popover renders outside the root (in a portal), so it doesn't inherit these. Put the same classes in `classNames.popover` as well as `className` if the list should change too.

**Things you might trip over:**

- **Mixed states:** the spec's state priority is built from stacked variants such as `focus-within:hover:` and `invalid:hover:`. If you change a single state on the field, say `focus-within:border-brand`, the default stacked class still applies when that state is mixed with hover or invalid. Override those stacked variants too.
- **Size:** the classes for `small` and `medium` are chosen in code from the `size` prop, so a plain `h-12` or `rounded-full` replaces them for either size.
- **Input text styles:** `gallery.css` sets `font: inherit` and `color: inherit` on inputs outside any CSS layer, which beats Tailwind's classes. So the field also sets the text size and color, and the input inherits them from there. To change the input text, putting the classes on `field` is the most reliable.
- **Button while open:** React Aria marks the chevron button as pressed while the list is open, so it shows the `pressed` background then.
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
 15  import { clsx } from 'clsx';
 16  import type { ClassValue } from 'clsx';
 17  import { twMerge } from 'tailwind-merge';
 18  
 19  import { CheckIcon, ChevronIcon } from './icons';
 20  
 21  export interface ComboBoxItem {
 22    id: string;
 23    name: string;
 24  }
 25  
 26  /**
 27   * The parts of the ComboBox that take extra classes, named after their
 28   * `data-part` attribute (`option-label` is `optionLabel`). The root takes the
 29   * `className` prop.
 30   */
 31  export type ComboBoxPart =
 32    | 'label'
 33    | 'field'
 34    | 'input'
 35    | 'button'
 36    | 'icon'
 37    | 'description'
 38    | 'error'
 39    | 'popover'
 40    | 'listbox'
 41    | 'option'
 42    | 'check'
 43    | 'optionLabel';
 44  
 45  export interface ComboBoxProps extends Omit<
 46    AriaComboBoxProps<ComboBoxItem>,
 47    'children' | 'items'
 48  > {
 49    items: ComboBoxItem[];
 50    label: string;
 51    placeholder?: string;
 52    description?: string;
 53    errorMessage?: string;
 54    size?: 'small' | 'medium';
 55    /**
 56     * Tailwind classes for each part, merged over the default classes with
 57     * `tailwind-merge`: a class replaces the default class of the same utility
 58     * and the same variants, for example `hover:border-brand` on `field`.
 59     */
 60    classNames?: Partial<Record<ComboBoxPart, string>>;
 61  }
 62  
 63  /** Joins classes, and lets later classes replace conflicting earlier ones. */
 64  function cn(...classes: ClassValue[]) {
 65    return twMerge(clsx(classes));
 66  }
 67  
 68  /**
 69   * A ComboBox built on React Aria Components, styled with Tailwind CSS.
 70   *
 71   * Every part carries a `data-part` attribute, and the root and the popover a
 72   * `data-size` attribute. Customize it with Tailwind classes: `className` for
 73   * the root and `classNames` for the other parts. Color tokens are theme
 74   * variables, so an arbitrary property such as
 75   * `[--color-accent:var(--color-brand)]` changes a token for one ComboBox (the
 76   * popover is rendered in a portal, so give it the same class through
 77   * `classNames.popover`).
 78   */
 79  export function ComboBox({
 80    items,
 81    label,
 82    placeholder,
 83    description,
 84    errorMessage,
 85    size = 'medium',
 86    className,
 87    classNames = {},
 88    ...props
 89  }: ComboBoxProps) {
 90    const small = size === 'small';
 91  
 92    return (
 93      <AriaComboBox
 94        {...props}
 95        items={items}
 96        data-part="root"
 97        data-size={size}
 98        className={composeRenderProps(className, (userClassName) =>
 99          cn('group/combobox flex w-60 flex-col gap-1.5', userClassName),
100        )}
101      >
102        <Label
103          data-part="label"
104          className={cn(
105            'text-xs/4 font-semibold text-text',
106            'group-disabled/combobox:text-text-disabled',
107            classNames.label,
108          )}
109        >
110          {label}
111        </Label>
112        <Group
113          data-part="field"
114          className={cn(
115            'flex items-center gap-1 border border-solid border-border bg-field',
116            'pr-1 outline-2 outline-offset-0 outline-transparent',
117            'transition-[border-color,outline-color] duration-150 ease-out',
118            'invalid:border-danger',
119            'focus-within:border-accent focus-within:outline-focus',
120            'invalid:focus-within:border-danger',
121            'invalid:focus-within:outline-danger-focus',
122            'hover:border-border-strong',
123            'invalid:hover:border-danger',
124            'focus-within:hover:border-accent',
125            'disabled:border-border disabled:bg-field-disabled',
126            // The input inherits its text styles too: page styles that set
127            // `font: inherit` on inputs still give it the right ones.
128            'text-sm/5 font-normal text-text',
129            'disabled:text-text-disabled',
130            'motion-reduce:transition-none',
131            small ? 'h-8 rounded-md pl-2.5' : 'h-10 rounded-lg pl-3',
132            classNames.field,
133          )}
134        >
135          <Input
136            data-part="input"
137            placeholder={placeholder}
138            className={cn(
139              'min-w-0 flex-1 border-0 bg-transparent p-0 text-sm/5 font-normal',
140              'text-text outline-none',
141              'placeholder:text-text-soft',
142              'disabled:text-text-disabled',
143              'disabled:placeholder:text-text-disabled',
144              classNames.input,
145            )}
146          />
147          <Button
148            data-part="button"
149            className={cn(
150              'flex shrink-0 items-center justify-center border-0',
151              'bg-transparent p-0 transition-[background-color] duration-150',
152              'ease-out outline-none',
153              'hover:bg-hover',
154              'disabled:bg-transparent',
155              'motion-reduce:transition-none',
156              'pressed:bg-pressed',
157              small ? 'size-6 rounded-sm' : 'size-8 rounded-md',
158              classNames.button,
159            )}
160          >
161            <ChevronIcon
162              data-part="icon"
163              className={cn(
164                'shrink-0 text-text-soft transition-[rotate] duration-150',
165                'ease-out',
166                'group-open/combobox:rotate-180',
167                'group-disabled/combobox:text-text-disabled',
168                'motion-reduce:transition-none',
169                classNames.icon,
170              )}
171            />
172          </Button>
173        </Group>
174        {description && (
175          <Text
176            slot="description"
177            data-part="description"
178            className={cn(
179              'text-xs/4 font-normal text-text-soft',
180              classNames.description,
181            )}
182          >
183            {description}
184          </Text>
185        )}
186        {errorMessage && (
187          <FieldError
188            data-part="error"
189            className={cn(
190              'text-xs/4 font-normal text-danger-text',
191              classNames.error,
192            )}
193          >
194            {errorMessage}
195          </FieldError>
196        )}
197        <Popover
198          data-part="popover"
199          data-size={size}
200          offset={4}
201          maxHeight={280}
202          className={cn(
203            'flex w-(--trigger-width) flex-col overflow-hidden border',
204            'border-solid border-border bg-popover',
205            'shadow-[0_8px_24px_0_var(--color-shadow)]',
206            'transition-[opacity,translate] duration-150 ease-out',
207            'motion-reduce:transition-none',
208            'entering:-translate-y-1 entering:opacity-0',
209            'placement-top:entering:translate-y-1',
210            'exiting:-translate-y-1 exiting:opacity-0 exiting:duration-100',
211            'exiting:ease-in',
212            'placement-top:exiting:translate-y-1',
213            small ? 'rounded-lg' : 'rounded-[10px]',
214            classNames.popover,
215          )}
216        >
217          <ListBox
218            data-part="listbox"
219            className={cn(
220              'flex min-h-0 flex-1 flex-col overflow-auto p-1 outline-none',
221              classNames.listbox,
222            )}
223          >
224            {(item: ComboBoxItem) => (
225              <ListBoxItem
226                id={item.id}
227                textValue={item.name}
228                data-part="option"
229                className={cn(
230                  'group/option flex shrink-0 cursor-default items-center gap-2',
231                  'bg-transparent px-2 outline-none',
232                  'hover:bg-hover',
233                  'focus:bg-hover',
234                  'disabled:bg-transparent',
235                  small ? 'h-7 rounded-sm' : 'h-8 rounded-md',
236                  classNames.option,
237                )}
238              >
239                <CheckIcon
240                  data-part="check"
241                  className={cn(
242                    'invisible shrink-0 text-accent',
243                    'group-disabled/option:invisible',
244                    'group-selected/option:visible',
245                    'group-selected/option:group-disabled/option:invisible',
246                    classNames.check,
247                  )}
248                />
249                <span
250                  data-part="option-label"
251                  className={cn(
252                    'min-w-0 truncate text-sm/5 font-normal text-text',
253                    'group-disabled/option:text-text-disabled',
254                    'group-selected/option:font-semibold',
255                    classNames.optionLabel,
256                  )}
257                >
258                  {item.name}
259                </span>
260              </ListBoxItem>
261            )}
262          </ListBox>
263        </Popover>
264      </AriaComboBox>
265    );
266  }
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
@@ -11,6 +12,9 @@
   Text,
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
+import { clsx } from 'clsx';
+import type { ClassValue } from 'clsx';
+import { twMerge } from 'tailwind-merge';
 
 import { CheckIcon, ChevronIcon } from './icons';
 
@@ -19,6 +23,25 @@
   name: string;
 }
 
+/**
+ * The parts of the ComboBox that take extra classes, named after their
+ * `data-part` attribute (`option-label` is `optionLabel`). The root takes the
+ * `className` prop.
+ */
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
+  | 'optionLabel';
+
 export interface ComboBoxProps extends Omit<
   AriaComboBoxProps<ComboBoxItem>,
   'children' | 'items'
@@ -29,13 +52,29 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /**
+   * Tailwind classes for each part, merged over the default classes with
+   * `tailwind-merge`: a class replaces the default class of the same utility
+   * and the same variants, for example `hover:border-brand` on `field`.
+   */
+  classNames?: Partial<Record<ComboBoxPart, string>>;
+}
+
+/** Joins classes, and lets later classes replace conflicting earlier ones. */
+function cn(...classes: ClassValue[]) {
+  return twMerge(clsx(classes));
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Tailwind CSS.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * `data-size` attribute. Customize it with Tailwind classes: `className` for
+ * the root and `classNames` for the other parts. Color tokens are theme
+ * variables, so an arbitrary property such as
+ * `[--color-accent:var(--color-brand)]` changes a token for one ComboBox (the
+ * popover is rendered in a portal, so give it the same class through
+ * `classNames.popover`).
  */
 export function ComboBox({
   items,
@@ -44,31 +83,180 @@
   description,
   errorMessage,
   size = 'medium',
+  className,
+  classNames = {},
   ...props
 }: ComboBoxProps) {
+  const small = size === 'small';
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
+      className={composeRenderProps(className, (userClassName) =>
+        cn('group/combobox flex w-60 flex-col gap-1.5', userClassName),
+      )}
+    >
+      <Label
+        data-part="label"
+        className={cn(
+          'text-xs/4 font-semibold text-text',
+          'group-disabled/combobox:text-text-disabled',
+          classNames.label,
+        )}
+      >
+        {label}
+      </Label>
+      <Group
+        data-part="field"
+        className={cn(
+          'flex items-center gap-1 border border-solid border-border bg-field',
+          'pr-1 outline-2 outline-offset-0 outline-transparent',
+          'transition-[border-color,outline-color] duration-150 ease-out',
+          'invalid:border-danger',
+          'focus-within:border-accent focus-within:outline-focus',
+          'invalid:focus-within:border-danger',
+          'invalid:focus-within:outline-danger-focus',
+          'hover:border-border-strong',
+          'invalid:hover:border-danger',
+          'focus-within:hover:border-accent',
+          'disabled:border-border disabled:bg-field-disabled',
+          // The input inherits its text styles too: page styles that set
+          // `font: inherit` on inputs still give it the right ones.
+          'text-sm/5 font-normal text-text',
+          'disabled:text-text-disabled',
+          'motion-reduce:transition-none',
+          small ? 'h-8 rounded-md pl-2.5' : 'h-10 rounded-lg pl-3',
+          classNames.field,
+        )}
+      >
+        <Input
+          data-part="input"
+          placeholder={placeholder}
+          className={cn(
+            'min-w-0 flex-1 border-0 bg-transparent p-0 text-sm/5 font-normal',
+            'text-text outline-none',
+            'placeholder:text-text-soft',
+            'disabled:text-text-disabled',
+            'disabled:placeholder:text-text-disabled',
+            classNames.input,
+          )}
+        />
+        <Button
+          data-part="button"
+          className={cn(
+            'flex shrink-0 items-center justify-center border-0',
+            'bg-transparent p-0 transition-[background-color] duration-150',
+            'ease-out outline-none',
+            'hover:bg-hover',
+            'disabled:bg-transparent',
+            'motion-reduce:transition-none',
+            'pressed:bg-pressed',
+            small ? 'size-6 rounded-sm' : 'size-8 rounded-md',
+            classNames.button,
+          )}
+        >
+          <ChevronIcon
+            data-part="icon"
+            className={cn(
+              'shrink-0 text-text-soft transition-[rotate] duration-150',
+              'ease-out',
+              'group-open/combobox:rotate-180',
+              'group-disabled/combobox:text-text-disabled',
+              'motion-reduce:transition-none',
+              classNames.icon,
+            )}
+          />
         </Button>
       </Group>
       {description && (
-        <Text slot="description" data-part="description">
+        <Text
+          slot="description"
+          data-part="description"
+          className={cn(
+            'text-xs/4 font-normal text-text-soft',
+            classNames.description,
+          )}
+        >
           {description}
         </Text>
       )}
       {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
+        <FieldError
+          data-part="error"
+          className={cn(
+            'text-xs/4 font-normal text-danger-text',
+            classNames.error,
+          )}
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
+        className={cn(
+          'flex w-(--trigger-width) flex-col overflow-hidden border',
+          'border-solid border-border bg-popover',
+          'shadow-[0_8px_24px_0_var(--color-shadow)]',
+          'transition-[opacity,translate] duration-150 ease-out',
+          'motion-reduce:transition-none',
+          'entering:-translate-y-1 entering:opacity-0',
+          'placement-top:entering:translate-y-1',
+          'exiting:-translate-y-1 exiting:opacity-0 exiting:duration-100',
+          'exiting:ease-in',
+          'placement-top:exiting:translate-y-1',
+          small ? 'rounded-lg' : 'rounded-[10px]',
+          classNames.popover,
+        )}
+      >
+        <ListBox
+          data-part="listbox"
+          className={cn(
+            'flex min-h-0 flex-1 flex-col overflow-auto p-1 outline-none',
+            classNames.listbox,
+          )}
+        >
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
+            <ListBoxItem
+              id={item.id}
+              textValue={item.name}
+              data-part="option"
+              className={cn(
+                'group/option flex shrink-0 cursor-default items-center gap-2',
+                'bg-transparent px-2 outline-none',
+                'hover:bg-hover',
+                'focus:bg-hover',
+                'disabled:bg-transparent',
+                small ? 'h-7 rounded-sm' : 'h-8 rounded-md',
+                classNames.option,
+              )}
+            >
+              <CheckIcon
+                data-part="check"
+                className={cn(
+                  'invisible shrink-0 text-accent',
+                  'group-disabled/option:invisible',
+                  'group-selected/option:visible',
+                  'group-selected/option:group-disabled/option:invisible',
+                  classNames.check,
+                )}
+              />
+              <span
+                data-part="option-label"
+                className={cn(
+                  'min-w-0 truncate text-sm/5 font-normal text-text',
+                  'group-disabled/option:text-text-disabled',
+                  'group-selected/option:font-semibold',
+                  classNames.optionLabel,
+                )}
+              >
+                {item.name}
+              </span>
             </ListBoxItem>
           )}
         </ListBox>
```
