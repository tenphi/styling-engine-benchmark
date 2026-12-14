/**
 * Task 1: the ComboBox as `spec/SPEC.md` describes it.
 */
import type { CDPSession, Page } from 'playwright';

import {
  POPOVER,
  inOption,
  open,
  option,
  optionNamed,
  part,
  pointAt,
  popoverAnimations,
  reset,
  seekPopover,
  setRate,
  settle,
  show,
  snap,
} from './page.ts';
import type { Snapshot } from './page.ts';
import type { Recorder } from './record.ts';
import {
  isEaseIn,
  isEaseOut,
  parseShadows,
  px,
  sameColor,
  transitionFor,
} from './values.ts';
import { token } from './record.ts';

interface Size {
  name: 'medium' | 'small';
  rest: string;
  selected: string;
  height: number;
  radius: number;
  inset: number;
  button: number;
  buttonRadius: number;
  popoverRadius: number;
  option: number;
  optionRadius: number;
}

const SIZES: Size[] = [
  {
    name: 'medium',
    rest: 'medium',
    selected: 'selected',
    height: 40,
    radius: 8,
    inset: 12,
    button: 32,
    buttonRadius: 6,
    popoverRadius: 10,
    option: 32,
    optionRadius: 6,
  },
  {
    name: 'small',
    rest: 'small',
    selected: 'small-selected',
    height: 32,
    radius: 6,
    inset: 10,
    button: 24,
    buttonRadius: 4,
    popoverRadius: 8,
    option: 28,
    optionRadius: 4,
  },
];

const center = (s: Snapshot) => s.rect.top + s.rect.height / 2;
const middle = (s: Snapshot) => s.rect.left + s.rect.width / 2;

export async function runTask1(
  page: Page,
  cdp: CDPSession,
  r: Recorder,
): Promise<void> {
  const sections: [string, () => Promise<void>][] = [
    ...SIZES.map((size): [string, () => Promise<void>] => [
      `t1.${size.name}.rest`,
      () => rest(page, r, size),
    ]),
    ['t1.field', () => fieldStates(page, r)],
    ['t1.invalid', () => invalidStates(page, r)],
    ['t1.disabled', () => disabledStates(page, r)],
    ['t1.button', () => buttonStates(page, r)],
    ...SIZES.map((size): [string, () => Promise<void>] => [
      `t1.${size.name}.popover`,
      () => popover(page, r, size),
    ]),
    ['t1.options', () => optionStates(page, r)],
    ['t1.disabled-option', () => disabledOption(page, r)],
    ['t1.many-items', () => manyItems(page, r)],
    ['t1.motion', () => motion(page, cdp, r)],
    ['t1.flip', () => flip(page, cdp, r)],
    ['t1.reduced-motion', () => reducedMotion(page, cdp, r)],
  ];
  for (const [id, section] of sections) {
    await runSection(page, cdp, r, id, section);
  }
}

export async function runSection(
  page: Page,
  cdp: CDPSession,
  r: Recorder,
  id: string,
  section: () => Promise<void>,
): Promise<void> {
  try {
    await reset(page);
    await section();
  } catch (error) {
    r.ok(
      `${id}.completed`,
      false,
      'the section runs to the end',
      String(error).slice(0, 300),
    );
  } finally {
    await setRate(cdp, 1);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await reset(page);
  }
}

async function rest(page: Page, r: Recorder, size: Size): Promise<void> {
  const id = `t1.${size.name}`;
  const c = size.rest;
  await show(page, c);
  const root = await snap(page, part(c, 'root'));
  const label = await snap(page, part(c, 'label'));
  const field = await snap(page, part(c, 'field'));
  const input = await snap(page, part(c, 'input'));
  const button = await snap(page, part(c, 'button'));
  const icon = await snap(page, part(c, 'icon'));

  r.near(`${id}.root.width`, root?.rect.width, 240);

  r.near(`${id}.label.font-size`, px(label?.style.fontSize), 12);
  r.near(`${id}.label.line-height`, px(label?.style.lineHeight), 16);
  r.equal(`${id}.label.font-weight`, label?.style.fontWeight, '600');
  r.color(`${id}.label.color`, label?.style.color, 'text');
  r.near(
    `${id}.label.gap`,
    field && label ? field.rect.top - label.rect.bottom : undefined,
    6,
  );

  r.near(`${id}.field.height`, field?.rect.height, size.height);
  r.border(`${id}.field.border`, field?.style, 1, 'border');
  r.radius(`${id}.field.radius`, field?.style, size.radius);
  r.color(`${id}.field.background`, field?.style.backgroundColor, 'field');
  r.noRing(`${id}.field.ring`, field?.style);

  r.near(
    `${id}.input.text-start`,
    input && field
      ? input.rect.left +
          px(input.style.borderLeftWidth) +
          px(input.style.paddingLeft) -
          field.rect.left
      : undefined,
    1 + size.inset,
  );
  r.near(
    `${id}.input.centered`,
    input && field ? center(input) - center(field) : undefined,
    0,
    1,
  );
  r.near(`${id}.input.font-size`, px(input?.style.fontSize), 14);
  r.near(`${id}.input.line-height`, px(input?.style.lineHeight), 20);
  r.equal(`${id}.input.font-weight`, input?.style.fontWeight, '400');
  r.color(`${id}.input.color`, input?.style.color, 'text');
  r.color(`${id}.input.placeholder`, input?.placeholder, 'text-soft');
  r.ok(
    `${id}.input.no-border`,
    !!input &&
      ['Top', 'Right', 'Bottom', 'Left'].every(
        (side) => px(input.style[`border${side}Width`]) === 0,
      ),
    '0px on every side',
    input
      ? ['Top', 'Right', 'Bottom', 'Left']
          .map((side) => input.style[`border${side}Width`])
          .join(' ')
      : 'missing',
  );
  r.transparent(`${id}.input.background`, input?.style.backgroundColor);

  r.near(
    `${id}.input-button.gap`,
    button && input ? button.rect.left - input.rect.right : undefined,
    4,
  );
  r.near(
    `${id}.button.inset`,
    button && field ? field.rect.right - button.rect.right : undefined,
    5,
  );
  r.near(`${id}.button.width`, button?.rect.width, size.button);
  r.near(`${id}.button.height`, button?.rect.height, size.button);
  r.radius(`${id}.button.radius`, button?.style, size.buttonRadius);
  r.near(`${id}.button.border`, px(button?.style.borderTopWidth), 0);
  r.transparent(`${id}.button.background`, button?.style.backgroundColor);
  r.near(
    `${id}.button.centered`,
    button && field ? center(button) - center(field) : undefined,
    0,
  );

  r.near(`${id}.icon.width`, icon?.rect.width, 16);
  r.near(`${id}.icon.height`, icon?.rect.height, 16);
  r.ok(
    `${id}.icon.centered`,
    !!icon &&
      !!button &&
      Math.abs(center(icon) - center(button)) <= 0.5 &&
      Math.abs(middle(icon) - middle(button)) <= 0.5,
    'centered in the button',
    icon && button
      ? `off by ${(middle(icon) - middle(button)).toFixed(2)}, ${(center(icon) - center(button)).toFixed(2)}`
      : 'missing',
  );
  r.color(`${id}.icon.color`, icon?.stroke, 'text-soft');

  if (size.name === 'medium') {
    const description = await snap(page, part(c, 'description'));
    r.near(`${id}.description.font-size`, px(description?.style.fontSize), 12);
    r.near(
      `${id}.description.line-height`,
      px(description?.style.lineHeight),
      16,
    );
    r.equal(
      `${id}.description.font-weight`,
      description?.style.fontWeight,
      '400',
    );
    r.color(`${id}.description.color`, description?.style.color, 'text-soft');
    r.near(
      `${id}.description.gap`,
      description && field
        ? description.rect.top - field.rect.bottom
        : undefined,
      6,
    );
    r.transition(
      `${id}.field.transition.border`,
      field?.style,
      'border-top-color',
      150,
      'ease-out',
    );
    r.transition(
      `${id}.field.transition.ring`,
      field?.style,
      'outline-color',
      150,
      'ease-out',
    );
    r.transition(
      `${id}.button.transition`,
      button?.style,
      'background-color',
      150,
      'ease-out',
    );
  }
}

async function fieldStates(page: Page, r: Recorder): Promise<void> {
  await show(page, 'medium');
  await pointAt(page, part('medium', 'input'), 0.2);
  await settle(page);
  let field = await snap(page, part('medium', 'field'));
  r.borderColor('t1.field.hovered.border', field?.style, 'border-strong');
  r.color('t1.field.hovered.background', field?.style.backgroundColor, 'field');
  r.noRing('t1.field.hovered.ring', field?.style);

  await reset(page);
  await page.locator(part('medium', 'input').sel).focus();
  await settle(page);
  field = await snap(page, part('medium', 'field'));
  const input = await snap(page, part('medium', 'input'));
  r.borderColor('t1.field.focused.border', field?.style, 'accent');
  r.ring('t1.field.focused.ring', field?.style, 'focus');
  r.noRing('t1.field.focused.input-ring', input?.style);
}

async function invalidStates(page: Page, r: Recorder): Promise<void> {
  const c = 'invalid';
  await show(page, c);
  let field = await snap(page, part(c, 'field'));
  const error = await snap(page, part(c, 'error'));
  r.borderColor('t1.invalid.border', field?.style, 'danger');
  r.noRing('t1.invalid.ring', field?.style);
  r.near('t1.invalid.error.font-size', px(error?.style.fontSize), 12);
  r.near('t1.invalid.error.line-height', px(error?.style.lineHeight), 16);
  r.equal('t1.invalid.error.font-weight', error?.style.fontWeight, '400');
  r.color('t1.invalid.error.color', error?.style.color, 'danger-text');
  r.near(
    't1.invalid.error.gap',
    error && field ? error.rect.top - field.rect.bottom : undefined,
    6,
  );

  await pointAt(page, part(c, 'input'), 0.2);
  await settle(page);
  field = await snap(page, part(c, 'field'));
  r.borderColor('t1.invalid.hovered.border', field?.style, 'danger');

  await reset(page);
  await page.locator(part(c, 'input').sel).focus();
  await settle(page);
  field = await snap(page, part(c, 'field'));
  r.borderColor('t1.invalid.focused.border', field?.style, 'danger');
  r.ring('t1.invalid.focused.ring', field?.style, 'danger-focus');
}

async function disabledStates(page: Page, r: Recorder): Promise<void> {
  for (const c of ['disabled', 'disabled-invalid']) {
    const id = `t1.${c}`;
    await reset(page);
    await show(page, c);
    let field = await snap(page, part(c, 'field'));
    r.borderColor(`${id}.border`, field?.style, 'border');
    r.color(`${id}.background`, field?.style.backgroundColor, 'field-disabled');
    r.noRing(`${id}.ring`, field?.style);
    if (c === 'disabled') {
      const input = await snap(page, part(c, 'input'));
      const label = await snap(page, part(c, 'label'));
      const icon = await snap(page, part(c, 'icon'));
      const button = await snap(page, part(c, 'button'));
      r.color(`${id}.input.color`, input?.style.color, 'text-disabled');
      r.color(`${id}.input.placeholder`, input?.placeholder, 'text-disabled');
      r.color(`${id}.label.color`, label?.style.color, 'text-disabled');
      r.color(`${id}.icon.color`, icon?.stroke, 'text-disabled');
      r.transparent(`${id}.button.background`, button?.style.backgroundColor);
    }

    await pointAt(page, part(c, 'input'), 0.2);
    await settle(page);
    field = await snap(page, part(c, 'field'));
    r.borderColor(`${id}.hovered.border`, field?.style, 'border');
    r.color(
      `${id}.hovered.background`,
      field?.style.backgroundColor,
      'field-disabled',
    );

    if (c === 'disabled') {
      await pointAt(page, part(c, 'button'));
      await settle(page);
      const button = await snap(page, part(c, 'button'));
      r.transparent(
        `${id}.button.hovered.background`,
        button?.style.backgroundColor,
      );
    }
  }
}

async function buttonStates(page: Page, r: Recorder): Promise<void> {
  const c = 'medium';
  await show(page, c);
  await pointAt(page, part(c, 'button'));
  await settle(page);
  let button = await snap(page, part(c, 'button'));
  r.color(
    't1.button.hovered.background',
    button?.style.backgroundColor,
    'hover',
  );

  await page.mouse.down();
  await settle(page);
  button = await snap(page, part(c, 'button'));
  r.color(
    't1.button.pressed.background',
    button?.style.backgroundColor,
    'pressed',
  );
  await page.mouse.up();
}

async function popover(page: Page, r: Recorder, size: Size): Promise<void> {
  const id = `t1.${size.name}`;
  const c = size.selected;
  await show(page, c);
  if (!(await open(page, c))) {
    r.ok(
      `${id}.popover.opens`,
      false,
      'the button opens the list',
      'no popover',
    );
    return;
  }
  const field = await snap(page, part(c, 'field'));
  const icon = await snap(page, part(c, 'icon'));
  const button = await snap(page, part(c, 'button'));
  const pop = await snap(page, POPOVER);
  const first = await snap(page, option(0));
  const second = await snap(page, option(1));
  const check = await snap(page, inOption(0, 'check'));
  const label = await snap(page, inOption(0, 'option-label'));

  r.near(`${id}.icon.open-rotation`, icon?.rotation, 180);
  if (size.name === 'medium') {
    const iconTurns =
      icon && (icon.style.rotate !== 'none' || icon.style.transform !== 'none');
    const turning = iconTurns ? icon : button;
    const property = turning?.style.rotate !== 'none' ? 'rotate' : 'transform';
    r.transition(
      `${id}.icon.transition`,
      turning?.style,
      property,
      150,
      'ease-out',
    );
  }

  r.near(
    `${id}.popover.width`,
    pop && field ? pop.rect.width - field.rect.width : undefined,
    0,
  );
  r.near(
    `${id}.popover.left`,
    pop && field ? pop.rect.left - field.rect.left : undefined,
    0,
  );
  r.near(
    `${id}.popover.offset`,
    pop && field ? pop.rect.top - field.rect.bottom : undefined,
    4,
    1,
  );
  r.border(`${id}.popover.border`, pop?.style, 1, 'border');
  r.radius(`${id}.popover.radius`, pop?.style, size.popoverRadius);
  r.color(`${id}.popover.background`, pop?.style.backgroundColor, 'popover');
  const shadows = parseShadows(pop?.style.boxShadow);
  r.ok(
    `${id}.popover.shadow`,
    shadows.some(
      (s) =>
        !s.inset &&
        s.x === 0 &&
        s.y === 8 &&
        s.blur === 24 &&
        s.spread === 0 &&
        s.color !== null &&
        sameColor(s.color, token('shadow')),
    ),
    '0 8px 24px 0 shadow',
    pop?.style.boxShadow ?? 'missing',
  );

  r.near(
    `${id}.popover.padding-top`,
    first && pop ? first.rect.top - pop.rect.top : undefined,
    5,
  );
  r.near(
    `${id}.popover.padding-left`,
    first && pop ? first.rect.left - pop.rect.left : undefined,
    5,
  );
  r.near(
    `${id}.popover.padding-right`,
    first && pop ? pop.rect.right - first.rect.right : undefined,
    5,
  );
  r.near(
    `${id}.options.no-gap`,
    second && first ? second.rect.top - first.rect.bottom : undefined,
    0,
  );

  r.near(`${id}.option.height`, first?.rect.height, size.option);
  r.radius(`${id}.option.radius`, first?.style, size.optionRadius);
  r.near(
    `${id}.option.check-start`,
    check && first ? check.rect.left - first.rect.left : undefined,
    8,
  );
  r.near(`${id}.option.check-size`, check?.rect.width, 16);
  r.near(
    `${id}.option.label-start`,
    label && first ? label.rect.left - first.rect.left : undefined,
    32,
  );
  r.near(
    `${id}.option.check-centered`,
    check && first ? center(check) - center(first) : undefined,
    0,
  );
  r.near(
    `${id}.option.label-centered`,
    label && first ? center(label) - center(first) : undefined,
    0,
    1.5,
  );

  if (size.name === 'medium') {
    r.near(`${id}.option.font-size`, px(label?.style.fontSize), 14);
    r.near(`${id}.option.line-height`, px(label?.style.lineHeight), 20);
    r.equal(`${id}.option.font-weight`, label?.style.fontWeight, '400');
    r.color(`${id}.option.color`, label?.style.color, 'text');
    r.transparent(`${id}.option.background`, first?.style.backgroundColor);
    r.ok(
      `${id}.option.check-hidden`,
      !!check && isHidden(check),
      'hidden, keeping its space',
      check
        ? `${check.style.visibility} opacity ${check.style.opacity}`
        : 'missing',
    );
    r.noTransition(
      `${id}.option.no-transition`,
      first?.style,
      'background-color',
    );
  }
}

function isHidden(s: Snapshot): boolean {
  return s.style.visibility === 'hidden' || s.opacity <= 0.02;
}

function isShown(s: Snapshot): boolean {
  return (
    s.style.visibility === 'visible' &&
    s.style.display !== 'none' &&
    s.opacity >= 0.98
  );
}

async function optionStates(page: Page, r: Recorder): Promise<void> {
  const c = 'selected';
  await show(page, c);
  if (!(await open(page, c))) {
    r.ok('t1.options.opens', false, 'the button opens the list', 'no popover');
    return;
  }
  // Opening a ComboBox with a selection focuses the selected option.
  let svelte = await snap(page, optionNamed('Svelte'));
  r.ok(
    't1.options.setup',
    !!svelte && 'focused' in svelte.data && 'selected' in svelte.data,
    'Svelte focused and selected on open',
    svelte ? Object.keys(svelte.data).join(',') : 'missing',
  );
  let svelteCheck = await snap(page, inOption(2, 'check'));
  let svelteLabel = await snap(page, inOption(2, 'option-label'));
  r.color(
    't1.options.focused-selected.background',
    svelte?.style.backgroundColor,
    'hover',
  );
  r.equal(
    't1.options.focused-selected.font-weight',
    svelteLabel?.style.fontWeight,
    '600',
  );
  r.ok(
    't1.options.focused-selected.check',
    !!svelteCheck && isShown(svelteCheck),
    'shown',
    svelteCheck
      ? `${svelteCheck.style.visibility} opacity ${svelteCheck.opacity}`
      : 'missing',
  );
  r.color(
    't1.options.focused-selected.check-color',
    svelteCheck?.stroke,
    'accent',
  );

  await page.keyboard.press('ArrowDown');
  await settle(page);
  svelte = await snap(page, optionNamed('Svelte'));
  svelteCheck = await snap(page, inOption(2, 'check'));
  svelteLabel = await snap(page, inOption(2, 'option-label'));
  const solid = await snap(page, optionNamed('Solid'));
  r.ok(
    't1.options.keyboard-setup',
    !!solid &&
      'focused' in solid.data &&
      !!svelte &&
      !('focused' in svelte.data),
    'ArrowDown focuses Solid',
    solid ? Object.keys(solid.data).join(',') : 'missing',
  );
  r.transparent(
    't1.options.selected.background',
    svelte?.style.backgroundColor,
  );
  r.equal(
    't1.options.selected.font-weight',
    svelteLabel?.style.fontWeight,
    '600',
  );
  r.ok(
    't1.options.selected.check',
    !!svelteCheck && isShown(svelteCheck),
    'shown',
    svelteCheck
      ? `${svelteCheck.style.visibility} opacity ${svelteCheck.opacity}`
      : 'missing',
  );
  r.color('t1.options.selected.check-color', svelteCheck?.stroke, 'accent');
  r.color(
    't1.options.focused.background',
    solid?.style.backgroundColor,
    'hover',
  );

  await pointAt(page, optionNamed('Qwik'));
  await settle(page);
  const qwik = await snap(page, optionNamed('Qwik'));
  r.color(
    't1.options.hovered.background',
    qwik?.style.backgroundColor,
    'hover',
  );
}

async function disabledOption(page: Page, r: Recorder): Promise<void> {
  const c = 'disabled-option';
  await show(page, c);
  if (!(await open(page, c))) {
    r.ok(
      't1.disabled-option.opens',
      false,
      'the button opens the list',
      'no popover',
    );
    return;
  }
  await pointAt(page, optionNamed('Angular'));
  await settle(page);
  const angular = await snap(page, optionNamed('Angular'));
  const label = await snap(page, inOption(4, 'option-label'));
  const check = await snap(page, inOption(4, 'check'));
  r.transparent(
    't1.disabled-option.hovered.background',
    angular?.style.backgroundColor,
  );
  r.color('t1.disabled-option.color', label?.style.color, 'text-disabled');
  r.ok(
    't1.disabled-option.check-hidden',
    !!check && isHidden(check),
    'hidden',
    check ? `${check.style.visibility} opacity ${check.opacity}` : 'missing',
  );
}

async function manyItems(page: Page, r: Recorder): Promise<void> {
  const c = 'many-items';
  await show(page, c);
  if (!(await open(page, c))) {
    r.ok(
      't1.many-items.opens',
      false,
      'the button opens the list',
      'no popover',
    );
    return;
  }
  const pop = await snap(page, POPOVER);
  const first = await snap(page, option(0));
  r.atMost('t1.many-items.popover.height', pop?.rect.height, 280);
  r.ok(
    't1.many-items.scrolls',
    !!pop?.scrolls,
    'the list scrolls',
    pop?.scrolls ? 'scrolls' : 'does not scroll',
  );
  r.near('t1.many-items.option.height', first?.rect.height, 32);
}

/** Two animation frames, without waiting for animations. */
async function frames(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const frame = () =>
      new Promise((resolve) => requestAnimationFrame(resolve));
    await frame();
    await frame();
  });
}

async function finishPopover(page: Page): Promise<void> {
  await page.evaluate(() => {
    const popover = document.querySelector('[data-part="popover"]');
    for (const animation of popover?.getAnimations({ subtree: true }) ?? []) {
      animation.finish();
    }
  });
}

async function clickButton(page: Page, c: string): Promise<boolean> {
  const button = await snap(page, part(c, 'button'));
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
  return true;
}

/**
 * Checks the opening and closing animations of one case. `slide` is the
 * expected offset of the hidden popover from its place: -4 (up) below the
 * field, 4 (down) above it.
 */
async function animations(
  page: Page,
  cdp: CDPSession,
  r: Recorder,
  id: string,
  c: string,
  slide: number,
): Promise<void> {
  await setRate(cdp, 0);
  if (!(await clickButton(page, c))) {
    r.ok(`${id}.opens`, false, 'the button opens the list', 'no popover');
    return;
  }
  await frames(page);
  const opening = await popoverAnimations(page);
  const start = await snap(page, option(0));
  await setRate(cdp, 1);
  await settle(page);
  const end = await snap(page, option(0));

  const timed = opening.filter((a) => a.duration > 0);
  r.ok(
    `${id}.opening.animates`,
    timed.length > 0,
    'an opening animation',
    `${timed.length} animations`,
  );
  r.ok(
    `${id}.opening.timing`,
    timed.length > 0 &&
      timed.every(
        (a) => Math.abs(a.duration - 150) <= 1 && isEaseOut(a.easing),
      ),
    '150ms ease-out',
    timed
      .map((a) => `${a.properties.join('+')} ${a.duration}ms ${a.easing}`)
      .join('; ') || 'none',
  );
  r.near(`${id}.opening.from-opacity`, start?.opacity, 0, 0.02);
  r.near(
    `${id}.opening.from-offset`,
    start && end ? start.rect.top - end.rect.top : undefined,
    slide,
  );
  r.near(`${id}.opening.to-opacity`, end?.opacity, 1, 0.02);

  await setRate(cdp, 0);
  await page.locator(part(c, 'input').sel).focus();
  await page.keyboard.press('Escape');
  await frames(page);
  const closing = await popoverAnimations(page);
  const closingTimed = closing.filter((a) => a.duration > 0);
  r.ok(
    `${id}.closing.animates`,
    closingTimed.length > 0,
    'a closing animation',
    `${closingTimed.length} animations`,
  );
  r.ok(
    `${id}.closing.timing`,
    closingTimed.length > 0 &&
      closingTimed.every(
        (a) => Math.abs(a.duration - 100) <= 1 && isEaseIn(a.easing),
      ),
    '100ms ease-in',
    closingTimed
      .map((a) => `${a.properties.join('+')} ${a.duration}ms ${a.easing}`)
      .join('; ') || 'none',
  );
  if (closingTimed.length > 0) {
    await seekPopover(page, 0.999);
    const closed = await snap(page, option(0));
    r.near(`${id}.closing.to-opacity`, closed?.opacity, 0, 0.05);
    r.near(
      `${id}.closing.to-offset`,
      closed && end ? closed.rect.top - end.rect.top : undefined,
      slide,
    );
  } else {
    r.ok(`${id}.closing.to-opacity`, false, '0', 'no closing animation');
    r.ok(
      `${id}.closing.to-offset`,
      false,
      String(slide),
      'no closing animation',
    );
  }
  await finishPopover(page);
  await setRate(cdp, 1);
}

async function motion(page: Page, cdp: CDPSession, r: Recorder): Promise<void> {
  await show(page, 'medium');
  await animations(page, cdp, r, 't1.motion', 'medium', -4);
}

async function flip(page: Page, cdp: CDPSession, r: Recorder): Promise<void> {
  const c = 'flip';
  await show(page, c, 'bottom');
  if (!(await open(page, c))) {
    r.ok('t1.flip.opens', false, 'the button opens the list', 'no popover');
    return;
  }
  const pop = await snap(page, POPOVER);
  const field = await snap(page, part(c, 'field'));
  r.equal('t1.flip.placement', pop?.data.placement, 'top');
  r.near(
    't1.flip.offset',
    pop && field ? field.rect.top - pop.rect.bottom : undefined,
    4,
    1,
  );
  await reset(page);
  await show(page, c, 'bottom');
  await animations(page, cdp, r, 't1.flip', c, 4);
}

async function reducedMotion(
  page: Page,
  cdp: CDPSession,
  r: Recorder,
): Promise<void> {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const c = 'medium';
  await show(page, c);
  const field = await snap(page, part(c, 'field'));
  const button = await snap(page, part(c, 'button'));
  const icon = await snap(page, part(c, 'icon'));
  r.noTransition(
    't1.reduced-motion.field.border',
    field?.style,
    'border-top-color',
  );
  r.noTransition('t1.reduced-motion.field.ring', field?.style, 'outline-color');
  r.noTransition('t1.reduced-motion.button', button?.style, 'background-color');
  r.ok(
    't1.reduced-motion.icon',
    [icon, button].every((s) => {
      const turn = s?.style;
      return (
        !!turn &&
        ['rotate', 'transform'].every((property) => {
          const t = transitionFor(turn, property);
          return t === null || t.duration === 0;
        })
      );
    }),
    'no transition of rotate or transform',
    `${icon?.style.transitionProperty} ${icon?.style.transitionDuration}`,
  );

  await setRate(cdp, 0);
  if (!(await clickButton(page, c))) {
    r.ok(
      't1.reduced-motion.opens',
      false,
      'the button opens the list',
      'no popover',
    );
    return;
  }
  await frames(page);
  const opening = (await popoverAnimations(page)).filter((a) => a.duration > 0);
  const first = await snap(page, option(0));
  r.ok(
    't1.reduced-motion.opening',
    opening.length === 0 && !!first && first.opacity >= 0.98,
    'no opening animation',
    `${opening.length} animations, opacity ${first?.opacity}`,
  );
  await page.locator(part(c, 'input').sel).focus();
  await page.keyboard.press('Escape');
  await frames(page);
  const closing = (await popoverAnimations(page)).filter((a) => a.duration > 0);
  r.ok(
    't1.reduced-motion.closing',
    closing.length === 0,
    'no closing animation',
    `${closing.length} animations`,
  );
  await finishPopover(page);
  await setRate(cdp, 1);
}
