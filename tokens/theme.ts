/**
 * The color theme every fixture uses, made with Glaze.
 *
 * Agents never see this file. Each fixture gets the resolved tokens in its
 * engine's own form, so an agent knows only the token names and what each is
 * for (`generated/TOKENS.md`). Dark and high-contrast values are resolved here
 * too, but no check measures them.
 */
import { glaze } from '@tenphi/glaze';

const HUE = 262;
const SATURATION = 70;
const DANGER_HUE = 25;
const BRAND_HUE = 160;

export const theme = glaze(HUE, SATURATION);

theme.colors({
  // Surfaces
  surface: { tone: 97, saturation: 0.12 },
  field: { tone: 100, saturation: 0.06 },
  'field-disabled': { base: 'surface', tone: '-3', saturation: 0.14 },
  popover: { tone: 100, saturation: 0.06 },

  // Text
  text: { base: 'field', tone: '-1', saturation: 0.35, contrast: 'AAA' },
  'text-soft': { base: 'field', tone: '-1', saturation: 0.25, contrast: 'AA' },
  'text-disabled': {
    base: 'field-disabled',
    tone: '-36',
    saturation: 0.15,
    autoFlip: false,
  },

  // Borders
  border: { base: 'field', tone: ['-15', '-32'], saturation: 0.2 },
  'border-strong': { base: 'field', tone: ['-32', '-50'], saturation: 0.25 },

  // Accent: focus border, selected checkmark
  accent: { base: 'field', tone: '-1', contrast: 3 },
  'accent-soft': {
    type: 'mix',
    base: 'field',
    target: 'accent',
    value: 14,
    space: 'srgb',
  },
  focus: {
    type: 'mix',
    base: 'field',
    target: 'accent',
    value: 40,
    blend: 'transparent',
  },

  // Danger: invalid border, error text
  danger: { base: 'field', tone: '-1', hue: DANGER_HUE, contrast: 3 },
  'danger-text': {
    base: 'field',
    tone: '-1',
    hue: DANGER_HUE,
    contrast: 'AA',
  },
  'danger-focus': {
    type: 'mix',
    base: 'field',
    target: 'danger',
    value: 40,
    blend: 'transparent',
  },

  // Brand: a second accent, for re-theming one instance
  brand: { base: 'field', tone: '-1', hue: BRAND_HUE, contrast: 3 },
  'brand-soft': {
    type: 'mix',
    base: 'field',
    target: 'brand',
    value: 14,
    space: 'srgb',
  },
  'brand-focus': {
    type: 'mix',
    base: 'field',
    target: 'brand',
    value: 40,
    blend: 'transparent',
  },

  // State layers: hover and pressed fills over the field or the popover
  hover: {
    type: 'mix',
    base: 'field',
    target: 'text',
    value: 6,
    blend: 'transparent',
  },
  pressed: {
    type: 'mix',
    base: 'field',
    target: 'text',
    value: 12,
    blend: 'transparent',
  },

  // Popover drop shadow
  shadow: { type: 'shadow', bg: 'surface', fg: 'popover', intensity: [10, 16] },
});

/** What each token is for, in the words agents read. */
export const TOKEN_USES: Record<string, string> = {
  surface: 'Page background',
  field: 'Field background',
  'field-disabled': 'Background of a disabled field',
  popover: 'Popover background',
  text: 'Main text',
  'text-soft':
    'Secondary text and icons: placeholder, description, chevron icon',
  'text-disabled': 'Text and icons of a disabled field or option',
  border: 'Default border of the field and the popover',
  'border-strong': 'Border of a hovered field',
  accent: 'Accent: focused field border, selected checkmark',
  'accent-soft': 'Subtle accent fill',
  focus: 'Focus ring',
  danger: 'Border of an invalid field',
  'danger-text': 'Error message text',
  'danger-focus': 'Focus ring of an invalid field',
  brand: 'Second accent color (brand)',
  'brand-soft': 'Subtle brand fill',
  'brand-focus': 'Focus ring in the brand color',
  hover: 'Translucent fill of a hovered button or a focused option',
  pressed: 'Translucent fill of a pressed button',
  shadow: 'Color of the popover drop shadow',
};
