# ComboBox visual spec

Every size is in CSS pixels. Every color is a color token from `TOKENS.md`: use no other color values.

The component is in `src/ComboBox.tsx`. Its parts carry `data-part` attributes, which this spec uses as names:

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

Already set in the component, keep them: the popover opens 4px from the field (`offset`), its height is at most 280px (`maxHeight`), and the icons are 16×16 (SVG attributes).

## Sizes

The `size` prop is `medium` (the default) or `small`.

|                                                 | `medium` | `small` |
| ----------------------------------------------- | -------- | ------- |
| Field height, border included                   | 40       | 32      |
| Field corner radius                             | 8        | 6       |
| Space from the field's border to the input text | 12       | 10      |
| Button width and height                         | 32       | 24      |
| Button corner radius                            | 6        | 4       |
| Popover corner radius                           | 10       | 8       |
| Option height                                   | 32       | 28      |
| Option corner radius                            | 6        | 4       |

Everything else is the same in both sizes.

## Root

- A vertical stack: label, field, then the description or the error message.
- 6px between consecutive parts of the stack.
- 240px wide.

## Label

- Font size 12, line height 16, weight 600.
- Color `text`. When the ComboBox is disabled: `text-disabled`.

## Field

- Height and corner radius by size. A 1px solid border on every side.
- The input and the button sit in one row, vertically centered.
- The input text starts 12px (`small`: 10px) after the field's left border.
- 4px between the input and the button, and 4px between the button and the field's right border.

Colors by state:

| State                                   | Border          | Background       | Focus ring               |
| --------------------------------------- | --------------- | ---------------- | ------------------------ |
| Default                                 | `border`        | `field`          | none                     |
| Hovered (the pointer is over the field) | `border-strong` | `field`          | none                     |
| Focused (the input has focus)           | `accent`        | `field`          | 2px solid `focus`        |
| Invalid                                 | `danger`        | `field`          | none                     |
| Invalid and focused                     | `danger`        | `field`          | 2px solid `danger-focus` |
| Disabled                                | `border`        | `field-disabled` | none                     |

When states combine, the stronger one decides each column, in this order from strongest: disabled, invalid, focused, hovered. A hovered invalid field keeps the `danger` border. A hovered disabled field looks exactly like a disabled one, and so does a disabled invalid field.

The focus ring is an outline 2px wide, drawn right outside the border (offset 0).

The border color and the focus ring color change with a 150ms `ease-out` transition (the CSS keyword `ease-out`).

## Input

- Font size 14, line height 20, weight 400. Color `text`.
- Placeholder color `text-soft`.
- No border, no background, no focus outline of its own: the field shows the state.
- When the ComboBox is disabled, the text and the placeholder are `text-disabled`.

## Button

- Square, sized by size, with its corner radius by size. No border.
- Background: transparent. Hovered: `hover`. Pressed: `pressed`. The background changes with a 150ms `ease-out` transition.
- The icon is centered in the button. Its color is `text-soft`.
- When the ComboBox is disabled, the button stays transparent in every state, and the icon is `text-disabled`.
- While the list is open, the icon is turned 180°. It turns with a 150ms `ease-out` transition.

## Description and error

- Font size 12, line height 16, weight 400.
- Description color `text-soft`. Error color `danger-text`.

## Popover

- As wide as the field, with its left edge on the field's left edge, 4px below the field.
- When there is no room below, it opens 4px above the field instead (React Aria sets `data-placement="top"`).
- A 1px solid border in `border`. Corner radius by size. Background `popover`.
- Shadow: offset 0 horizontally and 8px down, blur 24px, spread 0, color `shadow`.
- 4px between the popover's border and the options, on every side.
- The options are stacked with no space between them.
- When the options don't fit in 280px, the list scrolls inside the popover.

### Opening and closing

- Opening: the popover fades in from opacity 0 and slides down from 4px above its place, over 150ms, `ease-out`.
- Closing: the popover fades out to opacity 0 and slides 4px up, over 100ms, `ease-in`.
- When it opens above the field, it slides up from 4px below its place instead, and closes by sliding 4px down.

## Option

- Height and corner radius by size.
- 8px from the option's left edge to the checkmark, 16px checkmark, 8px gap, then the label. The label text starts 32px from the option's left edge.
- The checkmark and the label are vertically centered.
- Label: font size 14, line height 20, weight 400. Color `text`.

States:

| State                                                   | Background                     | Label              | Checkmark               |
| ------------------------------------------------------- | ------------------------------ | ------------------ | ----------------------- |
| Default                                                 | transparent                    | `text`, weight 400 | hidden, keeps its space |
| Focused (React Aria marks it `data-focused`) or hovered | `hover`                        |                    |                         |
| Selected                                                |                                | weight 600         | shown, color `accent`   |
| Disabled                                                | transparent, also when hovered | `text-disabled`    | hidden                  |

Empty cells keep the default. The states combine: a focused selected option has the `hover` background, a weight 600 label and the checkmark.

The background changes at once, with no transition.

## Reduced motion

When the user prefers reduced motion (`prefers-reduced-motion: reduce`), nothing animates: no transitions and no opening or closing animation.

## Not part of the spec

Dark mode and high contrast: the color tokens already adapt.
