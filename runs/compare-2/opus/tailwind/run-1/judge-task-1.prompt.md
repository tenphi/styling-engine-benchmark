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
The ComboBox in `src/ComboBox.tsx` is now styled to match `SPEC.md`, and I only changed that file. `pnpm build`, `pnpm typecheck`, `pnpm lint`, Prettier and `pnpm screenshot` all pass.

I checked the result in the browser, beyond the screenshots:
- **Sizes:** field heights (40 and 32), corner radii, padding and the 32px option-label offset match the spec in both sizes.
- **Colors and states:** the border, background and focus ring match for default, hovered, focused, invalid and disabled, including combinations such as invalid + focused + hovered.
- **Popover:** it is as wide as the field, has the specified shadow, and opens above the field when there is no room below.

I didn't check the open/close animation or the scrolling list with a measurement. They're in the classes but I've only seen the static screenshots.

## How a user customizes the ComboBox

Customization uses plain Tailwind classes, merged with `tailwind-merge`. A class the user passes replaces the built-in class for the same CSS property under the same variants.

- **Root:** `className`. It takes a string or React Aria's render-prop function.
- **Every other part:** `classNames`, an object keyed by the `data-part` names: `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check`, `option-label`.
- **One state:** add the state variant from `tailwindcss-react-aria-components`. For example, `classNames={{ field: 'hover:border-brand focus-within:outline-brand-focus' }}` replaces only the hovered border and the focus ring. Other variants: `invalid:`, `disabled:`, `pressed:`, `selected:`, `focus:`. In child parts, `group-open/combobox:`, `group-selected/option:` and `group-disabled/option:` also work.
- **Color tokens for one ComboBox:** set the token variable as an arbitrary property, for example `className="[--color-accent:var(--color-brand)] [--color-focus:var(--color-brand-focus)]"`. **The popover is portaled outside the root**, so to recolor the list as well, pass the same token classes in `classNames.popover`.

## Things to know

- **Input text styles go on the field.** `gallery.css` sets `input { font: inherit; color: inherit }` without a cascade layer, which beats Tailwind's utilities. So the input inherits its font and color from the field: change them with `classNames.field` (or with `!` on `classNames.input`). The placeholder color is set on the input itself and can be overridden there.
- **The button shows the `pressed` background while the list is open.** React Aria marks the button as pressed for as long as the list is open, so this follows the spec's "Pressed" literally. You can see it in `screenshots/open.png`.
- **Some states are repeated in combination.** The plugin's variant order would otherwise let hover beat invalid and focus, so the field repeats the stronger states with the weaker ones (for example `invalid:hover:border-danger`). A user's own `hover:` class therefore applies only while the field is neither invalid nor focused, which is the precedence the spec asks for.
- **Easing uses the CSS keywords.** Transitions use `ease-[ease-out]` and `ease-[ease-in]` because Tailwind's `ease-out` is a cubic-bezier curve, not the keyword the spec names.
```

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
 24  /** The parts of the ComboBox, named after their `data-part` attribute. */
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
 50     * Tailwind classes for each part, merged over the part's own classes with
 51     * `tailwind-merge`: a class you pass replaces the part's class for the same
 52     * property and the same variants (for example `hover:border-brand` replaces
 53     * the field's hovered border). The root takes its classes from `className`.
 54     */
 55    classNames?: Partial<Record<ComboBoxPart, string>>;
 56  }
 57  
 58  /**
 59   * A ComboBox built on React Aria Components, styled with Tailwind CSS.
 60   *
 61   * Every part carries a `data-part` attribute, and the root and the popover a
 62   * `data-size` attribute. Customize the root with `className` and every other
 63   * part with `classNames`; both are merged with `tailwind-merge`.
 64   */
 65  export function ComboBox({
 66    items,
 67    label,
 68    placeholder,
 69    description,
 70    errorMessage,
 71    size = 'medium',
 72    className,
 73    classNames = {},
 74    ...props
 75  }: ComboBoxProps) {
 76    const small = size === 'small';
 77    return (
 78      <AriaComboBox
 79        {...props}
 80        items={items}
 81        data-part="root"
 82        data-size={size}
 83        className={composeRenderProps(className, (className) =>
 84          twMerge('group/combobox flex w-60 flex-col gap-1.5', className),
 85        )}
 86      >
 87        <Label
 88          data-part="label"
 89          className={twMerge(
 90            'text-xs/4 font-semibold text-text',
 91            'group-disabled/combobox:text-text-disabled',
 92            classNames.label,
 93          )}
 94        >
 95          {label}
 96        </Label>
 97        <Group
 98          data-part="field"
 99          className={twMerge(
100            'flex items-center gap-1 border border-solid border-border bg-field',
101            'pr-1 text-sm/5 font-normal text-text outline-offset-0 outline-focus',
102            'transition-[border-color,outline-color] duration-150',
103            'ease-[ease-out]',
104            'motion-reduce:transition-none',
105            // Disabled wins over invalid, invalid over focused, focused over
106            // hovered. The plugin's variants come in the order invalid,
107            // focus-within, hover, disabled, so the stronger state is repeated
108            // with the weaker one where the order alone would pick the wrong one.
109            'hover:border-border-strong',
110            'focus-within:border-accent focus-within:outline-2',
111            'focus-within:outline-solid',
112            'focus-within:hover:border-accent',
113            'invalid:border-danger invalid:outline-danger-focus',
114            'invalid:focus-within:border-danger',
115            'invalid:hover:border-danger',
116            'invalid:focus-within:hover:border-danger',
117            'disabled:border-border disabled:bg-field-disabled',
118            'disabled:text-text-disabled',
119            small ? 'h-8 rounded-md pl-2.5' : 'h-10 rounded-lg pl-3',
120            classNames.field,
121          )}
122        >
123          <Input
124            data-part="input"
125            placeholder={placeholder}
126            className={twMerge(
127              // The input inherits its font and color from the field.
128              'min-w-0 flex-1 border-0 bg-transparent p-0 outline-none',
129              'placeholder:text-text-soft',
130              'disabled:placeholder:text-text-disabled',
131              classNames.input,
132            )}
133          />
134          <Button
135            data-part="button"
136            className={twMerge(
137              'flex shrink-0 items-center justify-center border-0 bg-transparent',
138              'p-0 transition-colors duration-150 ease-[ease-out]',
139              'motion-reduce:transition-none',
140              'hover:bg-hover',
141              'disabled:bg-transparent',
142              'pressed:bg-pressed',
143              small ? 'size-6 rounded-sm' : 'size-8 rounded-md',
144              classNames.button,
145            )}
146          >
147            <ChevronIcon
148              data-part="icon"
149              className={twMerge(
150                'shrink-0 text-text-soft transition-transform duration-150',
151                'ease-[ease-out]',
152                'group-disabled/combobox:text-text-disabled',
153                'motion-reduce:transition-none',
154                'group-open/combobox:rotate-180',
155                classNames.icon,
156              )}
157            />
158          </Button>
159        </Group>
160        {description && (
161          <Text
162            slot="description"
163            data-part="description"
164            className={twMerge(
165              'text-xs/4 font-normal text-text-soft',
166              classNames.description,
167            )}
168          >
169            {description}
170          </Text>
171        )}
172        {errorMessage && (
173          <FieldError
174            data-part="error"
175            className={twMerge(
176              'text-xs/4 font-normal text-danger-text',
177              classNames.error,
178            )}
179          >
180            {errorMessage}
181          </FieldError>
182        )}
183        <Popover
184          data-part="popover"
185          data-size={size}
186          offset={4}
187          maxHeight={280}
188          className={twMerge(
189            'group/popover flex w-(--trigger-width) flex-col overflow-hidden',
190            'border border-solid border-border bg-popover',
191            'shadow-[0_8px_24px_0_var(--color-shadow)]',
192            'transition-[opacity,translate] duration-150 ease-[ease-out]',
193            'motion-reduce:transition-none',
194            'entering:-translate-y-1 entering:opacity-0',
195            'exiting:-translate-y-1 exiting:opacity-0 exiting:duration-100',
196            'exiting:ease-[ease-in]',
197            'placement-top:entering:translate-y-1',
198            'placement-top:exiting:translate-y-1',
199            small ? 'rounded-lg' : 'rounded-[10px]',
200            classNames.popover,
201          )}
202        >
203          <ListBox
204            data-part="listbox"
205            className={twMerge(
206              'flex min-h-0 flex-1 flex-col overflow-y-auto p-1 outline-none',
207              classNames.listbox,
208            )}
209          >
210            {(item: ComboBoxItem) => (
211              <ListBoxItem
212                id={item.id}
213                textValue={item.name}
214                data-part="option"
215                className={twMerge(
216                  'group/option flex cursor-default items-center gap-2 px-2',
217                  'outline-none',
218                  'hover:bg-hover',
219                  'focus:bg-hover',
220                  'disabled:bg-transparent',
221                  small ? 'h-7 rounded-sm' : 'h-8 rounded-md',
222                  classNames.option,
223                )}
224              >
225                <CheckIcon
226                  data-part="check"
227                  className={twMerge(
228                    'invisible shrink-0 text-accent',
229                    'group-disabled/option:invisible',
230                    'group-selected/option:visible',
231                    classNames.check,
232                  )}
233                />
234                <span
235                  data-part="option-label"
236                  className={twMerge(
237                    'min-w-0 truncate text-sm/5 font-normal text-text',
238                    'group-disabled/option:text-text-disabled',
239                    'group-selected/option:font-semibold',
240                    classNames['option-label'],
241                  )}
242                >
243                  {item.name}
244                </span>
245              </ListBoxItem>
246            )}
247          </ListBox>
248        </Popover>
249      </AriaComboBox>
250    );
251  }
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
 
+/** The parts of the ComboBox, named after their `data-part` attribute. */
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
@@ -29,13 +46,21 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /**
+   * Tailwind classes for each part, merged over the part's own classes with
+   * `tailwind-merge`: a class you pass replaces the part's class for the same
+   * property and the same variants (for example `hover:border-brand` replaces
+   * the field's hovered border). The root takes its classes from `className`.
+   */
+  classNames?: Partial<Record<ComboBoxPart, string>>;
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Tailwind CSS.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * `data-size` attribute. Customize the root with `className` and every other
+ * part with `classNames`; both are merged with `tailwind-merge`.
  */
 export function ComboBox({
   items,
@@ -44,31 +69,179 @@
   description,
   errorMessage,
   size = 'medium',
+  className,
+  classNames = {},
   ...props
 }: ComboBoxProps) {
+  const small = size === 'small';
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
+      className={composeRenderProps(className, (className) =>
+        twMerge('group/combobox flex w-60 flex-col gap-1.5', className),
+      )}
+    >
+      <Label
+        data-part="label"
+        className={twMerge(
+          'text-xs/4 font-semibold text-text',
+          'group-disabled/combobox:text-text-disabled',
+          classNames.label,
+        )}
+      >
+        {label}
+      </Label>
+      <Group
+        data-part="field"
+        className={twMerge(
+          'flex items-center gap-1 border border-solid border-border bg-field',
+          'pr-1 text-sm/5 font-normal text-text outline-offset-0 outline-focus',
+          'transition-[border-color,outline-color] duration-150',
+          'ease-[ease-out]',
+          'motion-reduce:transition-none',
+          // Disabled wins over invalid, invalid over focused, focused over
+          // hovered. The plugin's variants come in the order invalid,
+          // focus-within, hover, disabled, so the stronger state is repeated
+          // with the weaker one where the order alone would pick the wrong one.
+          'hover:border-border-strong',
+          'focus-within:border-accent focus-within:outline-2',
+          'focus-within:outline-solid',
+          'focus-within:hover:border-accent',
+          'invalid:border-danger invalid:outline-danger-focus',
+          'invalid:focus-within:border-danger',
+          'invalid:hover:border-danger',
+          'invalid:focus-within:hover:border-danger',
+          'disabled:border-border disabled:bg-field-disabled',
+          'disabled:text-text-disabled',
+          small ? 'h-8 rounded-md pl-2.5' : 'h-10 rounded-lg pl-3',
+          classNames.field,
+        )}
+      >
+        <Input
+          data-part="input"
+          placeholder={placeholder}
+          className={twMerge(
+            // The input inherits its font and color from the field.
+            'min-w-0 flex-1 border-0 bg-transparent p-0 outline-none',
+            'placeholder:text-text-soft',
+            'disabled:placeholder:text-text-disabled',
+            classNames.input,
+          )}
+        />
+        <Button
+          data-part="button"
+          className={twMerge(
+            'flex shrink-0 items-center justify-center border-0 bg-transparent',
+            'p-0 transition-colors duration-150 ease-[ease-out]',
+            'motion-reduce:transition-none',
+            'hover:bg-hover',
+            'disabled:bg-transparent',
+            'pressed:bg-pressed',
+            small ? 'size-6 rounded-sm' : 'size-8 rounded-md',
+            classNames.button,
+          )}
+        >
+          <ChevronIcon
+            data-part="icon"
+            className={twMerge(
+              'shrink-0 text-text-soft transition-transform duration-150',
+              'ease-[ease-out]',
+              'group-disabled/combobox:text-text-disabled',
+              'motion-reduce:transition-none',
+              'group-open/combobox:rotate-180',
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
+          className={twMerge(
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
+          className={twMerge(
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
+        className={twMerge(
+          'group/popover flex w-(--trigger-width) flex-col overflow-hidden',
+          'border border-solid border-border bg-popover',
+          'shadow-[0_8px_24px_0_var(--color-shadow)]',
+          'transition-[opacity,translate] duration-150 ease-[ease-out]',
+          'motion-reduce:transition-none',
+          'entering:-translate-y-1 entering:opacity-0',
+          'exiting:-translate-y-1 exiting:opacity-0 exiting:duration-100',
+          'exiting:ease-[ease-in]',
+          'placement-top:entering:translate-y-1',
+          'placement-top:exiting:translate-y-1',
+          small ? 'rounded-lg' : 'rounded-[10px]',
+          classNames.popover,
+        )}
+      >
+        <ListBox
+          data-part="listbox"
+          className={twMerge(
+            'flex min-h-0 flex-1 flex-col overflow-y-auto p-1 outline-none',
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
+              className={twMerge(
+                'group/option flex cursor-default items-center gap-2 px-2',
+                'outline-none',
+                'hover:bg-hover',
+                'focus:bg-hover',
+                'disabled:bg-transparent',
+                small ? 'h-7 rounded-sm' : 'h-8 rounded-md',
+                classNames.option,
+              )}
+            >
+              <CheckIcon
+                data-part="check"
+                className={twMerge(
+                  'invisible shrink-0 text-accent',
+                  'group-disabled/option:invisible',
+                  'group-selected/option:visible',
+                  classNames.check,
+                )}
+              />
+              <span
+                data-part="option-label"
+                className={twMerge(
+                  'min-w-0 truncate text-sm/5 font-normal text-text',
+                  'group-disabled/option:text-text-disabled',
+                  'group-selected/option:font-semibold',
+                  classNames['option-label'],
+                )}
+              >
+                {item.name}
+              </span>
             </ListBoxItem>
           )}
         </ListBox>
```
