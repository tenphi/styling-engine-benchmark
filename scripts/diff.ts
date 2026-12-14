/**
 * A task's diff as `scripts/measure.ts` saves it: `task-<n>.diff`, a git diff
 * with whole files as context. Each file's text before and after the task can
 * be read back from it, so the published diff alone is enough to judge a run.
 */

export interface DiffLine {
  type: ' ' | '+' | '-';
  text: string;
}

export interface DiffFile {
  path: string;
  status: 'A' | 'M' | 'D';
  lines: DiffLine[];
  before: string;
  after: string;
}

/** Enough context lines for git to put each whole file into the diff. */
export const WHOLE_FILE_CONTEXT = '--unified=1000000';

export const nonWhitespace = (text: string) => text.replace(/\s/g, '').length;

const stripPrefix = (path: string) => path.replace(/^[ab]\//, '');

/** Reads a diff written with `WHOLE_FILE_CONTEXT`. */
export function parseDiff(text: string): DiffFile[] {
  const files: DiffFile[] = [];
  let file: DiffFile | null = null;
  let oldPath = '';
  let inHunk = false;
  const finish = () => {
    if (!file) return;
    const pick = (keep: ' ' | '+' | '-') =>
      file!.lines
        .filter((line) => line.type === ' ' || line.type === keep)
        .map((line) => `${line.text}\n`)
        .join('');
    file.before = file.status === 'A' ? '' : pick('-');
    file.after = file.status === 'D' ? '' : pick('+');
    files.push(file);
  };
  for (const line of text.split('\n')) {
    if (line.startsWith('diff --git ')) {
      finish();
      const paths = line.slice('diff --git '.length).split(' ');
      file = {
        path: stripPrefix(paths[paths.length - 1]),
        status: 'M',
        lines: [],
        before: '',
        after: '',
      };
      oldPath = stripPrefix(paths[0]);
      inHunk = false;
      continue;
    }
    if (!file) continue;
    if (!inHunk) {
      if (line.startsWith('new file mode')) file.status = 'A';
      else if (line.startsWith('deleted file mode')) file.status = 'D';
      else if (line.startsWith('--- ') && line !== '--- /dev/null')
        oldPath = stripPrefix(line.slice(4));
      else if (line.startsWith('+++ ')) {
        file.path =
          line === '+++ /dev/null' ? oldPath : stripPrefix(line.slice(4));
      } else if (line.startsWith('@@')) inHunk = true;
      continue;
    }
    if (line.startsWith('@@')) continue;
    if (line.startsWith('\\')) continue; // "\ No newline at end of file"
    const type = line[0];
    if (type === ' ' || type === '+' || type === '-')
      file.lines.push({ type, text: line.slice(1) });
  }
  finish();
  return files.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
}

/** One file's change as a readable diff, with `context` lines around each edit. */
export function compactDiff(file: DiffFile, context = 3): string {
  const header = [
    `--- ${file.status === 'A' ? '/dev/null' : `a/${file.path}`}`,
    `+++ ${file.status === 'D' ? '/dev/null' : `b/${file.path}`}`,
  ];
  const keep = new Array<boolean>(file.lines.length).fill(false);
  file.lines.forEach((line, index) => {
    if (line.type === ' ') return;
    const from = Math.max(0, index - context);
    const to = Math.min(file.lines.length - 1, index + context);
    for (let i = from; i <= to; i++) keep[i] = true;
  });
  const out = [...header];
  let oldLine = 1;
  let newLine = 1;
  let index = 0;
  while (index < file.lines.length) {
    if (!keep[index]) {
      if (file.lines[index].type !== '+') oldLine++;
      if (file.lines[index].type !== '-') newLine++;
      index++;
      continue;
    }
    const hunk: string[] = [];
    const oldStart = oldLine;
    const newStart = newLine;
    let oldCount = 0;
    let newCount = 0;
    while (index < file.lines.length && keep[index]) {
      const line = file.lines[index];
      hunk.push(`${line.type}${line.text}`);
      if (line.type !== '+') {
        oldLine++;
        oldCount++;
      }
      if (line.type !== '-') {
        newLine++;
        newCount++;
      }
      index++;
    }
    const range = (start: number, count: number) =>
      count === 0 ? `${start - 1},0` : `${start},${count}`;
    out.push(
      `@@ -${range(oldStart, oldCount)} +${range(newStart, newCount)} @@`,
      ...hunk,
    );
  }
  return out.join('\n');
}
