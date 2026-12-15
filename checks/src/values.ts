/**
 * Parsing and comparing computed CSS values, on the Node side.
 */

export interface Rgba {
  r: number;
  g: number;
  b: number;
  a: number;
}

/** Splits a CSS list at top-level commas (not inside parentheses). */
export function splitList(value: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let index = 0; index < value.length; index++) {
    const char = value[index];
    if (char === '(') depth++;
    else if (char === ')') depth--;
    else if (char === ',' && depth === 0) {
      parts.push(value.slice(start, index).trim());
      start = index + 1;
    }
  }
  parts.push(value.slice(start).trim());
  return parts.filter(Boolean);
}

function srgbFromLinear(channel: number): number {
  const sign = channel < 0 ? -1 : 1;
  const abs = Math.abs(channel);
  const encoded =
    abs <= 0.0031308 ? 12.92 * abs : 1.055 * abs ** (1 / 2.4) - 0.055;
  return sign * encoded * 255;
}

function fromOklch(l: number, c: number, h: number, a: number): Rgba {
  const hr = (h * Math.PI) / 180;
  return fromOklab(l, c * Math.cos(hr), c * Math.sin(hr), a);
}

function fromOklab(l: number, A: number, B: number, a: number): Rgba {
  const l_ = (l + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m_ = (l - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s_ = (l - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return {
    r: srgbFromLinear(
      4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    ),
    g: srgbFromLinear(
      -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    ),
    b: srgbFromLinear(
      -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
    ),
    a,
  };
}

function numbers(body: string): number[] {
  return body
    .replace(/[,/]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((part) =>
      part.endsWith('%') ? Number.parseFloat(part) / 100 : Number(part),
    );
}

/** Parses the color forms browsers compute and engines emit. */
export function parseColor(value: string | undefined): Rgba | null {
  if (!value) return null;
  const text = value.trim().toLowerCase();
  if (text === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };
  const hex = /^#([0-9a-f]{3,8})$/.exec(text);
  if (hex) {
    let digits = hex[1];
    if (digits.length <= 4) digits = [...digits].map((d) => d + d).join('');
    const byte = (index: number) =>
      Number.parseInt(digits.slice(index, index + 2), 16);
    return {
      r: byte(0),
      g: byte(2),
      b: byte(4),
      a: digits.length === 8 ? byte(6) / 255 : 1,
    };
  }
  const fn = /^([a-z-]+)\((.*)\)$/.exec(text);
  if (!fn) return null;
  const [, name, body] = fn;
  if (name === 'rgb' || name === 'rgba') {
    const [r, g, b, a = 1] = numbers(body);
    return { r, g, b, a };
  }
  if (name === 'color') {
    const [space, ...rest] = body.replace(/[,/]/g, ' ').split(/\s+/);
    const [r, g, b, a = 1] = numbers(rest.join(' '));
    if (space === 'srgb') return { r: r * 255, g: g * 255, b: b * 255, a };
    return null;
  }
  if (name === 'oklch') {
    const parts = body.replace('/', ' ').split(/\s+/).filter(Boolean);
    const l = parts[0].endsWith('%')
      ? Number.parseFloat(parts[0]) / 100
      : Number(parts[0]);
    const c = Number.parseFloat(parts[1]);
    const h = parts[2] === 'none' ? 0 : Number.parseFloat(parts[2]);
    const a = parts[3] === undefined ? 1 : numbers(parts[3])[0];
    return fromOklch(l, c, h, a);
  }
  if (name === 'oklab') {
    // Chromium computes `color-mix()` with a translucent color, such as
    // Tailwind's `shadow-black/16`, as `oklab()`.
    const parts = body.replace('/', ' ').split(/\s+/).filter(Boolean);
    const read = (part: string, percent: number) =>
      part === 'none'
        ? 0
        : part.endsWith('%')
          ? (Number.parseFloat(part) / 100) * percent
          : Number(part);
    const a = parts[3] === undefined ? 1 : numbers(parts[3])[0];
    return fromOklab(
      read(parts[0], 1),
      read(parts[1], 0.4),
      read(parts[2], 0.4),
      a,
    );
  }
  return null;
}

export const CHANNEL_TOLERANCE = 1.5;
export const ALPHA_TOLERANCE = 0.02;

/** Whether two colors match, within the rounding engines and browsers do. */
export function sameColor(actual: Rgba, expected: Rgba): boolean {
  if (Math.abs(actual.a - expected.a) > ALPHA_TOLERANCE) return false;
  if (expected.a === 0) return true;
  return (
    Math.abs(actual.r - expected.r) <= CHANNEL_TOLERANCE &&
    Math.abs(actual.g - expected.g) <= CHANNEL_TOLERANCE &&
    Math.abs(actual.b - expected.b) <= CHANNEL_TOLERANCE
  );
}

export function formatColor(color: Rgba | null): string {
  if (!color) return 'unreadable';
  const round = (n: number) => Math.round(n * 10) / 10;
  return `rgb(${round(color.r)} ${round(color.g)} ${round(color.b)} / ${round(color.a * 100) / 100})`;
}

export function px(value: string | undefined): number {
  return value === undefined ? Number.NaN : Number.parseFloat(value);
}

/** Durations in a computed list (`0.15s, 150ms`) in milliseconds. */
function toMs(value: string): number {
  return value.endsWith('ms')
    ? Number.parseFloat(value)
    : Number.parseFloat(value) * 1000;
}

export interface TransitionInfo {
  duration: number;
  easing: string;
}

/**
 * The transition that applies to `property`, read from the computed
 * transition lists. `all` matches every property; a longhand matches its
 * shorthand (`border-top-color` in `border-color`). Null when none applies.
 */
export function transitionFor(
  style: Record<string, string>,
  property: string,
): TransitionInfo | null {
  const properties = splitList(style.transitionProperty ?? '');
  const durations = splitList(style.transitionDuration ?? '');
  const delays = splitList(style.transitionDelay ?? '0s');
  const easings = splitList(style.transitionTimingFunction ?? '');
  let found: TransitionInfo | null = null;
  properties.forEach((name, index) => {
    const matches =
      name === 'all' ||
      name === property ||
      property.startsWith(`${name}-`) ||
      (name === 'border-color' &&
        /^border-(top|right|bottom|left)-color$/.test(property)) ||
      (name === 'outline' && property === 'outline-color') ||
      (name === 'border' &&
        property.startsWith('border-') &&
        property.endsWith('-color')) ||
      (name === 'background' && property === 'background-color');
    if (!matches) return;
    found = {
      duration:
        toMs(durations[index % durations.length] ?? '0s') +
        toMs(delays[index % delays.length] ?? '0s'),
      easing: easings[index % easings.length] ?? 'ease',
    };
  });
  return found;
}

const EASE_OUT = ['ease-out', 'cubic-bezier(0, 0, 0.58, 1)'];
const EASE_IN = ['ease-in', 'cubic-bezier(0.42, 0, 1, 1)'];

export function isEaseOut(easing: string | undefined): boolean {
  return EASE_OUT.includes((easing ?? '').replace(/\s+/g, ' ').trim());
}

export function isEaseIn(easing: string | undefined): boolean {
  return EASE_IN.includes((easing ?? '').replace(/\s+/g, ' ').trim());
}

export interface Shadow {
  color: Rgba | null;
  x: number;
  y: number;
  blur: number;
  spread: number;
  inset: boolean;
}

/** Parses a computed `box-shadow` list. */
export function parseShadows(value: string | undefined): Shadow[] {
  if (!value || value === 'none') return [];
  return splitList(value).map((shadow) => {
    const colorMatch =
      /(rgba?\([^)]*\)|color\([^)]*\)|okl(?:ch|ab)\([^)]*\)|#[0-9a-f]+)/i.exec(
        shadow,
      );
    const rest = shadow.replace(colorMatch?.[0] ?? '', ' ');
    const lengths = rest
      .split(/\s+/)
      .filter((part) => /^-?[\d.]+(px)?$/.test(part))
      .map((part) => Number.parseFloat(part));
    return {
      color: parseColor(colorMatch?.[0]),
      x: lengths[0] ?? 0,
      y: lengths[1] ?? 0,
      blur: lengths[2] ?? 0,
      spread: lengths[3] ?? 0,
      inset: /\binset\b/.test(rest),
    };
  });
}
