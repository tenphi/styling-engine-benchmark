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
The ComboBox in `src/ComboBox.tsx` is now styled with Tailwind to match `SPEC.md`. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` ran. I only looked at `open.png` (the focused field with the list open); I didn't open the other screenshots.

- **Prettier:** `pnpm lint` and `pnpm format` disagree on how to wrap the long class strings in `src/ComboBox.tsx`. I left it in the form `pnpm lint` wants, so `prettier --check` flags that file.
- **Not checked:** I did not check hover, pressed, invalid and disabled colors, the open/close animation, small size or reduced motion in the screenshots. For the invalid and disabled field border, I only confirmed the CSS order in the built stylesheet.

## How to customize it

Style the ComboBox from outside with Tailwind classes, without editing the component. Every class string is merged with `tailwind-merge`, so yours replace the defaults. They can use any variant.

- **Root:** pass `className="..."`, or `classNames.root`.
- **Any part:** pass `classNames`, an object keyed by part. The keys are `root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check` and `optionLabel`.
  ```tsx
  <ComboBox
    className="w-80"
    classNames={{
      field: 'hover:border-accent data-invalid:rounded-none',
      option: 'focus:bg-accent-soft',
    }}
  />
  ```
- **One state of a part:** use the React Aria variants (`hover:`, `focus:`, `focus-within:`, `pressed:`, `selected:`, `disabled:`, `data-invalid:`, `entering:`, `exiting:`) or plain Tailwind variants like `motion-reduce:`.
- **Color tokens for one ComboBox:** override the theme variables with a class, for example `className="[--color-border:var(--color-brand)] [--color-focus:var(--color-brand-focus)]"`.
  - The popover renders outside the root in the DOM. To retheme it as well, pass the same override in `classNames.popover`.

I added no props that switch a look on or off. `size` still works as before.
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
 15  import clsx from 'clsx';
 16  import { twMerge } from 'tailwind-merge';
 17  
 18  import { CheckIcon, ChevronIcon } from './icons';
 19  
 20  export interface ComboBoxItem {
 21    id: string;
 22    name: string;
 23  }
 24  
 25  export type ComboBoxPart =
 26    | 'root'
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
 38    | 'optionLabel';
 39  
 40  export interface ComboBoxProps extends Omit<
 41    AriaComboBoxProps<ComboBoxItem>,
 42    'children' | 'items' | 'className'
 43  > {
 44    /** Extra Tailwind classes for the root. Same as `classNames.root`. */
 45    className?: string;
 46    /**
 47     * Extra Tailwind classes per part. They are merged after the defaults with
 48     * tailwind-merge, so they win, and may use any variant (`hover:`, ...).
 49     */
 50    classNames?: Partial<Record<ComboBoxPart, string>>;
 51    items: ComboBoxItem[];
 52    label: string;
 53    placeholder?: string;
 54    description?: string;
 55    errorMessage?: string;
 56    size?: 'small' | 'medium';
 57  }
 58  
 59  function cn(...inputs: Parameters<typeof clsx>) {
 60    return twMerge(clsx(inputs));
 61  }
 62  
 63  const sizes = {
 64    medium: {
 65      field: 'h-10 rounded-lg pl-3',
 66      button: 'size-8 rounded-md',
 67      popover: 'rounded-[10px]',
 68      option: 'h-8 rounded-md',
 69    },
 70    small: {
 71      field: 'h-8 rounded-md pl-2.5',
 72      button: 'size-6 rounded-sm',
 73      popover: 'rounded-lg',
 74      option: 'h-7 rounded-sm',
 75    },
 76  };
 77  
 78  /**
 79   * A ComboBox built on React Aria Components, styled with Tailwind CSS.
 80   *
 81   * Every part carries a `data-part` attribute, and the root and the popover a
 82   * `data-size` attribute. Customize it with `className` (root) and `classNames`
 83   * (every part).
 84   */
 85  export function ComboBox({
 86    items,
 87    label,
 88    placeholder,
 89    description,
 90    errorMessage,
 91    size = 'medium',
 92    className,
 93    classNames = {},
 94    ...props
 95  }: ComboBoxProps) {
 96    const s = sizes[size];
 97    return (
 98      <AriaComboBox
 99        {...props}
100        items={items}
101        data-part="root"
102        data-size={size}
103        className={cn(
104          'group/root flex w-60 flex-col gap-1.5',
105          classNames.root,
106          className,
107        )}
108      >
109        <Label
110          data-part="label"
111          className={cn(
112            `
113              text-xs/4 font-semibold text-text
114              group-data-disabled/root:text-text-disabled
115            `,
116            classNames.label,
117          )}
118        >
119          {label}
120        </Label>
121        <Group
122          data-part="field"
123          className={cn(
124            `
125              flex items-center gap-1 border border-solid border-border bg-field
126              pr-1 outline-0 outline-offset-0 outline-focus
127              transition-[border-color,outline-color] duration-150 ease-out
128              motion-reduce:transition-none
129            `,
130            s.field,
131            'hover:border-border-strong',
132            'focus-within:border-accent focus-within:outline-2',
133            `
134              not-data-disabled:data-invalid:border-danger
135              data-invalid:focus-within:outline-danger-focus
136            `,
137            `
138              data-disabled:border-border data-disabled:bg-field-disabled
139              data-disabled:outline-0
140            `,
141            classNames.field,
142          )}
143        >
144          <Input
145            data-part="input"
146            placeholder={placeholder}
147            className={cn(
148              `
149                min-w-0 flex-1 border-0 bg-transparent p-0 text-sm/5 font-normal
150                text-text outline-none
151                placeholder:text-text-soft
152                disabled:text-text-disabled
153                disabled:placeholder:text-text-disabled
154              `,
155              classNames.input,
156            )}
157          />
158          <Button
159            data-part="button"
160            className={cn(
161              `
162                group/button flex shrink-0 items-center justify-center border-0
163                bg-transparent p-0 transition-colors duration-150 ease-out
164                outline-none
165                motion-reduce:transition-none
166              `,
167              s.button,
168              `
169                not-disabled:hover:bg-hover
170                not-disabled:pressed:bg-pressed
171              `,
172              classNames.button,
173            )}
174          >
175            <ChevronIcon
176              data-part="icon"
177              className={cn(
178                `
179                  text-text-soft transition-transform duration-150 ease-out
180                  group-disabled/button:text-text-disabled
181                  group-aria-expanded/button:rotate-180
182                  motion-reduce:transition-none
183                `,
184                classNames.icon,
185              )}
186            />
187          </Button>
188        </Group>
189        {description && (
190          <Text
191            slot="description"
192            data-part="description"
193            className={cn(
194              'text-xs/4 font-normal text-text-soft',
195              classNames.description,
196            )}
197          >
198            {description}
199          </Text>
200        )}
201        {errorMessage && (
202          <FieldError
203            data-part="error"
204            className={cn(
205              'text-xs/4 font-normal text-danger-text',
206              classNames.error,
207            )}
208          >
209            {errorMessage}
210          </FieldError>
211        )}
212        <Popover
213          data-part="popover"
214          data-size={size}
215          offset={4}
216          maxHeight={280}
217          className={cn(
218            `
219              flex w-(--trigger-width) flex-col border border-solid border-border
220              bg-popover p-1 shadow-[0_8px_24px_0_var(--color-shadow)] transition
221              duration-150 ease-out
222              motion-reduce:transition-none
223            `,
224            s.popover,
225            `
226              entering:-translate-y-1 entering:opacity-0
227              exiting:-translate-y-1 exiting:opacity-0 exiting:duration-100
228              exiting:ease-in
229            `,
230            `
231              placement-top:entering:translate-y-1
232              placement-top:exiting:translate-y-1
233            `,
234            classNames.popover,
235          )}
236        >
237          <ListBox
238            data-part="listbox"
239            className={cn('overflow-y-auto outline-none', classNames.listbox)}
240          >
241            {(item: ComboBoxItem) => (
242              <ListBoxItem
243                id={item.id}
244                textValue={item.name}
245                data-part="option"
246                className={cn(
247                  `
248                    group/option flex items-center gap-2 bg-transparent px-2
249                    outline-none
250                  `,
251                  s.option,
252                  `
253                    hover:bg-hover
254                    focus:bg-hover
255                  `,
256                  'disabled:bg-transparent',
257                  classNames.option,
258                )}
259              >
260                <CheckIcon
261                  data-part="check"
262                  className={cn(
263                    `
264                      invisible shrink-0
265                      group-data-disabled/option:invisible
266                      group-selected/option:visible
267                      group-selected/option:text-accent
268                    `,
269                    classNames.check,
270                  )}
271                />
272                <span
273                  data-part="option-label"
274                  className={cn(
275                    `
276                      text-sm/5 font-normal text-text
277                      group-data-disabled/option:text-text-disabled
278                      group-selected/option:font-semibold
279                    `,
280                    classNames.optionLabel,
281                  )}
282                >
283                  {item.name}
284                </span>
285              </ListBoxItem>
286            )}
287          </ListBox>
288        </Popover>
289      </AriaComboBox>
290    );
291  }
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -12,6 +12,9 @@
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 
+import clsx from 'clsx';
+import { twMerge } from 'tailwind-merge';
+
 import { CheckIcon, ChevronIcon } from './icons';
 
 export interface ComboBoxItem {
@@ -19,10 +22,32 @@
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
+  | 'optionLabel';
+
 export interface ComboBoxProps extends Omit<
   AriaComboBoxProps<ComboBoxItem>,
-  'children' | 'items'
+  'children' | 'items' | 'className'
 > {
+  /** Extra Tailwind classes for the root. Same as `classNames.root`. */
+  className?: string;
+  /**
+   * Extra Tailwind classes per part. They are merged after the defaults with
+   * tailwind-merge, so they win, and may use any variant (`hover:`, ...).
+   */
+  classNames?: Partial<Record<ComboBoxPart, string>>;
   items: ComboBoxItem[];
   label: string;
   placeholder?: string;
@@ -31,11 +56,31 @@
   size?: 'small' | 'medium';
 }
 
+function cn(...inputs: Parameters<typeof clsx>) {
+  return twMerge(clsx(inputs));
+}
+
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
+ * `data-size` attribute. Customize it with `className` (root) and `classNames`
+ * (every part).
  */
 export function ComboBox({
   items,
@@ -44,31 +89,199 @@
   description,
   errorMessage,
   size = 'medium',
+  className,
+  classNames = {},
   ...props
 }: ComboBoxProps) {
+  const s = sizes[size];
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
+      className={cn(
+        'group/root flex w-60 flex-col gap-1.5',
+        classNames.root,
+        className,
+      )}
+    >
+      <Label
+        data-part="label"
+        className={cn(
+          `
+            text-xs/4 font-semibold text-text
+            group-data-disabled/root:text-text-disabled
+          `,
+          classNames.label,
+        )}
+      >
+        {label}
+      </Label>
+      <Group
+        data-part="field"
+        className={cn(
+          `
+            flex items-center gap-1 border border-solid border-border bg-field
+            pr-1 outline-0 outline-offset-0 outline-focus
+            transition-[border-color,outline-color] duration-150 ease-out
+            motion-reduce:transition-none
+          `,
+          s.field,
+          'hover:border-border-strong',
+          'focus-within:border-accent focus-within:outline-2',
+          `
+            not-data-disabled:data-invalid:border-danger
+            data-invalid:focus-within:outline-danger-focus
+          `,
+          `
+            data-disabled:border-border data-disabled:bg-field-disabled
+            data-disabled:outline-0
+          `,
+          classNames.field,
+        )}
+      >
+        <Input
+          data-part="input"
+          placeholder={placeholder}
+          className={cn(
+            `
+              min-w-0 flex-1 border-0 bg-transparent p-0 text-sm/5 font-normal
+              text-text outline-none
+              placeholder:text-text-soft
+              disabled:text-text-disabled
+              disabled:placeholder:text-text-disabled
+            `,
+            classNames.input,
+          )}
+        />
+        <Button
+          data-part="button"
+          className={cn(
+            `
+              group/button flex shrink-0 items-center justify-center border-0
+              bg-transparent p-0 transition-colors duration-150 ease-out
+              outline-none
+              motion-reduce:transition-none
+            `,
+            s.button,
+            `
+              not-disabled:hover:bg-hover
+              not-disabled:pressed:bg-pressed
+            `,
+            classNames.button,
+          )}
+        >
+          <ChevronIcon
+            data-part="icon"
+            className={cn(
+              `
+                text-text-soft transition-transform duration-150 ease-out
+                group-disabled/button:text-text-disabled
+                group-aria-expanded/button:rotate-180
+                motion-reduce:transition-none
+              `,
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
+          `
+            flex w-(--trigger-width) flex-col border border-solid border-border
+            bg-popover p-1 shadow-[0_8px_24px_0_var(--color-shadow)] transition
+            duration-150 ease-out
+            motion-reduce:transition-none
+          `,
+          s.popover,
+          `
+            entering:-translate-y-1 entering:opacity-0
+            exiting:-translate-y-1 exiting:opacity-0 exiting:duration-100
+            exiting:ease-in
+          `,
+          `
+            placement-top:entering:translate-y-1
+            placement-top:exiting:translate-y-1
+          `,
+          classNames.popover,
+        )}
+      >
+        <ListBox
+          data-part="listbox"
+          className={cn('overflow-y-auto outline-none', classNames.listbox)}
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
+                `
+                  group/option flex items-center gap-2 bg-transparent px-2
+                  outline-none
+                `,
+                s.option,
+                `
+                  hover:bg-hover
+                  focus:bg-hover
+                `,
+                'disabled:bg-transparent',
+                classNames.option,
+              )}
+            >
+              <CheckIcon
+                data-part="check"
+                className={cn(
+                  `
+                    invisible shrink-0
+                    group-data-disabled/option:invisible
+                    group-selected/option:visible
+                    group-selected/option:text-accent
+                  `,
+                  classNames.check,
+                )}
+              />
+              <span
+                data-part="option-label"
+                className={cn(
+                  `
+                    text-sm/5 font-normal text-text
+                    group-data-disabled/option:text-text-disabled
+                    group-selected/option:font-semibold
+                  `,
+                  classNames.optionLabel,
+                )}
+              >
+                {item.name}
+              </span>
             </ListBoxItem>
           )}
         </ListBox>
```
