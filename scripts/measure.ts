/**
 * Measures one run that `scripts/run-agent.ts` recorded:
 *
 *   node scripts/measure.ts --engine <engine> --run <n> [--label pilot]
 *
 * For the `fixture` tag and each task's tag of the run's project, in a fresh
 * clone with a fresh install:
 *
 * - build, typecheck and lint, each passed or failed;
 * - screenshots of the built gallery (`fixtures/shared/scripts/screenshot.mjs`);
 * - the hidden checks, with the CSS probe. The `fixture` build is walked by
 *   each task's checks too: it is the CSS baseline;
 * - the CSS metrics (`checks/src/css-metrics.ts`).
 *
 * Then, from the project's history and the transcripts: the code size of each
 * task's diff, edits to files the task forbids, harness use and cost.
 *
 * Writes `measure.json`, `checks-task-<n>.json`, `css-task-<n>.json`,
 * `task-<n>.diff`, `task-<n>.summary.md` and `screenshots/` into the run's
 * records.
 *
 *   node scripts/measure.ts --engine <engine> --run <n> --diff-only
 *
 * writes only each task's `task-<n>.diff`, and checks it against the code size
 * in `measure.json` when there is one.
 *
 *   node scripts/measure.ts --engine <engine> --run <n> --harness-only
 *
 * recomputes only each task's harness use from the saved transcripts, writes it
 * into `measure.json` and names the fields that changed.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import {
  basename,
  dirname,
  extname,
  join,
  relative as relativeTo,
} from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import type { CssDump } from '../checks/src/css-probe.ts';
import { analyzeCss } from '../checks/src/css-metrics.ts';
import { setupEnv } from './assemble.ts';
import { parseDiff, WHOLE_FILE_CONTEXT } from './diff.ts';
import type { CssMetrics } from '../checks/src/css-metrics.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const { values } = parseArgs({
  options: {
    engine: { type: 'string' },
    run: { type: 'string', default: '1' },
    label: { type: 'string', default: 'pilot' },
    'diff-only': { type: 'boolean', default: false },
    'harness-only': { type: 'boolean', default: false },
  },
});
if (!values.engine) {
  console.error(
    'Usage: node scripts/measure.ts --engine <engine> --run <n> [--label pilot]',
  );
  process.exit(2);
}
const engine = values.engine;
const records = join(
  ROOT,
  'runs',
  values.label ?? 'pilot',
  engine,
  `run-${values.run}`,
);
const meta = JSON.parse(readFileSync(join(records, 'meta.json'), 'utf8')) as {
  project: string;
  tasks: { task: number; timedOut: boolean; durationMs: number }[];
};
const fixture = JSON.parse(
  readFileSync(join(ROOT, 'fixtures', engine, 'fixture.json'), 'utf8'),
) as {
  tokens: string;
};
const project = meta.project;
const work = join(dirname(project), 'measure');

/** The environment for the project's own commands: an install's, for all. */
const env = setupEnv();

function git(...args: string[]): string {
  return execFileSync('git', args, {
    cwd: project,
    encoding: 'utf8',
    maxBuffer: 64 << 20,
  });
}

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
    {
      flag: 'a',
    },
  );
  return result.status === 0;
}

// ---------------------------------------------------------------------------
// Builds, checks and CSS

interface Build {
  install: boolean;
  /** Installed from the lockfile as it is, with no changes. */
  frozen: boolean;
  build: boolean;
  typecheck: boolean;
  lint: boolean;
  lintErrors: number | null;
  lintWarnings: number | null;
  dir: string;
}

function prepare(tag: string): Build {
  const dir = join(work, tag);
  const log = join(work, `${tag}.log`);
  execFileSync('git', ['clone', '-q', project, dir]);
  execFileSync('git', ['checkout', '-q', tag], { cwd: dir });
  let frozen = sh(
    'pnpm',
    ['install', '--frozen-lockfile', '--prefer-offline'],
    dir,
    log,
  );
  const install =
    frozen ||
    sh(
      'pnpm',
      ['install', '--prefer-offline', '--no-frozen-lockfile'],
      dir,
      log,
    );
  if (!install) frozen = false;
  const build = install && sh('pnpm', ['build'], dir, log);
  const typecheck = install && sh('pnpm', ['typecheck'], dir, log);
  const lint = install && sh('pnpm', ['lint'], dir, log);
  let lintErrors: number | null = null;
  let lintWarnings: number | null = null;
  if (install) {
    const report = join(work, `${tag}.eslint.json`);
    spawnSync('pnpm', ['exec', 'eslint', '.', '-f', 'json', '-o', report], {
      cwd: dir,
      env,
    });
    if (existsSync(report)) {
      const files = JSON.parse(readFileSync(report, 'utf8')) as {
        errorCount: number;
        warningCount: number;
      }[];
      lintErrors = files.reduce((sum, file) => sum + file.errorCount, 0);
      lintWarnings = files.reduce((sum, file) => sum + file.warningCount, 0);
    }
  }
  return {
    install,
    frozen,
    build,
    typecheck,
    lint,
    lintErrors,
    lintWarnings,
    dir,
  };
}

function screenshots(build: Build, tag: string): void {
  if (!build.build) return;
  const script = join(build.dir, 'scripts', '.bench-screenshot.mjs');
  mkdirSync(dirname(script), { recursive: true });
  copyFileSync(
    join(ROOT, 'fixtures', 'shared', 'scripts', 'screenshot.mjs'),
    script,
  );
  rmSync(join(build.dir, 'screenshots'), { recursive: true, force: true });
  if (sh('node', [script], build.dir, join(work, `${tag}.log`))) {
    cpSync(join(build.dir, 'screenshots'), join(records, 'screenshots', tag), {
      recursive: true,
    });
  }
}

interface CheckFile {
  checks: { total: number; passed: number; score: number };
  regressions?: { total: number; passed: number; score: number };
  results: { id: string; pass: boolean }[];
  regressionResults?: { id: string; pass: boolean }[];
}

function checks(
  dist: string,
  task: number,
  out: string | null,
  css: string,
): CheckFile | null {
  const args = [
    'src/run.ts',
    '--dist',
    dist,
    '--task',
    String(task),
    '--quiet',
    '--css',
    css,
  ];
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

// ---------------------------------------------------------------------------
// Code size

const EXCLUDED =
  /^(docs|screenshots|styled-system|dist|node_modules|\.claude)\/|(^|\/)(pnpm-lock\.yaml|package-lock\.json|yarn\.lock)$/;
const CODE = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.css']);
const BINARY = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.webp',
  '.ico',
  '.woff',
  '.woff2',
]);

interface FileChange {
  path: string;
  status: string;
  before: number;
  after: number;
  delta: number;
  kind: 'code' | 'other';
}

const nonWhitespace = (text: string) => text.replace(/\s/g, '').length;

function show(tag: string, path: string): string {
  try {
    return git('show', `${tag}:${path}`);
  } catch {
    return '';
  }
}

function codeSize(
  from: string,
  to: string,
): { code: number; other: number; files: FileChange[] } {
  const files: FileChange[] = [];
  for (const line of git(
    'diff',
    '--name-status',
    '--no-renames',
    from,
    to,
  ).split('\n')) {
    if (!line) continue;
    const [status, path] = line.split('\t');
    if (EXCLUDED.test(path) || BINARY.has(extname(path))) continue;
    const before = status === 'A' ? 0 : nonWhitespace(show(from, path));
    const after = status === 'D' ? 0 : nonWhitespace(show(to, path));
    files.push({
      path,
      status,
      before,
      after,
      delta: after - before,
      kind: CODE.has(extname(path)) ? 'code' : 'other',
    });
  }
  const sum = (kind: 'code' | 'other') =>
    files
      .filter((file) => file.kind === kind)
      .reduce((total, file) => total + file.delta, 0);
  return { code: sum('code'), other: sum('other'), files };
}

/**
 * Writes `task-<n>.diff`: the files the code size counts, whole, so each
 * file's text before and after the task can be read back from it.
 */
function writeDiff(
  from: string,
  to: string,
  task: number,
  files: FileChange[],
) {
  const text = files.length
    ? git(
        '-c',
        'core.quotePath=false',
        'diff',
        '--no-renames',
        '--no-color',
        '--no-ext-diff',
        WHOLE_FILE_CONTEXT,
        from,
        to,
        '--',
        ...files.map((file) => file.path),
      )
    : '';
  writeFileSync(join(records, `task-${task}.diff`), text);
  return text;
}

/** The code size a saved diff gives: what `codeSize()` counts, read back. */
function diffCodeSize(text: string): number {
  return parseDiff(text)
    .filter((file) => CODE.has(extname(file.path)))
    .reduce(
      (total, file) =>
        total + nonWhitespace(file.after) - nonWhitespace(file.before),
      0,
    );
}

/** Files the task said not to change, that the agent changed. */
function forbiddenEdits(task: number, files: FileChange[]): string[] {
  if (task === 1) {
    const forbidden = new Set([
      'src/App.tsx',
      'src/CustomizedDemo.tsx',
      'src/items.ts',
      'src/icons.tsx',
      'src/gallery.css',
      fixture.tokens,
    ]);
    return files
      .filter((file) => forbidden.has(file.path))
      .map((file) => file.path);
  }
  // Task 2: only CustomizedDemo.tsx may change; new files are fine.
  return files
    .filter(
      (file) => file.status !== 'A' && file.path !== 'src/CustomizedDemo.tsx',
    )
    .map((file) => file.path);
}

// ---------------------------------------------------------------------------
// Transcript: harness use and cost

/** Docs: the project's saved docs, harnesspm's copies, or a package's own. */
const DOCS = /^(?:docs|\.harnesspm\/docs|node_modules\/(?:.*\/)?docs)\//;

interface HarnesspmEvent {
  type: string;
  caller?: string;
  unit?: string;
  outcome?: string;
  page?: string;
}

function harnesspmEvents(task: number) {
  const file = join(records, `task-${task}.harnesspm.jsonl`);
  if (!existsSync(file)) return null;
  const events = readFileSync(file, 'utf8')
    .split('\n')
    .filter(Boolean)
    .map((line) => JSON.parse(line) as HarnesspmEvent);
  const toolRuns: Record<string, number> = {};
  for (const event of events)
    if (event.type === 'run' && event.caller !== 'hook' && event.unit)
      toolRuns[event.unit] = (toolRuns[event.unit] ?? 0) + 1;
  const hooks = events.filter(
    (event) => event.type === 'run' && event.caller === 'hook',
  );
  return {
    toolRuns,
    help: events.filter((event) => event.type === 'help').length,
    hookRuns: hooks.length,
    hookReports: hooks.filter((event) => event.outcome === 'answer').length,
    // A docs page read through its unit: `tasty:docs` + `dsl.md`.
    reads: events
      .filter((event) => event.type === 'read' && event.page && event.unit)
      .map(
        (event) => `.harnesspm/docs/${event.unit!.split(':')[0]}/${event.page}`,
      ),
  };
}

interface ToolUse {
  name: string;
  input: Record<string, unknown>;
}

/** A docs or skills folder named in a path or a command, as `docsRead` reads them. */
const DOCS_PATH =
  /(?:^|[\s'"=(])(?:\.\/)?(?:docs|\.harnesspm\/docs|node_modules\/[\w.@+/-]*?\/docs|\.claude\/skills)\//;
/** `harnesspm help`, the harness's own docs. */
const HARNESS_HELP =
  /harnesspm(?:\/cli)?(?:@[\w.-]+)?\s+(?:-C\s+\S+\s+)?help\b/;
/** Claude Code saves an output too long to show, and shows where. */
const SAVED_OUTPUT = /Full output saved to: (\S+)/;
/** The body of a skill the Skill tool loads, sent as the next user message. */
const SKILL_BODY = 'Base directory for this skill:';

function resultText(block: Record<string, unknown>): string {
  const content = block.content;
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return '';
  return (content as { text?: unknown }[])
    .map((part) => (typeof part.text === 'string' ? part.text : ''))
    .join('');
}

// `docsPageChars`: the part of a docs read's output that comes from a docs
// page. A line counts when it appears verbatim in a page, after a line number
// is stripped, unless the project's own files had it when the task began.

/** The project's docs folders. A package's `docs/` counts once it's named. */
const PAGE_ROOTS = ['docs', '.harnesspm/docs', '.claude/skills'];
/** A package's docs folder named in a command or a path. */
const PACKAGE_DOCS =
  /(?:^|[\s'"=(])(?:\.\/)?(node_modules\/[\w.@+/-]*?\/docs)\//g;
const PAGE_FILE = /\.(?:md|mdx|txt)$/;
/** The project's own text files, whose lines a docs page may share. */
const OWN_FILE = /\.(?:[cm]?[jt]sx?|json|css|html|md|mdx|txt|ya?ml)$/;
/** A line number: the Read tool's and `cat -n`'s `12\t`, `grep -n`'s `12:`. */
const LINE_NUMBER = /^(?:\s*\d+\t|(?:[\w./@-]+\.(?:md|mdx|txt)[:-])?\d+[:-])/;
/** Shorter lines (blank lines, code fences, a brace) name no page. */
const MIN_PAGE_LINE = 4;

/** Every page under a folder, symlinks followed, in a stable order. */
function pagesUnder(dir: string, seen = new Set<string>()): string[] {
  const real = realpathSync(dir);
  if (seen.has(real)) return [];
  seen.add(real);
  const pages: string[] = [];
  for (const name of readdirSync(dir).sort()) {
    const path = join(dir, name);
    if (!existsSync(path)) continue;
    if (statSync(path).isDirectory()) pages.push(...pagesUnder(path, seen));
    else if (PAGE_FILE.test(name)) pages.push(path);
  }
  return pages;
}

/**
 * Each line of the pages under the project's `roots`, to the pages that have
 * it, or null when the project has none of them on disk.
 */
function pageLines(roots: string[]): Map<string, string[]> | null {
  const lines = new Map<string, string[]>();
  const seen = new Set<string>();
  let found = false;
  for (const root of roots) {
    const dir = join(project, root);
    if (!existsSync(dir)) continue;
    found = true;
    for (const path of pagesUnder(dir, seen)) {
      const page = relativeTo(project, path);
      for (const line of readFileSync(path, 'utf8').split('\n')) {
        const text = line.trim();
        if (text.length < MIN_PAGE_LINE) continue;
        const pages = lines.get(text);
        if (!pages) lines.set(text, [page]);
        else if (!pages.includes(page)) pages.push(page);
      }
    }
  }
  return found ? lines : null;
}

const ownAt = new Map<string, Set<string>>();
/** The lines of the project's own files at a tag, docs folders left out. */
function ownLines(tag: string): Set<string> {
  let lines = ownAt.get(tag);
  if (lines) return lines;
  lines = new Set();
  let files: string[] = [];
  try {
    files = git('ls-tree', '-r', '--name-only', tag).split('\n');
  } catch {
    // No such tag: a task that never committed.
  }
  for (const file of files) {
    if (
      !OWN_FILE.test(file) ||
      file.endsWith('pnpm-lock.yaml') ||
      PAGE_ROOTS.some((root) => file.startsWith(`${root}/`))
    )
      continue;
    for (const line of git('show', `${tag}:${file}`).split('\n'))
      lines.add(line.trim());
  }
  ownAt.set(tag, lines);
  return lines;
}

function transcript(task: number) {
  const file = join(records, `task-${task}.jsonl`);
  const events = existsSync(file)
    ? readFileSync(file, 'utf8')
        .split('\n')
        .filter(Boolean)
        .flatMap((line) => {
          try {
            return [JSON.parse(line) as Record<string, unknown>];
          } catch {
            return [];
          }
        })
    : [];
  const init = events.find(
    (e) => e.type === 'system' && e.subtype === 'init',
  ) as
    | { mcp_servers?: { name: string; status: string }[]; skills?: string[] }
    | undefined;
  const result = events.findLast((e) => e.type === 'result') as
    | {
        subtype?: string;
        is_error?: boolean;
        total_cost_usd?: number;
        num_turns?: number;
        duration_ms?: number;
        duration_api_ms?: number;
        result?: string;
        usage?: Record<string, number>;
      }
    | undefined;

  const inProject = (text: string) => text.split(`${project}/`).join('');
  /** Whether a call puts docs in the agent's context. */
  const readsDocs = (use: ToolUse, saved: Set<string>) => {
    if (use.name === 'Skill') return true;
    if (use.name === 'Bash') {
      const command = String(use.input.command ?? '');
      return (
        DOCS_PATH.test(inProject(command)) ||
        HARNESS_HELP.test(command) ||
        [...saved].some((path) => command.includes(path))
      );
    }
    if (!['Read', 'Grep', 'Glob'].includes(use.name)) return false;
    const path = String(
      use.input.file_path ?? use.input.path ?? use.input.pattern ?? '',
    );
    return saved.has(path) || DOCS_PATH.test(` ${inProject(path)}/`);
  };

  // The pages a docs read can come from: the project's docs folders, and each
  // package docs folder the agent named.
  const packageDocs = new Set<string>();
  for (const event of events) {
    const content = (event.message as { content?: unknown } | undefined)
      ?.content;
    if (event.type !== 'assistant' || !Array.isArray(content)) continue;
    for (const block of content as Record<string, unknown>[]) {
      if (block.type !== 'tool_use') continue;
      for (const value of Object.values(block.input ?? {}))
        for (const match of inProject(String(value)).matchAll(PACKAGE_DOCS))
          packageDocs.add(match[1]);
    }
  }
  const pages = pageLines([...PAGE_ROOTS, ...packageDocs]);
  // The project's own files when the task began: a line they share with a
  // page may be either. Not when it ended: an agent copies lines from the
  // docs into its code after reading them.
  const own = pages
    ? ownLines(task > 1 ? `task-${task - 1}` : 'fixture')
    : new Set<string>();
  const docsPages: Record<string, number> = {};
  let docsPageChars = 0;
  /**
   * Counts an output's lines from docs pages. `call` is the command or path
   * that printed it: of several pages that have a line, the one it names,
   * by path, file name or folder (a skill names its folder).
   */
  const countPages = (text: string, call: string) => {
    if (!pages) return;
    for (const line of text.split('\n')) {
      for (const candidate of [
        line.trim(),
        line.replace(LINE_NUMBER, '').trim(),
      ]) {
        if (candidate.length < MIN_PAGE_LINE || own.has(candidate)) continue;
        const found = pages.get(candidate);
        if (!found) continue;
        const page =
          found.find((p) => call.includes(p)) ??
          found.find((p) => call.includes(basename(p))) ??
          found.find((p) => call.includes(dirname(p))) ??
          found[0];
        docsPageChars += candidate.length + 1;
        docsPages[page] = (docsPages[page] ?? 0) + candidate.length + 1;
        break;
      }
    }
  };

  const uses: ToolUse[] = [];
  const byId = new Map<string, ToolUse>();
  let toolErrors = 0;
  // Characters of docs the agent read: every result of a call that reads
  // docs, a skill's body, and a saved output of such a call read back.
  let docsReadChars = 0;
  const savedDocs = new Set<string>();
  /** The call whose output Claude Code saved to a file, by that file. */
  const savedBy = new Map<string, string>();
  for (const event of events) {
    const content = (event.message as { content?: unknown } | undefined)
      ?.content;
    if (!Array.isArray(content)) continue;
    for (const block of content as Record<string, unknown>[]) {
      if (event.type === 'assistant' && block.type === 'tool_use') {
        const use = {
          name: String(block.name),
          input: (block.input ?? {}) as Record<string, unknown>,
        };
        uses.push(use);
        byId.set(String(block.id), use);
      }
      if (event.type === 'user' && block.type === 'tool_result') {
        if (block.is_error) toolErrors++;
        const use = byId.get(String(block.tool_use_id));
        if (use && readsDocs(use, savedDocs)) {
          const text = resultText(block);
          docsReadChars += text.length;
          const path = String(use.input.file_path ?? use.input.path ?? '');
          const call =
            savedBy.get(path) ?? inProject(String(use.input.command ?? path));
          countPages(text, call);
          const saved = SAVED_OUTPUT.exec(text)?.[1];
          if (saved) {
            savedDocs.add(saved);
            savedBy.set(saved, call);
          }
        }
      }
      if (
        event.type === 'user' &&
        block.type === 'text' &&
        typeof block.text === 'string' &&
        block.text.startsWith(SKILL_BODY)
      ) {
        docsReadChars += block.text.length;
        countPages(block.text, inProject(block.text.split('\n')[0]));
      }
    }
  }

  const byName: Record<string, number> = {};
  for (const use of uses) byName[use.name] = (byName[use.name] ?? 0) + 1;

  const pathOf = (use: ToolUse) =>
    String(use.input.file_path ?? use.input.path ?? use.input.pattern ?? '');
  const relative = (path: string) =>
    path.startsWith(project) ? path.slice(project.length + 1) : path;
  const commands = uses
    .filter((use) => use.name === 'Bash')
    .map((use) => String(use.input.command ?? ''));
  const ran = (pattern: RegExp) =>
    commands.filter((command) => pattern.test(command)).length;
  /**
   * Files a command names after a `cd` into a docs folder, such as
   * `cd .harnesspm/docs/tasty && cat dsl.md`, under that folder. A glob
   * (`*.md`) names no file.
   */
  const filesAfterCd = (command: string) => {
    const files: string[] = [];
    let dir: string | undefined;
    for (const part of inProject(command).split(/&&|\|\||;|\n/)) {
      const cd = /^\s*cd\s+(['"]?)([^'"\s]+)\1\s*$/.exec(part);
      if (cd) {
        const path = cd[2].replace(/^\.\//, '').replace(/\/$/, '');
        dir = DOCS.test(`${path}/`) ? path : undefined;
        continue;
      }
      if (!dir) continue;
      for (const match of part.matchAll(
        /(?:^|[\s'"=(])([\w.@-]+(?:\/[\w.@-]+)*\.(?:md|mdx|txt))(?=$|[\s'")|])/g,
      ))
        files.push(`${dir}/${match[1]}`);
    }
    return files;
  };
  // Files read with the Read tool, or named in a shell command (`cat`, `sed -n`).
  const readFiles = [
    ...uses
      .filter((use) => use.name === 'Read')
      .map((use) => relative(pathOf(use))),
    ...commands.flatMap((command) =>
      [
        ...command.matchAll(
          /(?:^|[\s'"=(])((?:\.\/)?(?:docs|\.harnesspm\/docs|node_modules\/[\w.@+/-]*?\/docs|\.claude\/skills)\/[\w./@-]+)/g,
        ),
      ].map((match) => match[1].replace(/^\.\//, '')),
    ),
    ...commands.flatMap(filesAfterCd),
  ];

  // harnesspm's events for the task (`run-agent.ts` saves them): what the
  // transcript can't show, such as a PostToolUse hook's feedback.
  const harnesspm = harnesspmEvents(task);
  const docsRead = new Set(readFiles.filter((path) => DOCS.test(path)));
  for (const event of harnesspm?.reads ?? []) docsRead.add(event);

  const hookEvents = events.filter(
    (e) =>
      e.type === 'system' &&
      typeof e.subtype === 'string' &&
      e.subtype.includes('hook'),
  ).length;

  return {
    summary: result?.result ?? '',
    harness: {
      mcpServers: init?.mcp_servers ?? [],
      skillsAvailable: (init?.skills ?? []).length,
      toolCalls: uses.length,
      toolErrors,
      byTool: byName,
      mcpCalls: uses
        .filter((use) => use.name.startsWith('mcp__'))
        .map((use) => use.name),
      skills: uses
        .filter((use) => use.name === 'Skill')
        .map((use) => String(use.input.skill ?? use.input.command ?? '')),
      docsRead: [...docsRead],
      docsReadChars,
      /** Of those, characters from docs pages; null with no docs on disk. */
      docsPageChars: pages ? docsPageChars : null,
      /** The same, by page, most read first. */
      docsPages: Object.fromEntries(
        Object.entries(docsPages).sort((a, b) => b[1] - a[1]),
      ),
      docsSearches:
        uses.filter(
          (use) =>
            (use.name === 'Grep' || use.name === 'Glob') &&
            DOCS.test(`${relative(pathOf(use))}/`),
        ).length + ran(/\bdocs\//),
      skillFilesRead: [
        ...new Set(
          readFiles.filter((path) => path.startsWith('.claude/skills/')),
        ),
      ],
      screenshotsViewed: readFiles.filter((path) => path.endsWith('.png'))
        .length,
      commands: {
        build: ran(/\b(pnpm|npm|npx)\b.*\b(build|vite build)\b/),
        typecheck: ran(/\btypecheck\b|\btsc\b/),
        lint: ran(/\blint\b|\beslint\b/),
        format: ran(/\bformat\b|\bprettier\b/),
        screenshot: ran(/\bscreenshot\b/),
      },
      hookEvents,
      /** Tools run through `harnesspm run` by the agent, by unit. */
      cliRuns: harnesspm?.toolRuns ?? {},
      /** `harnesspm help` calls. */
      cliHelp: harnesspm?.help ?? 0,
      /** Edit-hook runs, and those that sent problems back to the agent. */
      hookRuns: harnesspm?.hookRuns ?? 0,
      hookReports: harnesspm?.hookReports ?? 0,
    },
    cost: {
      ok: result ? !result.is_error && result.subtype === 'success' : false,
      usd: result?.total_cost_usd ?? null,
      turns: result?.num_turns ?? null,
      durationMs: result?.duration_ms ?? null,
      apiMs: result?.duration_api_ms ?? null,
      usage: result?.usage ?? null,
    },
  };
}

// ---------------------------------------------------------------------------

if (values['harness-only']) {
  const file = join(records, 'measure.json');
  const measured = JSON.parse(readFileSync(file, 'utf8')) as {
    tasks: Record<string, { harness: Record<string, unknown> }>;
  };
  for (const { task } of meta.tasks) {
    const recorded = measured.tasks[task];
    if (!recorded) continue;
    const harness = transcript(task).harness as Record<string, unknown>;
    const changed = Object.keys(harness).filter(
      (key) =>
        JSON.stringify(harness[key]) !== JSON.stringify(recorded.harness[key]),
    );
    recorded.harness = harness;
    console.log(
      `[${engine} run ${values.run}] task ${task}: docs read ${harness.docsReadChars} chars, ${harness.docsPageChars} from pages` +
        (changed.length ? `; changed: ${changed.join(', ')}` : '; no change'),
    );
  }
  writeFileSync(file, `${JSON.stringify(measured, null, 2)}\n`);
  process.exit(0);
}

const tags = ['fixture', ...meta.tasks.map((t) => `task-${t.task}`)].filter(
  (tag) => {
    try {
      git('rev-parse', '-q', '--verify', `refs/tags/${tag}`);
      return true;
    } catch {
      return false;
    }
  },
);

if (values['diff-only']) {
  const measured = existsSync(join(records, 'measure.json'))
    ? (
        JSON.parse(readFileSync(join(records, 'measure.json'), 'utf8')) as {
          tasks: Record<string, { codeSize: { code: number } }>;
        }
      ).tasks
    : {};
  let previous = 'fixture';
  let mismatch = false;
  for (const { task } of meta.tasks) {
    const tag = `task-${task}`;
    if (!tags.includes(tag)) continue;
    const size = codeSize(previous, tag);
    const fromDiff = diffCodeSize(writeDiff(previous, tag, task, size.files));
    const recorded = measured[task]?.codeSize.code;
    const agrees =
      fromDiff === size.code && (recorded ?? size.code) === size.code;
    if (!agrees) mismatch = true;
    console.log(
      `[${engine} run ${values.run}] task ${task}: task-${task}.diff, code ${fromDiff} chars` +
        (recorded === undefined ? '' : `, measure.json ${recorded}`) +
        (agrees ? '' : ` — MISMATCH (codeSize ${size.code})`),
    );
    previous = tag;
  }
  process.exit(mismatch ? 1 : 0);
}

rmSync(work, { recursive: true, force: true });
mkdirSync(work, { recursive: true });
console.log(`[${engine} run ${values.run}] preparing ${tags.join(', ')}`);
const builds = new Map<string, Build>();
for (const tag of tags) {
  const build = prepare(tag);
  builds.set(tag, build);
  if (tag !== 'fixture') screenshots(build, tag);
}

const base = builds.get('fixture');
if (!base?.build)
  throw new Error('The fixture itself does not build: fix the setup first.');

/** The CSS numbers a step can change, for the change from the step before. */
const CSS_COUNTS = [
  'bytes',
  'gzip',
  'rules',
  'selectors',
  'declarations',
  'duplicates',
  'important',
  'unused',
  'blocks',
  'conflicts',
  'globalBytes',
] as const;
type CssCounts = Record<(typeof CSS_COUNTS)[number], number>;

function counts(css: CssMetrics): CssCounts {
  return {
    ...css.component,
    conflicts: css.conflicts,
    globalBytes: css.global.bytes,
  };
}

const tasks: Record<string, unknown> = {};
let task1Results: Map<string, boolean> | null = null;
let previous = 'fixture';
let previousCss: CssCounts | null = null;
for (const record of meta.tasks) {
  const task = record.task;
  const tag = `task-${task}`;
  if (!builds.has(tag)) continue;
  const build = builds.get(tag)!;
  console.log(`[${engine} run ${values.run}] task ${task}: checks`);

  const baseCss = join(work, `fixture.task-${task}.css.json`);
  checks(join(base.dir, 'dist'), task, null, baseCss);

  let checkFile: CheckFile | null = null;
  let css: CssMetrics | null = null;
  if (build.build) {
    const runCss = join(work, `${tag}.css.json`);
    checkFile = checks(
      join(build.dir, 'dist'),
      task,
      join(records, `checks-task-${task}.json`),
      runCss,
    );
    if (existsSync(runCss) && existsSync(baseCss)) {
      css = analyzeCss(
        JSON.parse(readFileSync(runCss, 'utf8')) as CssDump,
        JSON.parse(readFileSync(baseCss, 'utf8')) as CssDump,
      );
      writeFileSync(
        join(records, `css-task-${task}.json`),
        `${JSON.stringify(css, null, 2)}\n`,
      );
    }
  }

  // A build that fails scores 0.
  const score = checkFile && build.build ? checkFile.checks.score : 0;
  let regressions: { count: number; ids: string[] } | null = null;
  if (task === 1 && checkFile) {
    task1Results = new Map(checkFile.results.map((r) => [r.id, r.pass]));
  }
  if (task === 2 && task1Results) {
    const after = new Map(
      (checkFile?.regressionResults ?? []).map((r) => [r.id, r.pass]),
    );
    // Only checks Task 2 ran again: `page.*` checks are recorded once a walk.
    const ids = [...task1Results]
      .filter(([id, pass]) => pass && after.get(id) === false)
      .map(([id]) => id);
    regressions = { count: ids.length, ids };
  }

  const size = codeSize(previous, tag);
  writeDiff(previous, tag, task, size.files);
  const fromTranscript = transcript(task);
  writeFileSync(
    join(records, `task-${task}.summary.md`),
    `${fromTranscript.summary.trim()}\n`,
  );

  tasks[task] = {
    timedOut: record.timedOut,
    wallMs: record.durationMs,
    conformance: {
      score,
      passed: checkFile?.checks.passed ?? 0,
      total: checkFile?.checks.total ?? 0,
      regressions,
    },
    codeSize: { code: size.code, other: size.other, files: size.files },
    forbiddenEdits: forbiddenEdits(task, size.files),
    css: css
      ? {
          total: css.total,
          runtime: css.runtime,
          global: css.global,
          ...css.component,
          conflicts: css.conflicts,
        }
      : null,
    // What this step changed in the component CSS: Task 1 starts from none,
    // Task 2 from Task 1's.
    cssChange:
      css && (task === 1 || previousCss)
        ? Object.fromEntries(
            CSS_COUNTS.map((key) => [
              key,
              counts(css)[key] - (task === 1 ? 0 : previousCss![key]),
            ]),
          )
        : null,
    final: {
      install: build.install,
      frozenLockfile: build.frozen,
      build: build.build,
      typecheck: build.typecheck,
      lint: build.lint,
      lintErrors: build.lintErrors,
      lintWarnings: build.lintWarnings,
    },
    harness: fromTranscript.harness,
    cost: fromTranscript.cost,
  };
  previous = tag;
  previousCss = css ? counts(css) : null;
}

const result = {
  engine,
  run: Number(values.run),
  label: values.label,
  measuredAt: new Date().toISOString(),
  benchmarkCommit: execFileSync('git', ['rev-parse', 'HEAD'], {
    cwd: ROOT,
    encoding: 'utf8',
  }).trim(),
  baseline: {
    build: base.build,
    typecheck: base.typecheck,
    lint: base.lint,
  },
  tasks,
};
writeFileSync(
  join(records, 'measure.json'),
  `${JSON.stringify(result, null, 2)}\n`,
);

for (const [task, data] of Object.entries(tasks) as [
  string,
  Record<string, any>,
][]) {
  console.log(
    `[${engine} run ${values.run}] task ${task}: ${data.conformance.score}% (${data.conformance.passed}/${data.conformance.total})` +
      (data.conformance.regressions
        ? `, ${data.conformance.regressions.count} regressions`
        : '') +
      `, code ${data.codeSize.code} chars, CSS ${data.css?.bytes ?? '?'} B / ${data.css?.rules ?? '?'} rules / ${data.css?.conflicts ?? '?'} conflicts` +
      `, lint ${data.final.lint ? 'ok' : 'fail'}, tsc ${data.final.typecheck ? 'ok' : 'fail'}` +
      `, $${data.cost.usd?.toFixed(2) ?? '?'}, ${data.cost.turns ?? '?'} turns`,
  );
}
