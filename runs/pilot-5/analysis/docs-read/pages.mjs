#!/usr/bin/env node
/**
 * How much of Tasty's docs pages an agent read, per transcript.
 *
 * `measure.ts` counts the whole output of every call that names a docs path
 * or runs `harnesspm help` (`docsReadChars`). A command that also prints
 * SPEC.md or source files counts those too. This counts only the lines of
 * those same outputs that appear verbatim in a docs page, and names the page.
 * Grep and line-number prefixes are stripped first; lines under 4 characters
 * (blank lines, code fences) are skipped.
 *
 * Usage:
 *   node pages.mjs <docs folder> <task-N.jsonl>...
 *
 * The docs folder is the `docs/` of the Tasty version the run used, such as
 * the one `npm pack @tenphi/tasty@3.23.1` holds. harnesspm rewrites links
 * that leave that folder when it copies the docs, 1 to 3 lines per page, so a
 * read of such a line is missed.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const [docs, ...transcripts] = process.argv.slice(2);
if (!docs || transcripts.length === 0) {
  console.error('Usage: node pages.mjs <docs folder> <task-N.jsonl>...');
  process.exit(2);
}

// The same tests as `readsDocs()` in scripts/measure.ts.
const DOCS_PATH =
  /(?:^|[\s'"=(])(?:\.\/)?(?:docs|\.harnesspm\/docs|node_modules\/[\w.@+/-]*?\/docs|\.claude\/skills)\//;
const HARNESS_HELP =
  /harnesspm(?:\/cli)?(?:@[\w.-]+)?\s+(?:-C\s+\S+\s+)?help\b/;
const SAVED_OUTPUT = /Full output saved to: (\S+)/;
/** `cat -n` / Read (`  12\t`), `grep -n` (`12:`), `grep -n` over files. */
const PREFIX = /^(?:\s*\d+\t|(?:[\w./-]+\.md[:-])?\d+[:-])/;

/** Each line of a page, to the first page that has it. */
const pageOf = new Map();
for (const page of readdirSync(docs).sort()) {
  if (!/\.(md|txt)$/.test(page)) continue;
  for (const line of readFileSync(join(docs, page), 'utf8').split('\n')) {
    const text = line.trim();
    if (text.length >= 4 && !pageOf.has(text)) pageOf.set(text, page);
  }
}

const resultText = (block) =>
  typeof block.content === 'string'
    ? block.content
    : (block.content ?? []).map((part) => part.text ?? '').join('');

for (const file of transcripts) {
  const events = readFileSync(file, 'utf8')
    .split('\n')
    .filter(Boolean)
    .flatMap((line) => {
      try {
        return [JSON.parse(line)];
      } catch {
        return [];
      }
    });
  const cwd = events.find((e) => e.type === 'system' && e.subtype === 'init')
    ?.cwd;
  const inProject = (text) => (cwd ? text.split(`${cwd}/`).join('') : text);
  const uses = new Map();
  const saved = new Set();
  const byPage = new Map();
  let total = 0;
  for (const event of events) {
    const content = event.message?.content;
    if (!Array.isArray(content)) continue;
    for (const block of content) {
      if (event.type === 'assistant' && block.type === 'tool_use')
        uses.set(block.id, { name: block.name, input: block.input ?? {} });
      if (event.type !== 'user' || block.type !== 'tool_result') continue;
      const use = uses.get(block.tool_use_id);
      if (!use) continue;
      const command = inProject(String(use.input.command ?? ''));
      const path = inProject(
        String(use.input.file_path ?? use.input.path ?? use.input.pattern ?? ''),
      );
      const readsDocs =
        use.name === 'Bash'
          ? DOCS_PATH.test(command) ||
            HARNESS_HELP.test(command) ||
            [...saved].some((p) => command.includes(p))
          : ['Read', 'Grep', 'Glob'].includes(use.name) &&
            (saved.has(path) || DOCS_PATH.test(` ${path}/`));
      if (!readsDocs) continue;
      const text = resultText(block);
      const savedPath = SAVED_OUTPUT.exec(text)?.[1];
      if (savedPath) saved.add(savedPath);
      for (const line of text.split('\n')) {
        const body = line.replace(PREFIX, '').trim();
        const page = body.length >= 4 && pageOf.get(body);
        if (!page) continue;
        total += body.length + 1;
        byPage.set(page, (byPage.get(page) ?? 0) + body.length + 1);
      }
    }
  }
  const pages = [...byPage]
    .sort((a, b) => b[1] - a[1])
    .map(([page, chars]) => `${page} ${chars}`)
    .join(', ');
  console.log(`${file}: ${total} chars of docs pages${pages ? ` (${pages})` : ''}`);
}
