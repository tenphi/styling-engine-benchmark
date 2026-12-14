/**
 * Task 2: the customized ComboBox as `spec/TASK-2.md` describes it.
 * Task 1's checks run too, to catch regressions and customizations that
 * leak into the other ComboBoxes.
 */
import type { CDPSession, Page } from 'playwright';

import {
  POPOVER,
  inOption,
  open,
  optionNamed,
  part,
  pointAt,
  settle,
  show,
  snap,
} from './page.ts';
import type { Snapshot, Target } from './page.ts';
import type { Recorder } from './record.ts';
import { runSection } from './task1.ts';
import { px } from './values.ts';

const center = (s: Snapshot) => s.rect.top + s.rect.height / 2;

function outer(caseName: string): Target {
  return { sel: `[data-case="${caseName}"] .box > *` };
}

function box(caseName: string): Target {
  return { sel: `[data-case="${caseName}"] .box` };
}

export async function runTask2(
  page: Page,
  cdp: CDPSession,
  r: Recorder,
): Promise<void> {
  const sections: [string, () => Promise<void>][] = [
    ['t2.container', () => container(page, r)],
    ['t2.field', () => field(page, r)],
    ['t2.invalid', () => invalid(page, r)],
    ['t2.disabled', () => disabled(page, r)],
    ['t2.popover', () => popover(page, r)],
    ['t2.options', () => options(page, r)],
  ];
  for (const [id, section] of sections) {
    await runSection(page, cdp, r, id, section);
  }
}

async function container(page: Page, r: Recorder): Promise<void> {
  for (const width of [400, 560, 720]) {
    const c = `custom-${width}`;
    const id = `t2.${width}`;
    await show(page, c);
    const parent = await snap(page, box(c));
    const wrapper = await snap(page, outer(c));
    const root = await snap(page, part(c, 'root'));
    const label = await snap(page, part(c, 'label'));
    const fieldBox = await snap(page, part(c, 'field'));

    r.equal(
      `${id}.container-type`,
      wrapper?.style.containerType,
      'inline-size',
    );
    r.near(
      `${id}.fills-parent`,
      wrapper && parent ? wrapper.rect.width - parent.rect.width : undefined,
      0,
    );
    r.near(`${id}.field.height`, fieldBox?.rect.height, 40);

    if (width === 400) {
      r.near(`${id}.root.width`, root?.rect.width, 400);
      r.near(`${id}.field.width`, fieldBox?.rect.width, 400);
    } else if (width === 560) {
      r.near(`${id}.root.width`, root?.rect.width, 320);
      r.near(`${id}.field.width`, fieldBox?.rect.width, 320);
    } else {
      r.near(`${id}.field.width`, fieldBox?.rect.width, 320);
    }

    if (width < 640) {
      r.near(
        `${id}.label.above`,
        label && fieldBox ? fieldBox.rect.top - label.rect.bottom : undefined,
        6,
      );
      r.near(
        `${id}.label.start`,
        label && fieldBox ? label.rect.left - fieldBox.rect.left : undefined,
        0,
      );
    } else {
      r.near(
        `${id}.label.gap`,
        label && fieldBox ? fieldBox.rect.left - label.rect.right : undefined,
        12,
      );
      r.near(
        `${id}.label.centered`,
        label && fieldBox ? center(label) - center(fieldBox) : undefined,
        0,
        1,
      );
    }
  }
}

async function field(page: Page, r: Recorder): Promise<void> {
  const c = 'custom-560';
  await show(page, c);
  let f = await snap(page, part(c, 'field'));
  const input = await snap(page, part(c, 'input'));
  const button = await snap(page, part(c, 'button'));

  r.rounded('t2.field.pill', f?.style, f?.rect.height);
  r.border('t2.field.border', f?.style, 2, 'border');
  r.color('t2.field.background', f?.style.backgroundColor, 'field');
  r.near(
    't2.field.text-start',
    input && f
      ? input.rect.left +
          px(input.style.borderLeftWidth) +
          px(input.style.paddingLeft) -
          f.rect.left
      : undefined,
    2 + 12,
  );
  r.near(
    't2.field.button-inset',
    button && f ? f.rect.right - button.rect.right : undefined,
    6,
  );
  r.near('t2.button.width', button?.rect.width, 32);
  r.near('t2.button.height', button?.rect.height, 32);
  r.rounded('t2.button.round', button?.style, button?.rect.height);

  await pointAt(page, part(c, 'input'), 0.2);
  await settle(page);
  f = await snap(page, part(c, 'field'));
  r.borderColor('t2.field.hovered.border', f?.style, 'brand');

  await pointAt(page, part(c, 'button'));
  await settle(page);
  const hoveredButton = await snap(page, part(c, 'button'));
  r.color(
    't2.button.hovered.background',
    hoveredButton?.style.backgroundColor,
    'hover',
  );

  await page.mouse.move(1, 1);
  await page.locator(part(c, 'input').sel).focus();
  await settle(page);
  f = await snap(page, part(c, 'field'));
  r.borderColor('t2.field.focused.border', f?.style, 'brand');
  r.ring('t2.field.focused.ring', f?.style, 'brand-focus');
}

async function invalid(page: Page, r: Recorder): Promise<void> {
  const c = 'custom-invalid';
  await show(page, c);
  let f = await snap(page, part(c, 'field'));
  r.borderColor('t2.invalid.border', f?.style, 'danger');

  await pointAt(page, part(c, 'input'), 0.2);
  await settle(page);
  f = await snap(page, part(c, 'field'));
  r.borderColor('t2.invalid.hovered.border', f?.style, 'danger');

  await page.mouse.move(1, 1);
  await page.locator(part(c, 'input').sel).focus();
  await settle(page);
  f = await snap(page, part(c, 'field'));
  r.borderColor('t2.invalid.focused.border', f?.style, 'danger');
  r.ring('t2.invalid.focused.ring', f?.style, 'danger-focus');
}

async function disabled(page: Page, r: Recorder): Promise<void> {
  const c = 'custom-disabled';
  await show(page, c);
  let f = await snap(page, part(c, 'field'));
  r.borderColor('t2.disabled.border', f?.style, 'border');
  r.color('t2.disabled.background', f?.style.backgroundColor, 'field-disabled');

  await pointAt(page, part(c, 'input'), 0.2);
  await settle(page);
  f = await snap(page, part(c, 'field'));
  r.borderColor('t2.disabled.hovered.border', f?.style, 'border');
}

async function popover(page: Page, r: Recorder): Promise<void> {
  const c = 'custom-560';
  await show(page, c);
  if (!(await open(page, c))) {
    r.ok('t2.popover.opens', false, 'the button opens the list', 'no popover');
    return;
  }
  const f = await snap(page, part(c, 'field'));
  const pop = await snap(page, POPOVER);
  r.radius('t2.popover.radius', pop?.style, 14);
  r.border('t2.popover.border', pop?.style, 1, 'border');
  r.color('t2.popover.background', pop?.style.backgroundColor, 'popover');
  r.near(
    't2.popover.width',
    pop && f ? pop.rect.width - f.rect.width : undefined,
    0,
  );
  r.near(
    't2.popover.left',
    pop && f ? pop.rect.left - f.rect.left : undefined,
    0,
  );
  r.near(
    't2.popover.offset',
    pop && f ? pop.rect.top - f.rect.bottom : undefined,
    4,
    1,
  );
}

async function options(page: Page, r: Recorder): Promise<void> {
  const c = 'custom-selected';
  await show(page, c);
  if (!(await open(page, c))) {
    r.ok('t2.options.opens', false, 'the button opens the list', 'no popover');
    return;
  }
  // Opening focuses the selected option.
  let svelte = await snap(page, optionNamed('Svelte'));
  let label = await snap(page, inOption(2, 'option-label'));
  r.color(
    't2.options.focused-selected.background',
    svelte?.style.backgroundColor,
    'hover',
  );
  r.equal(
    't2.options.focused-selected.font-weight',
    label?.style.fontWeight,
    '400',
  );

  await page.keyboard.press('ArrowDown');
  await settle(page);
  svelte = await snap(page, optionNamed('Svelte'));
  label = await snap(page, inOption(2, 'option-label'));
  const check = await snap(page, inOption(2, 'check'));
  const solid = await snap(page, optionNamed('Solid'));
  r.ok(
    't2.options.keyboard-setup',
    !!solid &&
      'focused' in solid.data &&
      !!svelte &&
      !('focused' in svelte.data),
    'ArrowDown focuses Solid',
    solid ? Object.keys(solid.data).join(',') : 'missing',
  );
  r.color(
    't2.options.selected.background',
    svelte?.style.backgroundColor,
    'brand-soft',
  );
  r.equal('t2.options.selected.font-weight', label?.style.fontWeight, '400');
  r.color('t2.options.selected.check-color', check?.stroke, 'brand');
  r.color(
    't2.options.focused.background',
    solid?.style.backgroundColor,
    'hover',
  );

  await pointAt(page, optionNamed('Svelte'));
  await settle(page);
  svelte = await snap(page, optionNamed('Svelte'));
  r.color(
    't2.options.hovered-selected.background',
    svelte?.style.backgroundColor,
    'hover',
  );

  await pointAt(page, optionNamed('Qwik'));
  await settle(page);
  const qwik = await snap(page, optionNamed('Qwik'));
  r.color(
    't2.options.hovered.background',
    qwik?.style.backgroundColor,
    'hover',
  );
}
