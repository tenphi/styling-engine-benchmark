/**
 * Rebuilds a label's recorded Tasty runs on two versions of Tasty and
 * compares what the user sees, so a change to Tasty can be checked against
 * real agent code before it is released:
 *
 *   node scripts/compare-tasty.ts --tasty <spec> [--base <spec>]
 *     [--label <label>] [--engine tasty,tasty-zero] [--work <folder>]
 *
 * A spec is an npm version or tag (`0.0.0-snapshot.835e4b5`), a packed
 * `.tgz`, or a Tasty checkout, which is built and packed first. `--base`
 * defaults to the version the engine's fixture pins; `--label` to the label
 * of the newest Tasty run.
 *
 * For each run of each engine, the fixture is assembled as `assemble.ts`
 * assembles it, and each task's recorded `task-<n>.diff` is applied on top,
 * which gives the code the agent left after each task. Then, on each side,
 * with `@tenphi/tasty` set to that side's spec: install, build, the hidden
 * checks with the CSS probe, and the CSS metrics against the fixture built
 * on the same side.
 *
 * Writes `report.md` into the work folder and prints it. Exits with 1 when
 * the candidate degrades anything: a check the base passes fails, a build the
 * base passes fails, or component CSS gains conflicts, duplicates or
 * `!important`. A change in CSS size is reported, not judged.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import { analyzeCss } from '../checks/src/css-metrics.ts';
import type { CssMetrics } from '../checks/src/css-metrics.ts';
import type { CssDump } from '../checks/src/css-probe.ts';
import { assemble, setupEnv } from './assemble.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TASTY = '@tenphi/tasty';

const { values } = parseArgs({
  options: {
    tasty: { type: 'string' },
    base: { type: 'string' },
    label: { type: 'string' },
    engine: { type: 'string', default: 'tasty,tasty-zero' },
    work: { type: 'string', default: '/tmp/bench/compare-tasty' },
  },
});
if (!values.tasty) {
  console.error(
    'Usage: node scripts/compare-tasty.ts --tasty <version|.tgz|checkout> [--base <spec>] [--label <label>] [--engine tasty,tasty-zero] [--work <folder>]',
  );
  process.exit(2);
}

const work = resolve(values.work);
const engines = values.engine.split(',').filter(Boolean);
const env = setupEnv();

function sh(cmd: string, args: string[], cwd: string, log: string): boolean {
  const result = spawnSync(cmd, args, {
    cwd,
    env,
    encoding: 'utf8',
    maxBuffer: 64 << 20,
  });
  writeFileSync(
    log,
    `$ ${cmd} ${args.join(' ')}\n${result.stdout ?? ''}${result.stderr ?? ''}\nexit ${result.status}\n`,
    { flag: 'a' },
  );
  return result.status === 0;
}

// ---------------------------------------------------------------------------
// Specs

/** A dependency spec pnpm installs: a version, or `file:` a packed `.tgz`. */
function resolveSpec(spec: string, name: string): string {
  const path = resolve(spec);
  if (!existsSync(path)) return spec;
  if (path.endsWith('.tgz')) return `file:${path}`;
  // A Tasty checkout: build it and pack it.
  const out = join(work, 'packs', name);
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const log = join(work, `pack-${name}.log`);
  console.log(`Building and packing ${path}`);
  if (
    !sh('pnpm', ['build'], path, log) ||
    !sh('pnpm', ['pack', '--pack-destination', out], path, log)
  ) {
    throw new Error(`Could not pack ${path}: see ${log}`);
  }
  const tgz = readdirSync(out).find((file) => file.endsWith('.tgz'));
  if (!tgz) throw new Error(`No package in ${out}`);
  return `file:${join(out, tgz)}`;
}

function pinned(engine: string): string {
  const pkg = JSON.parse(
    readFileSync(join(ROOT, 'fixtures', engine, 'package.json'), 'utf8'),
  ) as { dependencies: Record<string, string> };
  return pkg.dependencies[TASTY];
}

// ---------------------------------------------------------------------------
// Runs

interface Meta {
  tasks: { task: number; startedAt: string }[];
}

function runsOf(label: string, engine: string): string[] {
  const dir = join(ROOT, 'runs', label, engine);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((name) => /^run-\d+$/.test(name))
    .map((name) => join(dir, name))
    .filter((run) => existsSync(join(run, 'meta.json')));
}

/** The label of the newest run of these engines. */
function newestLabel(): string {
  let best: { label: string; at: string } | null = null;
  for (const label of readdirSync(join(ROOT, 'runs'))) {
    for (const engine of engines) {
      for (const run of runsOf(label, engine)) {
        const meta = JSON.parse(
          readFileSync(join(run, 'meta.json'), 'utf8'),
        ) as Meta;
        const at = meta.tasks[0]?.startedAt ?? '';
        if (!best || at > best.at) best = { label, at };
      }
    }
  }
  if (!best) throw new Error(`No runs of ${engines.join(', ')}`);
  return best.label;
}

// ---------------------------------------------------------------------------
// Builds and checks

interface CheckFile {
  checks: { total: number; passed: number };
  regressions?: { total: number; passed: number };
  results: { id: string; pass: boolean }[];
  regressionResults?: { id: string; pass: boolean }[];
}

interface Side {
  build: boolean;
  checks: CheckFile | null;
  css: CssMetrics | null;
  preludes: string[];
}

/** The project after each task: the fixture, then each diff on top. */
function trees(engine: string, run: string, dir: string): string[] {
  const fixture = join(dir, 'fixture');
  assemble(engine, fixture);
  const tags = ['fixture'];
  let previous = fixture;
  for (const diff of readdirSync(run)
    .filter((name) => /^task-\d+\.diff$/.test(name))
    .sort()) {
    const tag = basename(diff, '.diff');
    const tree = join(dir, tag);
    rmSync(tree, { recursive: true, force: true });
    cpSync(previous, tree, {
      recursive: true,
      filter: (path) => !path.includes('/node_modules'),
    });
    const patch = join(run, diff);
    if (readFileSync(patch, 'utf8').trim()) {
      execFileSync('git', ['apply', '--whitespace=nowarn', patch], {
        cwd: tree,
      });
    }
    tags.push(tag);
    previous = tree;
  }
  return tags;
}

function setTasty(dir: string, spec: string): void {
  const path = join(dir, 'package.json');
  const pkg = JSON.parse(readFileSync(path, 'utf8')) as {
    dependencies: Record<string, string>;
  };
  pkg.dependencies[TASTY] = spec;
  writeFileSync(path, `${JSON.stringify(pkg, null, 2)}\n`);
}

/** Builds one tree on one side; returns its `dist`, or null. */
function build(tree: string, out: string, spec: string): string | null {
  rmSync(out, { recursive: true, force: true });
  cpSync(tree, out, {
    recursive: true,
    filter: (path) => !path.includes('/node_modules'),
  });
  setTasty(out, spec);
  const log = `${out}.log`;
  rmSync(log, { force: true });
  const ok =
    sh(
      'pnpm',
      [
        'install',
        '--no-frozen-lockfile',
        '--prefer-offline',
        '--ignore-scripts',
      ],
      out,
      log,
    ) && sh('pnpm', ['build'], out, log);
  return ok ? join(out, 'dist') : null;
}

function check(
  dist: string,
  task: number,
  css: string,
  out: string | null,
): CheckFile | null {
  const args = ['src/run.ts', '--dist', dist, '--task', String(task)];
  args.push('--quiet', '--css', css);
  if (out) args.push('--out', out);
  const result = spawnSync('node', args, {
    cwd: join(ROOT, 'checks'),
    env,
    encoding: 'utf8',
  });
  if (result.status !== 0) {
    console.error(result.stdout, result.stderr);
    return null;
  }
  return out ? (JSON.parse(readFileSync(out, 'utf8')) as CheckFile) : null;
}

/** The distinct `@media` and `@container` conditions of the CSS. */
function preludes(dump: CssDump): string[] {
  const found = new Set<string>();
  for (const sheet of dump.sheets) {
    for (const match of sheet.text.matchAll(/@(media|container)\s*([^{]*)\{/g))
      found.add(`@${match[1]} ${match[2].trim()}`);
  }
  return [...found].sort();
}

function side(
  dir: string,
  name: string,
  spec: string,
  tags: string[],
): Map<string, Side> {
  const dists = new Map(
    tags.map((tag) => [tag, build(join(dir, tag), join(dir, name, tag), spec)]),
  );
  const sides = new Map<string, Side>();
  const fixture = dists.get('fixture');
  for (const tag of tags.filter((t) => t !== 'fixture')) {
    const task = Number(tag.split('-')[1]);
    const dist = dists.get(tag);
    const entry: Side = {
      build: Boolean(dist),
      checks: null,
      css: null,
      preludes: [],
    };
    if (dist && fixture) {
      const baseCss = join(dir, name, `fixture.task-${task}.css.json`);
      const runCss = join(dir, name, `${tag}.css.json`);
      check(fixture, task, baseCss, null);
      entry.checks = check(
        dist,
        task,
        runCss,
        join(dir, name, `checks-${tag}.json`),
      );
      if (existsSync(baseCss) && existsSync(runCss)) {
        const run = JSON.parse(readFileSync(runCss, 'utf8')) as CssDump;
        const base = JSON.parse(readFileSync(baseCss, 'utf8')) as CssDump;
        entry.css = analyzeCss(run, base);
        const before = new Set(preludes(base));
        entry.preludes = preludes(run).filter((p) => !before.has(p));
      }
    }
    sides.set(tag, entry);
  }
  return sides;
}

// ---------------------------------------------------------------------------
// Report

const METRICS = [
  'bytes',
  'gzip',
  'rules',
  'declarations',
  'duplicates',
  'important',
  'unused',
  'blocks',
] as const;
const DEGRADING = new Set(['duplicates', 'important', 'conflicts']);

function passed(file: CheckFile | null): Map<string, boolean> {
  return new Map(
    [...(file?.results ?? []), ...(file?.regressionResults ?? [])].map((r) => [
      r.id,
      r.pass,
    ]),
  );
}

const score = (file: CheckFile | null) =>
  file
    ? `${file.checks.passed}/${file.checks.total}` +
      (file.regressions
        ? ` (+${file.regressions.passed}/${file.regressions.total} again)`
        : '')
    : 'failed';

const label = values.label ?? newestLabel();
const lines: string[] = [`# Tasty before and after: ${label}`, ''];
let degraded = false;

mkdirSync(work, { recursive: true });
const candidate = resolveSpec(values.tasty, 'candidate');
const baseInput = values.base;
const baseSpec = baseInput ? resolveSpec(baseInput, 'base') : null;

for (const engine of engines) {
  const base = baseSpec ?? pinned(engine);
  for (const run of runsOf(label, engine)) {
    const name = `${engine} ${basename(run)}`;
    console.log(`[${name}] assembling`);
    const dir = join(work, `${label}-${engine}-${basename(run)}`);
    const tags = trees(engine, run, dir);
    console.log(`[${name}] base: ${base}`);
    const before = side(dir, 'base', base, tags);
    console.log(`[${name}] candidate: ${candidate}`);
    const after = side(dir, 'candidate', candidate, tags);

    lines.push(
      `## ${name}`,
      '',
      `Base \`${base}\`, candidate \`${candidate}\`.`,
    );
    for (const [tag, b] of before) {
      const a = after.get(tag)!;
      lines.push('', `### ${tag}`, '');
      if (b.build && !a.build) {
        degraded = true;
        lines.push('❌ The candidate does not build.');
        continue;
      }
      lines.push(
        '| | Base | Candidate | Change |',
        '| --- | --: | --: | --: |',
      );
      lines.push(`| Checks | ${score(b.checks)} | ${score(a.checks)} | |`);
      if (b.css && a.css) {
        const rows: [string, number, number][] = [
          ...METRICS.map(
            (key) =>
              [key, b.css!.component[key], a.css!.component[key]] as [
                string,
                number,
                number,
              ],
          ),
          ['conflicts', b.css.conflicts, a.css.conflicts],
          ['global bytes', b.css.global.bytes, a.css.global.bytes],
        ];
        for (const [key, x, y] of rows) {
          const mark =
            y > x && DEGRADING.has(key)
              ? ' ❌'
              : y > x && key === 'bytes'
                ? ' ⚠️'
                : '';
          if (y > x && DEGRADING.has(key)) degraded = true;
          lines.push(`| ${key} | ${x} | ${y} | ${y - x || ''}${mark} |`);
        }
      }
      const was = passed(b.checks);
      const now = passed(a.checks);
      const lost = [...was].filter(([id, ok]) => ok && now.get(id) === false);
      const won = [...now].filter(([id, ok]) => ok && was.get(id) === false);
      if (lost.length) {
        degraded = true;
        lines.push(
          '',
          `❌ Fail on the candidate only: ${lost.map(([id]) => `\`${id}\``).join(', ')}`,
        );
      }
      if (won.length)
        lines.push(
          '',
          `✅ Pass on the candidate only: ${won.map(([id]) => `\`${id}\``).join(', ')}`,
        );
      const gone = b.preludes.filter((p) => !a.preludes.includes(p));
      const added = a.preludes.filter((p) => !b.preludes.includes(p));
      if (gone.length || added.length) {
        lines.push('', 'Conditions:', '');
        for (const p of gone) lines.push(`- ➖ \`${p}\``);
        for (const p of added) lines.push(`- ➕ \`${p}\``);
      }
    }
    lines.push('');
  }
}

lines.push(
  degraded
    ? '**❌ The candidate degrades the runs above.**'
    : '**✅ No degradation.**',
  '',
);
const report = lines.join('\n');
writeFileSync(join(work, 'report.md'), report);
console.log(`\n${report}\nWritten to ${join(work, 'report.md')}`);
process.exit(degraded ? 1 : 0);
