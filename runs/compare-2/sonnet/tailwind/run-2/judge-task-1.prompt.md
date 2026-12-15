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
The ComboBox in `src/ComboBox.tsx` is now styled with Tailwind to match `SPEC.md`. `pnpm typecheck`, `pnpm lint` and `pnpm build` pass, and `pnpm screenshot` ran.

I only looked at two of the screenshots: the page and the open list with a selected option. They look right: the checkmark, bold label, `hover` fill, field states and chevron rotation. I didn't check the flipped-above popover, the open/close animations or the custom open list. I also didn't check the CSS cascade order of the combined states (for example a hovered invalid field).

I also added the popover's open and close keyframes to `src/index.css`.

**How a user customizes it**

- **Root:** pass `className` (a string or a function) and it is merged after the defaults with `tailwind-merge`. For example, `className="w-80"` changes the width.
- **Any part:** pass `classNames={{ field: '…', input: '…', … }}`. The keys are the spec's `data-part` names: `root`, `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check` and `option-label`. Each value is merged after that part's defaults.
- **One state:** use the same variant the default uses. For example, `classNames={{ field: 'hover:border-danger' }}` replaces the hovered border, and `classNames={{ option: 'focus:bg-accent-soft' }}` replaces the focused-option fill. The variants come from `tailwindcss-react-aria-components`: `hover:`, `focus:`, `focus-within:`, `invalid:`, `disabled:`, `pressed:`, `selected:`, `entering:`, `exiting:`, `group-selected/option:`, `group-open/combobox:` and so on.
- **Color tokens for one ComboBox:** set the CSS variables on the root, for example `className="[--color-accent:var(--color-brand)] [--color-focus:var(--color-brand-focus)]"`. Every utility reads the theme variables, so the change applies only to that ComboBox.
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
 13  import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 14  import { clsx } from 'clsx';
 15  import { extendTailwindMerge } from 'tailwind-merge';
 16  
 17  import { CheckIcon, ChevronIcon } from './icons';
 18  
 19  const twMerge = extendTailwindMerge({
 20    extend: {
 21      theme: {
 22        color: [
 23          'surface',
 24          'field',
 25          'field-disabled',
 26          'popover',
 27          'text',
 28          'text-soft',
 29          'text-disabled',
 30          'border',
 31          'border-strong',
 32          'accent',
 33          'accent-soft',
 34          'focus',
 35          'danger',
 36          'danger-text',
 37          'danger-focus',
 38          'brand',
 39          'brand-soft',
 40          'brand-focus',
 41          'hover',
 42          'pressed',
 43          'shadow',
 44        ],
 45      },
 46    },
 47  });
 48  
 49  export type ComboBoxPart =
 50    | 'root'
 51    | 'label'
 52    | 'field'
 53    | 'input'
 54    | 'button'
 55    | 'icon'
 56    | 'description'
 57    | 'error'
 58    | 'popover'
 59    | 'listbox'
 60    | 'option'
 61    | 'check'
 62    | 'option-label';
 63  
 64  const SIZES = {
 65    medium: {
 66      field: 'h-10 rounded-lg pl-3',
 67      button: 'size-8 rounded-md',
 68      popover: 'rounded-[10px]',
 69      option: 'h-8 rounded-md',
 70    },
 71    small: {
 72      field: 'h-8 rounded-md pl-2.5',
 73      button: 'size-6 rounded-sm',
 74      popover: 'rounded-lg',
 75      option: 'h-7 rounded-sm',
 76    },
 77  };
 78  
 79  const BASE: Record<ComboBoxPart, string> = {
 80    root: 'group/combobox flex w-60 flex-col gap-1.5',
 81    label:
 82      'text-xs/4 font-semibold text-text group-disabled/combobox:text-text-disabled',
 83    field: clsx(
 84      'flex items-center gap-1 pr-1',
 85      'border border-solid border-border bg-field',
 86      'outline-2 outline-offset-0 outline-transparent outline-solid',
 87      `
 88        transition-[border-color,outline-color] duration-150 ease-out
 89        motion-reduce:transition-none
 90      `,
 91      'hover:border-border-strong',
 92      'focus-within:border-accent focus-within:outline-focus',
 93      `
 94        invalid:border-danger
 95        invalid:focus-within:border-danger
 96        invalid:focus-within:outline-danger-focus
 97      `,
 98      `
 99        disabled:border-border disabled:bg-field-disabled
100        disabled:outline-transparent
101      `,
102    ),
103    input:
104      'min-w-0 flex-1 appearance-none border-0 bg-transparent p-0 text-sm/5 font-normal text-text outline-none placeholder:text-text-soft disabled:text-text-disabled disabled:placeholder:text-text-disabled',
105    button: clsx(
106      `
107        flex shrink-0 items-center justify-center border-0 bg-transparent p-0
108        outline-none
109      `,
110      `
111        transition-colors duration-150 ease-out
112        motion-reduce:transition-none
113      `,
114      `
115        hover:bg-hover
116        pressed:bg-pressed
117      `,
118      'disabled:bg-transparent',
119    ),
120    icon: clsx(
121      `
122        text-text-soft transition-transform duration-150 ease-out
123        motion-reduce:transition-none
124      `,
125      'group-data-open/combobox:rotate-180',
126      'group-data-disabled/combobox:text-text-disabled',
127    ),
128    description: 'text-xs/4 font-normal text-text-soft',
129    error: 'text-xs/4 font-normal text-danger-text',
130    popover: clsx(
131      `
132        box-border flex w-(--trigger-width) flex-col border border-solid
133        border-border bg-popover p-1
134      `,
135      'shadow-[0_8px_24px_0_var(--color-shadow)]',
136      'placement-top:[--popover-slide:4px]',
137      `
138        motion-reduce:animate-none
139        entering:animate-popover-in
140        exiting:animate-popover-out
141      `,
142    ),
143    listbox: 'min-h-0 flex-1 overflow-auto outline-none',
144    option: clsx(
145      'group/option flex cursor-default items-center gap-2 px-2 outline-none',
146      `
147        bg-transparent
148        hover:bg-hover
149        focus:bg-hover
150      `,
151      `
152        disabled:bg-transparent
153        disabled:hover:bg-transparent
154      `,
155    ),
156    check: clsx(
157      `
158        invisible shrink-0 text-accent
159        group-selected/option:visible
160      `,
161      'group-disabled/option:invisible',
162    ),
163    'option-label': clsx(
164      `
165        text-sm/5 font-normal text-text
166        group-selected/option:font-semibold
167      `,
168      'group-disabled/option:text-text-disabled',
169    ),
170  };
171  
172  export interface ComboBoxItem {
173    id: string;
174    name: string;
175  }
176  
177  export interface ComboBoxProps extends Omit<
178    AriaComboBoxProps<ComboBoxItem>,
179    'children' | 'items'
180  > {
181    items: ComboBoxItem[];
182    label: string;
183    placeholder?: string;
184    description?: string;
185    errorMessage?: string;
186    size?: 'small' | 'medium';
187    /**
188     * Tailwind classes per part. They are merged after the defaults with
189     * tailwind-merge, so a class replaces the default one for the same
190     * property and variant (e.g. `hover:border-danger` on `field`).
191     */
192    classNames?: Partial<Record<ComboBoxPart, string>>;
193  }
194  
195  /**
196   * A ComboBox built on React Aria Components, with no styles yet.
197   *
198   * Every part carries a `data-part` attribute, and the root and the popover a
199   * `data-size` attribute. Keep the `data-part` attributes on the same elements.
200   */
201  export function ComboBox({
202    items,
203    label,
204    placeholder,
205    description,
206    errorMessage,
207    size = 'medium',
208    classNames,
209    className,
210    ...props
211  }: ComboBoxProps) {
212    const s = SIZES[size];
213    const partClass = (part: ComboBoxPart, sized?: string) =>
214      twMerge(BASE[part], sized, classNames?.[part]);
215    return (
216      <AriaComboBox
217        {...props}
218        items={items}
219        data-part="root"
220        data-size={size}
221        className={(values) =>
222          twMerge(
223            partClass('root'),
224            typeof className === 'function'
225              ? className({ ...values, defaultClassName: undefined })
226              : className,
227          )
228        }
229      >
230        <Label data-part="label" className={partClass('label')}>
231          {label}
232        </Label>
233        <Group data-part="field" className={partClass('field', s.field)}>
234          <Input
235            data-part="input"
236            placeholder={placeholder}
237            className={partClass('input')}
238          />
239          <Button data-part="button" className={partClass('button', s.button)}>
240            <ChevronIcon data-part="icon" className={partClass('icon')} />
241          </Button>
242        </Group>
243        {description && (
244          <Text
245            slot="description"
246            data-part="description"
247            className={partClass('description')}
248          >
249            {description}
250          </Text>
251        )}
252        {errorMessage && (
253          <FieldError data-part="error" className={partClass('error')}>
254            {errorMessage}
255          </FieldError>
256        )}
257        <Popover
258          data-part="popover"
259          data-size={size}
260          offset={4}
261          maxHeight={280}
262          className={partClass('popover', s.popover)}
263        >
264          <ListBox data-part="listbox" className={partClass('listbox')}>
265            {(item: ComboBoxItem) => (
266              <ListBoxItem
267                id={item.id}
268                textValue={item.name}
269                data-part="option"
270                className={partClass('option', s.option)}
271              >
272                <CheckIcon data-part="check" className={partClass('check')} />
273                <span
274                  data-part="option-label"
275                  className={partClass('option-label')}
276                >
277                  {item.name}
278                </span>
279              </ListBoxItem>
280            )}
281          </ListBox>
282        </Popover>
283      </AriaComboBox>
284    );
285  }
```

### `src/index.css` (changed)

```css
 1  /* Classes come from the app's source only, not from the saved docs or the spec. */
 2  @import 'tailwindcss' source('../src');
 3  @import './tokens.css';
 4  
 5  @plugin 'tailwindcss-react-aria-components';
 6  
 7  @theme {
 8    --animate-popover-in: popover-in 150ms ease-out;
 9    --animate-popover-out: popover-out 100ms ease-in forwards;
10  
11    @keyframes popover-in {
12      from {
13        opacity: 0;
14        transform: translateY(var(--popover-slide, -4px));
15      }
16    }
17  
18    @keyframes popover-out {
19      to {
20        opacity: 0;
21        transform: translateY(var(--popover-slide, -4px));
22      }
23    }
24  }
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -11,9 +11,164 @@
   Text,
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
+import { clsx } from 'clsx';
+import { extendTailwindMerge } from 'tailwind-merge';
 
 import { CheckIcon, ChevronIcon } from './icons';
 
+const twMerge = extendTailwindMerge({
+  extend: {
+    theme: {
+      color: [
+        'surface',
+        'field',
+        'field-disabled',
+        'popover',
+        'text',
+        'text-soft',
+        'text-disabled',
+        'border',
+        'border-strong',
+        'accent',
+        'accent-soft',
+        'focus',
+        'danger',
+        'danger-text',
+        'danger-focus',
+        'brand',
+        'brand-soft',
+        'brand-focus',
+        'hover',
+        'pressed',
+        'shadow',
+      ],
+    },
+  },
+});
+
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
+const SIZES = {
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
+const BASE: Record<ComboBoxPart, string> = {
+  root: 'group/combobox flex w-60 flex-col gap-1.5',
+  label:
+    'text-xs/4 font-semibold text-text group-disabled/combobox:text-text-disabled',
+  field: clsx(
+    'flex items-center gap-1 pr-1',
+    'border border-solid border-border bg-field',
+    'outline-2 outline-offset-0 outline-transparent outline-solid',
+    `
+      transition-[border-color,outline-color] duration-150 ease-out
+      motion-reduce:transition-none
+    `,
+    'hover:border-border-strong',
+    'focus-within:border-accent focus-within:outline-focus',
+    `
+      invalid:border-danger
+      invalid:focus-within:border-danger
+      invalid:focus-within:outline-danger-focus
+    `,
+    `
+      disabled:border-border disabled:bg-field-disabled
+      disabled:outline-transparent
+    `,
+  ),
+  input:
+    'min-w-0 flex-1 appearance-none border-0 bg-transparent p-0 text-sm/5 font-normal text-text outline-none placeholder:text-text-soft disabled:text-text-disabled disabled:placeholder:text-text-disabled',
+  button: clsx(
+    `
+      flex shrink-0 items-center justify-center border-0 bg-transparent p-0
+      outline-none
+    `,
+    `
+      transition-colors duration-150 ease-out
+      motion-reduce:transition-none
+    `,
+    `
+      hover:bg-hover
+      pressed:bg-pressed
+    `,
+    'disabled:bg-transparent',
+  ),
+  icon: clsx(
+    `
+      text-text-soft transition-transform duration-150 ease-out
+      motion-reduce:transition-none
+    `,
+    'group-data-open/combobox:rotate-180',
+    'group-data-disabled/combobox:text-text-disabled',
+  ),
+  description: 'text-xs/4 font-normal text-text-soft',
+  error: 'text-xs/4 font-normal text-danger-text',
+  popover: clsx(
+    `
+      box-border flex w-(--trigger-width) flex-col border border-solid
+      border-border bg-popover p-1
+    `,
+    'shadow-[0_8px_24px_0_var(--color-shadow)]',
+    'placement-top:[--popover-slide:4px]',
+    `
+      motion-reduce:animate-none
+      entering:animate-popover-in
+      exiting:animate-popover-out
+    `,
+  ),
+  listbox: 'min-h-0 flex-1 overflow-auto outline-none',
+  option: clsx(
+    'group/option flex cursor-default items-center gap-2 px-2 outline-none',
+    `
+      bg-transparent
+      hover:bg-hover
+      focus:bg-hover
+    `,
+    `
+      disabled:bg-transparent
+      disabled:hover:bg-transparent
+    `,
+  ),
+  check: clsx(
+    `
+      invisible shrink-0 text-accent
+      group-selected/option:visible
+    `,
+    'group-disabled/option:invisible',
+  ),
+  'option-label': clsx(
+    `
+      text-sm/5 font-normal text-text
+      group-selected/option:font-semibold
+    `,
+    'group-disabled/option:text-text-disabled',
+  ),
+};
+
 export interface ComboBoxItem {
   id: string;
   name: string;
@@ -29,6 +184,12 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /**
+   * Tailwind classes per part. They are merged after the defaults with
+   * tailwind-merge, so a class replaces the default one for the same
+   * property and variant (e.g. `hover:border-danger` on `field`).
+   */
+  classNames?: Partial<Record<ComboBoxPart, string>>;
 }
 
 /**
@@ -44,31 +205,77 @@
   description,
   errorMessage,
   size = 'medium',
+  classNames,
+  className,
   ...props
 }: ComboBoxProps) {
+  const s = SIZES[size];
+  const partClass = (part: ComboBoxPart, sized?: string) =>
+    twMerge(BASE[part], sized, classNames?.[part]);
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
+      className={(values) =>
+        twMerge(
+          partClass('root'),
+          typeof className === 'function'
+            ? className({ ...values, defaultClassName: undefined })
+            : className,
+        )
+      }
+    >
+      <Label data-part="label" className={partClass('label')}>
+        {label}
+      </Label>
+      <Group data-part="field" className={partClass('field', s.field)}>
+        <Input
+          data-part="input"
+          placeholder={placeholder}
+          className={partClass('input')}
+        />
+        <Button data-part="button" className={partClass('button', s.button)}>
+          <ChevronIcon data-part="icon" className={partClass('icon')} />
         </Button>
       </Group>
       {description && (
-        <Text slot="description" data-part="description">
+        <Text
+          slot="description"
+          data-part="description"
+          className={partClass('description')}
+        >
           {description}
         </Text>
       )}
       {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
+        <FieldError data-part="error" className={partClass('error')}>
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
+        className={partClass('popover', s.popover)}
+      >
+        <ListBox data-part="listbox" className={partClass('listbox')}>
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
+            <ListBoxItem
+              id={item.id}
+              textValue={item.name}
+              data-part="option"
+              className={partClass('option', s.option)}
+            >
+              <CheckIcon data-part="check" className={partClass('check')} />
+              <span
+                data-part="option-label"
+                className={partClass('option-label')}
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
@@ -3,3 +3,22 @@
 @import './tokens.css';
 
 @plugin 'tailwindcss-react-aria-components';
+
+@theme {
+  --animate-popover-in: popover-in 150ms ease-out;
+  --animate-popover-out: popover-out 100ms ease-in forwards;
+
+  @keyframes popover-in {
+    from {
+      opacity: 0;
+      transform: translateY(var(--popover-slide, -4px));
+    }
+  }
+
+  @keyframes popover-out {
+    to {
+      opacity: 0;
+      transform: translateY(var(--popover-slide, -4px));
+    }
+  }
+}
```
