# Tasty: docs read before and after the docs release (3.23.1)

Tasty 3.23.1 changes only the docs ([tenphi/tasty#521](https://github.com/tenphi/tasty/pull/521)):

- `tasty-static.md` covers writing static styles, and its setup moved to `tasty-static-setup.md`.
- `llms.txt` says to read the long reference pages by section.
- Each topic has one home.

The question is whether agents read less of the docs.

## What this counts

The numbers are **docs pages read, in characters** (`docsPageChars`, and `docsPages` by page, in each run's `measure.json`). See [Harness use](../../../../METHODOLOGY.md#5-harness-use).

Docs read in characters (`docsReadChars`) counts a docs read's whole output. Agents often print `SPEC.md`, `TOKENS.md` and the component in the same command, and that counts too. In this pilot, the runtime agent's run 2 Task 2 read 59,534 characters by that count, but only 26,914 came from docs pages.

## Before and after

- **Before:** pilots 2, 3 and 4, one run per stand each, on Tasty 3.21.0, 3.22.0 and 3.23.0. Their docs have the same pages for these tasks.
- **After:** pilot-5, two runs per stand, on Tasty 3.23.1.
- Characters of docs pages read, with docs read in characters in brackets:

| Stand, task | Before: pilot-2, pilot-3, pilot-4 | After: pilot-5 run 1, run 2 |
| --- | --- | --- |
| Tasty, Task 1 | 48,866 · 73,329 · 44,884 (60,798 · 85,789 · 55,554) | **26,770 · 31,623** (38,069 · 48,165) |
| Tasty, Task 2 | 34,512 · 28,356 · 20,575 (42,663 · 35,413 · 26,958) | 13,573 · 26,914 (18,665 · 59,534) |
| Tasty zero-runtime, Task 1 | 59,309 · 51,099 · 57,456 (82,022 · 66,236 · 80,442) | 45,220 · 88,165 (63,765 · 107,366) |
| Tasty zero-runtime, Task 2 | 4,632 · 33,021 · 25,855 (12,584 · 38,470 · 37,343) | 14,694 · 26,669 (49,104 · 32,511) |

What each zero-runtime Task 1 read of the static pages and the two references:

| Run | `tasty-static.md` | `tasty-static-setup.md` | `styles.md` | `dsl.md` |
| --- | --- | --- | --- | --- |
| pilot-2 | 32,724 | — | 0 | 0 |
| pilot-3 | 32,724 | — | 3,057 | 0 |
| pilot-4 | 32,724 | — | 797 | 415 |
| pilot-5 run 1 | 5,958 | 3,893 | 15,065 | 1,578 |
| pilot-5 run 2 | 5,958 | 6,056 | 26,985 | 21,508 |

## What it shows

- 🟢 **The runtime agent reads about half as much for Task 1.**
  - Both runs read less than any earlier run: 26,770 and 31,623 characters, against 44,884 to 73,329.
  - Both read only `ai-agents.md` and `component-parts.md` whole, then headings and sections.
  - Before, the runtime agents also read `interactive-states.md` and `motion.md` whole.
- 🟢 **The split does what it should.** Each zero-runtime Task 1 read the whole new `tasty-static.md` and only sections of the setup page. Every earlier one read the whole old page.
- 🟢 **No agent read a reference page whole.** All four Task 1 runs listed headings first (`grep -n '^#'`), then read ranges with `sed -n`.
- 🟡 **The zero-runtime total didn't fall.**
  - Run 2 read two wide ranges: `styles.md` from `color` to `scrollbar` (most of the handlers the ComboBox uses) and the core syntax of `dsl.md`, 48,493 characters together.
  - Before, the zero-runtime agents read at most 3,057 characters of `styles.md`, but pilot-3's runtime agent read 26,253 of it. So this is how an agent chooses to learn, not a page that's too long.
  - Two runs can't tell whether this is noise or a shift. The counted runs, 5 per stand, will.
- ⚪ **Cost didn't move beyond noise.**
  - Task 1 cost $1.65 and $1.54 for the runtime agent (before: $1.92, $1.50, $1.67), and $1.62 and $1.98 for the zero-runtime one (before: $1.87, $1.43, $1.73).
  - Docs are a small share of the tokens: a Task 1 run reads 1.6 to 2.7 million cached tokens.
- ⚪ **Results held.** All four runs pass every check (207 of 207 in Task 1, 61 of 61 in Task 2), lint and typecheck are clean, and the judge passes all six customization flags (awaiting the maintainer's review).
