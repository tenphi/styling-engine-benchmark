/**
 * Driving the gallery page and reading what it renders.
 */
import type { CDPSession, Page } from 'playwright';

export interface Box {
  top: number;
  right: number;
  bottom: number;
  left: number;
  width: number;
  height: number;
}

export interface Snapshot {
  rect: Box;
  style: Record<string, string>;
  /** `::placeholder` color, for inputs. */
  placeholder: string;
  /** Stroke of the first SVG path inside the element, if any. */
  stroke: string;
  /** Rotation in degrees from `rotate` and `transform`, up to the field. */
  rotation: number;
  /** The product of the opacities from the element up to the popover. */
  opacity: number;
  /** Data attributes of the element. */
  data: Record<string, string>;
  /** Whether some element in its subtree, or itself, scrolls vertically. */
  scrolls: boolean;
}

/** What to measure: a selector, and the index or text among its matches. */
export interface Target {
  sel: string;
  index?: number;
  text?: string;
}

export const STYLE_PROPS = [
  'fontSize',
  'lineHeight',
  'fontWeight',
  'color',
  'backgroundColor',
  'borderTopWidth',
  'borderRightWidth',
  'borderBottomWidth',
  'borderLeftWidth',
  'borderTopStyle',
  'borderRightStyle',
  'borderBottomStyle',
  'borderLeftStyle',
  'borderTopColor',
  'borderRightColor',
  'borderBottomColor',
  'borderLeftColor',
  'borderTopLeftRadius',
  'borderTopRightRadius',
  'borderBottomRightRadius',
  'borderBottomLeftRadius',
  'outlineStyle',
  'outlineWidth',
  'outlineColor',
  'outlineOffset',
  'paddingLeft',
  'transitionProperty',
  'transitionDuration',
  'transitionDelay',
  'transitionTimingFunction',
  'boxShadow',
  'opacity',
  'visibility',
  'display',
  'rotate',
  'transform',
  'containerType',
] as const;

export function part(caseName: string, name: string): Target {
  return { sel: `[data-case="${caseName}"] [data-part="${name}"]` };
}

export const POPOVER: Target = { sel: '[data-part="popover"]' };

export function option(index: number): Target {
  return { sel: '[data-part="popover"] [data-part="option"]', index };
}

export function optionNamed(text: string): Target {
  return { sel: '[data-part="popover"] [data-part="option"]', text };
}

export function inOption(index: number, name: string): Target {
  return {
    sel: `[data-part="popover"] [data-part="option"]`,
    index,
    text: `>${name}`,
  };
}

/** Called after each element a check reads: the CSS probe, when it runs. */
let sampler: ((target: Target) => Promise<void>) | null = null;

export function setSampler(next: typeof sampler): void {
  sampler = next;
}

/** Reads one element. Null when it isn't there. */
export async function snap(
  page: Page,
  target: Target,
): Promise<Snapshot | null> {
  const snapshot = await read(page, target);
  if (snapshot && sampler) await sampler(target);
  return snapshot;
}

function read(page: Page, target: Target): Promise<Snapshot | null> {
  return page.evaluate(
    ({ target, props }) => {
      const all = [...document.querySelectorAll<HTMLElement>(target.sel)];
      let element: Element | undefined;
      if (target.text?.startsWith('>')) {
        // A part inside the n-th match: `>check`, `>option-label`.
        element =
          all[target.index ?? 0]?.querySelector(
            `[data-part="${target.text.slice(1)}"]`,
          ) ?? undefined;
      } else if (target.text !== undefined) {
        element = all.find((el) => el.textContent?.trim() === target.text);
      } else {
        element = all[target.index ?? 0];
      }
      if (!element) return null;

      const computed = getComputedStyle(element);
      const style: Record<string, string> = {};
      for (const prop of props) {
        style[prop] = computed[prop as keyof CSSStyleDeclaration] as string;
      }
      const r = element.getBoundingClientRect();

      const angleOf = (el: Element) => {
        const cs = getComputedStyle(el);
        let angle = 0;
        const rotate = cs.rotate;
        if (rotate && rotate !== 'none') {
          const match = /(-?[\d.]+)(deg|turn|rad)/.exec(rotate);
          if (match) {
            const value = Number.parseFloat(match[1]);
            angle +=
              match[2] === 'turn'
                ? value * 360
                : match[2] === 'rad'
                  ? (value * 180) / Math.PI
                  : value;
          }
        }
        if (cs.transform && cs.transform !== 'none') {
          const matrix = new DOMMatrixReadOnly(cs.transform);
          angle += (Math.atan2(matrix.b, matrix.a) * 180) / Math.PI;
        }
        return angle;
      };
      let rotation = 0;
      for (
        let el: Element | null = element;
        el && el.getAttribute('data-part') !== 'field';
        el = el.parentElement
      ) {
        rotation += angleOf(el);
        if (el.getAttribute('data-part') === 'root') break;
      }
      rotation = ((Math.round(rotation) % 360) + 360) % 360;

      let opacity = 1;
      for (let el: Element | null = element; el; el = el.parentElement) {
        opacity *= Number.parseFloat(getComputedStyle(el).opacity);
        if (el.getAttribute('data-part') === 'popover') break;
      }

      const data: Record<string, string> = {};
      for (const attr of element.getAttributeNames()) {
        if (attr.startsWith('data-'))
          data[attr.slice(5)] = element.getAttribute(attr) ?? '';
      }

      const scrolls = [element, ...element.querySelectorAll('*')].some((el) => {
        const overflow = getComputedStyle(el).overflowY;
        return (
          (overflow === 'auto' || overflow === 'scroll') &&
          el.scrollHeight > el.clientHeight + 1
        );
      });

      const path = element.querySelector('path');
      return {
        rect: {
          top: r.top,
          right: r.right,
          bottom: r.bottom,
          left: r.left,
          width: r.width,
          height: r.height,
        },
        style,
        placeholder:
          element instanceof HTMLInputElement
            ? getComputedStyle(element, '::placeholder').color
            : '',
        stroke: path ? getComputedStyle(path).stroke : '',
        rotation,
        opacity,
        data,
        scrolls,
      };
    },
    { target, props: STYLE_PROPS as readonly string[] },
  );
}

/** Waits until no animation or transition is running. */
export async function settle(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const frame = () =>
      new Promise((resolve) => requestAnimationFrame(resolve));
    await frame();
    await frame();
    const timeout = new Promise((resolve) => setTimeout(resolve, 2000));
    await Promise.race([
      Promise.all(
        document.getAnimations().map((a) => a.finished.catch(() => undefined)),
      ),
      timeout,
    ]);
    await frame();
  });
}

export async function count(page: Page, sel: string): Promise<number> {
  return page.locator(sel).count();
}

/**
 * Scrolls a case near the top of the viewport, or to its bottom. Waits for
 * the scroll events: React Aria closes an open popover when its trigger's
 * ancestors scroll, so a late scroll event would close the next one.
 */
export async function show(
  page: Page,
  caseName: string,
  where: 'top' | 'bottom' = 'top',
): Promise<void> {
  await page.evaluate(
    async ({ caseName, where }) => {
      const el = document.querySelector(`[data-case="${caseName}"]`);
      el?.scrollIntoView({ block: where === 'top' ? 'start' : 'end' });
      if (where === 'top') window.scrollBy(0, -16);
      const frame = () =>
        new Promise((resolve) => requestAnimationFrame(resolve));
      await frame();
      await frame();
    },
    { caseName, where },
  );
}

/** Closes any popover, blurs, moves the pointer away and lets it settle. */
export async function reset(page: Page): Promise<void> {
  await page.mouse.up();
  if ((await count(page, POPOVER.sel)) > 0) {
    await page.keyboard.press('Escape');
  }
  await page.mouse.move(1, 1);
  await page.evaluate(() =>
    (document.activeElement as HTMLElement | null)?.blur(),
  );
  await page
    .waitForFunction(
      () => !document.querySelector('[data-part="popover"]'),
      null,
      {
        timeout: 3000,
      },
    )
    .catch(() => undefined);
  await settle(page);
}

/** Moves the pointer to a point of an element (fractions of its box). */
export async function pointAt(
  page: Page,
  target: Target,
  fx = 0.5,
  fy = 0.5,
): Promise<boolean> {
  const s = await snap(page, target);
  if (!s) return false;
  await page.mouse.move(
    s.rect.left + s.rect.width * fx,
    s.rect.top + s.rect.height * fy,
    {
      steps: 2,
    },
  );
  return true;
}

/** Opens a case's popover with its button. */
export async function open(page: Page, caseName: string): Promise<boolean> {
  const button = await snap(page, part(caseName, 'button'));
  if (!button) return false;
  await page.mouse.click(
    button.rect.left + button.rect.width / 2,
    button.rect.top + button.rect.height / 2,
  );
  try {
    await page.waitForSelector(POPOVER.sel, { timeout: 3000 });
  } catch {
    return false;
  }
  await page.mouse.move(1, 1);
  await settle(page);
  return true;
}

/** Holds every animation still (rate 0) or lets it run (rate 1). */
export async function setRate(
  cdp: CDPSession,
  playbackRate: number,
): Promise<void> {
  await cdp.send('Animation.setPlaybackRate', { playbackRate });
}

export interface AnimationInfo {
  type: string;
  duration: number;
  easing: string;
  /** Properties the animation changes. */
  properties: string[];
}

/** Animations and transitions running in the popover's subtree. */
export async function popoverAnimations(page: Page): Promise<AnimationInfo[]> {
  return page.evaluate(() => {
    const popover = document.querySelector('[data-part="popover"]');
    if (!popover) return [];
    return popover.getAnimations({ subtree: true }).map((animation) => {
      const effect = animation.effect as KeyframeEffect | null;
      const timing = effect?.getTiming();
      const keyframes = effect?.getKeyframes() ?? [];
      const properties = new Set<string>();
      for (const frame of keyframes) {
        for (const key of Object.keys(frame)) {
          if (
            !['offset', 'computedOffset', 'easing', 'composite'].includes(key)
          ) {
            properties.add(key);
          }
        }
      }
      if (animation instanceof CSSTransition)
        properties.add(animation.transitionProperty);
      // A CSS animation's timing function applies per keyframe.
      const easing =
        animation instanceof CSSAnimation
          ? (keyframes[0]?.easing ?? 'linear')
          : String(timing?.easing ?? 'linear');
      return {
        type: animation.constructor.name,
        duration: Number(timing?.duration ?? 0) + Number(timing?.delay ?? 0),
        easing,
        properties: [...properties],
      };
    });
  });
}

/** Moves every popover animation to a fraction of its duration. */
export async function seekPopover(page: Page, fraction: number): Promise<void> {
  await page.evaluate((fraction) => {
    const popover = document.querySelector('[data-part="popover"]');
    for (const animation of popover?.getAnimations({ subtree: true }) ?? []) {
      const timing = animation.effect?.getTiming();
      const duration =
        Number(timing?.duration ?? 0) + Number(timing?.delay ?? 0);
      animation.pause();
      animation.currentTime = duration * fraction;
    }
  }, fraction);
}
