/**
 * Runs the hidden checks against a built fixture.
 *
 *   node src/run.ts --dist <folder> --task 1|2 [--out <file.json>]
 *
 * Serves the folder over HTTP, opens it in headless Chromium and records
 * every check. Task 2 also runs Task 1's checks, reported apart as
 * regressions. Exits 0 whatever the result: the JSON is the result.
 */
import {
  createReadStream,
  existsSync,
  mkdirSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { dirname, extname, join, normalize, resolve } from 'node:path';
import { parseArgs } from 'node:util';

import { chromium } from 'playwright';

import { CssProbe } from './css-probe.ts';
import { setSampler } from './page.ts';
import { Recorder } from './record.ts';
import type { CheckResult } from './record.ts';
import { runTask1 } from './task1.ts';
import { runTask2 } from './task2.ts';

const { values } = parseArgs({
  options: {
    dist: { type: 'string' },
    task: { type: 'string', default: '1' },
    out: { type: 'string' },
    quiet: { type: 'boolean', default: false },
    /** Also record the CSS the walk uses, for the CSS metrics. */
    css: { type: 'string' },
  },
});

if (!values.dist || !['1', '2'].includes(values.task ?? '')) {
  console.error(
    'Usage: node src/run.ts --dist <folder> --task 1|2 [--out <file.json>]',
  );
  process.exit(2);
}

const root = resolve(values.dist);
if (!existsSync(join(root, 'index.html'))) {
  console.error(`No index.html in ${root}: build the fixture first.`);
  process.exit(2);
}

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
};

const server = createServer((request, response) => {
  const path = decodeURIComponent(
    new URL(request.url ?? '/', 'http://x').pathname,
  );
  let file = normalize(join(root, path));
  if (!file.startsWith(root)) {
    response.writeHead(403).end();
    return;
  }
  if (!existsSync(file) || statSync(file).isDirectory())
    file = join(root, 'index.html');
  response.writeHead(200, {
    'content-type': TYPES[extname(file)] ?? 'application/octet-stream',
  });
  createReadStream(file).pipe(response);
});
await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
const { port } = server.address() as AddressInfo;

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1280, height: 800 },
  colorScheme: 'light',
  reducedMotion: 'no-preference',
});
const page = await context.newPage();
const errors: string[] = [];
page.on('pageerror', (error) => errors.push(error.message));
page.on('console', (message) => {
  if (message.type() === 'error') errors.push(message.text());
});

const cdp = await context.newCDPSession(page);
await cdp.send('Animation.enable');

const recorder = new Recorder();
const regressions = new Recorder();
let probe: CssProbe | null = null;
const started = Date.now();
try {
  await page.goto(`http://127.0.0.1:${port}/`);
  await page.waitForSelector('[data-case="flip"] [data-part="field"]', {
    timeout: 10_000,
  });
  if (values.css) {
    probe = await CssProbe.start(cdp);
    const active = probe;
    setSampler((target) => active.sample(target));
  }
  if (values.task === '1') {
    await runTask1(page, cdp, recorder);
  } else {
    await runTask2(page, cdp, recorder);
    await runTask1(page, cdp, regressions);
  }
  if (probe && values.css) {
    setSampler(null);
    const dump = await probe.stop();
    mkdirSync(dirname(resolve(values.css)), { recursive: true });
    writeFileSync(values.css, `${JSON.stringify(dump)}\n`);
  }
} catch (error) {
  recorder.ok(
    'page.loads',
    false,
    'the gallery renders',
    String(error).slice(0, 300),
  );
} finally {
  recorder.ok(
    'page.no-errors',
    errors.length === 0,
    'no errors',
    errors.join(' | ').slice(0, 500) || 'none',
  );
  await browser.close();
  server.close();
}

const summary = recorder.summary();
const regressionSummary = regressions.summary();
const result = {
  task: Number(values.task),
  dist: root,
  durationMs: Date.now() - started,
  checks: {
    total: summary.total,
    passed: summary.passed,
    score: score(summary),
  },
  regressions:
    values.task === '2'
      ? {
          total: regressionSummary.total,
          passed: regressionSummary.passed,
          score: score(regressionSummary),
        }
      : undefined,
  results: recorder.results,
  regressionResults: values.task === '2' ? regressions.results : undefined,
};

if (values.out) {
  mkdirSync(dirname(resolve(values.out)), { recursive: true });
  writeFileSync(values.out, `${JSON.stringify(result, null, 2)}\n`);
}

printGroup(`Task ${values.task}`, summary);
if (values.task === '2') printGroup('Task 1 regressions', regressionSummary);

function score(s: { total: number; passed: number }): number {
  return s.total === 0 ? 0 : Math.round((s.passed / s.total) * 1000) / 10;
}

function printGroup(
  title: string,
  s: { total: number; passed: number; failed: CheckResult[] },
): void {
  console.log(`${title}: ${s.passed}/${s.total} passed (${score(s)}%)`);
  if (values.quiet) return;
  for (const failure of s.failed) {
    console.log(
      `  ✗ ${failure.id}\n      expected ${failure.expected}\n      actual   ${failure.actual}`,
    );
  }
}
