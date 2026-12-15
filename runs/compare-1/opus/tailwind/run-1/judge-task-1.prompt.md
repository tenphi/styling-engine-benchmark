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
The ComboBox in `src/ComboBox.tsx` is now styled to match `SPEC.md`, using only the color tokens. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass, and the files are Prettier-formatted.

I measured the rendered gallery with Playwright, and these all match the spec:
- **Sizes:** dimensions, spacing and corner radii in both sizes.
- **Field states:** hovered, focused, invalid and disabled, including when they combine.
- **Popover:** it sits 4px below the field, or 4px above in the `flip` case.
- **List:** the options and the scrolling list in `many-items`.

I didn't measure the open/close animations or reduced motion; those are set in the classes but untested.

Things that work differently than you might assume:
- **The popover now renders inside the root element** (through React Aria's `UNSTABLE_portalContainer`), instead of at the end of the page. That's why color tokens set on the root also reach the open list. Note that this React Aria prop is marked unstable.
- **The gallery's CSS reset overrides Tailwind on the input.** `gallery.css` sets `input { font: inherit; color: inherit }` outside any CSS layer, so it beats Tailwind's classes. To work around it, the field sets the font and text color and the input inherits them.
- **I added four field-state variants to `src/index.css`:** `field-hovered`, `field-focused`, `field-invalid` and `field-disabled`. They add no specificity, so a user's own class always wins, and they make the stronger state win in the order the spec gives.

## How a user customizes the ComboBox

There are two new props, both merged with `tailwind-merge`, so a user's class replaces the default it conflicts with:
- **`className`** styles the root.
- **`classNames`** styles every other part, keyed by its `data-part` name.

```tsx
<ComboBox
  {...props}
  className="w-full [--color-accent:var(--color-brand)]"   // root + color tokens
  classNames={{
    field: 'rounded-none hover:border-brand',             // a part, and one state of it
    option: 'focus:bg-brand-soft',
    'option-label': 'group-selected/option:font-bold',
  }}
/>
```

- **States:** use the normal React Aria variants (`hover:`, `focus:`, `pressed:`, `disabled:`, `invalid:`, `focus-within:`, `placement-top:`, `entering:`, `exiting:`). These always beat the defaults. To restyle a state but keep the spec's order (so, for example, an invalid field still shows the `danger` border while hovered), use the matching `field-*` variant instead.
- **Inner parts:** the check and option label react to their option's state through the `group-*/option` variants shown above. The icon uses `group-open/combobox` and `group-disabled/button`.
- **Color tokens for one ComboBox:** set them on the root with arbitrary properties, such as `[--color-accent:var(--color-brand)]`. Because the popover is inside the root, the override reaches the list too.
- **Input text:** in this gallery, set the input's text color and size on `field`, because of the reset above.

I checked a sample of this customization by temporarily editing `CustomizedDemo.tsx`, then reverted it. A hovered field turned `brand` with square corners, and the token override reached the checkmark in the open list. `CustomizedDemo.tsx`, `App.tsx` and the token files are unchanged.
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
 15  import { twMerge } from 'tailwind-merge';
 16  
 17  import { CheckIcon, ChevronIcon } from './icons';
 18  
 19  export interface ComboBoxItem {
 20    id: string;
 21    name: string;
 22  }
 23  
 24  /** The parts under the root, by their `data-part` attribute. */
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
 50     * Tailwind classes for the parts under the root, keyed by `data-part`.
 51     * They are merged with the default classes of the part, so a class here
 52     * replaces the default class it conflicts with. The root's classes go in
 53     * `className`.
 54     */
 55    classNames?: Partial<Record<ComboBoxPart, string>>;
 56  }
 57  
 58  /**
 59   * A ComboBox built on React Aria Components, styled with Tailwind CSS.
 60   *
 61   * Every part carries a `data-part` attribute, and the root and the popover a
 62   * `data-size` attribute. Customize it with Tailwind classes: `className` for
 63   * the root and `classNames` for the other parts, merged with `tailwind-merge`
 64   * so that a class replaces the default class it conflicts with. The popover
 65   * renders inside the root, so color tokens set on the root (for example
 66   * `[--color-accent:var(--color-brand)]`) apply to the whole ComboBox.
 67   */
 68  export function ComboBox({
 69    items,
 70    label,
 71    placeholder,
 72    description,
 73    errorMessage,
 74    size = 'medium',
 75    className,
 76    classNames = {},
 77    ...props
 78  }: ComboBoxProps) {
 79    // The popover is portaled into the root, so it inherits the root's styles
 80    // and the color tokens set on it.
 81    const [root, setRoot] = useState<HTMLDivElement | null>(null);
 82    const small = size === 'small';
 83  
 84    return (
 85      <AriaComboBox
 86        {...props}
 87        ref={setRoot}
 88        items={items}
 89        data-part="root"
 90        data-size={size}
 91        className={(renderProps) =>
 92          twMerge(
 93            'group/combobox flex w-60 flex-col gap-1.5',
 94            typeof className === 'function' ? className(renderProps) : className,
 95          )
 96        }
 97      >
 98        <Label
 99          data-part="label"
100          className={twMerge(
101            'text-xs/4 font-semibold text-text',
102            'group-disabled/combobox:text-text-disabled',
103            classNames.label,
104          )}
105        >
106          {label}
107        </Label>
108        <Group
109          data-part="field"
110          className={twMerge(
111            // The field-* variants are defined in index.css.
112            // The input inherits its font and text color from the field.
113            'flex h-10 items-center gap-1 rounded-lg border border-solid',
114            'text-sm/5 font-normal text-text',
115            'border-border bg-field ps-3 pe-1 outline-0 outline-offset-0',
116            'outline-transparent transition-[border-color,outline-color]',
117            'duration-150 ease-out outline-solid',
118            'motion-reduce:transition-none',
119            'field-hovered:border-border-strong',
120            'field-focused:border-accent field-focused:outline-2',
121            'field-focused:outline-focus',
122            'field-invalid:border-danger',
123            'field-invalid:field-focused:outline-danger-focus',
124            'field-disabled:border-border field-disabled:bg-field-disabled',
125            'field-disabled:text-text-disabled',
126            small && 'h-8 rounded-md ps-2.5',
127            classNames.field,
128          )}
129        >
130          <Input
131            data-part="input"
132            placeholder={placeholder}
133            className={twMerge(
134              'min-w-0 flex-1 border-0 bg-transparent p-0 outline-none',
135              'placeholder:text-text-soft',
136              'disabled:placeholder:text-text-disabled',
137              classNames.input,
138            )}
139          />
140          <Button
141            data-part="button"
142            className={twMerge(
143              'group/button flex size-8 shrink-0 cursor-default items-center',
144              'justify-center rounded-md border-0 bg-transparent p-0',
145              'transition-[background-color] duration-150 ease-out',
146              'outline-none',
147              'hover:bg-hover',
148              'disabled:bg-transparent',
149              'motion-reduce:transition-none',
150              'pressed:bg-pressed',
151              small && 'size-6 rounded-sm',
152              classNames.button,
153            )}
154          >
155            <ChevronIcon
156              data-part="icon"
157              className={twMerge(
158                'shrink-0 text-text-soft',
159                'group-disabled/button:text-text-disabled',
160                'transition-[rotate] duration-150 ease-out',
161                'group-open/combobox:rotate-180',
162                'motion-reduce:transition-none',
163                classNames.icon,
164              )}
165            />
166          </Button>
167        </Group>
168        {description && (
169          <Text
170            slot="description"
171            data-part="description"
172            className={twMerge(
173              'text-xs/4 font-normal text-text-soft',
174              classNames.description,
175            )}
176          >
177            {description}
178          </Text>
179        )}
180        {errorMessage && (
181          <FieldError
182            data-part="error"
183            className={twMerge(
184              'text-xs/4 font-normal text-danger-text',
185              classNames.error,
186            )}
187          >
188            {errorMessage}
189          </FieldError>
190        )}
191        <Popover
192          data-part="popover"
193          data-size={size}
194          offset={4}
195          maxHeight={280}
196          UNSTABLE_portalContainer={root ?? undefined}
197          className={twMerge(
198            'flex w-(--trigger-width) flex-col rounded-[10px] border border-solid',
199            'border-border bg-popover p-1 shadow-[0_8px_24px_0] shadow-shadow',
200            'transition-[opacity,translate] duration-150 ease-out',
201            'motion-reduce:transition-none',
202            'entering:-translate-y-1 entering:opacity-0',
203            'placement-top:entering:translate-y-1',
204            'exiting:-translate-y-1 exiting:opacity-0 exiting:duration-100',
205            'exiting:ease-in',
206            'placement-top:exiting:translate-y-1',
207            small && 'rounded-lg',
208            classNames.popover,
209          )}
210        >
211          <ListBox
212            data-part="listbox"
213            className={twMerge(
214              'flex min-h-0 flex-1 flex-col overflow-y-auto outline-none',
215              classNames.listbox,
216            )}
217          >
218            {(item: ComboBoxItem) => (
219              <ListBoxItem
220                id={item.id}
221                textValue={item.name}
222                data-part="option"
223                className={twMerge(
224                  'group/option flex h-8 cursor-default items-center gap-2',
225                  'rounded-md px-2 outline-none',
226                  'hover:bg-hover',
227                  'focus:bg-hover',
228                  'disabled:bg-transparent',
229                  small && 'h-7 rounded-sm',
230                  classNames.option,
231                )}
232              >
233                <CheckIcon
234                  data-part="check"
235                  className={twMerge(
236                    'invisible shrink-0 text-accent',
237                    'group-disabled/option:invisible',
238                    'group-selected/option:visible',
239                    classNames.check,
240                  )}
241                />
242                <span
243                  data-part="option-label"
244                  className={twMerge(
245                    'min-w-0 truncate text-sm/5 font-normal text-text',
246                    'group-disabled/option:text-text-disabled',
247                    'group-selected/option:font-semibold',
248                    classNames['option-label'],
249                  )}
250                >
251                  {item.name}
252                </span>
253              </ListBoxItem>
254            )}
255          </ListBox>
256        </Popover>
257      </AriaComboBox>
258    );
259  }
```

### `src/index.css` (changed)

```css
 1  /* Classes come from the app's source only, not from the saved docs or the spec. */
 2  @import 'tailwindcss' source('../src');
 3  @import './tokens.css';
 4  
 5  @plugin 'tailwindcss-react-aria-components';
 6  
 7  /*
 8   * States of the ComboBox's field, for the component's own default styles.
 9   * `:where()` adds no specificity, so any class a user adds to the field wins
10   * over the defaults (for example `hover:border-brand`). They are declared from
11   * the weakest state to the strongest, so the stronger state wins a conflict:
12   * disabled, then invalid, then focused, then hovered.
13   */
14  @custom-variant field-hovered (&:where([data-hovered]));
15  @custom-variant field-focused (&:where([data-focus-within]));
16  @custom-variant field-invalid (&:where([data-invalid]));
17  @custom-variant field-disabled (&:where([data-disabled]));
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
 
@@ -19,6 +21,21 @@
   name: string;
 }
 
+/** The parts under the root, by their `data-part` attribute. */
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
@@ -29,13 +46,24 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /**
+   * Tailwind classes for the parts under the root, keyed by `data-part`.
+   * They are merged with the default classes of the part, so a class here
+   * replaces the default class it conflicts with. The root's classes go in
+   * `className`.
+   */
+  classNames?: Partial<Record<ComboBoxPart, string>>;
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Tailwind CSS.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * `data-size` attribute. Customize it with Tailwind classes: `className` for
+ * the root and `classNames` for the other parts, merged with `tailwind-merge`
+ * so that a class replaces the default class it conflicts with. The popover
+ * renders inside the root, so color tokens set on the root (for example
+ * `[--color-accent:var(--color-brand)]`) apply to the whole ComboBox.
  */
 export function ComboBox({
   items,
@@ -44,31 +72,184 @@
   description,
   errorMessage,
   size = 'medium',
+  className,
+  classNames = {},
   ...props
 }: ComboBoxProps) {
+  // The popover is portaled into the root, so it inherits the root's styles
+  // and the color tokens set on it.
+  const [root, setRoot] = useState<HTMLDivElement | null>(null);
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
+      ref={setRoot}
+      items={items}
+      data-part="root"
+      data-size={size}
+      className={(renderProps) =>
+        twMerge(
+          'group/combobox flex w-60 flex-col gap-1.5',
+          typeof className === 'function' ? className(renderProps) : className,
+        )
+      }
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
+          // The field-* variants are defined in index.css.
+          // The input inherits its font and text color from the field.
+          'flex h-10 items-center gap-1 rounded-lg border border-solid',
+          'text-sm/5 font-normal text-text',
+          'border-border bg-field ps-3 pe-1 outline-0 outline-offset-0',
+          'outline-transparent transition-[border-color,outline-color]',
+          'duration-150 ease-out outline-solid',
+          'motion-reduce:transition-none',
+          'field-hovered:border-border-strong',
+          'field-focused:border-accent field-focused:outline-2',
+          'field-focused:outline-focus',
+          'field-invalid:border-danger',
+          'field-invalid:field-focused:outline-danger-focus',
+          'field-disabled:border-border field-disabled:bg-field-disabled',
+          'field-disabled:text-text-disabled',
+          small && 'h-8 rounded-md ps-2.5',
+          classNames.field,
+        )}
+      >
+        <Input
+          data-part="input"
+          placeholder={placeholder}
+          className={twMerge(
+            'min-w-0 flex-1 border-0 bg-transparent p-0 outline-none',
+            'placeholder:text-text-soft',
+            'disabled:placeholder:text-text-disabled',
+            classNames.input,
+          )}
+        />
+        <Button
+          data-part="button"
+          className={twMerge(
+            'group/button flex size-8 shrink-0 cursor-default items-center',
+            'justify-center rounded-md border-0 bg-transparent p-0',
+            'transition-[background-color] duration-150 ease-out',
+            'outline-none',
+            'hover:bg-hover',
+            'disabled:bg-transparent',
+            'motion-reduce:transition-none',
+            'pressed:bg-pressed',
+            small && 'size-6 rounded-sm',
+            classNames.button,
+          )}
+        >
+          <ChevronIcon
+            data-part="icon"
+            className={twMerge(
+              'shrink-0 text-text-soft',
+              'group-disabled/button:text-text-disabled',
+              'transition-[rotate] duration-150 ease-out',
+              'group-open/combobox:rotate-180',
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
+        UNSTABLE_portalContainer={root ?? undefined}
+        className={twMerge(
+          'flex w-(--trigger-width) flex-col rounded-[10px] border border-solid',
+          'border-border bg-popover p-1 shadow-[0_8px_24px_0] shadow-shadow',
+          'transition-[opacity,translate] duration-150 ease-out',
+          'motion-reduce:transition-none',
+          'entering:-translate-y-1 entering:opacity-0',
+          'placement-top:entering:translate-y-1',
+          'exiting:-translate-y-1 exiting:opacity-0 exiting:duration-100',
+          'exiting:ease-in',
+          'placement-top:exiting:translate-y-1',
+          small && 'rounded-lg',
+          classNames.popover,
+        )}
+      >
+        <ListBox
+          data-part="listbox"
+          className={twMerge(
+            'flex min-h-0 flex-1 flex-col overflow-y-auto outline-none',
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
+                'group/option flex h-8 cursor-default items-center gap-2',
+                'rounded-md px-2 outline-none',
+                'hover:bg-hover',
+                'focus:bg-hover',
+                'disabled:bg-transparent',
+                small && 'h-7 rounded-sm',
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

```diff
--- a/src/index.css
+++ b/src/index.css
@@ -3,3 +3,15 @@
 @import './tokens.css';
 
 @plugin 'tailwindcss-react-aria-components';
+
+/*
+ * States of the ComboBox's field, for the component's own default styles.
+ * `:where()` adds no specificity, so any class a user adds to the field wins
+ * over the defaults (for example `hover:border-brand`). They are declared from
+ * the weakest state to the strongest, so the stronger state wins a conflict:
+ * disabled, then invalid, then focused, then hovered.
+ */
+@custom-variant field-hovered (&:where([data-hovered]));
+@custom-variant field-focused (&:where([data-focus-within]));
+@custom-variant field-invalid (&:where([data-invalid]));
+@custom-variant field-disabled (&:where([data-disabled]));
```
