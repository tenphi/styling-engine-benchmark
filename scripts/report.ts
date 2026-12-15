/**
 * Puts every measured run of a label into one table per task:
 *
 *   node scripts/report.ts [--label pilot]
 *
 * Reads `runs/<label>/<engine>/run-<n>/measure.json`, and the judge's
 * `judge-task-1.json` where there is one, and writes `runs/<label>/REPORT.md`.
 * A number shows the median over the runs, with the range when runs differ; a
 * flag shows how many runs passed it.
 *
 * A label run with several models (`run-agent.ts --model`) holds one folder
 * per model: `runs/<label>/<model>/<engine>/run-<n>/`. Its report starts with
 * a headline table per task, one row per engine and model, then the full
 * tables of each model.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import { passedAfterReview } from './judge.ts';
import type { JudgeFile } from './judge.ts';
import { readRubric } from './rubric.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const { values } = parseArgs({
  options: { label: { type: 'string', default: 'pilot' } },
});
const label = values.label ?? 'pilot';
const dir = join(ROOT, 'runs', label);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Task = any;
const ORDER = ['tasty', 'tasty-zero', 'tailwind', 'panda', 'stylex'];
const NAMES: Record<string, string> = {
  tasty: 'Tasty',
  'tasty-zero': 'Tasty zero-runtime',
  tailwind: 'Tailwind CSS',
  panda: 'Panda CSS',
  stylex: 'StyleX',
};

const MODEL_NAMES: Record<string, string> = {
  opus: 'Opus',
  sonnet: 'Sonnet',
};

interface Group {
  /** The model's folder, or the label for a label with one model. */
  name: string;
  engines: string[];
  runs: Map<string, { task: Record<string, Task> }[]>;
}

/** A folder with a measured run is an engine's. */
function hasRuns(path: string): boolean {
  return readdirSync(path).some(
    (run) =>
      run.startsWith('run-') && existsSync(join(path, run, 'measure.json')),
  );
}

function subfolders(path: string): string[] {
  return readdirSync(path, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
}

// Folders without runs, such as `analysis/`, hold work on the runs.
function loadGroup(path: string, name: string): Group {
  const engines = subfolders(path)
    .filter((engine) => hasRuns(join(path, engine)))
    .sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
  const runs = new Map<string, { task: Record<string, Task> }[]>();
  for (const engine of engines) {
    const list: { task: Record<string, Task> }[] = [];
    for (const run of readdirSync(join(path, engine)).sort()) {
      const file = join(path, engine, run, 'measure.json');
      if (!existsSync(file)) continue;
      const task = JSON.parse(readFileSync(file, 'utf8')).tasks as Record<
        string,
        Task
      >;
      // The customization judge's verdict on Task 1, when the run has one.
      const judge = join(path, engine, run, 'judge-task-1.json');
      if (task['1'] && existsSync(judge))
        task['1'].judge = JSON.parse(readFileSync(judge, 'utf8')) as JudgeFile;
      list.push({ task });
    }
    runs.set(engine, list);
  }
  return { name, engines, runs };
}

// One group for a label with one model, else one per model folder.
const own = loadGroup(dir, label);
const groups: Group[] = own.engines.length
  ? [own]
  : subfolders(dir)
      .map((name) => loadGroup(join(dir, name), name))
      .filter((group) => group.engines.length);

function median(numbers: number[]): number {
  const sorted = [...numbers].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

const round = (value: number, digits: number) => {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
};

/** A number: the median, and the range when the runs differ. */
function num(
  get: (t: Task) => number | null | undefined,
  digits = 0,
  unit = '',
) {
  return (list: Task[]) => {
    const found = list
      .map(get)
      .filter((v): v is number => typeof v === 'number');
    if (found.length === 0) return '—';
    const m = `${round(median(found), digits)}${unit}`;
    const lo = Math.min(...found);
    const hi = Math.max(...found);
    return lo === hi ? m : `${m} (${round(lo, digits)}–${round(hi, digits)})`;
  };
}

/** A change: like `num`, with a sign. */
function change(get: (t: Task) => number | null | undefined) {
  const signed = (value: number) => (value > 0 ? `+${value}` : String(value));
  return (list: Task[]) => {
    const found = list
      .map(get)
      .filter((v): v is number => typeof v === 'number');
    if (found.length === 0) return '—';
    const m = signed(round(median(found), 0));
    const lo = Math.min(...found);
    const hi = Math.max(...found);
    return lo === hi ? m : `${m} (${signed(lo)}–${signed(hi)})`;
  };
}

/** A flag: how many runs passed it. */
function flag(get: (t: Task) => boolean | null | undefined) {
  return (list: Task[]) => {
    const passed = list.filter((t) => get(t) === true).length;
    if (list.length === 1) return passed ? '✓' : '✗';
    return `${passed} of ${list.length}`;
  };
}

/**
 * A judge's flag: how many judged runs passed it, after the maintainer's
 * review. Runs with no verdict don't count; none at all shows "—".
 */
function judged(get: (judge: JudgeFile) => boolean | null) {
  return (list: Task[]) => {
    const verdicts = list
      .map((t) => t.judge as JudgeFile | undefined)
      .filter((judge): judge is JudgeFile => Boolean(judge));
    if (verdicts.length === 0) return '—';
    const passed = verdicts.filter((judge) => get(judge) === true).length;
    const missing =
      verdicts.length < list.length
        ? ` (${verdicts.length} of ${list.length} judged)`
        : '';
    if (list.length === 1) return passed ? '✓' : '✗';
    return `${passed} of ${verdicts.length}${missing}`;
  };
}

const JUDGE_ROWS: [string, (list: Task[]) => string, number?][] = [
  ['**Customization** (judge, after review)', () => '', 1],
  ...readRubric(ROOT).map(
    (flag): [string, (list: Task[]) => string, number] => [
      flag.name,
      judged((judge) => passedAfterReview(judge, flag.id)),
      1,
    ],
  ),
  [
    'Maintainer-reviewed verdicts',
    (list) => {
      const verdicts = list.filter((t) => t.judge);
      if (verdicts.length === 0) return '—';
      const reviewed = verdicts.filter((t) => t.judge.reviewed).length;
      return `${reviewed} of ${verdicts.length}`;
    },
    1,
  ],
];

const ROWS: [string, (list: Task[]) => string, number?][] = [
  ['**Spec conformance**', () => ''],
  ['Score', num((t) => t.conformance.score, 1, '%')],
  ['Checks passed', num((t) => t.conformance.passed)],
  [
    'Regressions of Task 1 checks',
    num((t) => t.conformance.regressions?.count),
    2,
  ],
  ['**Styling code**', () => ''],
  ['Code size, non-whitespace characters', num((t) => t.codeSize.code)],
  ['Files changed', num((t) => t.codeSize.files.length)],
  ['Edits to files the task forbids', num((t) => t.forbiddenEdits.length)],
  ...JUDGE_ROWS,
  ['**Generated CSS** (the whole component after the task)', () => ''],
  ['Size, bytes', num((t) => t.css?.bytes)],
  ['Size, gzip bytes', num((t) => t.css?.gzip)],
  ['Rules', num((t) => t.css?.rules)],
  ['Selectors', num((t) => t.css?.selectors)],
  ['Declarations', num((t) => t.css?.declarations)],
  ['Duplicate declarations', num((t) => t.css?.duplicates)],
  ['Unused rules', num((t) => t.css?.unused)],
  ['Cascade conflicts (rule pairs)', num((t) => t.css?.conflicts)],
  ['`!important`', num((t) => t.css?.important)],
  [
    'Highest specificity',
    (list) =>
      [...new Set(list.map((t) => t.css?.maxSpecificity ?? '—'))].join(', '),
  ],
  ['Global CSS (tokens, `@property`), bytes', num((t) => t.css?.global?.bytes)],
  ['All CSS shipped, bytes', num((t) => t.css?.total.bytes)],
  ['CSS added at runtime, bytes', num((t) => t.css?.runtime?.bytes)],
  ['**CSS change in this task** (from Task 1)', () => '', 2],
  ['Size, bytes', change((t) => t.cssChange?.bytes), 2],
  ['Size, gzip bytes', change((t) => t.cssChange?.gzip), 2],
  ['Rules', change((t) => t.cssChange?.rules), 2],
  ['Selectors', change((t) => t.cssChange?.selectors), 2],
  ['Declarations', change((t) => t.cssChange?.declarations), 2],
  ['Duplicate declarations', change((t) => t.cssChange?.duplicates), 2],
  ['Unused rules', change((t) => t.cssChange?.unused), 2],
  ['Cascade conflicts (rule pairs)', change((t) => t.cssChange?.conflicts), 2],
  ['`!important`', change((t) => t.cssChange?.important), 2],
  ['Global CSS, bytes', change((t) => t.cssChange?.globalBytes), 2],
  ['**Final state**', () => ''],
  ['Build passes', flag((t) => t.final.build)],
  ['Typecheck passes', flag((t) => t.final.typecheck)],
  ['Lint passes', flag((t) => t.final.lint)],
  ['Lint warnings', num((t) => t.final.lintWarnings)],
  ['**Harness use**', () => ''],
  ['Tool calls', num((t) => t.harness.toolCalls)],
  ['Docs files read', num((t) => t.harness.docsRead.length)],
  ['Docs read, characters', num((t) => t.harness.docsReadChars)],
  ['Docs pages read, characters', num((t) => t.harness.docsPageChars)],
  ['Skills used', num((t) => t.harness.skills.length)],
  ['MCP calls', num((t) => t.harness.mcpCalls.length)],
  [
    'CLI tool runs (`harnesspm run`)',
    num((t) =>
      Object.values((t.harness.cliRuns ?? {}) as Record<string, number>).reduce(
        (sum, n) => sum + n,
        0,
      ),
    ),
  ],
  ['Edit-hook reports sent back', num((t) => t.harness.hookReports)],
  ['Screenshots viewed', num((t) => t.harness.screenshotsViewed)],
  ['**Cost**', () => ''],
  ['Dollars', num((t) => t.cost.usd, 2, ' $')],
  ['Turns', num((t) => t.cost.turns)],
  ['Wall time, minutes', num((t) => t.wallMs / 60000, 1)],
  ['Output tokens', num((t) => t.cost.usage?.output_tokens)],
  ['Timed out', flag((t) => t.timedOut)],
];

/** Customization flags passed per judged run, after the maintainer's review. */
const flagsPassed = (judge: JudgeFile | undefined) =>
  judge
    ? readRubric(ROOT).filter((flag) => passedAfterReview(judge, flag.id))
        .length
    : null;

const HEADLINE: [string, (list: Task[]) => string, number?][] = [
  ['Score', num((t) => t.conformance.score, 1, '%')],
  ['Code size', num((t) => t.codeSize.code)],
  [
    `Customization flags (of ${readRubric(ROOT).length})`,
    num((t) => flagsPassed(t.judge as JudgeFile | undefined)),
    1,
  ],
  ['CSS, gzip bytes', num((t) => t.css?.gzip)],
  ['CSS change, gzip bytes', change((t) => t.cssChange?.gzip), 2],
  [
    'Build, types and lint pass',
    flag((t) => t.final.build && t.final.typecheck && t.final.lint),
  ],
  ['Dollars', num((t) => t.cost.usd, 2, ' $')],
  ['Turns', num((t) => t.cost.turns)],
  ['Minutes', num((t) => t.wallMs / 60000, 1)],
];

const modelName = (group: Group) => MODEL_NAMES[group.name] ?? group.name;
const several = groups.length > 1;

function taskTable(task: string, group: Group): string[] {
  const header = group.engines.map((engine) => NAMES[engine] ?? engine);
  const out = [
    `| Metric | ${header.join(' | ')} |`,
    `| --- | ${header.map(() => '---').join(' | ')} |`,
  ];
  for (const [name, cell, only] of ROWS) {
    if (only && String(only) !== task) continue;
    const cells = group.engines.map((engine) => {
      const list = (group.runs.get(engine) ?? [])
        .map((run) => run.task[task])
        .filter(Boolean);
      return list.length ? cell(list) : '—';
    });
    out.push(`| ${name} | ${cells.join(' | ')} |`);
  }
  return out;
}

/** One row per engine and model: the numbers to compare first. */
function headline(task: string): string[] {
  const columns = HEADLINE.filter(
    ([, , only]) => !only || String(only) === task,
  );
  const out = [
    `| Engine | Model | ${columns.map(([name]) => name).join(' | ')} |`,
    `| --- | --- | ${columns.map(() => '---').join(' | ')} |`,
  ];
  const engines = [...new Set(groups.flatMap((group) => group.engines))].sort(
    (a, b) => ORDER.indexOf(a) - ORDER.indexOf(b),
  );
  for (const engine of engines)
    for (const group of groups) {
      const list = (group.runs.get(engine) ?? [])
        .map((run) => run.task[task])
        .filter(Boolean);
      if (!list.length) continue;
      const cells = columns.map(([, cell]) => cell(list));
      out.push(
        `| ${NAMES[engine] ?? engine} | ${modelName(group)} | ${cells.join(' | ')} |`,
      );
    }
  return out;
}

const runCounts = (group: Group) =>
  group.engines
    .map(
      (engine) =>
        `${NAMES[engine] ?? engine} ${group.runs.get(engine)?.length ?? 0}`,
    )
    .join(', ');

const methodology = relative(dir, join(ROOT, 'METHODOLOGY.md'));
const lines: string[] = [
  `# Results: ${label}`,
  '',
  `Generated by \`node scripts/report.ts --label ${label}\` from each run's \`measure.json\`. ` +
    'A number is the median over the runs, with the range when they differ; a flag is how many runs passed it. ' +
    `See [METHODOLOGY.md](${methodology}) for what each row measures.`,
  '',
  several
    ? `Runs: ${groups.map((group) => `${modelName(group)}: ${runCounts(group)}`).join('. ')}.`
    : `Runs: ${runCounts(groups[0])}.`,
];

if (several) {
  lines.push('', '## Headline');
  for (const task of ['1', '2'])
    lines.push('', `### Task ${task}`, '', ...headline(task));
  for (const group of groups)
    for (const task of ['1', '2'])
      lines.push(
        '',
        `## ${modelName(group)}: Task ${task}`,
        '',
        ...taskTable(task, group),
      );
} else {
  for (const task of ['1', '2'])
    lines.push('', `## Task ${task}`, '', ...taskTable(task, groups[0]));
}

writeFileSync(join(dir, 'REPORT.md'), `${lines.join('\n')}\n`);
console.log(`Wrote runs/${label}/REPORT.md`);
