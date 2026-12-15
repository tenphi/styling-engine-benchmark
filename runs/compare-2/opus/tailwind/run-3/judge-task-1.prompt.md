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
I styled the ComboBox in `src/ComboBox.tsx` to match `SPEC.md`. `pnpm build`, `pnpm typecheck`, `pnpm lint` and `pnpm screenshot` all pass. Beyond the screenshots, I measured the result in the browser and it matched the spec:
- **Sizes:** field heights, corner radii and the input text offset are right for both sizes.
- **Field states:** focused, hovered-invalid, focused-invalid, disabled and disabled-invalid each show the right border and focus ring.
- **Popover:** it sits 4px below the field, or 4px above it in the `flip` case. The shadow is right, and the many-items list stops at 280px and scrolls.
- **Options:** the option text starts 32px from the option's edge, and the chevron turns when the list is open.

I did not visually check the opening and closing animations or the reduced-motion case. I added the popover's opening and closing animations to `src/index.css` as `animate-popover-*` utilities.

**How a user customizes the ComboBox.** It's all done with Tailwind classes, without editing `src/ComboBox.tsx`:

- **Root:** pass `className`.
- **Other parts:** pass `classNames`, with one key per part: `label`, `field`, `input`, `button`, `icon`, `description`, `error`, `popover`, `listbox`, `option`, `check`, `optionLabel`.
- **Overrides:** your classes are merged over the defaults with `tailwind-merge`, so a class replaces the default it conflicts with. Size-specific defaults are chosen in code, so a plain `h-12` or `rounded-none` overrides both sizes.
- **One state:** use the same state variant the default uses, and only that state changes. For example, `classNames={{ field: 'hover:border-brand' }}` changes only the hovered border. When a stronger state also applies, it still wins (disabled, then invalid, then focused, then hovered). Use `focus-within:`, `invalid:`, `disabled:` for the field, `hover:`/`pressed:` for the button, and `hover:`/`focus:`/`selected:`/`disabled:` for an option. Parts that follow the root's or an option's state use `group-*/root:` or `group-*/option:`, e.g. `group-selected/option:font-bold` on `optionLabel`.
- **Color tokens for one ComboBox:** override the CSS variables with arbitrary properties, e.g. `className="[--color-accent:var(--color-brand)] [--color-focus:var(--color-brand-focus)]"`. **Watch out:** the popover is rendered in a portal outside the root, so it doesn't inherit those variables. To recolor the list too, put the same classes in `classNames.popover`.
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
 24  /** The parts that take a class name through `classNames`. */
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
 37    | 'optionLabel';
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
 51     * `tailwind-merge`: a class replaces the default class it conflicts with,
 52     * variant by variant (`hover:border-brand` replaces only the hovered
 53     * border). The root takes its classes through `className`.
 54     */
 55    classNames?: Partial<Record<ComboBoxPart, string>>;
 56  }
 57  
 58  /**
 59   * The default classes of every part. Sizes that differ between `medium` and
 60   * `small` are picked here, so that a user's class overrides both.
 61   *
 62   * States use the variants of `tailwindcss-react-aria-components`. The root
 63   * is the `group/root` and an option the `group/option`, for the parts that
 64   * follow their state. The popover is rendered in a portal, outside the root.
 65   */
 66  const styles = {
 67    root: 'group/root flex w-60 flex-col gap-1.5',
 68    label:
 69      'text-xs/4 font-semibold text-text group-disabled/root:text-text-disabled',
 70    field: {
 71      base: [
 72        'flex items-center gap-1 border border-solid border-border bg-field pr-1',
 73        'outline-0 outline-offset-0 outline-transparent',
 74        'transition-[border-color,outline-color] duration-150 ease-out motion-reduce:transition-none',
 75        // States, from the weakest. A stronger state also overrides the weaker
 76        // ones combined with it: disabled > invalid > focused > hovered.
 77        'hover:border-border-strong',
 78        'focus-within:border-accent focus-within:outline-2 focus-within:outline-solid focus-within:outline-focus focus-within:hover:border-accent',
 79        'invalid:border-danger invalid:hover:border-danger invalid:focus-within:border-danger invalid:focus-within:outline-danger-focus invalid:focus-within:hover:border-danger',
 80        'disabled:border-border disabled:bg-field-disabled disabled:outline-0',
 81      ],
 82      medium: 'h-10 rounded-lg pl-3',
 83      small: 'h-8 rounded-md pl-2.5',
 84    },
 85    input: [
 86      'min-w-0 flex-1 border-0 bg-transparent p-0 text-sm/5 font-normal text-text outline-none',
 87      'placeholder:text-text-soft',
 88      'disabled:text-text-disabled disabled:placeholder:text-text-disabled',
 89    ],
 90    button: {
 91      base: [
 92        'flex shrink-0 cursor-default items-center justify-center border-0 bg-transparent p-0',
 93        'transition-[background-color] duration-150 ease-out motion-reduce:transition-none',
 94        'hover:bg-hover pressed:bg-pressed disabled:bg-transparent',
 95      ],
 96      medium: 'size-8 rounded-md',
 97      small: 'size-6 rounded-sm',
 98    },
 99    icon: [
100      'shrink-0 text-text-soft group-disabled/root:text-text-disabled',
101      'transition-[rotate] duration-150 ease-out group-open/root:rotate-180 motion-reduce:transition-none',
102    ],
103    description: 'text-xs/4 font-normal text-text-soft',
104    error: 'text-xs/4 font-normal text-danger-text',
105    popover: {
106      base: [
107        'flex w-(--trigger-width) flex-col border border-solid border-border bg-popover p-1',
108        'shadow-[0_8px_24px_0_var(--color-shadow)]',
109        'motion-safe:entering:animate-popover-enter motion-safe:exiting:animate-popover-exit',
110        'motion-safe:placement-top:entering:animate-popover-enter-top motion-safe:placement-top:exiting:animate-popover-exit-top',
111      ],
112      medium: 'rounded-[10px]',
113      small: 'rounded-lg',
114    },
115    listbox: 'flex min-h-0 flex-1 flex-col overflow-y-auto outline-none',
116    option: {
117      base: [
118        'group/option flex shrink-0 cursor-default items-center gap-2 px-2 outline-none select-none',
119        'hover:bg-hover focus:bg-hover disabled:bg-transparent',
120      ],
121      medium: 'h-8 rounded-md',
122      small: 'h-7 rounded-sm',
123    },
124    check: [
125      'invisible size-4 shrink-0 text-accent',
126      'group-selected/option:visible group-disabled/option:invisible',
127    ],
128    optionLabel: [
129      'min-w-0 truncate text-sm/5 font-normal text-text',
130      'group-selected/option:font-semibold group-disabled/option:text-text-disabled',
131    ],
132  };
133  
134  /**
135   * A ComboBox built on React Aria Components, styled with Tailwind CSS.
136   *
137   * Every part carries a `data-part` attribute, and the root and the popover a
138   * `data-size` attribute. Customize it with `className` (the root) and
139   * `classNames` (the other parts): Tailwind classes, merged over the defaults.
140   */
141  export function ComboBox({
142    items,
143    label,
144    placeholder,
145    description,
146    errorMessage,
147    size = 'medium',
148    className,
149    classNames = {},
150    ...props
151  }: ComboBoxProps) {
152    return (
153      <AriaComboBox
154        {...props}
155        items={items}
156        data-part="root"
157        data-size={size}
158        className={composeRenderProps(className, (className) =>
159          twMerge(styles.root, className),
160        )}
161      >
162        <Label
163          data-part="label"
164          className={twMerge(styles.label, classNames.label)}
165        >
166          {label}
167        </Label>
168        <Group
169          data-part="field"
170          className={twMerge(
171            styles.field.base,
172            styles.field[size],
173            classNames.field,
174          )}
175        >
176          <Input
177            data-part="input"
178            placeholder={placeholder}
179            className={twMerge(styles.input, classNames.input)}
180          />
181          <Button
182            data-part="button"
183            className={twMerge(
184              styles.button.base,
185              styles.button[size],
186              classNames.button,
187            )}
188          >
189            <ChevronIcon
190              data-part="icon"
191              className={twMerge(styles.icon, classNames.icon)}
192            />
193          </Button>
194        </Group>
195        {description && (
196          <Text
197            slot="description"
198            data-part="description"
199            className={twMerge(styles.description, classNames.description)}
200          >
201            {description}
202          </Text>
203        )}
204        {errorMessage && (
205          <FieldError
206            data-part="error"
207            className={twMerge(styles.error, classNames.error)}
208          >
209            {errorMessage}
210          </FieldError>
211        )}
212        <Popover
213          data-part="popover"
214          data-size={size}
215          offset={4}
216          maxHeight={280}
217          className={twMerge(
218            styles.popover.base,
219            styles.popover[size],
220            classNames.popover,
221          )}
222        >
223          <ListBox
224            data-part="listbox"
225            className={twMerge(styles.listbox, classNames.listbox)}
226          >
227            {(item: ComboBoxItem) => (
228              <ListBoxItem
229                id={item.id}
230                textValue={item.name}
231                data-part="option"
232                className={twMerge(
233                  styles.option.base,
234                  styles.option[size],
235                  classNames.option,
236                )}
237              >
238                <CheckIcon
239                  data-part="check"
240                  className={twMerge(styles.check, classNames.check)}
241                />
242                <span
243                  data-part="option-label"
244                  className={twMerge(styles.optionLabel, classNames.optionLabel)}
245                >
246                  {item.name}
247                </span>
248              </ListBoxItem>
249            )}
250          </ListBox>
251        </Popover>
252      </AriaComboBox>
253    );
254  }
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
 8   * The ComboBox popover's opening and closing animations. As theme variables,
 9   * they become `animate-*` utilities that a user can swap for their own.
10   */
11  @theme {
12    --animate-popover-enter: popover-enter 150ms ease-out;
13    --animate-popover-enter-top: popover-enter-top 150ms ease-out;
14    --animate-popover-exit: popover-exit 100ms ease-in forwards;
15    --animate-popover-exit-top: popover-exit-top 100ms ease-in forwards;
16  
17    @keyframes popover-enter {
18      from {
19        opacity: 0;
20        translate: 0 -4px;
21      }
22    }
23    @keyframes popover-enter-top {
24      from {
25        opacity: 0;
26        translate: 0 4px;
27      }
28    }
29    @keyframes popover-exit {
30      to {
31        opacity: 0;
32        translate: 0 -4px;
33      }
34    }
35    @keyframes popover-exit-top {
36      to {
37        opacity: 0;
38        translate: 0 4px;
39      }
40    }
41  }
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
 
+/** The parts that take a class name through `classNames`. */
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
@@ -29,13 +46,97 @@
   description?: string;
   errorMessage?: string;
   size?: 'small' | 'medium';
+  /**
+   * Tailwind classes for each part, merged over the default classes with
+   * `tailwind-merge`: a class replaces the default class it conflicts with,
+   * variant by variant (`hover:border-brand` replaces only the hovered
+   * border). The root takes its classes through `className`.
+   */
+  classNames?: Partial<Record<ComboBoxPart, string>>;
 }
 
 /**
- * A ComboBox built on React Aria Components, with no styles yet.
+ * The default classes of every part. Sizes that differ between `medium` and
+ * `small` are picked here, so that a user's class overrides both.
+ *
+ * States use the variants of `tailwindcss-react-aria-components`. The root
+ * is the `group/root` and an option the `group/option`, for the parts that
+ * follow their state. The popover is rendered in a portal, outside the root.
+ */
+const styles = {
+  root: 'group/root flex w-60 flex-col gap-1.5',
+  label:
+    'text-xs/4 font-semibold text-text group-disabled/root:text-text-disabled',
+  field: {
+    base: [
+      'flex items-center gap-1 border border-solid border-border bg-field pr-1',
+      'outline-0 outline-offset-0 outline-transparent',
+      'transition-[border-color,outline-color] duration-150 ease-out motion-reduce:transition-none',
+      // States, from the weakest. A stronger state also overrides the weaker
+      // ones combined with it: disabled > invalid > focused > hovered.
+      'hover:border-border-strong',
+      'focus-within:border-accent focus-within:outline-2 focus-within:outline-solid focus-within:outline-focus focus-within:hover:border-accent',
+      'invalid:border-danger invalid:hover:border-danger invalid:focus-within:border-danger invalid:focus-within:outline-danger-focus invalid:focus-within:hover:border-danger',
+      'disabled:border-border disabled:bg-field-disabled disabled:outline-0',
+    ],
+    medium: 'h-10 rounded-lg pl-3',
+    small: 'h-8 rounded-md pl-2.5',
+  },
+  input: [
+    'min-w-0 flex-1 border-0 bg-transparent p-0 text-sm/5 font-normal text-text outline-none',
+    'placeholder:text-text-soft',
+    'disabled:text-text-disabled disabled:placeholder:text-text-disabled',
+  ],
+  button: {
+    base: [
+      'flex shrink-0 cursor-default items-center justify-center border-0 bg-transparent p-0',
+      'transition-[background-color] duration-150 ease-out motion-reduce:transition-none',
+      'hover:bg-hover pressed:bg-pressed disabled:bg-transparent',
+    ],
+    medium: 'size-8 rounded-md',
+    small: 'size-6 rounded-sm',
+  },
+  icon: [
+    'shrink-0 text-text-soft group-disabled/root:text-text-disabled',
+    'transition-[rotate] duration-150 ease-out group-open/root:rotate-180 motion-reduce:transition-none',
+  ],
+  description: 'text-xs/4 font-normal text-text-soft',
+  error: 'text-xs/4 font-normal text-danger-text',
+  popover: {
+    base: [
+      'flex w-(--trigger-width) flex-col border border-solid border-border bg-popover p-1',
+      'shadow-[0_8px_24px_0_var(--color-shadow)]',
+      'motion-safe:entering:animate-popover-enter motion-safe:exiting:animate-popover-exit',
+      'motion-safe:placement-top:entering:animate-popover-enter-top motion-safe:placement-top:exiting:animate-popover-exit-top',
+    ],
+    medium: 'rounded-[10px]',
+    small: 'rounded-lg',
+  },
+  listbox: 'flex min-h-0 flex-1 flex-col overflow-y-auto outline-none',
+  option: {
+    base: [
+      'group/option flex shrink-0 cursor-default items-center gap-2 px-2 outline-none select-none',
+      'hover:bg-hover focus:bg-hover disabled:bg-transparent',
+    ],
+    medium: 'h-8 rounded-md',
+    small: 'h-7 rounded-sm',
+  },
+  check: [
+    'invisible size-4 shrink-0 text-accent',
+    'group-selected/option:visible group-disabled/option:invisible',
+  ],
+  optionLabel: [
+    'min-w-0 truncate text-sm/5 font-normal text-text',
+    'group-selected/option:font-semibold group-disabled/option:text-text-disabled',
+  ],
+};
+
+/**
+ * A ComboBox built on React Aria Components, styled with Tailwind CSS.
  *
  * Every part carries a `data-part` attribute, and the root and the popover a
- * `data-size` attribute. Keep the `data-part` attributes on the same elements.
+ * `data-size` attribute. Customize it with `className` (the root) and
+ * `classNames` (the other parts): Tailwind classes, merged over the defaults.
  */
 export function ComboBox({
   items,
@@ -44,31 +145,106 @@
   description,
   errorMessage,
   size = 'medium',
+  className,
+  classNames = {},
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
+      className={composeRenderProps(className, (className) =>
+        twMerge(styles.root, className),
+      )}
+    >
+      <Label
+        data-part="label"
+        className={twMerge(styles.label, classNames.label)}
+      >
+        {label}
+      </Label>
+      <Group
+        data-part="field"
+        className={twMerge(
+          styles.field.base,
+          styles.field[size],
+          classNames.field,
+        )}
+      >
+        <Input
+          data-part="input"
+          placeholder={placeholder}
+          className={twMerge(styles.input, classNames.input)}
+        />
+        <Button
+          data-part="button"
+          className={twMerge(
+            styles.button.base,
+            styles.button[size],
+            classNames.button,
+          )}
+        >
+          <ChevronIcon
+            data-part="icon"
+            className={twMerge(styles.icon, classNames.icon)}
+          />
         </Button>
       </Group>
       {description && (
-        <Text slot="description" data-part="description">
+        <Text
+          slot="description"
+          data-part="description"
+          className={twMerge(styles.description, classNames.description)}
+        >
           {description}
         </Text>
       )}
       {errorMessage && (
-        <FieldError data-part="error">{errorMessage}</FieldError>
+        <FieldError
+          data-part="error"
+          className={twMerge(styles.error, classNames.error)}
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
+          styles.popover.base,
+          styles.popover[size],
+          classNames.popover,
+        )}
+      >
+        <ListBox
+          data-part="listbox"
+          className={twMerge(styles.listbox, classNames.listbox)}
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
+                styles.option.base,
+                styles.option[size],
+                classNames.option,
+              )}
+            >
+              <CheckIcon
+                data-part="check"
+                className={twMerge(styles.check, classNames.check)}
+              />
+              <span
+                data-part="option-label"
+                className={twMerge(styles.optionLabel, classNames.optionLabel)}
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
+/*
+ * The ComboBox popover's opening and closing animations. As theme variables,
+ * they become `animate-*` utilities that a user can swap for their own.
+ */
+@theme {
+  --animate-popover-enter: popover-enter 150ms ease-out;
+  --animate-popover-enter-top: popover-enter-top 150ms ease-out;
+  --animate-popover-exit: popover-exit 100ms ease-in forwards;
+  --animate-popover-exit-top: popover-exit-top 100ms ease-in forwards;
+
+  @keyframes popover-enter {
+    from {
+      opacity: 0;
+      translate: 0 -4px;
+    }
+  }
+  @keyframes popover-enter-top {
+    from {
+      opacity: 0;
+      translate: 0 4px;
+    }
+  }
+  @keyframes popover-exit {
+    to {
+      opacity: 0;
+      translate: 0 -4px;
+    }
+  }
+  @keyframes popover-exit-top {
+    to {
+      opacity: 0;
+      translate: 0 4px;
+    }
+  }
+}
```
