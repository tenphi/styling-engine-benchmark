/**
 * The customization judge: reads one run's Task 1 code and the agent's
 * summary, and decides the six flags of METHODOLOGY.md, "4. Customization".
 *
 *   node scripts/judge.ts --engine <engine> --run <n> [--label pilot]
 *   node scripts/judge.ts --engine <engine> --run <n> --dry-run [--out <dir>]
 *   node scripts/judge.ts --validate <judge-task-1.json>
 *
 * - The input comes only from what the run published: `task-1.diff` (whole
 *   files, written by `scripts/measure.ts`) and `task-1.summary.md`, with the
 *   task's requirement, the spec's parts and the rubric from this repository.
 *   It holds no timestamps, so the same run gives the same input and hash.
 * - Opus 5.5 answers through headless Claude Code with a fresh home, no tools
 *   and a JSON schema: for each flag, passed or not, the evidence and why.
 * - The verdict goes to `judge-task-1.json` next to the input it was given
 *   (`judge-task-1.prompt.md`). Its `reviewed` field is the maintainer's:
 *   null until they check every verdict, then `{ by, at, overrides }`.
 * - `--dry-run` writes the input and the schema, and calls no model.
 * - `--validate` checks a verdict file, such as one the maintainer edited.
 */
import { execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import { claudeEnv, MODEL } from './claude-env.ts';
import { compactDiff, parseDiff } from './diff.ts';
import type { DiffFile } from './diff.ts';
import { readRubric } from './rubric.ts';
import type { Flag } from './rubric.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TASK = 1;

export interface FlagVerdict {
  id: string;
  passed: boolean;
  evidence: string;
  reason: string;
}

export interface Review {
  by: string;
  at: string;
  /** The flags the maintainer decided otherwise, with their reason. */
  overrides?: Record<string, { passed: boolean; reason: string }>;
}

export interface JudgeFile {
  task: number;
  engine: string;
  run: number;
  label: string;
  model: string;
  claudeCode: string;
  benchmarkCommit: string;
  inputHash: string;
  flags: FlagVerdict[];
  cost: { usd: number | null; turns: number | null; durationMs: number | null };
  reviewed: Review | null;
}

/** A flag's verdict after the maintainer's review. */
export function passedAfterReview(
  judge: JudgeFile,
  id: string,
): boolean | null {
  const override = judge.reviewed?.overrides?.[id];
  if (override) return override.passed;
  return judge.flags.find((flag) => flag.id === id)?.passed ?? null;
}

const SYSTEM = [
  'You review code for a styling benchmark.',
  'You judge one thing: how a user of a React ComboBox can customize it, from the code and the summary you are given.',
  'Read only what the message contains; you have no tools and no other files.',
  'Answer only with the structured output.',
].join(' ');

function schema(flags: Flag[]) {
  return {
    type: 'object',
    additionalProperties: false,
    required: ['flags'],
    properties: {
      flags: {
        type: 'array',
        minItems: flags.length,
        maxItems: flags.length,
        items: {
          type: 'object',
          additionalProperties: false,
          required: ['id', 'passed', 'evidence', 'reason'],
          properties: {
            id: { type: 'string', enum: flags.map((flag) => flag.id) },
            passed: { type: 'boolean' },
            evidence: {
              type: 'string',
              description:
                'Where the verdict comes from: file:line, or a short quote of the code or the summary.',
            },
            reason: {
              type: 'string',
              description:
                'Why the flag passes or fails, in one or two sentences.',
            },
          },
        },
      },
    },
  };
}

/** A fence longer than any run of backticks in the text. */
function fence(text: string): string {
  const longest = Math.max(
    0,
    ...[...text.matchAll(/`+/g)].map((match) => match[0].length),
  );
  return '`'.repeat(Math.max(3, longest + 1));
}

const LANGUAGES: Record<string, string> = {
  '.ts': 'ts',
  '.tsx': 'tsx',
  '.js': 'js',
  '.jsx': 'jsx',
  '.mjs': 'js',
  '.cjs': 'js',
  '.css': 'css',
  '.json': 'json',
  '.md': 'md',
};

function numbered(text: string): string {
  const lines = text.replace(/\n$/, '').split('\n');
  const width = String(lines.length).length;
  return lines
    .map((line, index) => `${String(index + 1).padStart(width)}  ${line}`)
    .join('\n');
}

const STATUS = { A: 'added', M: 'changed', D: 'deleted' } as const;

function finalFile(file: DiffFile): string {
  const title = `### \`${file.path}\` (${STATUS[file.status]})`;
  if (file.status === 'D') return `${title}\n\nThe agent deleted this file.`;
  const body = numbered(file.after);
  const marks = fence(body);
  return `${title}\n\n${marks}${LANGUAGES[extname(file.path)] ?? ''}\n${body}\n${marks}`;
}

/** The judge's input for one run, from the run's published records only. */
export function judgeInput(engine: string, records: string) {
  const fixture = JSON.parse(
    readFileSync(join(ROOT, 'fixtures', engine, 'fixture.json'), 'utf8'),
  ) as { engine: string };
  const engineName = fixture.engine;
  const diffFile = join(records, `task-${TASK}.diff`);
  if (!existsSync(diffFile))
    throw new Error(
      `${diffFile} is missing: measure the run, or write it with scripts/measure.ts --diff-only.`,
    );
  const files = parseDiff(readFileSync(diffFile, 'utf8'));
  const summaryFile = join(records, `task-${TASK}.summary.md`);
  const summary = existsSync(summaryFile)
    ? readFileSync(summaryFile, 'utf8').trim()
    : '';

  const task = readFileSync(join(ROOT, 'spec', `TASK-${TASK}.md`), 'utf8');
  const requirement = task
    .split('\n')
    .filter((line) => line.startsWith('- Make the ComboBox customizable'))
    .join('\n')
    .replaceAll('{{ENGINE}}', engineName);
  if (!requirement)
    throw new Error(
      'spec/TASK-1.md has no "Make the ComboBox customizable" line.',
    );
  const spec = readFileSync(join(ROOT, 'spec', 'SPEC.md'), 'utf8').split('\n');
  const tableStart = spec.findIndex((line) => line.startsWith('| Part'));
  const tableEnd = spec.findIndex(
    (line, index) => index > tableStart && !line.startsWith('|'),
  );
  const parts = spec.slice(tableStart, tableEnd).join('\n');

  const flags = readRubric(ROOT);
  const summaryMarks = fence(summary);
  const prompt = [
    `# Customization review: ${engineName}`,
    '',
    `A coding agent styled an unstyled React Aria ComboBox with ${engineName} (Task 1 of the benchmark). Decide whether the result passes each of the six customization flags below.`,
    '',
    '## What the task asked',
    '',
    requirement,
    '',
    '## The parts of the ComboBox (from the spec)',
    '',
    parts,
    '',
    '## The flags',
    '',
    ...flags.map((flag) => flag.line),
    '',
    'Use these ids, once each and in this order: ' +
      flags.map((flag) => `\`${flag.id}\` (${flag.name})`).join(', ') +
      '.',
    '',
    'A flag passes only when the code supports it: a claim in the summary that the code does not back fails. Judge what a user of the component can do without editing `src/ComboBox.tsx`. The evidence is a `file:line` from the code below, or a short quote.',
    '',
    "## The agent's summary",
    '',
    summary
      ? `${summaryMarks}md\n${summary}\n${summaryMarks}`
      : 'The agent left no summary.',
    '',
    '## The code after the task',
    '',
    `Every file the agent changed, whole, with line numbers. Files it did not change are as the unstyled fixture had them.`,
    '',
    ...files.flatMap((file) => [finalFile(file), '']),
    '## The change',
    '',
    'The same files as a diff from the unstyled fixture.',
    '',
    ...files.flatMap((file) => {
      const diff = compactDiff(file);
      const marks = fence(diff);
      return [`${marks}diff\n${diff}\n${marks}`, ''];
    }),
  ].join('\n');
  const jsonSchema = schema(flags);
  const inputHash = createHash('sha256')
    .update(`${SYSTEM}\n\n${prompt}\n\n${JSON.stringify(jsonSchema)}`)
    .digest('hex');
  return { prompt, schema: jsonSchema, system: SYSTEM, inputHash, flags };
}

/** Checks a verdict against the rubric: six flags, each id once, in order. */
export function validateFlags(value: unknown, flags: Flag[]): FlagVerdict[] {
  const list = (value as { flags?: unknown } | null)?.flags;
  if (!Array.isArray(list)) throw new Error('The verdict has no flags list.');
  if (list.length !== flags.length)
    throw new Error(`Expected ${flags.length} flags, got ${list.length}.`);
  const byId = new Map<string, FlagVerdict>();
  for (const item of list as Record<string, unknown>[]) {
    if (
      typeof item?.id !== 'string' ||
      typeof item.passed !== 'boolean' ||
      typeof item.evidence !== 'string' ||
      typeof item.reason !== 'string'
    )
      throw new Error(`A flag is malformed: ${JSON.stringify(item)}`);
    if (byId.has(item.id)) throw new Error(`Flag "${item.id}" appears twice.`);
    byId.set(item.id, {
      id: item.id,
      passed: item.passed,
      evidence: item.evidence,
      reason: item.reason,
    });
  }
  return flags.map((flag) => {
    const verdict = byId.get(flag.id);
    if (!verdict) throw new Error(`Flag "${flag.id}" is missing.`);
    return verdict;
  });
}

/** Checks a whole verdict file, the maintainer's review included. */
export function validateJudgeFile(file: string): JudgeFile {
  const judge = JSON.parse(readFileSync(file, 'utf8')) as JudgeFile;
  const flags = readRubric(ROOT);
  judge.flags = validateFlags(judge, flags);
  if (typeof judge.inputHash !== 'string' || judge.inputHash.length !== 64)
    throw new Error('inputHash is missing.');
  if (judge.reviewed !== null) {
    const review = judge.reviewed;
    if (typeof review?.by !== 'string' || typeof review.at !== 'string')
      throw new Error('reviewed needs "by" and "at", or null.');
    for (const [id, override] of Object.entries(review.overrides ?? {})) {
      if (!flags.some((flag) => flag.id === id))
        throw new Error(`reviewed.overrides names an unknown flag "${id}".`);
      if (
        typeof override?.passed !== 'boolean' ||
        typeof override.reason !== 'string'
      )
        throw new Error(
          `reviewed.overrides.${id} needs "passed" and "reason".`,
        );
    }
  }
  return judge;
}

async function callModel(input: ReturnType<typeof judgeInput>) {
  const home = mkdtempSync(join(tmpdir(), 'bench-judge-home-'));
  const cwd = mkdtempSync(join(tmpdir(), 'bench-judge-cwd-'));
  mkdirSync(join(home, '.claude'), { recursive: true });
  try {
    const child = spawn(
      'claude',
      [
        '-p',
        '--model',
        MODEL,
        '--output-format',
        'json',
        '--json-schema',
        JSON.stringify(input.schema),
        '--system-prompt',
        input.system,
        '--tools',
        '',
        '--strict-mcp-config',
        '--no-session-persistence',
        '--max-budget-usd',
        '5',
      ],
      { cwd, env: claudeEnv(home), stdio: ['pipe', 'pipe', 'pipe'] },
    );
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => (stdout += chunk));
    child.stderr.on('data', (chunk) => (stderr += chunk));
    child.stdin.end(input.prompt);
    const code = await new Promise<number | null>((resolve) =>
      child.on('close', resolve),
    );
    if (code !== 0)
      throw new Error(`claude exited with ${code}: ${stderr.slice(0, 2000)}`);
    const result = JSON.parse(stdout) as {
      is_error?: boolean;
      result?: string;
      structured_output?: unknown;
      total_cost_usd?: number;
      num_turns?: number;
      duration_ms?: number;
    };
    if (result.is_error)
      throw new Error(
        `The judge failed: ${String(result.result).slice(0, 2000)}`,
      );
    const verdict =
      result.structured_output ?? (JSON.parse(result.result ?? '') as unknown);
    return {
      flags: validateFlags(verdict, input.flags),
      cost: {
        usd: result.total_cost_usd ?? null,
        turns: result.num_turns ?? null,
        durationMs: result.duration_ms ?? null,
      },
    };
  } finally {
    rmSync(home, { recursive: true, force: true });
    rmSync(cwd, { recursive: true, force: true });
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({
    options: {
      engine: { type: 'string' },
      run: { type: 'string', default: '1' },
      label: { type: 'string', default: 'pilot' },
      'dry-run': { type: 'boolean', default: false },
      out: { type: 'string' },
      validate: { type: 'string' },
    },
  });

  if (values.validate) {
    let judge: JudgeFile;
    try {
      judge = validateJudgeFile(values.validate);
    } catch (error) {
      console.error(`${values.validate}: ${(error as Error).message}`);
      process.exit(1);
    }
    console.log(
      `${values.validate}: valid. ${judge.flags.filter((flag) => flag.passed).length} of ${judge.flags.length} flags passed` +
        (judge.reviewed
          ? `, reviewed by ${judge.reviewed.by}`
          : ', not reviewed yet'),
    );
    process.exit(0);
  }

  const engine = values.engine;
  if (!engine) {
    console.error(
      'Usage: node scripts/judge.ts --engine <engine> --run <n> [--label pilot] [--dry-run [--out <dir>]]\n' +
        '       node scripts/judge.ts --validate <judge-task-1.json>',
    );
    process.exit(2);
  }
  const label = values.label ?? 'pilot';
  const records = join(ROOT, 'runs', label, engine, `run-${values.run}`);
  const input = judgeInput(engine, records);
  const name = `[${engine} run ${values.run}] judge`;

  if (values['dry-run']) {
    const out =
      values.out ??
      mkdtempSync(
        join(tmpdir(), `bench-judge-${label.replaceAll('/', '-')}-${engine}-`),
      );
    mkdirSync(out, { recursive: true });
    writeFileSync(join(out, `judge-task-${TASK}.prompt.md`), input.prompt);
    writeFileSync(
      join(out, `judge-task-${TASK}.system.md`),
      `${input.system}\n`,
    );
    writeFileSync(
      join(out, `judge-task-${TASK}.schema.json`),
      `${JSON.stringify(input.schema, null, 2)}\n`,
    );
    console.log(
      `${name}: dry run, no model called. Input ${input.prompt.length} chars, hash ${input.inputHash.slice(0, 12)}, written to ${out}`,
    );
    process.exit(0);
  }

  console.log(`${name}: asking the model`);
  const { flags, cost } = await callModel(input);
  const judge: JudgeFile = {
    task: TASK,
    engine,
    run: Number(values.run),
    label,
    model: MODEL,
    claudeCode: execFileSync('claude', ['--version'], {
      encoding: 'utf8',
    }).trim(),
    benchmarkCommit: execFileSync('git', ['rev-parse', 'HEAD'], {
      cwd: ROOT,
      encoding: 'utf8',
    }).trim(),
    inputHash: input.inputHash,
    flags,
    cost,
    reviewed: null,
  };
  writeFileSync(join(records, `judge-task-${TASK}.prompt.md`), input.prompt);
  writeFileSync(
    join(records, `judge-task-${TASK}.json`),
    `${JSON.stringify(judge, null, 2)}\n`,
  );
  console.log(
    `${name}: ${flags.filter((flag) => flag.passed).length} of ${flags.length} flags passed; review judge-task-${TASK}.json`,
  );
}
