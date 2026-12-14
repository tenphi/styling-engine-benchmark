// Usage: node measure.mjs <assembled Tasty project, such as build/tasty>
// CSS a customization adds, for four ways to split the ComboBox into
// components. Runs the project's own Tasty with its own setup.
import { readdirSync, realpathSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';

import { custom, option, parts, popover, rootOwn } from './styles.mjs';

const project = resolve(process.argv[2]);
const tastyUrl = pathToFileURL(realpathSync(join(project, 'node_modules/@tenphi/tasty/dist/index.js'))).href;
const t = await import(tastyUrl);
// The setup imports modules without an extension, as Vite projects do, so
// load it with jiti from the project's pnpm store, as Tasty's own CLI does.
const jitiDir = readdirSync(join(project, 'node_modules/.pnpm')).find((name) => name.startsWith('jiti@'));
const { createJiti } = await import(pathToFileURL(join(project, 'node_modules/.pnpm', jitiDir, 'node_modules/jiti/lib/jiti.mjs')).href);
await createJiti(join(project, 'package.json')).import(join(project, 'src/tasty-setup.ts'));

/** Top-level blocks of a CSS text. */
function blocks(css) {
  const out = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < css.length; i++) {
    if (css[i] === '{') depth++;
    else if (css[i] === '}' && --depth === 0) {
      out.push(css.slice(start, i + 1).trim());
      start = i + 1;
    }
  }
  return out.filter(Boolean);
}

const cssOf = (styles) => t.computeStyles(styles).css ?? '';

// A component's own states: `@own(hovered)` on its root is just `hovered`.
const own = (styles) => JSON.parse(JSON.stringify(styles).replaceAll('@own(hovered)', 'hovered').replaceAll('@own(pressed)', 'pressed'));
const pick = (keys) => Object.fromEntries(keys.map((key) => [key, parts[key]]));
const pickCustom = (keys) => Object.fromEntries(keys.filter((key) => custom[key]).map((key) => [key, custom[key]]));

const shared = [
  { name: 'popover', base: popover, custom: custom.popover },
  { name: 'option', base: option, custom: custom.option },
];

const structures = {
  'A. as written: everything in the root': [
    { name: 'root', base: { ...rootOwn, ...pick(Object.keys(parts)) }, custom: { ...custom.rootOwn, ...pickCustom(Object.keys(parts)) } },
    ...shared,
  ],
  'B. Field is a component (Input, Button, Icon inside)': [
    { name: 'root', base: { ...rootOwn, ...pick(['Label', 'Description', 'Error']) }, custom: { ...custom.rootOwn, ...pickCustom(['Label', 'Description', 'Error']) } },
    { name: 'field', base: { ...own(parts.Field), ...pick(['Input', 'Button', 'Icon']) }, custom: { ...own(custom.Field), Button: custom.Button } },
    ...shared,
  ],
  'C. Field and Button are components': [
    { name: 'root', base: { ...rootOwn, ...pick(['Label', 'Description', 'Error']) }, custom: { ...custom.rootOwn, ...pickCustom(['Label', 'Description', 'Error']) } },
    { name: 'field', base: { ...own(parts.Field), ...pick(['Input', 'Icon']) }, custom: own(custom.Field) },
    { name: 'button', base: own(parts.Button), custom: custom.Button },
    ...shared,
  ],
  'D. every part is a component': [
    { name: 'root', base: rootOwn, custom: custom.rootOwn },
    ...Object.keys(parts).map((key) => ({ name: key, base: own(parts[key]), custom: custom[key] ? own(custom[key]) : undefined })),
    ...shared,
  ],
};

for (const [label, components] of Object.entries(structures)) {
  let base = 0, total = 0, added = 0, addedText = '', baseText = '';
  const rows = [];
  for (const component of components) {
    const baseCss = cssOf(component.base);
    const baseBlocks = new Set(blocks(baseCss));
    baseText += baseCss;
    base += Buffer.byteLength(baseCss);
    if (!component.custom) continue;
    const customCss = cssOf(t.mergeStyles(component.base, component.custom));
    const fresh = blocks(customCss).filter((block) => !baseBlocks.has(block));
    const bytes = Buffer.byteLength(fresh.join(''));
    added += bytes;
    addedText += fresh.join('');
    rows.push(`${component.name} +${bytes} B (${fresh.length} blocks)`);
  }
  console.log(`${label}\n  Task 1 CSS: ${base} B (gzip ${gzipSync(baseText).length})\n  Task 2 adds: ${added} B (gzip ${gzipSync(baseText + addedText).length - gzipSync(baseText).length})\n  ${rows.join('; ')}`);
}
