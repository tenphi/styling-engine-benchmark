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
The ComboBox is styled to the spec, and `pnpm build`, `pnpm typecheck` and `pnpm lint` all pass. `pnpm screenshot` ran, and I looked at `page.png` and `open.png`: the sizes, invalid and disabled fields, and the open list with its selected checkmark look right. I did not look at `open-custom.png`. I did not test hover, pressed, the open and close animations, flip-to-top placement or reduced motion in a browser.

**How to customize it**

- **Root:** pass `className`, a string or a render-prop function as before. It is merged after the defaults with `tailwind-merge`, so `className="w-96"` replaces the `w-60` default.
- **Any other part:** pass `classNames`. The keys are `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check` and `optionLabel`. Each value is merged after that part's defaults, so a class for the same property and state replaces the default.
- **One state:** use the state's own variant, for example `classNames={{ field: 'hovered:border-danger' }}`. That replaces the default hovered border. The variants come from `tailwindcss-react-aria-components`: `hovered:`, `focus-within:`, `invalid:`, `disabled:`, `pressed:`, `focused:`, `selected:`, `entering:` and `exiting:`, plus `group-open/root:` and `group-selected/option:` on the parts that use them. Spelling out a default's combined state overrides only that combination, for example `hovered:invalid:border-x`.
- **Color tokens for one ComboBox:** set the theme variables on the root, for example `className="[--color-accent:var(--color-brand)] [--color-focus:var(--color-brand-focus)]"`. The popover is rendered inside the root, so it inherits them.

There are no on/off props. The only added props are `classNames` and the existing `className`.

I rendered the popover inside the root (`UNSTABLE_portalContainer`) so that token overrides reach it. That prop is marked unstable in React Aria. Popover placement, including opening above the field, is only checked in the `open.png` screenshot.

Some field states are spelled out as combined variants, for example `hovered:invalid:border-danger`. Without them, a hovered invalid or focused field would show the weaker state's color, because the variants sort in the generated CSS as invalid, then focused, then hovered, then disabled. The cost is that overriding one combination of states means writing the same combined variant.
```

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `src/ComboBox.tsx` (changed)

```tsx
  1  import { useState } from 'react';
  2  import { twMerge } from 'tailwind-merge';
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
 14    composeRenderProps,
 15  } from 'react-aria-components';
 16  import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 17  
 18  import { CheckIcon, ChevronIcon } from './icons';
 19  
 20  export interface ComboBoxItem {
 21    id: string;
 22    name: string;
 23  }
 24  
 25  export interface ComboBoxProps extends Omit<
 26    AriaComboBoxProps<ComboBoxItem>,
 27    'children' | 'items'
 28  > {
 29    items: ComboBoxItem[];
 30    label: string;
 31    placeholder?: string;
 32    description?: string;
 33    errorMessage?: string;
 34    size?: 'small' | 'medium';
 35    /**
 36     * Extra Tailwind classes for each part, merged after the defaults (a class
 37     * for the same property and state replaces the default). The root takes
 38     * `className`. To change color tokens for one ComboBox, set them on
 39     * `className`, e.g. `[--color-accent:var(--color-brand)]`: the popover is
 40     * rendered inside the root, so it inherits them.
 41     */
 42    classNames?: Partial<Record<Exclude<ComboBoxPart, 'root'>, string>>;
 43  }
 44  
 45  export type ComboBoxPart =
 46    | 'root'
 47    | 'label'
 48    | 'field'
 49    | 'input'
 50    | 'button'
 51    | 'icon'
 52    | 'description'
 53    | 'error'
 54    | 'popover'
 55    | 'listbox'
 56    | 'option'
 57    | 'check'
 58    | 'optionLabel';
 59  
 60  const sizes = {
 61    medium: {
 62      field: 'h-10 rounded-lg pl-3',
 63      button: 'size-8 rounded-md',
 64      popover: 'rounded-[10px]',
 65      option: 'h-8 rounded-md',
 66    },
 67    small: {
 68      field: 'h-8 rounded-md pl-2.5',
 69      button: 'size-6 rounded-sm',
 70      popover: 'rounded-lg',
 71      option: 'h-7 rounded-sm',
 72    },
 73  } as const;
 74  
 75  const base = {
 76    root: 'group/root flex w-60 flex-col gap-1.5',
 77    label:
 78      'text-xs/4 font-semibold text-text group-disabled/root:text-text-disabled',
 79    field: [
 80      'flex items-center gap-1 border border-solid pr-1',
 81      'border-border bg-field outline-2 outline-offset-0 outline-transparent outline-solid',
 82      'transition-[border-color,outline-color] duration-150 ease-out motion-reduce:transition-none',
 83      // Precedence: disabled > invalid > focused > hovered. The variants are
 84      // ordered invalid < focused < hovered < disabled in the CSS, so the
 85      // combinations are spelled out where a weaker state would win.
 86      'hovered:border-border-strong',
 87      'focus-within:border-accent focus-within:outline-focus',
 88      'hovered:focus-within:border-accent',
 89      'invalid:border-danger',
 90      'hovered:invalid:border-danger focus-within:invalid:border-danger hovered:focus-within:invalid:border-danger',
 91      'focus-within:invalid:outline-danger-focus hovered:focus-within:invalid:outline-danger-focus',
 92      'disabled:border-border disabled:bg-field-disabled',
 93    ].join(' '),
 94    input:
 95      'min-w-0 flex-1 border-0 bg-transparent p-0 text-sm/5 font-normal text-text outline-none placeholder:text-text-soft disabled:text-text-disabled disabled:placeholder:text-text-disabled',
 96    button:
 97      'flex shrink-0 items-center justify-center border-0 bg-transparent p-0 text-text-soft transition-colors duration-150 ease-out outline-none motion-reduce:transition-none hovered:bg-hover pressed:bg-pressed disabled:bg-transparent disabled:text-text-disabled',
 98    icon: 'transition-transform duration-150 ease-out group-open/root:rotate-180 motion-reduce:transition-none',
 99    description: 'text-xs/4 font-normal text-text-soft',
100    error: 'text-xs/4 font-normal text-danger-text',
101    popover: [
102      'box-border flex w-(--trigger-width) flex-col border border-solid border-border bg-popover p-1 shadow-[0_8px_24px_0_var(--color-shadow)]',
103      'translate-y-0 opacity-100 transition-[opacity,translate] duration-150 ease-out motion-reduce:transition-none',
104      'entering:-translate-y-1 entering:opacity-0',
105      'exiting:-translate-y-1 exiting:opacity-0 exiting:duration-100 exiting:ease-in',
106      'placement-top:entering:translate-y-1 placement-top:exiting:translate-y-1',
107    ].join(' '),
108    listbox: 'min-h-0 flex-1 overflow-auto outline-none',
109    option:
110      'group/option flex cursor-default items-center gap-2 px-2 text-text outline-none focused:bg-hover hovered:bg-hover disabled:bg-transparent',
111    check:
112      'invisible size-4 shrink-0 text-accent group-selected/option:visible group-disabled/option:invisible',
113    optionLabel:
114      'text-sm/5 font-normal group-selected/option:font-semibold group-disabled/option:text-text-disabled',
115  };
116  
117  /**
118   * A ComboBox built on React Aria Components, styled with Tailwind CSS.
119   *
120   * Every part carries a `data-part` attribute, and the root and the popover a
121   * `data-size` attribute. Keep the `data-part` attributes on the same elements.
122   */
123  export function ComboBox({
124    items,
125    label,
126    placeholder,
127    description,
128    errorMessage,
129    size = 'medium',
130    className,
131    classNames = {},
132    ...props
133  }: ComboBoxProps) {
134    const s = sizes[size];
135    const [root, setRoot] = useState<HTMLDivElement | null>(null);
136    return (
137      <AriaComboBox
138        {...props}
139        ref={setRoot}
140        items={items}
141        data-part="root"
142        data-size={size}
143        className={composeRenderProps(className, (user) =>
144          twMerge(base.root, user),
145        )}
146      >
147        <Label
148          data-part="label"
149          className={twMerge(base.label, classNames.label)}
150        >
151          {label}
152        </Label>
153        <Group
154          data-part="field"
155          className={twMerge(base.field, s.field, classNames.field)}
156        >
157          <Input
158            data-part="input"
159            placeholder={placeholder}
160            className={twMerge(base.input, classNames.input)}
161          />
162          <Button
163            data-part="button"
164            className={twMerge(base.button, s.button, classNames.button)}
165          >
166            <ChevronIcon
167              data-part="icon"
168              className={twMerge(base.icon, classNames.icon)}
169            />
170          </Button>
171        </Group>
172        {description && (
173          <Text
174            slot="description"
175            data-part="description"
176            className={twMerge(base.description, classNames.description)}
177          >
178            {description}
179          </Text>
180        )}
181        {errorMessage && (
182          <FieldError
183            data-part="error"
184            className={twMerge(base.error, classNames.error)}
185          >
186            {errorMessage}
187          </FieldError>
188        )}
189        <Popover
190          data-part="popover"
191          data-size={size}
192          offset={4}
193          maxHeight={280}
194          UNSTABLE_portalContainer={root ?? undefined}
195          className={twMerge(base.popover, s.popover, classNames.popover)}
196        >
197          <ListBox
198            data-part="listbox"
199            className={twMerge(base.listbox, classNames.listbox)}
200          >
201            {(item: ComboBoxItem) => (
202              <ListBoxItem
203                id={item.id}
204                textValue={item.name}
205                data-part="option"
206                className={twMerge(base.option, s.option, classNames.option)}
207              >
208                <CheckIcon
209                  data-part="check"
210                  className={twMerge(base.check, classNames.check)}
211                />
212                <span
213                  data-part="option-label"
214                  className={twMerge(base.optionLabel, classNames.optionLabel)}
215                >
216                  {item.name}
217                </span>
218              </ListBoxItem>
219            )}
220          </ListBox>
221        </Popover>
222      </AriaComboBox>
223    );
224  }
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -1,3 +1,5 @@
+import { useState } from 'react';
+import { twMerge } from 'tailwind-merge';
 import {
   Button,
   ComboBox as AriaComboBox,
@@ -9,6 +11,7 @@
   ListBoxItem,
   Popover,
   Text,
+  composeRenderProps,
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 
@@ -29,10 +32,90 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /**
+   * Extra Tailwind classes for each part, merged after the defaults (a class
+   * for the same property and state replaces the default). The root takes
+   * `className`. To change color tokens for one ComboBox, set them on
+   * `className`, e.g. `[--color-accent:var(--color-brand)]`: the popover is
+   * rendered inside the root, so it inherits them.
+   */
+  classNames?: Partial<Record<Exclude<ComboBoxPart, 'root'>, string>>;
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
+} as const;
+
+const base = {
+  root: 'group/root flex w-60 flex-col gap-1.5',
+  label:
+    'text-xs/4 font-semibold text-text group-disabled/root:text-text-disabled',
+  field: [
+    'flex items-center gap-1 border border-solid pr-1',
+    'border-border bg-field outline-2 outline-offset-0 outline-transparent outline-solid',
+    'transition-[border-color,outline-color] duration-150 ease-out motion-reduce:transition-none',
+    // Precedence: disabled > invalid > focused > hovered. The variants are
+    // ordered invalid < focused < hovered < disabled in the CSS, so the
+    // combinations are spelled out where a weaker state would win.
+    'hovered:border-border-strong',
+    'focus-within:border-accent focus-within:outline-focus',
+    'hovered:focus-within:border-accent',
+    'invalid:border-danger',
+    'hovered:invalid:border-danger focus-within:invalid:border-danger hovered:focus-within:invalid:border-danger',
+    'focus-within:invalid:outline-danger-focus hovered:focus-within:invalid:outline-danger-focus',
+    'disabled:border-border disabled:bg-field-disabled',
+  ].join(' '),
+  input:
+    'min-w-0 flex-1 border-0 bg-transparent p-0 text-sm/5 font-normal text-text outline-none placeholder:text-text-soft disabled:text-text-disabled disabled:placeholder:text-text-disabled',
+  button:
+    'flex shrink-0 items-center justify-center border-0 bg-transparent p-0 text-text-soft transition-colors duration-150 ease-out outline-none motion-reduce:transition-none hovered:bg-hover pressed:bg-pressed disabled:bg-transparent disabled:text-text-disabled',
+  icon: 'transition-transform duration-150 ease-out group-open/root:rotate-180 motion-reduce:transition-none',
+  description: 'text-xs/4 font-normal text-text-soft',
+  error: 'text-xs/4 font-normal text-danger-text',
+  popover: [
+    'box-border flex w-(--trigger-width) flex-col border border-solid border-border bg-popover p-1 shadow-[0_8px_24px_0_var(--color-shadow)]',
+    'translate-y-0 opacity-100 transition-[opacity,translate] duration-150 ease-out motion-reduce:transition-none',
+    'entering:-translate-y-1 entering:opacity-0',
+    'exiting:-translate-y-1 exiting:opacity-0 exiting:duration-100 exiting:ease-in',
+    'placement-top:entering:translate-y-1 placement-top:exiting:translate-y-1',
+  ].join(' '),
+  listbox: 'min-h-0 flex-1 overflow-auto outline-none',
+  option:
+    'group/option flex cursor-default items-center gap-2 px-2 text-text outline-none focused:bg-hover hovered:bg-hover disabled:bg-transparent',
+  check:
+    'invisible size-4 shrink-0 text-accent group-selected/option:visible group-disabled/option:invisible',
+  optionLabel:
+    'text-sm/5 font-normal group-selected/option:font-semibold group-disabled/option:text-text-disabled',
+};
+
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Tailwind CSS.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
  * `data-size` attribute. Keep the `data-part` attributes on the same elements.
@@ -44,31 +127,94 @@
   description,
   errorMessage,
   size = 'medium',
+  className,
+  classNames = {},
   ...props
 }: ComboBoxProps) {
+  const s = sizes[size];
+  const [root, setRoot] = useState<HTMLDivElement | null>(null);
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
+      className={composeRenderProps(className, (user) =>
+        twMerge(base.root, user),
+      )}
+    >
+      <Label
+        data-part="label"
+        className={twMerge(base.label, classNames.label)}
+      >
+        {label}
+      </Label>
+      <Group
+        data-part="field"
+        className={twMerge(base.field, s.field, classNames.field)}
+      >
+        <Input
+          data-part="input"
+          placeholder={placeholder}
+          className={twMerge(base.input, classNames.input)}
+        />
+        <Button
+          data-part="button"
+          className={twMerge(base.button, s.button, classNames.button)}
+        >
+          <ChevronIcon
+            data-part="icon"
+            className={twMerge(base.icon, classNames.icon)}
+          />
         </Button>
       </Group>
       {description && (
-        <Text slot="description" data-part="description">
+        <Text
+          slot="description"
+          data-part="description"
+          className={twMerge(base.description, classNames.description)}
+        >
           {description}
         </Text>
       )}
       {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
+        <FieldError
+          data-part="error"
+          className={twMerge(base.error, classNames.error)}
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
+        className={twMerge(base.popover, s.popover, classNames.popover)}
+      >
+        <ListBox
+          data-part="listbox"
+          className={twMerge(base.listbox, classNames.listbox)}
+        >
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
+            <ListBoxItem
+              id={item.id}
+              textValue={item.name}
+              data-part="option"
+              className={twMerge(base.option, s.option, classNames.option)}
+            >
+              <CheckIcon
+                data-part="check"
+                className={twMerge(base.check, classNames.check)}
+              />
+              <span
+                data-part="option-label"
+                className={twMerge(base.optionLabel, classNames.optionLabel)}
+              >
+                {item.name}
+              </span>
             </ListBoxItem>
           )}
         </ListBox>
```
