/**
 * Runs the agent on one engine's fixture: Task 1, then Task 2 in a new
 * session on the same project.
 *
 *   node scripts/run-agent.ts --engine <engine> --run <n> [--tasks 1,2]
 *     [--label pilot] [--model <name>] [--timeout 60] [--projects /tmp/bench]
 *
 * - The project is assembled in `<projects>/<label>-<engine>-<n>/project`
 *   (`<label>-<model>-<engine>-<n>` with `--model`), outside this repository,
 *   so the agent sees neither the checks nor any instructions above its
 *   folder.
 * - The agent gets a fresh home and Claude Code config folder: no user
 *   instructions, memory, settings or plugins.
 * - Claude Code runs headless with Opus 5.5, or the model `--model` names (a
 *   Claude Code model name or alias, such as `sonnet`), permissions bypassed
 *   and the web tools off. Its stream-json transcript is saved for each task,
 *   and each task records the model the transcript names.
 * - After each task the project is committed (`task-1`, `task-2`), so the
 *   diffs are exact. `scripts/measure.ts` measures them.
 *
 * Records go to `runs/<label>/<engine>/run-<n>/` in this repository, or to
 * `runs/<label>/<model>/<engine>/run-<n>/` with `--model`: then
 * `measure.ts`, `judge.ts` and `report.ts` take `--label <label>/<model>`.
 */
import { spawn } from 'node:child_process';
import { execFileSync } from 'node:child_process';
import {
  chmodSync,
  copyFileSync,
  createWriteStream,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  readlinkSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

import { assemble } from './assemble.ts';
import { claudeEnv, MODEL } from './claude-env.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const { values } = parseArgs({
  options: {
    engine: { type: 'string' },
    run: { type: 'string', default: '1' },
    tasks: { type: 'string', default: '1,2' },
    label: { type: 'string', default: 'pilot' },
    model: { type: 'string' },
    timeout: { type: 'string', default: '60' },
    projects: { type: 'string', default: '/tmp/bench' },
  },
});

const engine = values.engine;
if (!engine) {
  console.error(
    'Usage: node scripts/run-agent.ts --engine <engine> --run <n> [--tasks 1,2]',
  );
  process.exit(2);
}
const tasks = (values.tasks ?? '1,2').split(',').map(Number);
const model = values.model ?? MODEL;
// With `--model`, each model's runs of a label get their own folder.
const group = values.model
  ? `${values.label ?? 'pilot'}/${values.model}`
  : (values.label ?? 'pilot');
const name = `${group.replaceAll('/', '-')}-${engine}-${values.run}`;
const base = join(values.projects ?? '/tmp/bench', name);
const project = join(base, 'project');
const home = join(base, 'home');
const records = join(ROOT, 'runs', group, engine, `run-${values.run}`);
mkdirSync(records, { recursive: true });

function git(...args: string[]): string {
  return execFileSync(
    'git',
    ['-c', 'user.name=bench', '-c', 'user.email=bench@localhost', ...args],
    {
      cwd: project,
      encoding: 'utf8',
    },
  ).trim();
}

/**
 * Kills what the agent left running in the project, such as a dev server,
 * so it can't hold a port or keep writing files after the task ends.
 */
function killLeftovers(): number {
  let killed = 0;
  for (const entry of readdirSync('/proc')) {
    const pid = Number(entry);
    if (!Number.isInteger(pid) || pid === process.pid) continue;
    try {
      const cwd = readlinkSync(`/proc/${pid}/cwd`);
      if (cwd === project || cwd.startsWith(`${project}/`)) {
        process.kill(pid, 'SIGKILL');
        killed++;
      }
    } catch {
      // Gone already, or not ours to read.
    }
  }
  return killed;
}

interface TaskRecord {
  task: number;
  startedAt: string;
  durationMs: number;
  exitCode: number | null;
  timedOut: boolean;
  /** Processes the agent left running in the project, killed after it. */
  leftovers: number;
  /** The model the transcript's init event names: what served the task. */
  model: string | null;
  commit: string;
}

/**
 * harnesspm's telemetry file in a harnesspm project (Tasty): every hook run,
 * tool run, `help` call, docs read and skill load. The stream-json transcript
 * holds none of a PostToolUse hook's feedback, so this is how it is counted.
 */
const EVENTS = '.harnesspm/events.jsonl';

function eventLines(): string[] {
  const file = join(project, EVENTS);
  return existsSync(file)
    ? readFileSync(file, 'utf8').split('\n').filter(Boolean)
    : [];
}

/** The model a stream-json transcript's init event names, if any. */
function servedModel(file: string): string | null {
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (!line.includes('"init"')) continue;
    try {
      const event = JSON.parse(line) as {
        type?: string;
        subtype?: string;
        model?: string;
      };
      if (event.type === 'system' && event.subtype === 'init')
        return event.model ?? null;
    } catch {
      // Not a whole JSON line.
    }
  }
  return null;
}

// Each run gets its own sandbox (see METHODOLOGY.md → Changes): a mount and
// PID namespace where only this run's folder is visible under /home, /root,
// /tmp and /run, and Bash commands that run with no network and no
// capabilities. Claude Code itself keeps the network to reach the API.
const sandbox = join(base, 'sandbox');
const netns = join(sandbox, 'netns');

function sandboxUp(): void {
  mkdirSync(sandbox, { recursive: true });
  copyFileSync(
    join(ROOT, 'scripts', 'sandbox', 'no-network.sh'),
    join(sandbox, 'no-network.sh'),
  );
  chmodSync(join(sandbox, 'no-network.sh'), 0o755);
  const ca = process.env.NODE_EXTRA_CA_CERTS;
  if (ca && existsSync(ca)) copyFileSync(ca, join(sandbox, 'ca.crt'));
  execFileSync('sh', [
    join(ROOT, 'scripts', 'sandbox', 'netns.sh'),
    'up',
    netns,
  ]);
}

function sandboxDown(): void {
  execFileSync('sh', [
    join(ROOT, 'scripts', 'sandbox', 'netns.sh'),
    'down',
    netns,
  ]);
}

function sandboxEnv(): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = {
    ...claudeEnv(home),
    CLAUDE_CODE_SHELL_PREFIX: join(sandbox, 'no-network.sh'),
    BENCH_NETNS: netns,
  };
  if (existsSync(join(sandbox, 'ca.crt'))) {
    for (const key of [
      'NODE_EXTRA_CA_CERTS',
      'SSL_CERT_FILE',
      'REQUESTS_CA_BUNDLE',
      'GIT_SSL_CAINFO',
      'CURL_CA_BUNDLE',
    ])
      env[key] = join(sandbox, 'ca.crt');
  }
  return env;
}

async function runTask(task: number): Promise<TaskRecord> {
  const eventsBefore = eventLines().length;
  const template = readFileSync(join(ROOT, 'spec', `TASK-${task}.md`), 'utf8');
  const engineName = (
    JSON.parse(
      readFileSync(join(ROOT, 'fixtures', engine!, 'fixture.json'), 'utf8'),
    ) as {
      engine: string;
    }
  ).engine;
  const prompt = template.replaceAll('{{ENGINE}}', engineName);
  writeFileSync(join(records, `task-${task}.prompt.md`), prompt);

  const transcript = createWriteStream(join(records, `task-${task}.jsonl`));
  const stderr = createWriteStream(join(records, `task-${task}.stderr.log`));
  const startedAt = new Date();
  const child = spawn(
    'unshare',
    [
      '--mount',
      '--propagation',
      'private',
      '--pid',
      '--fork',
      '--mount-proc',
      '--',
      'sh',
      join(ROOT, 'scripts', 'sandbox', 'enter.sh'),
      base,
      'claude',
      '-p',
      prompt,
      '--model',
      model,
      '--output-format',
      'stream-json',
      '--verbose',
      '--permission-mode',
      'bypassPermissions',
      '--disallowedTools',
      'WebFetch',
      'WebSearch',
    ],
    { cwd: project, env: sandboxEnv(), stdio: ['ignore', 'pipe', 'pipe'] },
  );
  child.stdout.pipe(transcript);
  child.stderr.pipe(stderr);

  let timedOut = false;
  const limit = Number(values.timeout) * 60_000;
  const timer = setTimeout(() => {
    timedOut = true;
    child.kill('SIGTERM');
    setTimeout(() => child.kill('SIGKILL'), 10_000).unref();
  }, limit);
  const exitCode = await new Promise<number | null>((resolve) =>
    child.on('close', resolve),
  );
  clearTimeout(timer);
  const leftovers = killLeftovers();
  const events = eventLines().slice(eventsBefore);
  if (events.length)
    writeFileSync(
      join(records, `task-${task}.harnesspm.jsonl`),
      `${events.join('\n')}\n`,
    );

  const served = servedModel(join(records, `task-${task}.jsonl`));

  git('add', '-A');
  git('commit', '-q', '--no-gpg-sign', '--allow-empty', '-m', `task-${task}`);
  git('tag', '-f', `task-${task}`);
  return {
    task,
    startedAt: startedAt.toISOString(),
    durationMs: Date.now() - startedAt.getTime(),
    exitCode,
    timedOut,
    leftovers,
    model: served,
    commit: git('rev-parse', 'HEAD'),
  };
}

const meta = {
  engine,
  run: Number(values.run),
  label: values.label,
  model,
  claudeCode: execFileSync('claude', ['--version'], {
    encoding: 'utf8',
  }).trim(),
  benchmarkCommit: execFileSync('git', ['rev-parse', 'HEAD'], {
    cwd: ROOT,
    encoding: 'utf8',
  }).trim(),
  // Records of other runs under `runs/` don't change what an agent gets.
  benchmarkDirty:
    execFileSync('git', ['status', '--porcelain', '--', '.', ':!runs'], {
      cwd: ROOT,
      encoding: 'utf8',
    }).trim() !== '',
  project,
  tasks: [] as TaskRecord[],
};

if (tasks.includes(1)) {
  assemble(engine, project);
  mkdirSync(join(home, '.claude'), { recursive: true });
  git('tag', '-f', 'fixture');
} else {
  meta.tasks = (
    JSON.parse(readFileSync(join(records, 'meta.json'), 'utf8')) as typeof meta
  ).tasks.filter((record) => !tasks.includes(record.task));
}

sandboxUp();
for (const task of tasks) {
  console.log(`[${name}] task ${task}: running`);
  const record = await runTask(task);
  meta.tasks.push(record);
  writeFileSync(
    join(records, 'meta.json'),
    `${JSON.stringify(meta, null, 2)}\n`,
  );
  console.log(
    `[${name}] task ${task}: exit ${record.exitCode}${record.timedOut ? ' (timed out)' : ''}, ${Math.round(record.durationMs / 60000)} min`,
  );
}
sandboxDown();
writeFileSync(join(records, 'meta.json'), `${JSON.stringify(meta, null, 2)}\n`);
