/**
 * Downloads each engine's official documentation into `.cache/docs/<engine>/`,
 * the folder that `scripts/assemble.ts` copies into a fixture's `docs/`.
 *
 *   node scripts/fetch-docs.ts [tailwind|panda|stylex ...]
 *
 * - Panda: `llms-full.txt`, its documentation for LLMs.
 * - StyleX: its two guides for agents (installation and authoring), from
 *   the LLM resources page, and `llms-full.txt`.
 * - Tailwind CSS: it publishes no LLM docs, so every page under
 *   tailwindcss.com/docs is converted to Markdown.
 *
 * The docs are third-party content: they stay out of git. `manifest.json`
 * records the source, the date and a hash of each file.
 */
import { createHash } from 'node:crypto';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { parseHTML } from 'linkedom';
import TurndownService from 'turndown';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = join(ROOT, '.cache', 'docs');

interface Entry {
  file: string;
  source: string;
  sha256: string;
  bytes: number;
}

async function get(url: string): Promise<string> {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(30_000),
      });
      if (!response.ok) throw new Error(`${response.status} ${url}`);
      return await response.text();
    } catch (error) {
      if (attempt >= 4) throw error;
      await new Promise((resolve) => setTimeout(resolve, 1000 * 2 ** attempt));
    }
  }
}

function write(
  dir: string,
  entries: Entry[],
  file: string,
  source: string,
  text: string,
) {
  const path = join(dir, file);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
  entries.push({
    file,
    source,
    sha256: createHash('sha256').update(text).digest('hex'),
    bytes: Buffer.byteLength(text),
  });
}

function turndown(): TurndownService {
  const service = new TurndownService({
    headingStyle: 'atx',
    codeBlockStyle: 'fenced',
    bulletListMarker: '-',
  });
  // Highlighted code: keep the text, fence it with its language. Shiki puts
  // each line in a `span.line`, with no newline between them.
  service.addRule('pre', {
    filter: 'pre',
    replacement: (_content, node) => {
      const element = node as unknown as HTMLElement;
      const language =
        /language-([\w-]+)/.exec(
          element.querySelector('code')?.className ?? '',
        )?.[1] ?? '';
      const lines = Array.from(element.querySelectorAll('.line'));
      const code = (
        lines.length > 0
          ? lines.map((line) => line.textContent ?? '').join('\n')
          : (element.textContent ?? '')
      ).replace(/\n$/, '');
      return `\n\n\`\`\`${language}\n${code}\n\`\`\`\n\n`;
    },
  });
  // Tables, such as each utility's class reference, as Markdown tables.
  service.addRule('table', {
    filter: 'table',
    replacement: (_content, node) => {
      const table = node as unknown as HTMLElement;
      const cell = (element: Element) =>
        (element.textContent ?? '')
          .replace(/\s+/g, ' ')
          .trim()
          .replace(/\|/g, '\\|');
      const rows = Array.from(table.querySelectorAll('tr')).map((row) =>
        Array.from(row.querySelectorAll('th, td')).map((element) =>
          `\`${cell(element)}\``.replace(/^``$/, ''),
        ),
      );
      if (rows.length === 0) return '';
      const width = Math.max(...rows.map((row) => row.length));
      const line = (row: string[]) =>
        `| ${Array.from({ length: width }, (_, index) => row[index] ?? '').join(' | ')} |`;
      const head = rows[0].map((text) => text.replace(/^`|`$/g, ''));
      return `\n\n${[line(head), line(head.map(() => '---')), ...rows.slice(1).map(line)].join('\n')}\n\n`;
    },
  });
  service.remove(['script', 'style', 'svg', 'button']);
  return service;
}

const ENGINES: Record<
  string,
  (dir: string, entries: Entry[]) => Promise<void>
> = {
  async panda(dir, entries) {
    const url = 'https://panda-css.com/llms-full.txt';
    write(dir, entries, 'llms-full.txt', url, await get(url));
  },

  async stylex(dir, entries) {
    const full = 'https://stylexjs.com/llms-full.txt';
    write(dir, entries, 'llms-full.txt', full, await get(full));
    // The LLM resources page shows each guide in a <figure>, captioned with
    // its file name.
    const page = 'https://stylexjs.com/docs/llm-resources';
    const { document } = parseHTML(await get(page));
    for (const figure of document.querySelectorAll('figure')) {
      const name =
        figure.querySelector('figcaption')?.textContent?.trim() ?? '';
      if (!/^stylex-[a-z-]+\.md$/.test(name)) continue;
      const text = figure.querySelector('pre')?.textContent ?? '';
      if (!text.trim()) throw new Error(`Empty StyleX guide: ${name}`);
      write(dir, entries, name, page, `${text.trim()}\n`);
    }
    if (entries.length < 3)
      throw new Error('StyleX guides not found on the LLM resources page');
  },

  async tailwind(dir, entries) {
    const base = 'https://tailwindcss.com';
    const index = parseHTML(await get(`${base}/docs/installation`)).document;
    const pages = [
      ...new Set(
        [...index.querySelectorAll('a[href^="/docs/"]')]
          .map((a) => a.getAttribute('href') ?? '')
          .filter((href) => /^\/docs\/[a-z0-9-]+$/.test(href)),
      ),
    ];
    const service = turndown();
    const lines: string[] = [];
    let done = 0;
    const queue = [...pages];
    await Promise.all(
      Array.from({ length: 6 }, async () => {
        for (let href = queue.shift(); href; href = queue.shift()) {
          const url = `${base}${href}`;
          const { document } = parseHTML(await get(url));
          const section = document
            .querySelector('[data-section]')
            ?.textContent?.trim();
          const title =
            document.querySelector('h1[data-title]')?.textContent?.trim() ??
            href;
          const description = document
            .querySelector('[data-description]')
            ?.textContent?.trim();
          const content = [...document.querySelectorAll('[data-content]')]
            .map((element) => service.turndown(element.outerHTML))
            .join('\n\n');
          const name = `${href.slice('/docs/'.length)}.md`;
          const markdown = [
            `# ${title}`,
            section ? `Section: ${section}` : '',
            description ?? '',
            `Source: ${url}`,
            content,
          ]
            .filter(Boolean)
            .join('\n\n');
          write(dir, entries, name, url, `${markdown.trim()}\n`);
          lines.push(
            `- [${title}](./${name})${description ? `: ${description}` : ''}`,
          );
          done++;
          if (done % 25 === 0)
            console.log(`  tailwind: ${done}/${pages.length}`);
        }
      }),
    );
    lines.sort();
    write(
      dir,
      entries,
      'index.md',
      `${base}/docs`,
      `# Tailwind CSS documentation\n\nEvery page of tailwindcss.com/docs, as Markdown.\n\n${lines.join('\n')}\n`,
    );
  },
};

const wanted = process.argv.slice(2);
for (const engine of wanted.length ? wanted : Object.keys(ENGINES)) {
  const fetchEngine = ENGINES[engine];
  if (!fetchEngine) throw new Error(`Unknown engine: ${engine}`);
  const dir = join(CACHE, engine);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const entries: Entry[] = [];
  console.log(`${engine}: fetching`);
  await fetchEngine(dir, entries);
  entries.sort((a, b) => a.file.localeCompare(b.file));
  writeFileSync(
    join(CACHE, `${engine}.manifest.json`),
    `${JSON.stringify({ engine, fetchedAt: new Date().toISOString(), files: entries }, null, 2)}\n`,
  );
  const bytes = entries.reduce((sum, entry) => sum + entry.bytes, 0);
  console.log(
    `${engine}: ${entries.length} files, ${Math.round(bytes / 1024)} KB`,
  );
}
