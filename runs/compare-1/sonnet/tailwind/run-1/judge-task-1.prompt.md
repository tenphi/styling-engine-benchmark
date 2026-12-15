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
I styled the ComboBox in `src/ComboBox.tsx` with Tailwind classes. `pnpm build`, `pnpm typecheck` and `pnpm lint` pass, and `pnpm screenshot` ran.

I looked at the page and open-list screenshots and they match the spec. I did not check the hover and pressed states, the popover opening above the field, or the reduced-motion behavior.

I also added a few custom variants and the popover keyframes to `src/index.css`, because the field-state rules and the open/close animation needed them.

**How to customize it**

- **Root and parts:** pass a `className` to `<ComboBox>`. It is merged with `tailwind-merge`, and it can also be a function. The popover renders inside the root, so this one `className` reaches every part. Target a part by its `data-part`:
  - `[&_[data-part=field]]:rounded-none`
  - `[&_[data-part=option-label]]:italic`
  - `[&_[data-part=popover]]:shadow-none`
- **One state of a part:** add the state attribute React Aria sets on that part to the selector:
  - `[&_[data-part=field][data-hovered]]:border-brand`
  - `[&_[data-part=field][data-focus-within]]:outline-brand-focus`
  - `[&_[data-part=option][data-selected]_[data-part=check]]:text-brand`
  - `[&_[data-part=button][data-pressed]]:bg-accent-soft`
- **Color tokens for one ComboBox:** set the theme variables on the root, for example `[--color-border:...]`, `[--color-accent:var(--color-brand)]` or `[--color-field:...]`. Every class refers to the tokens through these variables, so the popover follows too.
- **Why overrides win:** the component's state rules use `:where()`, so a customization written as above beats them. The cost is that overriding a part's default style, such as `[&_[data-part=field]]:border-x`, can also override that part's state styles. Add a state selector to restore the state.

I added no props that switch a look on or off.
```

## The code after the task

Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.

### `src/ComboBox.tsx` (changed)

```tsx
  1  import { useState } from 'react';
  2  import {
  3    Button,
  4    composeRenderProps,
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
 16  
 17  import { twMerge } from 'tailwind-merge';
 18  
 19  import { CheckIcon, ChevronIcon } from './icons';
 20  
 21  export interface ComboBoxItem {
 22    id: string;
 23    name: string;
 24  }
 25  
 26  export interface ComboBoxProps extends Omit<
 27    AriaComboBoxProps<ComboBoxItem>,
 28    'children' | 'items'
 29  > {
 30    items: ComboBoxItem[];
 31    label: string;
 32    placeholder?: string;
 33    description?: string;
 34    errorMessage?: string;
 35    size?: 'small' | 'medium';
 36  }
 37  
 38  /**
 39   * A ComboBox built on React Aria Components, styled with Tailwind CSS.
 40   *
 41   * Every part carries a `data-part` attribute, and the root and the popover a
 42   * `data-size` attribute. The popover is rendered inside the root, so the root's
 43   * `className` reaches every part, e.g.
 44   * `[&_[data-part=field]]:rounded-none`, `[&_[data-part=field][data-hovered]]:border-brand`
 45   * or `[--color-border:...]` for the color tokens.
 46   */
 47  export function ComboBox({
 48    items,
 49    label,
 50    placeholder,
 51    description,
 52    errorMessage,
 53    size = 'medium',
 54    className,
 55    ...props
 56  }: ComboBoxProps) {
 57    const [root, setRoot] = useState<HTMLDivElement | null>(null);
 58    return (
 59      <AriaComboBox
 60        {...props}
 61        ref={setRoot}
 62        className={composeRenderProps(className, (custom) =>
 63          twMerge('group/root relative flex w-60 flex-col gap-1.5', custom),
 64        )}
 65        items={items}
 66        data-part="root"
 67        data-size={size}
 68      >
 69        <Label
 70          data-part="label"
 71          className="
 72            text-xs/4 font-semibold text-text
 73            group-data-disabled/root:text-text-disabled
 74          "
 75        >
 76          {label}
 77        </Label>
 78        <Group
 79          data-part="field"
 80          className="
 81            flex h-10 items-center gap-1 rounded-lg border border-solid
 82            border-border bg-field pr-1 pl-3 outline-2 outline-offset-0
 83            outline-transparent outline-solid
 84            group-data-[size=small]/root:h-8
 85            group-data-[size=small]/root:rounded-md
 86            group-data-[size=small]/root:pl-2.5
 87            disabled:bg-field-disabled
 88            motion-safe:transition-[border-color,outline-color]
 89            motion-safe:duration-150 motion-safe:ease-out
 90            state-hovered:border-border-strong
 91            state-focused:border-accent state-focused:outline-focus
 92            state-invalid:border-danger
 93            state-focused-invalid:outline-danger-focus
 94          "
 95        >
 96          <Input
 97            data-part="input"
 98            placeholder={placeholder}
 99            className="
100              h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-sm/5
101              font-normal text-text outline-none
102              placeholder:text-text-soft
103              disabled:text-text-disabled
104              disabled:placeholder:text-text-disabled
105            "
106          />
107          <Button
108            data-part="button"
109            className="
110              flex size-8 shrink-0 items-center justify-center rounded-md border-0
111              bg-transparent p-0 text-text-soft
112              group-data-[size=small]/root:size-6
113              group-data-[size=small]/root:rounded-sm
114              hover:bg-hover
115              disabled:bg-transparent disabled:text-text-disabled
116              motion-safe:transition-colors motion-safe:duration-150
117              motion-safe:ease-out
118              pressed:bg-pressed
119            "
120          >
121            <ChevronIcon
122              data-part="icon"
123              className="
124                shrink-0
125                group-data-open/root:rotate-180
126                motion-safe:transition-transform motion-safe:duration-150
127                motion-safe:ease-out
128              "
129            />
130          </Button>
131        </Group>
132        {description && (
133          <Text
134            slot="description"
135            data-part="description"
136            className="text-xs/4 font-normal text-text-soft"
137          >
138            {description}
139          </Text>
140        )}
141        {errorMessage && (
142          <FieldError
143            data-part="error"
144            className="text-xs/4 font-normal text-danger-text"
145          >
146            {errorMessage}
147          </FieldError>
148        )}
149        <Popover
150          data-part="popover"
151          data-size={size}
152          offset={4}
153          maxHeight={280}
154          UNSTABLE_portalContainer={root ?? undefined}
155          className="
156            flex w-(--trigger-width) flex-col rounded-[10px] border border-solid
157            border-border bg-popover shadow-[0_8px_24px_0_var(--color-shadow)]
158            [--popover-shift:-4px]
159            data-[size=small]:rounded-lg
160            placement-top:[--popover-shift:4px]
161            motion-safe:entering:animate-popover-in
162            motion-safe:exiting:animate-popover-out
163          "
164        >
165          <ListBox
166            data-part="listbox"
167            className="min-h-0 flex-1 overflow-auto p-1 outline-none"
168          >
169            {(item: ComboBoxItem) => (
170              <ListBoxItem
171                id={item.id}
172                textValue={item.name}
173                data-part="option"
174                className="
175                  group/option flex h-8 cursor-default items-center gap-2
176                  rounded-md px-2 outline-none
177                  group-data-[size=small]/root:h-7
178                  group-data-[size=small]/root:rounded-sm
179                  hover:bg-hover
180                  focus:bg-hover
181                  disabled:bg-transparent
182                "
183              >
184                <CheckIcon
185                  data-part="check"
186                  className="
187                    invisible shrink-0 text-accent
188                    group-data-disabled/option:invisible
189                    group-selected/option:group-not-data-disabled/option:visible
190                  "
191                />
192                <span
193                  data-part="option-label"
194                  className="
195                    text-sm/5 font-normal text-text
196                    group-data-disabled/option:text-text-disabled
197                    group-selected/option:font-semibold
198                  "
199                >
200                  {item.name}
201                </span>
202              </ListBoxItem>
203            )}
204          </ListBox>
205        </Popover>
206      </AriaComboBox>
207    );
208  }
```

### `src/index.css` (changed)

```css
 1  /* Classes come from the app's source only, not from the saved docs or the spec. */
 2  @import 'tailwindcss' source('../src');
 3  @import './tokens.css';
 4  
 5  @plugin 'tailwindcss-react-aria-components';
 6  
 7  /* Field states, each excluding the stronger ones (disabled > invalid > focused > hovered). */
 8  @custom-variant state-hovered (&[data-hovered]:where(:not([data-disabled], [data-invalid], [data-focus-within])));
 9  @custom-variant state-focused (&[data-focus-within]:where(:not([data-disabled], [data-invalid])));
10  @custom-variant state-invalid (&[data-invalid]:where(:not([data-disabled])));
11  @custom-variant state-focused-invalid (&[data-invalid][data-focus-within]:where(:not([data-disabled])));
12  
13  @theme {
14    --animate-popover-in: popover-in 150ms ease-out;
15    --animate-popover-out: popover-out 100ms ease-in forwards;
16  
17    @keyframes popover-in {
18      from {
19        opacity: 0;
20        transform: translateY(var(--popover-shift));
21      }
22    }
23  
24    @keyframes popover-out {
25      to {
26        opacity: 0;
27        transform: translateY(var(--popover-shift));
28      }
29    }
30  }
```

## The change

The same files as a diff from the unstyled fixture.

```diff
--- a/src/ComboBox.tsx
+++ b/src/ComboBox.tsx
@@ -1,5 +1,7 @@
+import { useState } from 'react';
 import {
   Button,
+  composeRenderProps,
   ComboBox as AriaComboBox,
   FieldError,
   Group,
@@ -12,6 +14,8 @@
 } from 'react-aria-components';
 import type { ComboBoxProps as AriaComboBoxProps } from 'react-aria-components';
 
+import { twMerge } from 'tailwind-merge';
+
 import { CheckIcon, ChevronIcon } from './icons';
 
 export interface ComboBoxItem {
@@ -32,10 +36,13 @@
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * A ComboBox built on React Aria Components, styled with Tailwind CSS.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * `data-size` attribute. The popover is rendered inside the root, so the root's
+ * `className` reaches every part, e.g.
+ * `[&_[data-part=field]]:rounded-none`, `[&_[data-part=field][data-hovered]]:border-brand`
+ * or `[--color-border:...]` for the color tokens.
  */
 export function ComboBox({
   items,
@@ -44,31 +51,154 @@
   description,
   errorMessage,
   size = 'medium',
+  className,
   ...props
 }: ComboBoxProps) {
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
+      className={composeRenderProps(className, (custom) =>
+        twMerge('group/root relative flex w-60 flex-col gap-1.5', custom),
+      )}
+      items={items}
+      data-part="root"
+      data-size={size}
+    >
+      <Label
+        data-part="label"
+        className="
+          text-xs/4 font-semibold text-text
+          group-data-disabled/root:text-text-disabled
+        "
+      >
+        {label}
+      </Label>
+      <Group
+        data-part="field"
+        className="
+          flex h-10 items-center gap-1 rounded-lg border border-solid
+          border-border bg-field pr-1 pl-3 outline-2 outline-offset-0
+          outline-transparent outline-solid
+          group-data-[size=small]/root:h-8
+          group-data-[size=small]/root:rounded-md
+          group-data-[size=small]/root:pl-2.5
+          disabled:bg-field-disabled
+          motion-safe:transition-[border-color,outline-color]
+          motion-safe:duration-150 motion-safe:ease-out
+          state-hovered:border-border-strong
+          state-focused:border-accent state-focused:outline-focus
+          state-invalid:border-danger
+          state-focused-invalid:outline-danger-focus
+        "
+      >
+        <Input
+          data-part="input"
+          placeholder={placeholder}
+          className="
+            h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-sm/5
+            font-normal text-text outline-none
+            placeholder:text-text-soft
+            disabled:text-text-disabled
+            disabled:placeholder:text-text-disabled
+          "
+        />
+        <Button
+          data-part="button"
+          className="
+            flex size-8 shrink-0 items-center justify-center rounded-md border-0
+            bg-transparent p-0 text-text-soft
+            group-data-[size=small]/root:size-6
+            group-data-[size=small]/root:rounded-sm
+            hover:bg-hover
+            disabled:bg-transparent disabled:text-text-disabled
+            motion-safe:transition-colors motion-safe:duration-150
+            motion-safe:ease-out
+            pressed:bg-pressed
+          "
+        >
+          <ChevronIcon
+            data-part="icon"
+            className="
+              shrink-0
+              group-data-open/root:rotate-180
+              motion-safe:transition-transform motion-safe:duration-150
+              motion-safe:ease-out
+            "
+          />
         </Button>
       </Group>
       {description && (
-        <Text slot="description" data-part="description">
+        <Text
+          slot="description"
+          data-part="description"
+          className="text-xs/4 font-normal text-text-soft"
+        >
           {description}
         </Text>
       )}
       {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
+        <FieldError
+          data-part="error"
+          className="text-xs/4 font-normal text-danger-text"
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
+        className="
+          flex w-(--trigger-width) flex-col rounded-[10px] border border-solid
+          border-border bg-popover shadow-[0_8px_24px_0_var(--color-shadow)]
+          [--popover-shift:-4px]
+          data-[size=small]:rounded-lg
+          placement-top:[--popover-shift:4px]
+          motion-safe:entering:animate-popover-in
+          motion-safe:exiting:animate-popover-out
+        "
+      >
+        <ListBox
+          data-part="listbox"
+          className="min-h-0 flex-1 overflow-auto p-1 outline-none"
+        >
           {(item: ComboBoxItem) => (
-            <ListBoxItem id={item.id} textValue={item.name} data-part="option">
-              <CheckIcon data-part="check" />
-              <span data-part="option-label">{item.name}</span>
+            <ListBoxItem
+              id={item.id}
+              textValue={item.name}
+              data-part="option"
+              className="
+                group/option flex h-8 cursor-default items-center gap-2
+                rounded-md px-2 outline-none
+                group-data-[size=small]/root:h-7
+                group-data-[size=small]/root:rounded-sm
+                hover:bg-hover
+                focus:bg-hover
+                disabled:bg-transparent
+              "
+            >
+              <CheckIcon
+                data-part="check"
+                className="
+                  invisible shrink-0 text-accent
+                  group-data-disabled/option:invisible
+                  group-selected/option:group-not-data-disabled/option:visible
+                "
+              />
+              <span
+                data-part="option-label"
+                className="
+                  text-sm/5 font-normal text-text
+                  group-data-disabled/option:text-text-disabled
+                  group-selected/option:font-semibold
+                "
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
@@ -3,3 +3,28 @@
 @import './tokens.css';
 
 @plugin 'tailwindcss-react-aria-components';
+
+/* Field states, each excluding the stronger ones (disabled > invalid > focused > hovered). */
+@custom-variant state-hovered (&[data-hovered]:where(:not([data-disabled], [data-invalid], [data-focus-within])));
+@custom-variant state-focused (&[data-focus-within]:where(:not([data-disabled], [data-invalid])));
+@custom-variant state-invalid (&[data-invalid]:where(:not([data-disabled])));
+@custom-variant state-focused-invalid (&[data-invalid][data-focus-within]:where(:not([data-disabled])));
+
+@theme {
+  --animate-popover-in: popover-in 150ms ease-out;
+  --animate-popover-out: popover-out 100ms ease-in forwards;
+
+  @keyframes popover-in {
+    from {
+      opacity: 0;
+      transform: translateY(var(--popover-shift));
+    }
+  }
+
+  @keyframes popover-out {
+    to {
+      opacity: 0;
+      transform: translateY(var(--popover-shift));
+    }
+  }
+}
```
