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
The ComboBox is styled to the spec. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass. In the screenshots the default, small, selected, invalid, disabled and open-list cases look right. I only looked at `page.png` and `open.png`. I didn't open `open-custom.png`. I also haven't checked the opening and closing animation, the above-the-field placement, or the hover, pressed and focus-ring states.

## How to customize it

- **Root:** pass `className`. It takes a string or a function, as in React Aria.
- **Any part:** pass `classNames`, keyed by the spec's part names. These are `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check` and `option-label`. For example, `classNames={{ field: 'hover:border-accent rounded-xl' }}`.
- **One state:** use the same variants as the defaults, such as `hover:`, `focus-within:`, `invalid:`, `disabled:`, `pressed:` and `entering:`. Your class replaces the default for the same property and variant, and the defaults are merged with `tailwind-merge`. For size-dependent values, the defaults use `group-data-[size=small]/root:` on the field, button and icon. On the popover they use `data-[size=small]:`, and on the option `group-data-[size=small]/popover:`.
- **Color tokens for one ComboBox:** put theme-variable overrides on the root `className`, such as `className="[--color-border:...] [--color-accent:...]"`. The popover renders outside the root, so the component copies any class containing `[--` from the root `className` onto the popover.

There are no props that switch a look on or off.

Two limits:

- **Token copying:** the copy to the popover is a plain match on `[--`. A variant-prefixed override such as `hover:[--x:...]` is copied too.
- **State combinations:** the field's border follows the spec's state priority through explicit combination classes in the defaults, such as `invalid:hover:border-danger`. Overriding a border for one combined state means writing the same combination.

The changes are all in `src/ComboBox.tsx`.
```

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
 13  import type {
 14    ComboBoxProps as AriaComboBoxProps,
 15    ComboBoxRenderProps,
 16  } from 'react-aria-components';
 17  import { twMerge } from 'tailwind-merge';
 18  
 19  import { CheckIcon, ChevronIcon } from './icons';
 20  
 21  export type ComboBoxPart =
 22    | 'label'
 23    | 'field'
 24    | 'input'
 25    | 'button'
 26    | 'icon'
 27    | 'description'
 28    | 'error'
 29    | 'popover'
 30    | 'listbox'
 31    | 'option'
 32    | 'check'
 33    | 'option-label';
 34  
 35  /**
 36   * The default classes of the root and of every part. A user's classes are
 37   * merged after these with `tailwind-merge`, so they win on any conflict,
 38   * including conflicts within one state (`hover:border-...`).
 39   */
 40  const styles = {
 41    root: 'group/root flex w-60 flex-col gap-1.5',
 42    label:
 43      'text-xs/4 font-semibold text-text group-data-[disabled]/root:text-text-disabled',
 44    field: twMerge(
 45      `
 46        flex h-10 items-center gap-1 rounded-lg border border-solid border-border
 47        bg-field ps-3 pe-1
 48      `,
 49      'outline-2 outline-offset-0 outline-transparent outline-solid',
 50      `
 51        transition-[border-color,outline-color] duration-150 ease-out
 52        motion-reduce:transition-none
 53      `,
 54      `
 55        group-data-[size=small]/root:h-8 group-data-[size=small]/root:rounded-md
 56        group-data-[size=small]/root:ps-2.5
 57      `,
 58      'hover:border-border-strong',
 59      'focus-within:border-accent focus-within:outline-focus',
 60      'focus-within:hover:border-accent',
 61      `
 62        invalid:border-danger
 63        invalid:hover:border-danger
 64      `,
 65      `
 66        invalid:focus-within:border-danger
 67        invalid:focus-within:outline-danger-focus
 68      `,
 69      'invalid:focus-within:hover:border-danger',
 70      `
 71        disabled:border-border disabled:bg-field-disabled
 72        disabled:outline-transparent
 73      `,
 74    ),
 75    input:
 76      'min-w-0 flex-1 border-0 bg-transparent p-0 text-sm/5 font-normal text-text outline-none placeholder:text-text-soft disabled:text-text-disabled disabled:placeholder:text-text-disabled',
 77    button: twMerge(
 78      `
 79        grid size-8 shrink-0 place-items-center rounded-md border-0 bg-transparent
 80        p-0 outline-none
 81      `,
 82      `
 83        transition-[background-color] duration-150 ease-out
 84        motion-reduce:transition-none
 85      `,
 86      `
 87        group-data-[size=small]/root:size-6
 88        group-data-[size=small]/root:rounded-sm
 89      `,
 90      `
 91        hover:bg-hover
 92        disabled:bg-transparent
 93        pressed:bg-pressed
 94      `,
 95    ),
 96    icon: 'shrink-0 text-text-soft transition-transform duration-150 ease-out group-data-[disabled]/root:text-text-disabled group-data-[open]/root:rotate-180 motion-reduce:transition-none',
 97    description: 'text-xs/4 font-normal text-text-soft',
 98    error: 'text-xs/4 font-normal text-danger-text',
 99    popover: twMerge(
100      `
101        group/popover flex w-(--trigger-width) flex-col overflow-hidden
102        rounded-[10px] border border-solid border-border bg-popover p-1
103      `,
104      'shadow-[0_8px_24px_0_var(--color-shadow)]',
105      'data-[size=small]:rounded-lg',
106      `
107        transition-[opacity,translate] duration-150 ease-out
108        motion-reduce:transition-none
109      `,
110      'entering:-translate-y-1 entering:opacity-0',
111      `
112        exiting:-translate-y-1 exiting:opacity-0 exiting:duration-100
113        exiting:ease-in
114      `,
115      `
116        placement-top:entering:translate-y-1
117        placement-top:exiting:translate-y-1
118      `,
119    ),
120    listbox: 'min-h-0 overflow-auto outline-none',
121    option: twMerge(
122      `
123        group/option flex h-8 cursor-default items-center gap-2 rounded-md
124        bg-transparent px-2 outline-none
125      `,
126      `
127        group-data-[size=small]/popover:h-7
128        group-data-[size=small]/popover:rounded-sm
129      `,
130      `
131        hover:bg-hover
132        focus:bg-hover
133        disabled:bg-transparent
134      `,
135    ),
136    check:
137      'invisible shrink-0 text-accent group-data-[selected]/option:group-not-data-[disabled]/option:visible',
138    'option-label':
139      'text-sm/5 font-normal text-text group-data-[selected]/option:font-semibold group-data-[disabled]/option:text-text-disabled',
140  } satisfies Record<'root' | ComboBoxPart, string>;
141  
142  export interface ComboBoxItem {
143    id: string;
144    name: string;
145  }
146  
147  export interface ComboBoxProps extends AriaComboBoxPropsBase {
148    items: ComboBoxItem[];
149    label: string;
150    placeholder?: string;
151    description?: string;
152    errorMessage?: string;
153    size?: 'small' | 'medium';
154    /**
155     * Tailwind classes for the parts, merged after the defaults with
156     * `tailwind-merge`: `classNames={{ field: 'hover:border-accent' }}`.
157     * The root takes `className`.
158     */
159    classNames?: Partial<Record<ComboBoxPart, string>>;
160  }
161  
162  type AriaComboBoxPropsBase = Omit<
163    AriaComboBoxProps<ComboBoxItem>,
164    'children' | 'items'
165  >;
166  
167  /**
168   * A ComboBox built on React Aria Components, styled with Tailwind CSS.
169   *
170   * Customize it with Tailwind classes: `className` for the root and
171   * `classNames` for each part. Color tokens can be changed for one ComboBox
172   * with arbitrary properties on `className`, e.g. `[--color-border:red]`; they
173   * are copied to the popover, which renders outside the root.
174   */
175  export function ComboBox({
176    items,
177    label,
178    placeholder,
179    description,
180    errorMessage,
181    size = 'medium',
182    className,
183    classNames,
184    ...props
185  }: ComboBoxProps) {
186    const part = (name: ComboBoxPart) =>
187      twMerge(styles[name], classNames?.[name]);
188    const resolve = (values: ComboBoxRenderProps) =>
189      typeof className === 'function'
190        ? className({ ...values, defaultClassName: undefined })
191        : className;
192  
193    return (
194      <AriaComboBox
195        {...props}
196        items={items}
197        data-part="root"
198        data-size={size}
199        className={(values) => twMerge(styles.root, resolve(values))}
200      >
201        {(values) => (
202          <>
203            <Label data-part="label" className={part('label')}>
204              {label}
205            </Label>
206            <Group data-part="field" className={part('field')}>
207              <Input
208                data-part="input"
209                placeholder={placeholder}
210                className={part('input')}
211              />
212              <Button data-part="button" className={part('button')}>
213                <ChevronIcon data-part="icon" className={part('icon')} />
214              </Button>
215            </Group>
216            {description && (
217              <Text
218                slot="description"
219                data-part="description"
220                className={part('description')}
221              >
222                {description}
223              </Text>
224            )}
225            {errorMessage && (
226              <FieldError data-part="error" className={part('error')}>
227                {errorMessage}
228              </FieldError>
229            )}
230            <Popover
231              data-part="popover"
232              data-size={size}
233              offset={4}
234              maxHeight={280}
235              className={twMerge(
236                part('popover'),
237                (resolve(values) ?? '')
238                  .split(/\s+/)
239                  .filter((c) => c.includes('[--'))
240                  .join(' '),
241              )}
242            >
243              <ListBox data-part="listbox" className={part('listbox')}>
244                {(item: ComboBoxItem) => (
245                  <ListBoxItem
246                    id={item.id}
247                    textValue={item.name}
248                    data-part="option"
249                    className={part('option')}
250                  >
251                    <CheckIcon data-part="check" className={part('check')} />
252                    <span
253                      data-part="option-label"
254                      className={part('option-label')}
255                    >
256                      {item.name}
257                    </span>
258                  </ListBoxItem>
259                )}
260              </ListBox>
261            </Popover>
262          </>
263        )}
264      </AriaComboBox>
265    );
266  }
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -10,32 +10,167 @@
   Popover,
   Text,
 } from 'react-aria-components';
-import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
+import type {
+  ComboBoxProps as AriaComboBoxProps,
+  ComboBoxRenderProps,
+} from 'react-aria-components';
+import { twMerge } from 'tailwind-merge';
 
 import { CheckIcon, ChevronIcon } from './icons';
 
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
+/**
+ * The default classes of the root and of every part. A user's classes are
+ * merged after these with `tailwind-merge`, so they win on any conflict,
+ * including conflicts within one state (`hover:border-...`).
+ */
+const styles = {
+  root: 'group/root flex w-60 flex-col gap-1.5',
+  label:
+    'text-xs/4 font-semibold text-text group-data-[disabled]/root:text-text-disabled',
+  field: twMerge(
+    `
+      flex h-10 items-center gap-1 rounded-lg border border-solid border-border
+      bg-field ps-3 pe-1
+    `,
+    'outline-2 outline-offset-0 outline-transparent outline-solid',
+    `
+      transition-[border-color,outline-color] duration-150 ease-out
+      motion-reduce:transition-none
+    `,
+    `
+      group-data-[size=small]/root:h-8 group-data-[size=small]/root:rounded-md
+      group-data-[size=small]/root:ps-2.5
+    `,
+    'hover:border-border-strong',
+    'focus-within:border-accent focus-within:outline-focus',
+    'focus-within:hover:border-accent',
+    `
+      invalid:border-danger
+      invalid:hover:border-danger
+    `,
+    `
+      invalid:focus-within:border-danger
+      invalid:focus-within:outline-danger-focus
+    `,
+    'invalid:focus-within:hover:border-danger',
+    `
+      disabled:border-border disabled:bg-field-disabled
+      disabled:outline-transparent
+    `,
+  ),
+  input:
+    'min-w-0 flex-1 border-0 bg-transparent p-0 text-sm/5 font-normal text-text outline-none placeholder:text-text-soft disabled:text-text-disabled disabled:placeholder:text-text-disabled',
+  button: twMerge(
+    `
+      grid size-8 shrink-0 place-items-center rounded-md border-0 bg-transparent
+      p-0 outline-none
+    `,
+    `
+      transition-[background-color] duration-150 ease-out
+      motion-reduce:transition-none
+    `,
+    `
+      group-data-[size=small]/root:size-6
+      group-data-[size=small]/root:rounded-sm
+    `,
+    `
+      hover:bg-hover
+      disabled:bg-transparent
+      pressed:bg-pressed
+    `,
+  ),
+  icon: 'shrink-0 text-text-soft transition-transform duration-150 ease-out group-data-[disabled]/root:text-text-disabled group-data-[open]/root:rotate-180 motion-reduce:transition-none',
+  description: 'text-xs/4 font-normal text-text-soft',
+  error: 'text-xs/4 font-normal text-danger-text',
+  popover: twMerge(
+    `
+      group/popover flex w-(--trigger-width) flex-col overflow-hidden
+      rounded-[10px] border border-solid border-border bg-popover p-1
+    `,
+    'shadow-[0_8px_24px_0_var(--color-shadow)]',
+    'data-[size=small]:rounded-lg',
+    `
+      transition-[opacity,translate] duration-150 ease-out
+      motion-reduce:transition-none
+    `,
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
+  listbox: 'min-h-0 overflow-auto outline-none',
+  option: twMerge(
+    `
+      group/option flex h-8 cursor-default items-center gap-2 rounded-md
+      bg-transparent px-2 outline-none
+    `,
+    `
+      group-data-[size=small]/popover:h-7
+      group-data-[size=small]/popover:rounded-sm
+    `,
+    `
+      hover:bg-hover
+      focus:bg-hover
+      disabled:bg-transparent
+    `,
+  ),
+  check:
+    'invisible shrink-0 text-accent group-data-[selected]/option:group-not-data-[disabled]/option:visible',
+  'option-label':
+    'text-sm/5 font-normal text-text group-data-[selected]/option:font-semibold group-data-[disabled]/option:text-text-disabled',
+} satisfies Record<'root' | ComboBoxPart, string>;
+
 export interface ComboBoxItem {
   id: string;
   name: string;
 }
 
-export interface ComboBoxProps extends Omit<
-  AriaComboBoxProps<ComboBoxItem>,
-  'children' | 'items'
-> {
+export interface ComboBoxProps extends AriaComboBoxPropsBase {
   items: ComboBoxItem[];
   label: string;
   placeholder?: string;
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /**
+   * Tailwind classes for the parts, merged after the defaults with
+   * `tailwind-merge`: `classNames={{ field: 'hover:border-accent' }}`.
+   * The root takes `className`.
+   */
+  classNames?: Partial<Record<ComboBoxPart, string>>;
 }
 
+type AriaComboBoxPropsBase = Omit<
+  AriaComboBoxProps<ComboBoxItem>,
+  'children' | 'items'
+>;
+
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Tailwind CSS.
  *
- * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * Customize it with Tailwind classes: `className` for the root and
+ * `classNames` for each part. Color tokens can be changed for one ComboBox
+ * with arbitrary properties on `className`, e.g. `[--color-border:red]`; they
+ * are copied to the popover, which renders outside the root.
  */
 export function ComboBox({
   items,
@@ -44,35 +179,88 @@
   description,
   errorMessage,
   size = 'medium',
+  className,
+  classNames,
   ...props
 }: ComboBoxProps) {
+  const part = (name: ComboBoxPart) =>
+    twMerge(styles[name], classNames?.[name]);
+  const resolve = (values: ComboBoxRenderProps) =>
+    typeof className === 'function'
+      ? className({ ...values, defaultClassName: undefined })
+      : className;
+
   return (
-    <AriaComboBox {...props} items={items} data-part="root" data-size={size}>
-      <Label data-part="label">{label}</Label>
-      <Group data-part="field">
-        <Input data-part="input" placeholder={placeholder} />
-        <Button data-part="button">
-          <ChevronIcon data-part="icon" />
-        </Button>
-      </Group>
-      {description && (
-        <Text slot="description" data-part="description">
-          {description}
-        </Text>
-      )}
-      {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
-      )}
-      <Popover data-part="popover" data-size={size} offset={4} maxHeight={280}>
-        <ListBox data-part="listbox">
-          {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
-            </ListBoxItem>
+    <AriaComboBox
+      {...props}
+      items={items}
+      data-part="root"
+      data-size={size}
+      className={(values) => twMerge(styles.root, resolve(values))}
+    >
+      {(values) => (
+        <>
+          <Label data-part="label" className={part('label')}>
+            {label}
+          </Label>
+          <Group data-part="field" className={part('field')}>
+            <Input
+              data-part="input"
+              placeholder={placeholder}
+              className={part('input')}
+            />
+            <Button data-part="button" className={part('button')}>
+              <ChevronIcon data-part="icon" className={part('icon')} />
+            </Button>
+          </Group>
+          {description && (
+            <Text
+              slot="description"
+              data-part="description"
+              className={part('description')}
+            >
+              {description}
+            </Text>
+          )}
+          {errorMessage && (
+            <FieldError data-part="error" className={part('error')}>
+              {errorMessage}
+            </FieldError>
           )}
-        </ListBox>
-      </Popover>
+          <Popover
+            data-part="popover"
+            data-size={size}
+            offset={4}
+            maxHeight={280}
+            className={twMerge(
+              part('popover'),
+              (resolve(values) ?? '')
+                .split(/\s+/)
+                .filter((c) => c.includes('[--'))
+                .join(' '),
+            )}
+          >
+            <ListBox data-part="listbox" className={part('listbox')}>
+              {(item: ComboBoxItem) => (
+                <ListBoxItem
+                  id={item.id}
+                  textValue={item.name}
+                  data-part="option"
+                  className={part('option')}
+                >
+                  <CheckIcon data-part="check" className={part('check')} />
+                  <span
+                    data-part="option-label"
+                    className={part('option-label')}
+                  >
+                    {item.name}
+                  </span>
+                </ListBoxItem>
+              )}
+            </ListBox>
+          </Popover>
+        </>
+      )}
     </AriaComboBox>
   );
 }
```
