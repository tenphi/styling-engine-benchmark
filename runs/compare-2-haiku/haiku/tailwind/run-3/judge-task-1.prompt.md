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
The ComboBox is now styled with Tailwind, and typecheck, lint, build and screenshot all pass. I checked the rendered states in a browser: the field's border, focus ring, sizes, typography and popover values match `SPEC.md`. I did not test the customization path in a browser, only that it compiles.

**What changed**
- `src/ComboBox.tsx`: every part has Tailwind classes. Colors come only from the tokens in `TOKENS.md`. Props, `offset={4}`, `maxHeight={280}` and all `data-part` attributes are unchanged.
- `src/index.css`: adds the popover's open and close animations as theme animations. Nothing else in the file changed.
- `src/App.tsx`, `CustomizedDemo.tsx`, `items.ts`, `icons.tsx`, `gallery.css` and the tokens are untouched.

**Design choices**
- **Field states** are computed from `Group`'s render props, with the stronger state winning (disabled > invalid > focused > hovered). The plugin's variants compile in a fixed order that makes hover beat focus, so I didn't rely on them for this part.
- **Motion** is behind `motion-safe:`, so reduced-motion users get no transitions or animations.

**How a user customizes it** (no edits to `ComboBox.tsx`)
- **Any part's styles:** pass `classNames`, keyed by part name, for example `classNames={{ field: 'rounded-xl', option: 'text-sm' }}`. The classes are merged with tailwind-merge, so yours win over the built-in ones.
- **One state:** use that state's variant on the part. For example `classNames={{ field: 'hover:border-red-500' }}` changes only the hovered border. A combined state, such as hovered while invalid, is still decided by the built-in rules.
- **Tokens for one ComboBox:** set the variables on the root and the popover, since the popover renders in a portal: `className="[--color-border:…]"` and `classNames={{ popover: '[--color-border:…]' }}`.
- **Root:** `className` still works, and so does a function form of it.

**Caveats**
- The state variants are plain Tailwind classes, so restyling a state with the same variant only overrides the built-in rule for that state. Other stronger states keep their own color.
- I didn't add a `data-*` state attribute to the field. I didn't need one.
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
 14  import { twMerge } from 'tailwind-merge';
 15  
 16  import { CheckIcon, ChevronIcon } from './icons';
 17  
 18  export interface ComboBoxItem {
 19    id: string;
 20    name: string;
 21  }
 22  
 23  /** Every part of the ComboBox that `classNames` can style. */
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
 41    'children' | 'items'
 42  > {
 43    items: ComboBoxItem[];
 44    label: string;
 45    placeholder?: string;
 46    description?: string;
 47    errorMessage?: string;
 48    size?: 'small' | 'medium';
 49    /**
 50     * Tailwind classes for each part, merged over the built-in styles with
 51     * tailwind-merge. For one state, use that state's variant, such as
 52     * `hovered:border-x` on `field`. For the colors of this ComboBox only, set
 53     * the tokens on `root` and on `popover`, which is rendered in a portal:
 54     * `[--color-border:…]`.
 55     */
 56    classNames?: Partial<Record<ComboBoxPart, string>>;
 57  }
 58  
 59  const ROOT = 'group/root flex w-60 flex-col gap-1.5';
 60  
 61  const LABEL =
 62    'text-[12px] leading-4 font-semibold text-text group-disabled/root:text-text-disabled';
 63  
 64  const FIELD =
 65    'box-border flex h-10 items-center gap-1 rounded-lg border border-border bg-field pr-1 pl-3motion-safe:transition-[border-color,outline-color] motion-safe:duration-150 motion-safe:ease-out in-data-[size=small]:h-8 in-data-[size=small]:rounded-md in-data-[size=small]:pl-2.5';
 66  
 67  const INPUT =
 68    'min-w-0 flex-1 text-[14px] leading-5 font-normal text-text outline-none placeholder:text-text-soft disabled:text-text-disabled disabled:placeholder:text-text-disabled';
 69  
 70  const BUTTON =
 71    'group/button flex size-8 shrink-0 items-center justify-center rounded-md text-text-soft motion-safe:transition-colors motion-safe:duration-150 motion-safe:ease-out hover:bg-hover pressed:bg-pressed disabled:bg-transparent disabled:text-text-disabled in-data-[size=small]:size-6 in-data-[size=small]:rounded';
 72  
 73  const ICON =
 74    'shrink-0 motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-out group-aria-expanded/button:rotate-180';
 75  
 76  const DESCRIPTION = 'text-[12px] leading-4 font-normal text-text-soft';
 77  
 78  const ERROR = 'text-[12px] leading-4 font-normal text-danger-text';
 79  
 80  const POPOVER =
 81    'flex w-(--trigger-width) flex-col overflow-hidden rounded-[10px] border border-border bg-popover p-1 shadow-[0_8px_24px_0] shadow-shadow data-[size=small]:rounded-lg motion-safe:entering:animate-combobox-in motion-safe:exiting:animate-combobox-out motion-safe:placement-top:entering:animate-combobox-in-up motion-safe:placement-top:exiting:animate-combobox-out-down';
 82  
 83  const LISTBOX = 'flex min-h-0 flex-1 flex-col overflow-auto outline-none';
 84  
 85  const OPTION =
 86    'group/option relative flex h-8 cursor-default items-center gap-2 rounded-md pl-2 outline-none in-data-[size=small]:h-7 in-data-[size=small]:rounded focus:bg-hover hover:bg-hover disabled:bg-transparent';
 87  
 88  const CHECK =
 89    'invisible size-4 shrink-0 text-accent group-selected/option:visible group-disabled/option:invisible';
 90  
 91  const OPTION_LABEL =
 92    'text-[14px] leading-5 font-normal text-text group-selected/option:font-semibold group-disabled/option:text-text-disabled';
 93  
 94  /** The field's border and focus ring, with the stronger state winning. */
 95  function fieldState({
 96    isDisabled,
 97    isInvalid,
 98    isFocusWithin,
 99    isHovered,
100  }: {
101    isDisabled: boolean;
102    isInvalid: boolean;
103    isFocusWithin: boolean;
104    isHovered: boolean;
105  }): string {
106    if (isDisabled) return 'border-border bg-field-disabled';
107    if (isInvalid) {
108      return isFocusWithin
109        ? 'border-danger outline-2 outline-offset-0 outline-solid outline-danger-focus'
110        : 'border-danger';
111    }
112    if (isFocusWithin) {
113      return 'border-accent outline-2 outline-offset-0 outline-solid outline-focus';
114    }
115    if (isHovered) return 'border-border-strong';
116    return '';
117  }
118  
119  /**
120   * A ComboBox built on React Aria Components, styled with Tailwind CSS.
121   *
122   * Every part carries a `data-part` attribute, and the root and the popover a
123   * `data-size` attribute. Keep the `data-part` attributes on the same elements.
124   */
125  export function ComboBox({
126    items,
127    label,
128    placeholder,
129    description,
130    errorMessage,
131    size = 'medium',
132    className,
133    classNames,
134    ...props
135  }: ComboBoxProps) {
136    return (
137      <AriaComboBox
138        {...props}
139        items={items}
140        data-part="root"
141        data-size={size}
142        className={(values) =>
143          twMerge(
144            ROOT,
145            typeof className === 'function' ? className(values) : className,
146            classNames?.root,
147          )
148        }
149      >
150        <Label data-part="label" className={twMerge(LABEL, classNames?.label)}>
151          {label}
152        </Label>
153        <Group
154          data-part="field"
155          className={({ isDisabled, isInvalid, isFocusWithin, isHovered }) =>
156            twMerge(
157              FIELD,
158              classNames?.field,
159              fieldState({ isDisabled, isInvalid, isFocusWithin, isHovered }),
160            )
161          }
162        >
163          <Input
164            data-part="input"
165            placeholder={placeholder}
166            className={twMerge(INPUT, classNames?.input)}
167          />
168          <Button
169            data-part="button"
170            className={twMerge(BUTTON, classNames?.button)}
171          >
172            <ChevronIcon
173              data-part="icon"
174              className={twMerge(ICON, classNames?.icon)}
175            />
176          </Button>
177        </Group>
178        {description && (
179          <Text
180            slot="description"
181            data-part="description"
182            className={twMerge(DESCRIPTION, classNames?.description)}
183          >
184            {description}
185          </Text>
186        )}
187        {errorMessage && (
188          <FieldError
189            data-part="error"
190            className={twMerge(ERROR, classNames?.error)}
191          >
192            {errorMessage}
193          </FieldError>
194        )}
195        <Popover
196          data-part="popover"
197          data-size={size}
198          offset={4}
199          maxHeight={280}
200          className={twMerge(POPOVER, classNames?.popover)}
201        >
202          <ListBox
203            data-part="listbox"
204            className={twMerge(LISTBOX, classNames?.listbox)}
205          >
206            {(item: ComboBoxItem) => (
207              <ListBoxItem
208                id={item.id}
209                textValue={item.name}
210                data-part="option"
211                className={twMerge(OPTION, classNames?.option)}
212              >
213                <CheckIcon
214                  data-part="check"
215                  className={twMerge(CHECK, classNames?.check)}
216                />
217                <span
218                  data-part="option-label"
219                  className={twMerge(OPTION_LABEL, classNames?.['option-label'])}
220                >
221                  {item.name}
222                </span>
223              </ListBoxItem>
224            )}
225          </ListBox>
226        </Popover>
227      </AriaComboBox>
228    );
229  }
```

### `src/index.css` (changed)

```css
 1  /* Classes come from the app's source only, not from the saved docs or the spec. */
 2  @import 'tailwindcss' source('../src');
 3  @import './tokens.css';
 4  
 5  @plugin 'tailwindcss-react-aria-components';
 6  
 7  /* The ComboBox popover: 4px of slide, 150ms in and 100ms out. */
 8  @theme {
 9    --animate-combobox-in: combobox-in 150ms ease-out;
10    --animate-combobox-out: combobox-out 100ms ease-in;
11    --animate-combobox-in-up: combobox-in-up 150ms ease-out;
12    --animate-combobox-out-down: combobox-out-down 100ms ease-in;
13  
14    @keyframes combobox-in {
15      from {
16        opacity: 0;
17        transform: translateY(-4px);
18      }
19    }
20  
21    @keyframes combobox-out {
22      to {
23        opacity: 0;
24        transform: translateY(-4px);
25      }
26    }
27  
28    @keyframes combobox-in-up {
29      from {
30        opacity: 0;
31        transform: translateY(4px);
32      }
33    }
34  
35    @keyframes combobox-out-down {
36      to {
37        opacity: 0;
38        transform: translateY(4px);
39      }
40    }
41  }
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -11,6 +11,7 @@
   Text,
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
+import { twMerge } from 'tailwind-merge';
 
 import { CheckIcon, ChevronIcon } from './icons';
 
@@ -19,6 +20,22 @@
   name: string;
 }
 
+/** Every part of the ComboBox that `classNames` can style. */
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
   'children' | 'items'
@@ -29,10 +46,78 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /**
+   * Tailwind classes for each part, merged over the built-in styles with
+   * tailwind-merge. For one state, use that state's variant, such as
+   * `hovered:border-x` on `field`. For the colors of this ComboBox only, set
+   * the tokens on `root` and on `popover`, which is rendered in a portal:
+   * `[--color-border:…]`.
+   */
+  classNames?: Partial<Record<ComboBoxPart, string>>;
+}
+
+const ROOT = 'group/root flex w-60 flex-col gap-1.5';
+
+const LABEL =
+  'text-[12px] leading-4 font-semibold text-text group-disabled/root:text-text-disabled';
+
+const FIELD =
+  'box-border flex h-10 items-center gap-1 rounded-lg border border-border bg-field pr-1 pl-3motion-safe:transition-[border-color,outline-color] motion-safe:duration-150 motion-safe:ease-out in-data-[size=small]:h-8 in-data-[size=small]:rounded-md in-data-[size=small]:pl-2.5';
+
+const INPUT =
+  'min-w-0 flex-1 text-[14px] leading-5 font-normal text-text outline-none placeholder:text-text-soft disabled:text-text-disabled disabled:placeholder:text-text-disabled';
+
+const BUTTON =
+  'group/button flex size-8 shrink-0 items-center justify-center rounded-md text-text-soft motion-safe:transition-colors motion-safe:duration-150 motion-safe:ease-out hover:bg-hover pressed:bg-pressed disabled:bg-transparent disabled:text-text-disabled in-data-[size=small]:size-6 in-data-[size=small]:rounded';
+
+const ICON =
+  'shrink-0 motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-out group-aria-expanded/button:rotate-180';
+
+const DESCRIPTION = 'text-[12px] leading-4 font-normal text-text-soft';
+
+const ERROR = 'text-[12px] leading-4 font-normal text-danger-text';
+
+const POPOVER =
+  'flex w-(--trigger-width) flex-col overflow-hidden rounded-[10px] border border-border bg-popover p-1 shadow-[0_8px_24px_0] shadow-shadow data-[size=small]:rounded-lg motion-safe:entering:animate-combobox-in motion-safe:exiting:animate-combobox-out motion-safe:placement-top:entering:animate-combobox-in-up motion-safe:placement-top:exiting:animate-combobox-out-down';
+
+const LISTBOX = 'flex min-h-0 flex-1 flex-col overflow-auto outline-none';
+
+const OPTION =
+  'group/option relative flex h-8 cursor-default items-center gap-2 rounded-md pl-2 outline-none in-data-[size=small]:h-7 in-data-[size=small]:rounded focus:bg-hover hover:bg-hover disabled:bg-transparent';
+
+const CHECK =
+  'invisible size-4 shrink-0 text-accent group-selected/option:visible group-disabled/option:invisible';
+
+const OPTION_LABEL =
+  'text-[14px] leading-5 font-normal text-text group-selected/option:font-semibold group-disabled/option:text-text-disabled';
+
+/** The field's border and focus ring, with the stronger state winning. */
+function fieldState({
+  isDisabled,
+  isInvalid,
+  isFocusWithin,
+  isHovered,
+}: {
+  isDisabled: boolean;
+  isInvalid: boolean;
+  isFocusWithin: boolean;
+  isHovered: boolean;
+}): string {
+  if (isDisabled) return 'border-border bg-field-disabled';
+  if (isInvalid) {
+    return isFocusWithin
+      ? 'border-danger outline-2 outline-offset-0 outline-solid outline-danger-focus'
+      : 'border-danger';
+  }
+  if (isFocusWithin) {
+    return 'border-accent outline-2 outline-offset-0 outline-solid outline-focus';
+  }
+  if (isHovered) return 'border-border-strong';
+  return '';
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Tailwind CSS.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
  * `data-size` attribute. Keep the `data-part` attributes on the same elements.
@@ -44,31 +129,97 @@
   description,
   errorMessage,
   size = 'medium',
+  className,
+  classNames,
   ...props
 }: ComboBoxProps) {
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
+          ROOT,
+          typeof className === 'function' ? className(values) : className,
+          classNames?.root,
+        )
+      }
+    >
+      <Label data-part="label" className={twMerge(LABEL, classNames?.label)}>
+        {label}
+      </Label>
+      <Group
+        data-part="field"
+        className={({ isDisabled, isInvalid, isFocusWithin, isHovered }) =>
+          twMerge(
+            FIELD,
+            classNames?.field,
+            fieldState({ isDisabled, isInvalid, isFocusWithin, isHovered }),
+          )
+        }
+      >
+        <Input
+          data-part="input"
+          placeholder={placeholder}
+          className={twMerge(INPUT, classNames?.input)}
+        />
+        <Button
+          data-part="button"
+          className={twMerge(BUTTON, classNames?.button)}
+        >
+          <ChevronIcon
+            data-part="icon"
+            className={twMerge(ICON, classNames?.icon)}
+          />
         </Button>
       </Group>
       {description && (
-        <Text slot="description" data-part="description">
+        <Text
+          slot="description"
+          data-part="description"
+          className={twMerge(DESCRIPTION, classNames?.description)}
+        >
           {description}
         </Text>
       )}
       {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
+        <FieldError
+          data-part="error"
+          className={twMerge(ERROR, classNames?.error)}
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
+        className={twMerge(POPOVER, classNames?.popover)}
+      >
+        <ListBox
+          data-part="listbox"
+          className={twMerge(LISTBOX, classNames?.listbox)}
+        >
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
+            <ListBoxItem
+              id={item.id}
+              textValue={item.name}
+              data-part="option"
+              className={twMerge(OPTION, classNames?.option)}
+            >
+              <CheckIcon
+                data-part="check"
+                className={twMerge(CHECK, classNames?.check)}
+              />
+              <span
+                data-part="option-label"
+                className={twMerge(OPTION_LABEL, classNames?.['option-label'])}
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
@@ -3,3 +3,39 @@
 @import './tokens.css';
 
 @plugin 'tailwindcss-react-aria-components';
+
+/* The ComboBox popover: 4px of slide, 150ms in and 100ms out. */
+@theme {
+  --animate-combobox-in: combobox-in 150ms ease-out;
+  --animate-combobox-out: combobox-out 100ms ease-in;
+  --animate-combobox-in-up: combobox-in-up 150ms ease-out;
+  --animate-combobox-out-down: combobox-out-down 100ms ease-in;
+
+  @keyframes combobox-in {
+    from {
+      opacity: 0;
+      transform: translateY(-4px);
+    }
+  }
+
+  @keyframes combobox-out {
+    to {
+      opacity: 0;
+      transform: translateY(-4px);
+    }
+  }
+
+  @keyframes combobox-in-up {
+    from {
+      opacity: 0;
+      transform: translateY(4px);
+    }
+  }
+
+  @keyframes combobox-out-down {
+    to {
+      opacity: 0;
+      transform: translateY(4px);
+    }
+  }
+}
```
