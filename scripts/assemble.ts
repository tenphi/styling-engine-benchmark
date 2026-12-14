/**
 * Assembles an engine's fixture into a standalone project:
 *
 *   node scripts/assemble.ts <engine> <out> [--update-lock] [--no-install] [--no-git]
 *
 * Layers, later ones winning: `fixtures/base`, `fixtures/shared`,
 * `fixtures/<engine>`. Then the spec, the token list and the engine's token
 * file, its docs from `.cache/docs/<engine>` (`node scripts/fetch-docs.ts`),
 * `AGENTS.md` (shared part, then the engine's), and `CLAUDE.md`.
 *
 * Installs with the engine's lockfile. `--update-lock` installs without it
 * and copies the new lockfile back into `fixtures/<engine>/`.
 * Ends with a git commit of the untouched project, so a run's diff is the
 * agent's work.
 */
import { execFileSync } from 'node:child_process';
import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

export interface FixtureConfig {
  engine: string;
  tokens: string;
  docs: string;
  tsconfigInclude?: string[];
  /** Folders inside the installed project to copy, after install. */
  copy?: { from: string; to: string }[];
}

const SKIP = new Set([
  'node_modules',
  'dist',
  'screenshots',
  'styled-system',
  'AGENTS.md',
  'fixture.json',
]);

function layer(from: string, to: string, skip = SKIP): void {
  for (const entry of readdirSync(from, { withFileTypes: true })) {
    if (skip.has(entry.name)) continue;
    const source = join(from, entry.name);
    const target = join(to, entry.name);
    if (entry.isDirectory()) {
      mkdirSync(target, { recursive: true });
      layer(source, target, skip);
    } else {
      copyFileSync(source, target);
    }
  }
}

function run(command: string, args: string[], cwd: string): void {
  execFileSync(command, args, { cwd, stdio: 'inherit' });
}

export function assemble(
  engine: string,
  out: string,
  options: { updateLock?: boolean; install?: boolean; git?: boolean } = {},
): FixtureConfig {
  const fixture = join(ROOT, 'fixtures', engine);
  const config = JSON.parse(
    readFileSync(join(fixture, 'fixture.json'), 'utf8'),
  ) as FixtureConfig;
  const docs = join(ROOT, '.cache', 'docs', engine);
  if (!existsSync(docs)) {
    throw new Error(
      `No docs for ${engine}: run node scripts/fetch-docs.ts ${engine}`,
    );
  }

  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  layer(
    join(ROOT, 'fixtures', 'base'),
    out,
    new Set([...SKIP, 'pnpm-lock.yaml']),
  );
  layer(join(ROOT, 'fixtures', 'shared'), out);
  layer(
    fixture,
    out,
    options.updateLock ? new Set([...SKIP, 'pnpm-lock.yaml']) : SKIP,
  );

  copyFileSync(join(ROOT, 'spec', 'SPEC.md'), join(out, 'SPEC.md'));
  copyFileSync(
    join(ROOT, 'tokens', 'generated', 'TOKENS.md'),
    join(out, 'TOKENS.md'),
  );
  const tokenSource = readdirSync(
    join(ROOT, 'tokens', 'generated', 'engines'),
  ).find((file) => file.startsWith(`${engine}.`));
  if (!tokenSource)
    throw new Error(`No token file for ${engine}: run pnpm tokens`);
  mkdirSync(dirname(join(out, config.tokens)), { recursive: true });
  copyFileSync(
    join(ROOT, 'tokens', 'generated', 'engines', tokenSource),
    join(out, config.tokens),
  );
  cpSync(docs, join(out, config.docs), { recursive: true });

  const shared = readFileSync(
    join(ROOT, 'fixtures', 'shared', 'AGENTS.md'),
    'utf8',
  );
  const own = readFileSync(join(fixture, 'AGENTS.md'), 'utf8');
  writeFileSync(
    join(out, 'AGENTS.md'),
    `${shared.replaceAll('{{ENGINE}}', config.engine)}\n${own}`,
  );
  writeFileSync(join(out, 'CLAUDE.md'), '@AGENTS.md\n');

  if (config.tsconfigInclude) {
    const path = join(out, 'tsconfig.json');
    const tsconfig = JSON.parse(readFileSync(path, 'utf8')) as {
      include: string[];
    };
    tsconfig.include = [...tsconfig.include, ...config.tsconfigInclude];
    writeFileSync(path, `${JSON.stringify(tsconfig, null, 2)}\n`);
  }

  if (options.install !== false) {
    run(
      'pnpm',
      [
        'install',
        ...(options.updateLock ? [] : ['--frozen-lockfile']),
        '--prefer-offline',
      ],
      out,
    );
    if (options.updateLock)
      copyFileSync(
        join(out, 'pnpm-lock.yaml'),
        join(fixture, 'pnpm-lock.yaml'),
      );
    for (const { from, to } of config.copy ?? []) {
      cpSync(join(out, from), join(out, to), {
        recursive: true,
        dereference: true,
      });
    }
    // The fixture starts Prettier-clean, so `pnpm format` changes only what
    // the agent wrote.
    if (config.tsconfigInclude)
      run('pnpm', ['exec', 'prettier', '--write', 'tsconfig.json'], out);
  }

  if (options.git !== false) {
    run('git', ['init', '-q', '-b', 'main'], out);
    run('git', ['add', '-A'], out);
    run(
      'git',
      [
        '-c',
        'user.name=bench',
        '-c',
        'user.email=bench@localhost',
        'commit',
        '-q',
        '--no-gpg-sign',
        '-m',
        'fixture',
      ],
      out,
    );
  }
  return config;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      'update-lock': { type: 'boolean', default: false },
      'no-install': { type: 'boolean', default: false },
      'no-git': { type: 'boolean', default: false },
    },
  });
  const [engine, out] = positionals;
  if (!engine || !out) {
    console.error(
      'Usage: node scripts/assemble.ts <engine> <out> [--update-lock] [--no-install] [--no-git]',
    );
    process.exit(2);
  }
  assemble(engine, resolve(out), {
    updateLock: values['update-lock'],
    install: !values['no-install'],
    git: !values['no-git'],
  });
  console.log(`Assembled ${engine} into ${resolve(out)}`);
}
