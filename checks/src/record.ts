/**
 * Records every check with its id, what was expected and what was found.
 */
import { readFileSync } from 'node:fs';

import {
  formatColor,
  isEaseIn,
  isEaseOut,
  parseColor,
  px,
  sameColor,
  transitionFor,
} from './values.ts';
import type { Rgba } from './values.ts';

export interface CheckResult {
  id: string;
  pass: boolean;
  expected: string;
  actual: string;
}

type Style = Record<string, string> | undefined;

const TOKENS_FILE = new URL(
  '../../tokens/generated/tokens.json',
  import.meta.url,
);
const tokens = JSON.parse(readFileSync(TOKENS_FILE, 'utf8')) as Record<
  string,
  { light: string }
>;

export function token(name: string): Rgba {
  const value = tokens[name]?.light;
  const color = parseColor(value);
  if (!color) throw new Error(`Unknown token: ${name}`);
  return color;
}

const LENGTH_TOLERANCE = 0.5;

export class Recorder {
  readonly results: CheckResult[] = [];

  ok(id: string, pass: boolean, expected: string, actual: string): void {
    this.results.push({ id, pass, expected, actual });
  }

  /** A length or a count, within half a pixel by default. */
  near(
    id: string,
    actual: number | undefined,
    expected: number,
    tolerance = LENGTH_TOLERANCE,
  ): void {
    const pass =
      actual !== undefined &&
      Number.isFinite(actual) &&
      Math.abs(actual - expected) <= tolerance;
    this.ok(id, pass, String(expected), format(actual));
  }

  atMost(id: string, actual: number | undefined, max: number): void {
    const pass = actual !== undefined && actual <= max + LENGTH_TOLERANCE;
    this.ok(id, pass, `≤ ${max}`, format(actual));
  }

  atLeast(id: string, actual: number | undefined, min: number): void {
    const pass = actual !== undefined && actual >= min - LENGTH_TOLERANCE;
    this.ok(id, pass, `≥ ${min}`, format(actual));
  }

  equal(id: string, actual: string | undefined, expected: string): void {
    this.ok(id, actual === expected, expected, actual ?? 'missing');
  }

  /** A computed color against a token's light value. */
  color(id: string, actual: string | undefined, name: string): void {
    const parsed = parseColor(actual);
    const pass = parsed !== null && sameColor(parsed, token(name));
    this.ok(
      id,
      pass,
      `${name} ${formatColor(token(name))}`,
      actual ?? 'missing',
    );
  }

  transparent(id: string, actual: string | undefined): void {
    const parsed = parseColor(actual);
    this.ok(
      id,
      parsed !== null && parsed.a <= 0.02,
      'transparent',
      actual ?? 'missing',
    );
  }

  /** Every side's border: width, solid style and token color. */
  border(id: string, style: Style, width: number, name: string): void {
    const sides = ['Top', 'Right', 'Bottom', 'Left'];
    const widths = sides.map((side) => px(style?.[`border${side}Width`]));
    this.ok(
      `${id}.width`,
      widths.every((w) => Math.abs(w - width) <= LENGTH_TOLERANCE),
      `${width}px on every side`,
      widths.join(' '),
    );
    this.ok(
      `${id}.style`,
      sides.every((side) => style?.[`border${side}Style`] === 'solid'),
      'solid on every side',
      sides.map((side) => style?.[`border${side}Style`]).join(' '),
    );
    this.borderColor(`${id}.color`, style, name);
  }

  borderColor(id: string, style: Style, name: string): void {
    const sides = ['Top', 'Right', 'Bottom', 'Left'];
    const colors = sides.map((side) => style?.[`border${side}Color`]);
    const pass = colors.every((value) => {
      const parsed = parseColor(value);
      return parsed !== null && sameColor(parsed, token(name));
    });
    this.ok(
      id,
      pass,
      `${name} ${formatColor(token(name))} on every side`,
      unique(colors),
    );
  }

  /** Every corner's radius. */
  radius(id: string, style: Style, expected: number): void {
    const corners = ['TopLeft', 'TopRight', 'BottomRight', 'BottomLeft'];
    const values = corners.map((corner) =>
      px(style?.[`border${corner}Radius`]),
    );
    this.ok(
      id,
      values.every((value) => Math.abs(value - expected) <= LENGTH_TOLERANCE),
      `${expected}px on every corner`,
      values.join(' '),
    );
  }

  /** Fully rounded ends: every corner's radius at least half the height. */
  rounded(id: string, style: Style, height: number | undefined): void {
    const corners = ['TopLeft', 'TopRight', 'BottomRight', 'BottomLeft'];
    const raw = corners.map((corner) => style?.[`border${corner}Radius`] ?? '');
    const values = raw.map((value) =>
      value.endsWith('%')
        ? (Number.parseFloat(value) / 100) * (height ?? 0)
        : px(value),
    );
    const pass =
      height !== undefined &&
      values.every((value) => value >= height / 2 - LENGTH_TOLERANCE);
    this.ok(
      id,
      pass,
      `≥ ${height === undefined ? '?' : height / 2}px on every corner`,
      unique(raw),
    );
  }

  /** A 2px solid outline drawn right outside the border, in a token color. */
  ring(id: string, style: Style, name: string): void {
    const shape = `${style?.outlineStyle} ${style?.outlineWidth} offset ${style?.outlineOffset}`;
    this.ok(
      `${id}.shape`,
      style?.outlineStyle === 'solid' &&
        Math.abs(px(style.outlineWidth) - 2) <= LENGTH_TOLERANCE &&
        Math.abs(px(style.outlineOffset)) <= LENGTH_TOLERANCE,
      'solid 2px offset 0px',
      shape,
    );
    this.color(`${id}.color`, style?.outlineColor, name);
  }

  /** No visible outline: none, zero width, or a transparent color. */
  noRing(id: string, style: Style): void {
    const color = parseColor(style?.outlineColor);
    const pass =
      style !== undefined &&
      (style.outlineStyle === 'none' ||
        px(style.outlineWidth) === 0 ||
        (color !== null && color.a <= 0.02));
    this.ok(
      id,
      pass,
      'no visible outline',
      `${style?.outlineStyle} ${style?.outlineWidth} ${style?.outlineColor}`,
    );
  }

  /** The transition of one property: duration in ms and easing. */
  transition(
    id: string,
    style: Style,
    property: string,
    duration: number,
    easing: 'ease-out' | 'ease-in',
  ): void {
    const found = style ? transitionFor(style, property) : null;
    const easingOk =
      easing === 'ease-out'
        ? isEaseOut(found?.easing)
        : isEaseIn(found?.easing);
    this.ok(
      id,
      found !== null && Math.abs(found.duration - duration) <= 1 && easingOk,
      `${property} ${duration}ms ${easing}`,
      found
        ? `${property} ${found.duration}ms ${found.easing}`
        : `no transition of ${property}`,
    );
  }

  /** No transition for a property, or one that takes no time. */
  noTransition(id: string, style: Style, property: string): void {
    const found = style ? transitionFor(style, property) : null;
    this.ok(
      id,
      style !== undefined && (found === null || found.duration === 0),
      `no transition of ${property}`,
      found ? `${property} ${found.duration}ms ${found.easing}` : 'none',
    );
  }

  summary(): { total: number; passed: number; failed: CheckResult[] } {
    const failed = this.results.filter((result) => !result.pass);
    return {
      total: this.results.length,
      passed: this.results.length - failed.length,
      failed,
    };
  }
}

function format(value: number | undefined): string {
  if (value === undefined || !Number.isFinite(value)) return 'missing';
  return String(Math.round(value * 100) / 100);
}

function unique(values: (string | undefined)[]): string {
  return [...new Set(values.map((value) => value ?? 'missing'))].join(' | ');
}
