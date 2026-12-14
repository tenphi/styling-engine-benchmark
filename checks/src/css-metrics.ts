/**
 * The CSS metrics of METHODOLOGY.md, from two dumps of `css-probe.ts`: the
 * run's, and its baseline's (the same engine's project with the unstyled
 * ComboBox, walked by the same task's checks).
 *
 * Component CSS is what the run has and the baseline hasn't, declaration by
 * declaration: a declaration is the baseline's when the baseline has the
 * same one, under the same at-rules and selector. So the gallery, the
 * tokens and the engine's reset never count, while a token rule the
 * component made grow counts only by what it added.
 *
 * Global CSS is apart from it in every engine: `@property` rules, and rules
 * on the document root (`:root`, `:host`, `html`) that set only custom
 * properties. That is where every engine puts token values, and an engine
 * that injects its tokens on first use (Tasty) or emits them only once they
 * are imported (StyleX) would otherwise count them against the component.
 *
 * Runtime CSS is what the page adds while it runs, beyond the baseline's:
 * sheets that no stylesheet file holds, such as a `<style>` element a script
 * filled. React Aria adds one in every engine, so the baseline cancels it.
 */
import { gzipSync } from 'node:zlib';

import Specificity from '@bramus/specificity';
import postcss from 'postcss';
import type { AtRule, ChildNode, Declaration, Node, Root, Rule } from 'postcss';

import type { CssDump } from './css-probe.ts';

export interface CssMetrics {
  /** Every author stylesheet, baseline included. */
  total: { bytes: number; gzip: number };
  /**
   * CSS added at runtime, beyond the baseline's: sheets no stylesheet file
   * holds. Part of `total`; component and global CSS count it too.
   */
  runtime: { bytes: number };
  component: {
    bytes: number;
    gzip: number;
    rules: number;
    selectors: number;
    declarations: number;
    /** Same property and value under the same at-rules and selector, again. */
    duplicates: number;
    important: number;
    /** Highest specificity among component selectors, as `a,b,c`. */
    maxSpecificity: string;
    /** Component rules that no element matched during the walk. */
    unused: number;
    /** At-rule blocks such as `@keyframes` and `@property`. */
    blocks: number;
  };
  /**
   * Global CSS the run has and the baseline hasn't: token values and
   * `@property` registrations. Never part of `component`.
   */
  global: { bytes: number; gzip: number; declarations: number; blocks: number };
  /**
   * Distinct pairs of component rules that set a property on the same
   * element at once: one of them wins only by the cascade.
   */
  conflicts: number;
  details: {
    unused: string[];
    duplicates: string[];
    conflicts: {
      rules: [string, string];
      properties: string[];
      target: string;
    }[];
  };
}

/** At-rules whose blocks hold style rules. */
const GROUPING = new Set([
  'media',
  'supports',
  'layer',
  'container',
  'scope',
  'starting-style',
  'document',
]);

interface ParsedRule {
  node: Rule;
  sheet: string;
  context: string;
  selector: string;
  /** Effective selectors, with nesting resolved, for specificity. */
  effective: string[];
  componentDecls: Declaration[];
  /** The rule's new declarations when it is global (see `isGlobal`). */
  globalDecls: Declaration[];
  used: boolean;
}

const ROOT_SELECTOR =
  /^(?::where\(|:is\()?\s*(?::root|:host|html)(?:\s*,\s*(?::root|:host|html))*\s*\)?$/;

/** A rule on the document root that sets only custom properties. */
function isGlobal(rule: Rule): boolean {
  const decls = rule.nodes.filter((node) => node.type === 'decl');
  return (
    decls.length > 0 &&
    decls.every((decl) => decl.prop.startsWith('--')) &&
    rule.selectors.some((selector) => ROOT_SELECTOR.test(squash(selector)))
  );
}

/** At-rule blocks that are global CSS. */
const GLOBAL_BLOCKS = new Set(['property']);

const squash = (text: string) => text.replace(/\s+/g, ' ').trim();

/** The rules and at-rules around a node, outermost first. */
function ancestors(node: ChildNode): (AtRule | Rule)[] {
  const list: (AtRule | Rule)[] = [];
  let current = node.parent as Node | undefined;
  while (current && (current.type === 'rule' || current.type === 'atrule')) {
    list.unshift(current as AtRule | Rule);
    current = current.parent as Node | undefined;
  }
  return list;
}

function contextOf(node: ChildNode): string {
  return ancestors(node)
    .map((parent) =>
      parent.type === 'atrule'
        ? `@${parent.name} ${squash(parent.params)}`
        : squash(parent.selector),
    )
    .join(' > ');
}

function declKey(context: string, selector: string, decl: Declaration): string {
  return `${context} | ${selector} | ${decl.prop}:${squash(decl.value)}${decl.important ? '!important' : ''}`;
}

function effectiveSelectors(rule: Rule): string[] {
  const parent = rule.parent;
  if (!parent || parent.type !== 'rule') return rule.selectors;
  const outer = effectiveSelectors(parent as Rule);
  const wrapped = `:is(${outer.join(', ')})`;
  return rule.selectors.map((selector) =>
    selector.includes('&')
      ? selector.replaceAll('&', wrapped)
      : `${wrapped} ${selector}`,
  );
}

function inKeyframes(node: ChildNode): boolean {
  return ancestors(node).some(
    (parent) => parent.type === 'atrule' && /keyframes$/i.test(parent.name),
  );
}

/** A sheet the page got from a stylesheet file, not one a script made. */
function fromFile(sheet: CssDump['sheets'][number]): boolean {
  return Boolean(sheet.sourceURL) && !sheet.isInline && !sheet.isConstructed;
}

function runtimeText(dump: CssDump): string {
  return dump.sheets
    .filter((sheet) => !fromFile(sheet))
    .map((sheet) => sheet.text)
    .join('\n');
}

function parse(dump: CssDump): { sheet: string; root: Root }[] {
  return dump.sheets.map((sheet) => ({
    sheet: sheet.id,
    root: postcss.parse(sheet.text, { from: undefined }),
  }));
}

/** An at-rule block that is not a group of style rules, minified. */
function blockText(at: AtRule): string {
  return squash(at.toString())
    .replace(/\s*([{};:,])\s*/g, '$1')
    .replace(/;}/g, '}');
}

export function analyzeCss(run: CssDump, baseline: CssDump): CssMetrics {
  // The baseline's declarations and blocks, as multisets.
  const baseDecls = new Map<string, number>();
  const baseBlocks = new Map<string, number>();
  const bump = (map: Map<string, number>, key: string) =>
    map.set(key, (map.get(key) ?? 0) + 1);
  for (const { root } of parse(baseline)) {
    root.walkRules((rule) => {
      if (inKeyframes(rule)) return;
      const context = contextOf(rule);
      const selector = squash(rule.selector);
      for (const node of rule.nodes)
        if (node.type === 'decl')
          bump(baseDecls, declKey(context, selector, node));
    });
    root.walkAtRules((at) => {
      if (!GROUPING.has(at.name.toLowerCase()) && at.nodes)
        bump(baseBlocks, blockText(at));
    });
  }
  const takeBase = (map: Map<string, number>, key: string) => {
    const left = map.get(key) ?? 0;
    if (left > 0) map.set(key, left - 1);
    return left > 0;
  };

  const used = new Set(
    run.usage.filter((u) => u.used).map((u) => `${u.sheet}@${u.start}`),
  );
  const rules: ParsedRule[] = [];
  const byPosition = new Map<string, ParsedRule>();
  const componentBlocks: string[] = [];
  const globalBlocks: string[] = [];
  const sheets = parse(run);
  let componentText = '';
  let globalText = '';

  for (const { sheet, root } of sheets) {
    root.walkAtRules((at) => {
      const name = at.name.toLowerCase();
      if (GROUPING.has(name) || !at.nodes) return;
      const text = blockText(at);
      if (takeBase(baseBlocks, text)) return;
      (GLOBAL_BLOCKS.has(name) ? globalBlocks : componentBlocks).push(text);
    });
    root.walkRules((rule) => {
      if (inKeyframes(rule)) return;
      const context = contextOf(rule);
      const selector = squash(rule.selector);
      const added = rule.nodes.filter(
        (node): node is Declaration =>
          node.type === 'decl' &&
          !takeBase(baseDecls, declKey(context, selector, node)),
      );
      const global = isGlobal(rule);
      const start = rule.source?.start;
      const parsed: ParsedRule = {
        node: rule,
        sheet,
        context,
        selector,
        effective: effectiveSelectors(rule),
        componentDecls: global ? [] : added,
        globalDecls: global ? added : [],
        used:
          start?.offset !== undefined && used.has(`${sheet}@${start.offset}`),
      };
      rules.push(parsed);
      if (start)
        byPosition.set(
          `${sheet}:${start.line - 1}:${start.column - 1}`,
          parsed,
        );
    });
    componentText += emit(root, rules, 'componentDecls');
    globalText += emit(root, rules, 'globalDecls');
  }
  componentText += componentBlocks.join('');
  globalText += globalBlocks.join('');

  const component = rules.filter((rule) => rule.componentDecls.length > 0);

  // Duplicates: the same declaration under the same conditions, again.
  const seenDecls = new Map<string, number>();
  for (const rule of component) {
    for (const decl of rule.componentDecls)
      bump(seenDecls, declKey(rule.context, rule.selector, decl));
  }
  const duplicates = [...seenDecls].filter(([, n]) => n > 1);

  let max: [number, number, number] = [0, 0, 0];
  for (const rule of component) {
    for (const selector of rule.effective) {
      let value: { a: number; b: number; c: number };
      try {
        value = Specificity.max(...Specificity.calculate(selector)).value;
      } catch {
        continue;
      }
      const candidate: [number, number, number] = [value.a, value.b, value.c];
      if (compare(candidate, max) > 0) max = candidate;
    }
  }

  // Conflicts: two component rules that set one property on one element.
  // Counted as pairs of rules, so a shorthand doesn't count per longhand.
  const conflicts = new Map<
    string,
    { pair: [string, string]; properties: Set<string>; target: string }
  >();
  const label = (rule: ParsedRule) =>
    rule.context ? `${rule.context} > ${rule.selector}` : rule.selector;
  for (const sample of run.samples) {
    const matched = sample.rules
      .map((m) => ({
        rule: byPosition.get(`${m.sheet}:${m.line}:${m.column}`),
        properties: m.properties,
      }))
      .filter(
        (m): m is { rule: ParsedRule; properties: string[] } =>
          !!m.rule && m.rule.componentDecls.length > 0,
      );
    for (let i = 0; i < matched.length; i++) {
      for (let j = i + 1; j < matched.length; j++) {
        if (matched[i].rule === matched[j].rule) continue;
        const shared = matched[i].properties.filter((p) =>
          matched[j].properties.includes(p),
        );
        if (shared.length === 0) continue;
        const pair = [
          label(matched[i].rule),
          label(matched[j].rule),
        ].sort() as [string, string];
        const key = pair.join(' ; ');
        const entry = conflicts.get(key) ?? {
          pair,
          properties: new Set<string>(),
          target: sample.target,
        };
        for (const property of shared) entry.properties.add(property);
        conflicts.set(key, entry);
      }
    }
  }

  const totalText = run.sheets.map((sheet) => sheet.text).join('\n');
  const runtime = runtimeText(run);
  const baseRuntime = runtimeText(baseline);
  const unused = component.filter((rule) => !rule.used);
  return {
    total: { bytes: Buffer.byteLength(totalText), gzip: gzip(totalText) },
    runtime: {
      bytes: Math.max(
        0,
        Buffer.byteLength(runtime) - Buffer.byteLength(baseRuntime),
      ),
    },
    component: {
      bytes: Buffer.byteLength(componentText),
      gzip: gzip(componentText),
      rules: component.length,
      selectors: component.reduce(
        (sum, rule) => sum + rule.node.selectors.length,
        0,
      ),
      declarations: component.reduce(
        (sum, rule) => sum + rule.componentDecls.length,
        0,
      ),
      duplicates: duplicates.reduce((sum, [, n]) => sum + n - 1, 0),
      important: component.reduce(
        (sum, rule) =>
          sum + rule.componentDecls.filter((decl) => decl.important).length,
        0,
      ),
      maxSpecificity: max.join(','),
      unused: unused.length,
      blocks: componentBlocks.length,
    },
    global: {
      bytes: Buffer.byteLength(globalText),
      gzip: gzip(globalText),
      declarations: rules.reduce(
        (sum, rule) => sum + rule.globalDecls.length,
        0,
      ),
      blocks: globalBlocks.length,
    },
    conflicts: conflicts.size,
    details: {
      unused: unused.map((rule) =>
        rule.context ? `${rule.context} > ${rule.selector}` : rule.selector,
      ),
      duplicates: duplicates.map(([key, n]) => `${key} ×${n}`),
      conflicts: [...conflicts.values()].map((entry) => ({
        rules: entry.pair,
        properties: [...entry.properties].sort(),
        target: entry.target,
      })),
    },
  };
}

/** One part of a sheet as minified CSS, keeping its structure. */
function emit(
  root: Root,
  rules: ParsedRule[],
  part: 'componentDecls' | 'globalDecls',
): string {
  const byNode = new Map(rules.map((rule) => [rule.node, rule]));
  const walk = (node: ChildNode): string => {
    if (node.type === 'rule') {
      const rule = byNode.get(node);
      const own = (rule?.[part] ?? [])
        .map(
          (decl) =>
            `${decl.prop}:${squash(decl.value)}${decl.important ? '!important' : ''}`,
        )
        .join(';');
      const nested = node.nodes.map(walk).join('');
      if (!own && !nested) return '';
      return `${squash(node.selector).replace(/\s*,\s*/g, ',')}{${own}${own && nested ? ';' : ''}${nested}}`;
    }
    if (
      node.type === 'atrule' &&
      GROUPING.has(node.name.toLowerCase()) &&
      node.nodes
    ) {
      const inner = node.nodes.map(walk).join('');
      return inner ? `@${node.name} ${squash(node.params)}{${inner}}` : '';
    }
    return '';
  };
  return root.nodes.map(walk).join('');
}

function compare(
  a: [number, number, number],
  b: [number, number, number],
): number {
  return a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
}

function gzip(text: string): number {
  return gzipSync(text, { level: 9 }).length;
}
