/**
 * The customization rubric: the six flags of METHODOLOGY.md, section
 * "4. Customization", read from the file itself so the judge and the report
 * never drift from the published rules.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export interface Flag {
  /** `parts`, `states`, … from the flag's bold name. */
  id: string;
  /** The bold name: `Parts`, `Overrides win cleanly`. */
  name: string;
  /** The flag's line as published, number included. */
  line: string;
}

export function readRubric(root: string): Flag[] {
  const text = readFileSync(join(root, 'METHODOLOGY.md'), 'utf8');
  const start = text.indexOf('### 4. Customization');
  if (start < 0)
    throw new Error('METHODOLOGY.md has no "### 4. Customization".');
  const end = text.indexOf('\n### ', start + 1);
  const section = text.slice(start, end < 0 ? undefined : end);
  const flags = section
    .split('\n')
    .flatMap((line) => {
      const match = /^\d+\. \*\*(.+?):\*\* /.exec(line);
      return match ? [{ name: match[1], line }] : [];
    })
    .map(({ name, line }) => ({
      id: name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, ''),
      name,
      line,
    }));
  if (flags.length !== 6)
    throw new Error(
      `Expected six flags in METHODOLOGY.md, found ${flags.length}.`,
    );
  return flags;
}
