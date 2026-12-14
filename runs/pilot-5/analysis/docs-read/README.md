# Tasty: docs read before and after the docs release (3.23.1)

Tasty 3.23.1 changes only the docs ([tenphi/tasty#521](https://github.com/tenphi/tasty/pull/521)):

- `tasty-static.md` covers writing static styles, and its setup moved to `tasty-static-setup.md`.
- `llms.txt` says to read the long reference pages by section.
- Each topic has one home.

The question is whether agents read less of the docs.

## What this counts

`measure.ts` counts the whole output of every call that names a docs path or runs `harnesspm help` (`docsReadChars`). An agent often prints `SPEC.md`, `TOKENS.md` and the component in the same command, and all of that is counted too. In pilot-5, the runtime agent's run 2 Task 2 has 59,534 characters by that count, but only 28,921 of them came from docs pages.

`pages.mjs` reads the same calls, and counts only the lines of their output that appear verbatim in a docs page. It also names the page. It strips grep and line-number prefixes first, and skips lines under 4 characters, such as blank lines and code fences. A generic line, such as an import, is credited to the first page that has it. That adds under 1,000 characters per task, spread over pages the agent never opened (`adoption.md`, `injector.md`).

Run it with the docs of the Tasty version the run used:

```bash
mkdir -p .cache/tasty-3.23.1
(cd .cache/tasty-3.23.1 && npm pack @tenphi/tasty@3.23.1 && tar xzf tenphi-tasty-3.23.1.tgz)
node runs/pilot-5/analysis/docs-read/pages.mjs .cache/tasty-3.23.1/package/docs runs/pilot-5/tasty/run-1/task-1.jsonl
```

harnesspm rewrites links that leave the docs folder when it copies the docs, 1 to 3 lines per page. A read of such a line is missed.

## Before and after

- **Before:** pilots 2, 3 and 4, one run per stand each, on Tasty 3.21.0, 3.22.0 and 3.23.0. Their docs have the same pages for these tasks, and each of those zero-runtime agents read all of the old `tasty-static.md`.
- **After:** pilot-5, two runs per stand, on Tasty 3.23.1.
- Characters of docs pages read, with `docsReadChars` from `measure.json` in brackets:

| Stand, task | Before: pilot-2, pilot-3, pilot-4 | After: pilot-5 run 1, run 2 |
| --- | --- | --- |
| Tasty, Task 1 | 49,038 · 73,955 · 45,360 (60,798 · 85,789 · 55,554) | **27,096 · 32,102** (38,069 · 48,165) |
| Tasty, Task 2 | 34,988 · 28,874 · 21,049 (42,663 · 35,413 · 26,958) | 13,591 · 28,921 (18,665 · 59,534) |
| Tasty zero-runtime, Task 1 | 54,671 · 51,531 · 58,388 (82,022 · 66,236 · 80,442) | 45,525 · 86,345 (63,765 · 107,366) |
| Tasty zero-runtime, Task 2 | 4,693 · 33,267 · 25,873 (12,584 · 38,470 · 37,343) | 16,184 · 26,786 (49,104 · 32,511) |

What each zero-runtime Task 1 read of the static pages and the two references:

| Run | `tasty-static.md` | `tasty-static-setup.md` | `styles.md` | `dsl.md` |
| --- | --- | --- | --- | --- |
| pilot-2 | 31,843 | — | 0 | 73 |
| pilot-3 | 31,843 | — | 3,057 | 23 |
| pilot-4 | 31,843 | — | 797 | 438 |
| pilot-5 run 1 | 5,536 | 4,031 | 15,065 | 1,587 |
| pilot-5 run 2 | 5,536 | 6,289 | 26,943 | 21,114 |

## What it shows

- 🟢 **The runtime agent reads about half as much for Task 1.**
  - Both runs read less than any earlier run: 27,096 and 32,102 characters, against 45,360 to 73,955.
  - Both read only `ai-agents.md` and `component-parts.md` whole, then headings and sections.
  - Before, the runtime agents also read `interactive-states.md` and `motion.md` whole.
- 🟢 **The split does what it should.** Each zero-runtime Task 1 read the whole new `tasty-static.md` (5,536 characters) and only sections of the setup page (4,031 and 6,289). Every earlier one read the whole old page (31,843).
- 🟢 **No agent read a reference page whole.** All four Task 1 runs listed headings first (`grep -n '^#'`), then read ranges with `sed -n`.
- 🟡 **The zero-runtime total didn't fall.**
  - Run 2 read two wide ranges: `styles.md` from `color` to `scrollbar` (26,943 characters, most of the handlers the ComboBox uses) and the core syntax of `dsl.md` (21,114).
  - Before, the zero-runtime agents read at most 3,057 characters of `styles.md`, but pilot-3's runtime agent read 26,201 of it. So this is how an agent chooses to learn, not a page that's too long.
  - Two runs can't tell whether this is noise or a shift. The counted runs, 5 per stand, will.
- ⚪ **Cost didn't move beyond noise.**
  - Task 1 cost $1.65 and $1.54 for the runtime agent (before: $1.92, $1.50, $1.67), and $1.62 and $1.98 for the zero-runtime one (before: $1.87, $1.43, $1.73).
  - Docs are a small share of the tokens: a Task 1 run reads 1.6 to 2.7 million cached tokens.
- ⚪ **Results held.** All four runs pass every check (207 of 207 in Task 1, 61 of 61 in Task 2), lint and typecheck are clean, and the judge passes all six customization flags (awaiting the maintainer's review).
