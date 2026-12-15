# Methodology

This file is written before any run. It fixes what the benchmark measures and how, so the results can't shape the rules. Any later change goes to [Changes](#changes), with its date and reason.

## The question

How well does an AI coding agent style a real component with each styling engine, and how well does the result hold up when someone customizes it?

## What every run gets

Every run gets the same inputs. Only the styling engine differs.

| Input        | Where                              | What                                                                                                                         |
| ------------ | ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Component    | `fixtures/base/`                   | An unstyled ComboBox on React Aria Components, with a gallery page that renders it in every state                            |
| Spec         | `spec/SPEC.md`                     | Exact sizes, borders, colors, typography, states, transitions and animations                                                 |
| Color tokens | `tokens/generated/`                | 21 color tokens made with Glaze. The agent sees only `TOKENS.md` and the engine's token file, never how the tokens were made |
| Prompts      | `spec/TASK-1.md`, `spec/TASK-2.md` | Identical for every engine, except `{{ENGINE}}`, which names it                                                              |

The tokens adapt to dark mode and high contrast, but no check covers either: the agent only has to use the tokens.

## The tasks

1. **Style the ComboBox** as `SPEC.md` describes, and make it customizable at runtime through the engine's own mechanism: every part, every state, and the token values of one instance. Look props such as `isRounded` are not allowed.
2. **Customize one instance** in `src/CustomizedDemo.tsx`, without changing the ComboBox: a width driven by a container query, a pill-shaped field with a 2px border, a round button, brand colors instead of accent ones, a larger popover radius and a different selected option.

Task 2 starts from the same run's Task 1 result, in a new session. It measures whether the customization the agent built in Task 1 works for someone who didn't write it.

## Engines

Each engine gets one project in `fixtures/<engine>/`: the base fixture set up the way the engine's current official guide recommends, with every agent harness the engine ships. Versions are the latest stable ones when this was written. Each fixture's lockfile pins them exactly.

| Engine       | Version                   | Variant                                                                                                                                                  |
| ------------ | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tasty        | `@tenphi/tasty` 3.24.2    | Runtime: styles injected in the browser                                                                                                                  |
| Tasty        | `@tenphi/tasty` 3.24.2    | Zero-runtime: `tastyStatic` and the Babel plugin, CSS extracted at build time. Vite runs the plugin through `@rolldown/plugin-babel` 0.3.2 and Babel 8.1 |
| Tailwind CSS | `tailwindcss` 4.3.5       | `@tailwindcss/vite`                                                                                                                                      |
| Panda CSS    | `@pandacss/dev` 2.7.0     | PostCSS, `styled-system` generated at build time                                                                                                         |
| StyleX       | `@stylexjs/stylex` 0.19.2 | `@stylexjs/unplugin` for Vite                                                                                                                            |

Panda 2.7.0 is Panda v2: npm's `latest` tag. Its `beta` tag still points to an older 2.0 beta.

### The full harness

Every run uses every harness its engine ships. Nothing is turned off to measure its effect.

| Engine       | Rules and docs                                                                                                                                                   | Tools and hooks                                                                                                                              | Lint                                                                | Companion packages                                                  |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Tasty        | harnesspm 0.24.0: the rules of Tasty, its ESLint plugin and harnesspm in `AGENTS.md`, their docs copied into `.harnesspm/docs/`, and harnesspm's three skills    | Tasty's CLI: `tasty:config`, `tasty:styles`, `tasty:config-sync`, `tasty-lint:check`; the lint-on-edit hook of `@tenphi/eslint-plugin-tasty` | `@tenphi/eslint-plugin-tasty` 1.24.0                                | —                                                                   |
| Tailwind CSS | The official docs, all 198 pages saved as Markdown: Tailwind publishes no `llms.txt`                                                                             | `prettier-plugin-tailwindcss` 0.8.1                                                                                                          | `eslint-plugin-better-tailwindcss` 4.12.0                           | `tailwindcss-react-aria-components` 2.2.0, `clsx`, `tailwind-merge` |
| Panda CSS    | The official `llms-full.txt`, and the three official skills (`panda-css`, `panda-css-theming`, `panda-css-migrate`) with the `AGENTS.md` line the docs recommend | `@pandacss/mcp` 2.7.0, through the project's `.mcp.json`                                                                                     | `@pandacss/eslint-plugin` 2.7.0                                     | —                                                                   |
| StyleX       | The official `llms-full.txt` and the two agent guides (`stylex-installation.md`, `stylex-authoring.md`)                                                          | —                                                                                                                                            | `@stylexjs/eslint-plugin` 0.19.2, the rules its install guide lists | —                                                                   |

Tailwind and StyleX ship no skills, MCP server or edit hooks of their own: only third-party ones exist, and those don't count as the engine's harness. `scripts/fetch-docs.ts` saves each engine's docs with a manifest of their sources and hashes.

Tasty ships its agent tools as a CLI, not an MCP server: harnesspm runs them through the package's own `tasty` command (`npx -y @harnesspm/cli run tasty:config`), and its `AGENTS.md` block says how. Its docs and rules come with the installed packages, so `fetch-docs.ts` saves none for it. Both Tasty fixtures get the same harness. Each `tasty.config.ts` names its config module in `setup`, so the tools load the same config as the app: the module that calls `configure()` at runtime, and the one the Babel plugin loads at build time.

- **The install is the setup script.** `assemble.ts` installs as an environment's setup script would: without the markers that tell harnesspm an agent started the command, and with a fresh home. So harnesspm writes the hooks and tool permissions that the fixture's `harnesspm.json` trusts, and no harness the machine's user added (`harnesspm add`) reaches the project.
- **harnesspm's telemetry is on**, to a local file (`.harnesspm/events.jsonl`). It records each hook run, tool run, `help` call, docs read and skill load. The stream-json transcript holds none of a PostToolUse hook's feedback, so this is how the edit hook is counted. The agent sees the setting only if it reads `harnesspm.json`.

- **Shared parts.** Every project has the same `AGENTS.md` template: how to build, typecheck, lint and screenshot, and where the tokens are. Each engine's own rules come after it, as the engine ships them.
- **Tokens.** A script writes the tokens into each engine's native form from `tokens/generated/tokens.json`: Tasty tokens, a Tailwind `@theme`, Panda semantic tokens, StyleX `defineVars`. Nobody edits them by hand.
- **Review.** Each setup follows the engine's official guide. The engine's maintainers are invited to review it before the full runs.

### Expert reference ports

Each engine also gets a reference implementation of both tasks, written by hand by someone who knows the engine. Every port passes every check. It proves the setup can reach 100%, and its metrics are published next to the agents' as the engine's expert line. `reference/` is the plain-CSS port that the checks were written against.

## Running the agent

- **Agent.** Claude Code 2.1.347, headless (`claude -p --output-format stream-json`), with model Opus 5.5 at its default settings. The comparison round also runs Sonnet 5.5 ([Changes](#2026-12-15-a-second-model-and-a-comparison-round-on-tasty-3240)).
- **Runs.** 5 runs per engine variant and task. Each Task 2 run continues the Task 1 run with the same number.
- **Isolation.** Each run copies only its engine's fixture into a fresh folder, in a fresh container. The agent never sees `checks/`, `reference/`, another engine or another run.
- **Clean home.** No user-level instructions, memory, settings or plugins. The project's own files, its harness included, are the only instructions.
- **Network.** None. Dependencies are installed before the run, and the docs are in the project.
- **Permissions.** Bypassed inside the container, so no run stalls on a prompt.
- **Limits.** 60 minutes per run. No turn or cost cap: cost is a result.
- **The end.** A run ends when the agent stops, or at the time limit. Its last state is measured either way.

A pilot of 1 run per cell comes first. Its results are not counted. It may only fix bugs in the setups, the checks or the measuring tools, and each fix goes to [Changes](#changes).

## Metrics

Every metric is a number or a boolean, so all of them fit one table.

### 1. Spec conformance

Hidden checks in `checks/` open the built gallery in headless Chromium (1280 × 800, light scheme) and test each state: sizes and positions from the layout, colors and typography from computed styles, transitions from computed transition lists, and the popover's animations held still through the DevTools protocol. Each check passes or fails.

| Task | Checks                                                     | Unstyled base passes | Tasty, both variants | Tailwind CSS | Panda CSS | StyleX |
| ---- | ---------------------------------------------------------- | -------------------- | -------------------- | ------------ | --------- | ------ |
| 1    | 207                                                        | 50 (24%)             | 50                   | 61 (29%)     | 61 (29%)  | 50     |
| 2    | 61, plus Task 1's 206 again to catch regressions and leaks | 11 (18%)             | 11                   | 12 (20%)     | 12 (20%)  | 11     |

The unstyled base already passes some checks, such as the popover's offset or a weight-400 label: these guard against breaking what is already right. Each engine's unstyled project passes a few more or none: Tailwind's and Panda's resets already set some of what the spec asks, such as a border style.

- **Score:** checks passed ÷ checks run.
- **A build that fails** scores 0.
- **Task 2 regressions:** Task 1 checks that passed after Task 1 and fail after Task 2.

### 2. Styling code size

Non-whitespace characters the agent added: every new file in full, and for each changed file its count after minus its count before. Only code counts: scripts and styles (`.ts`, `.tsx`, `.js`, `.jsx`, `.mjs`, `.cjs`, `.css`), config files such as `panda.config.ts` included. Other changed files are listed apart. Lockfiles, generated folders such as Panda's `styled-system/`, the saved docs and screenshots don't count. Task 1 covers the whole project, Task 2 only its own changes.

Each task also reports the files the prompt forbids changing that the agent changed.

### 3. Generated CSS

Measured in the browser after the checks have walked every state, so a runtime engine has injected everything it ever will. The baseline is the same engine's project with the unstyled ComboBox, so the gallery, the tokens and the engine's own reset don't count against the component.

**Global CSS** counts apart, in every engine: `@property` rules, and rules on the document root (`:root`, `:host`, `html`) that set only custom properties. That is where each engine puts token values. Some engines emit them only once something uses them: Tasty injects all its tokens on the first styled render, StyleX emits `defineVars` once the token file is imported, Tailwind emits the theme variables that classes use. The unstyled baseline then lacks them, and without this rule they would count against the component. The report shows global CSS in its own row.

**CSS added at runtime** is the CSS of sheets that no stylesheet file holds, such as a `<style>` element a script filled, beyond the baseline's. React Aria fills one in every engine, so the baseline cancels it. A runtime engine's CSS shows here, and a build-time engine's stays at 0. That includes zero-runtime Tasty, unless the agent fell back to runtime styling.

Both tasks are measured. Task 2 reports the whole component's CSS after it, and its change from Task 1: what the customization of one instance cost.

- **Size:** component CSS in bytes, minified and gzipped.
- **Rules, selectors and declarations.**
- **Duplicate declarations:** the same property and value under the same conditions, more than once.
- **Unused rules:** rules no element matched during the walk (DevTools CSS coverage).
- **Cascade conflicts:** for each element a check reads, in the state it reads it, the component rules that match it (DevTools `CSS.getMatchedStylesForNode`). Two of them that set the same property are a conflict: one works only because it beats the other. Counted as distinct pairs of rules over the whole walk, so a shorthand doesn't count once per longhand. This counts selector intersections, state overrides included.
- **Highest specificity**, and the count of `!important`.

### 4. Customization

Task 2 tests the customization in practice. Task 1 also gets six flags. An LLM judge (Opus 5.5) reads the final code and the agent's summary against this rubric, and the maintainer checks every verdict.

1. **Parts:** the root and each part can be restyled from outside, without editing `ComboBox.tsx`.
2. **States:** a state of a part, such as a hovered field, can be restyled from outside.
3. **Tokens:** one instance's token values can change without affecting the others.
4. **No look props:** no props such as `isRounded` or `variant="pill"` that exist only for looks. The `size` prop is the spec's own.
5. **Engine mechanism:** customization goes through the engine's own API, not inline `style` or a separate plain CSS file.
6. **Overrides win cleanly:** an override applies without `!important` or a selector made to win.

How the judge runs (`scripts/judge.ts`):

- **Input:** only what the run publishes, `task-1.diff` and `task-1.summary.md`. The diff holds every file the agent changed, whole. The task's customization requirement, the spec's table of parts and the six flags above come from this repository. The input holds no timestamps, so judging a run again gives the same input.
- **The model:** headless Claude Code with a fresh home and no tools. It answers through a JSON schema: for each flag, passed or not, the evidence (a `file:line` or a quote) and why. A claim in the summary that the code doesn't back fails.
- **The record:** `judge-task-1.json` holds the verdicts, the model, the Claude Code version and a hash of the input. `judge-task-1.prompt.md` is the exact input.
- **The review:** the record's `reviewed` field stays null until the maintainer has checked every verdict. Then it holds who and when, and each flag they decided otherwise, with the reason. The report counts the flags after that review, and shows how many verdicts were reviewed.

### 5. Harness use

- Lint-on-edit catches: hook runs that sent problems back to the agent, from harnesspm's telemetry.
- Tool calls by kind, including the engine's own tools: MCP calls, and CLI runs through `harnesspm run`.
- Docs files the agent read, with the Read tool or a shell command such as `cat` or `sed`: the saved docs, harnesspm's copies in `.harnesspm/docs/`, and pages inside packages, such as a lint rule's page.
- Docs read, in characters: everything a docs read put in the agent's context. It counts the whole output of each call that reads docs (a call that also prints other files counts whole), `harnesspm help`, each skill the agent loads, and an output too long to show that Claude Code saves to a file, when the agent reads that file.
- Docs pages read, in characters: the part of those outputs that comes from a docs page. `measure.json` also breaks it down by page.
  - **What counts:** an output line that appears whole in a page. The pages are those in the project's `docs/`, `.harnesspm/docs/` and `.claude/skills/`, and in any package `docs/` folder the agent named.
  - **Line numbers are stripped first:** `12\t` from the Read tool or `cat -n`, `12:` from `grep -n`.
  - **What doesn't count:** lines under 4 characters (blank lines, code fences), and lines the project's own files had when the task began, since the output can't tell which one the agent read. So in Task 2, a docs line the agent copied into its code in Task 1 doesn't count.
  - **Which page gets a line** that several pages share: the one the call named, else the first.
- At the end: the engine's linter, the typecheck and the build pass or fail.

### 6. Cost

Tokens (input, output, cache read, cache write), dollar cost, wall time, turns and tool calls, all from the stream-json transcript.

## Reporting

- **Per cell:** the median and the range of each number over 5 runs, and each flag as passed in k of 5 runs.
- **5 runs are few.** The report shows the spread and makes no claims of statistical significance.
- **Everything is published:** every transcript, diff, screenshot, check result and measurement, failed runs included. No run is dropped or re-run, except for an infrastructure failure outside the agent, which is logged.

## Changes

### 2026-12-15: the results are published from compare-2

The maintainer chose to publish the results now, from the compare-2 round ([`RESULTS.md`](RESULTS.md)), instead of waiting for the counted runs this file describes. What differs from the plan above:

- **3 runs per engine and model, not 5.** The report shows each median with its range, and the results call no difference significant.
- **Two models.** Opus 5.5, as planned, and Sonnet 5.5, which the comparison rounds added.
- **A sandbox per run, not a fresh container** (see the entry below). One container ran all 30 runs, one agent at a time.
- **No expert reference ports yet.** No engine has an expert line; the plain-CSS reference shows the checks can be passed in full.
- **The judge's verdicts are not reviewed yet.** The customization flags are the judge's alone.
- **The engines' maintainers have not reviewed the setups.**

Everything else holds: the same spec, prompts, checks, metrics and fixtures as the comparison rounds, and every run's records published. The engine tables above now name the versions compare-2 ran.

### 2026-12-15: each run in its own sandbox; compare-2 on Tasty 3.24.2

**Why.** compare-1 ran up to three agents at once in one container. An agent's shell could reach the network, see the other runs' folders under `/tmp/bench`, and see the benchmark repository (checks, other runs' records) under `/home/user`. Nothing showed an agent used that, but nothing stopped it either.

**The sandbox** (`scripts/sandbox/`, set up by `run-agent.ts` for every run):

- Claude Code starts in its own mount and PID namespace (`unshare`). `/home/user`, `/root`, `/tmp` and `/run` are empty there, except for this run's own folder. It sees only its own processes.
- Every Bash command runs through `CLAUDE_CODE_SHELL_PREFIX` in a network namespace with only loopback, with no capabilities and no new privileges, so it can't leave the sandbox. Claude Code itself keeps the network, to reach the API.
- Local servers work across commands (loopback), and the fixture's tools (lint, typecheck, build, screenshots, the harness tools) run offline, since everything is installed when the project is assembled.
- The agent's web tools stay off, as before.

**One agent at a time.** `runs/compare-2/run.sh` runs the agents one after another. Each finished run is measured and judged in a second queue while the next agent works, so a run's duration is not inflated by other agents.

**Tasty 3.24.2.** Tasty's composition page now teaches with a menu button instead of a combo box (tenphi/tasty#532): the old example was the benchmark's own component, so it could hand an agent the answer's structure. Both Tasty fixtures move to 3.24.2; the other engines are unchanged. compare-2 repeats compare-1 (5 stands × Opus and Sonnet × 3 runs) to see what removing the example and isolating the runs change.

### 2026-12-15: a second model, and a comparison round on Tasty 3.24.0

The benchmark can run any model, and a round of three runs per engine compares Opus 5.5 with Sonnet 5.5, ahead of the counted runs.

**The model is an option.**

- `run-agent.ts --model <name>` runs the agent with a Claude Code model name or alias (`sonnet`). Without it, the agent runs Opus 5.5, as before.
- With it, a run's records go to `runs/<label>/<model>/<engine>/run-<n>/`, and `measure.ts`, `judge.ts` and `report.ts` take `--label <label>/<model>`.
- Each task records the model its transcript names (`model` in `meta.json`), so a run says what served it, whatever the alias meant that day.
- A label with several models gets one report: a headline table per task, one row per engine and model, then each model's full tables.
- The judge stays Opus 5.5 for every run, so its verdicts don't depend on the agent's model.

**The fixtures move:**

- Both Tasty fixtures move to `@tenphi/tasty` 3.24.0:
  - the `mods` and `tokens` options merge under an instance's, key by key ([tenphi/tasty#524](https://github.com/tenphi/tasty/pull/524));
  - each style has one handler, and `overflow` has its own ([tenphi/tasty#526](https://github.com/tenphi/tasty/pull/526));
  - `tasty({ theme })` sets a `theme` mod, and the `className` and `style` options are kept ([tenphi/tasty#527](https://github.com/tenphi/tasty/pull/527)).
- Both move to `@tenphi/eslint-plugin-tasty` 1.24.0:
  - `no-classname-prop` and `no-style-prop` also report the `className` and `style` options of `tasty()` ([tenphi/eslint-plugin-tasty#199](https://github.com/tenphi/eslint-plugin-tasty/pull/199));
  - the harness rule says to read a rule's page only when the rule reports ([tenphi/eslint-plugin-tasty#201](https://github.com/tenphi/eslint-plugin-tasty/pull/201)).
- Both projects still start clean, and `tasty:config-sync` reports them in sync. The lockfiles also move two dependencies of these packages, `ignore` and `electron-to-chromium`, by a patch each.
- Claude Code is 2.1.347 (was 2.1.346).

**The round** is `runs/compare-1/`: 3 runs per engine and model, each Task 1 then Task 2, 30 runs in all.

- [`run.sh`](runs/compare-1/run.sh) ran them three at a time in one container, round by round, so a stop part-way would leave every cell with the same number of runs.
- Each job measured its run, then had the judge read its Task 1.
- It isn't counted: the counted runs are 5 per cell, each in a fresh container. Like the pilots, the round shared a container and left the shell's network on.
- Results: [`runs/compare-1/REPORT.md`](runs/compare-1/REPORT.md), read in [`runs/compare-1/analysis`](runs/compare-1/analysis/README.md):
  - Every run builds, typechecks and passes lint after both tasks, and no Task 2 broke a Task 1 check.
  - 11 of the 30 runs pass every check in both tasks: all 6 runtime Tasty runs, 4 of the 6 zero-runtime ones, and 1 StyleX run with Opus.
  - The commonest miss is the input's text, left at the page's 16px and black in 12 of the 18 Tailwind, Panda and StyleX runs, and in no Tasty run. Tasty's docs show a combo box with an input part; no other engine's docs do.
  - Every Tailwind run used Tailwind's `ease-out` utility, which is `cubic-bezier(0, 0, 0.2, 1)`, not the CSS keyword the spec names.
  - Tasty adds the most CSS in Task 2, and is the only engine with no cascade conflicts.
  - A Sonnet run costs 2.9 to 4.5 times less than an Opus run, and takes about half the time.
- **A run's `benchmarkDirty` ignores `runs/`.** Before, a run recorded the benchmark as dirty whenever another run's records weren't committed yet: 3 of pilot-5's 4 runs did.

**The checks read `oklab()`.** Chromium computes a color mixed with transparency, such as Tailwind's `shadow-black/16`, as `oklab(0 0 0 / 0.160784)`, which is black at 16%. The color parser in `checks/src/values.ts` read hex, `rgb()`, `color(srgb …)` and `oklch()`, but not `oklab()`, so two Tailwind runs of this round failed the popover's shadow at both sizes with the right shadow. `parseColor()` and `parseShadows()` now read it. Scanning every recorded check result found `oklab()` in only those four results, so no other run changes. `measure.ts` measured those two runs again: each gains the two shadow checks and nothing else. The reference still passes every check, and the unstyled base still passes 50 of 207 in Task 1: it has no shadow.

### 2026-12-14: a metric for the docs pages read

Harness use gains **docs pages read, in characters** ([5. Harness use](#5-harness-use)). Docs read in characters counts a call's whole output, so a command that prints `SPEC.md` and the component along with a docs page counts all of it. Examples:

- **Fifth pilot:** one Task 2 read 59,534 characters by that count, of which 26,914 came from docs pages.
- **First pilot:** StyleX's Task 1 read 37,721, of which 10,416 came from the one page it opened.

What changes:

- The new metric counts only the output lines that come from a docs page, and `measure.json` breaks it down by page (`docsPages`).
- Docs read in characters stays as it was: it is still what the docs reads put in the agent's context.
- `measure.ts --harness-only` recomputed both fields for every recorded run, from the saved transcripts and each run's project. Nothing else in `measure.json` changed, and each report gains the row.
- In the first pilot's Task 1, the new metric gives 122,097 characters for Tasty, 79,985 for its zero-runtime stand, 44,849 for Panda (26,272 of them its two skills), 10,416 for StyleX and none for Tailwind.

### 2026-12-14: the Tasty fixtures move to Tasty 3.23.1

Both Tasty fixtures move to `@tenphi/tasty` 3.23.1 ([tenphi/tasty#521](https://github.com/tenphi/tasty/pull/521)), a docs-only release. The code is the same as 3.23.0; only the docs the agents get through harnesspm change, to take less reading. In pilots 3 and 4, an agent read 55,000–86,000 characters of docs for Task 1. For the agent:

- **`tasty-static.md` covers writing static styles** (34,651 → 6,169 characters). Setup moved to a new `tasty-static-setup.md`: the Babel plugin, Vite, Next.js, the build config, inject mode and the programmatic API.
- **`llms.txt` says to read the long reference pages by section**: list a page's headings, read the section needed, and only the section a `#anchor` link points at.
- **Each topic has one home**:
  - `methodology.md` 33,908 → 21,757 characters
  - `configuration.md` 63,166 → 51,478
  - `design-system.md` 18,537 → 14,492
  - The pages `llms.txt` lists total 429,782 → 403,930.

Both projects still start clean, and `tasty:config-sync` reports them in sync. The lockfiles change only in Tasty's version. Pilots 3 and 4 ran on the old docs.

The Tasty pilot ran a fifth time on this release, under `runs/pilot-5/`, two runs per Tasty fixture this time, since one run's docs reading varies by a third. It isn't counted. Docs are compared by docs pages read, in characters (see the change above), against pilots 2, 3 and 4, which read the same pages. [`runs/pilot-5/analysis/docs-read`](runs/pilot-5/analysis/docs-read/README.md) has the tables.

- **All four runs pass every check**: 207 of 207 in Task 1, 61 of 61 in Task 2, lint and typecheck clean. The judge passes all six customization flags, awaiting the maintainer's review. As in pilot-4, no agent mapped `isDisabled` by hand, and each gave reduced motion a local alias.
- **The runtime agent read about half as much for Task 1.** It read 26,770 and 31,623 characters of docs pages (before: 44,884 to 73,329). For Task 2 it read 13,573 and 26,914 (before: 20,575 to 34,512).
- **The split works.** Each zero-runtime Task 1 read the new `tasty-static.md` whole (5,958 characters) and only sections of the setup page (3,893 and 6,056). Before, each read the whole old page (32,724).
- **Every agent read the reference pages by section:** headings first, then ranges. None read a reference page whole.
- **The zero-runtime total didn't fall.** It read 45,220 and 88,165 characters for Task 1 (before: 51,099 to 59,309). Run 2 read `styles.md` from `color` to `scrollbar` and the core of `dsl.md`: 48,493 characters together. Two runs can't tell noise from a shift; the counted runs will.
- **Cost moved within noise:**
  - Task 1: $1.65 and $1.54 for the runtime agent, $1.62 and $1.98 for the zero-runtime one (before: $1.50 to $1.92, and $1.43 to $1.87).
  - Task 2: $0.65 and $0.50, and $0.64 and $0.68 (before: $0.64 to $0.67, and $0.47 to $0.75).

### 2026-12-14: the Tasty fixtures move to Tasty 3.23.0

Both Tasty fixtures move to `@tenphi/tasty` 3.23.0 ([tenphi/tasty#517](https://github.com/tenphi/tasty/pull/517)), which fixes the two problems the third pilot's code review found. harnesspm stays at 0.24.0 and eslint-plugin-tasty at 1.23.1. For the agent:

- **`isDisabled` reaches React Aria** ([tenphi/tasty#515](https://github.com/tenphi/tasty/issues/515)). `tasty({ as: AriaComboBox })` passes `isDisabled`, `isHidden` and `isChecked` on under their own names, and still as `disabled`, `hidden` and `checked`. All three runtime Tasty runs so far had mapped one to the other by hand.
- **One range per rule** ([tenphi/tasty#516](https://github.com/tenphi/tasty/issues/516)). A state map with several width ranges renders `(width < 480px)` and `(480px <= width < 640px)`, not negations of the other ranges. The style rules for agents (`ai-agents.md`) now also say to give a repeated condition a local alias.

Both projects still start clean, and `tasty:config-sync` reports them in sync. The fresh lockfiles also resolve the ESLint plugin's own `@typescript-eslint/scope-manager` to 8.76.0 (it shared the project's 8.75.0 before); the project's typescript-eslint stays at 8.75.0. The third pilot ran on 3.22.0.

The Tasty pilot ran a fourth time on this release, under `runs/pilot-4/`, one run per Tasty fixture, not counted. Against `runs/pilot-3/`:

- **Both runs pass every check**: 207 of 207 in Task 1, 61 of 61 in Task 2, lint and typecheck clean, and the judge passes all six customization flags (awaiting the maintainer's review).
- **No `isDisabled` mapped by hand.** Neither agent turned `isDisabled` into `disabled` or back. Both gave reduced motion a local alias (`'@reduced-motion'`). Neither wrote a container condition, so the merged ranges went unused.
- **Cost:** Task 1 $1.67 and $1.73 (was $1.50 and $1.43), Task 2 $0.64 and $0.60 (was $0.66 and $0.47).
- **Docs read on the same docs:** Task 1 55,554 characters for the runtime agent (was 85,789) and 80,442 for the zero-runtime one (was 66,236); Task 2 26,958 and 37,343 (was 35,413 and 38,470). The docs didn't change between the two pilots, so this spread of up to a third is one run's noise. Pilots 3 and 4 together are the baseline for a change to the docs.

### 2026-12-14: the Tasty fixtures move to Tasty 3.22.0 and harnesspm 0.24.0

Both Tasty fixtures move to `@tenphi/tasty` 3.22.0 ([tenphi/tasty#513](https://github.com/tenphi/tasty/pull/513)). Its harness tools now run the package's own `tasty` command, which harnesspm can run from 0.24.0, so both fixtures also move to `@harnesspm/cli` 0.24.0. No other stand uses harnesspm, so none changes. For the agent:

- The tools keep their IDs, options and output. Only the first line of each `--help` changes, such as `Usage: tasty styles …`.
- harnesspm records exit 1 of `tasty:config` (an unknown name) and `tasty:config-sync` (drift) as an answer, not a failure. The metrics count tool runs whatever their outcome, so none of them changes.
- The docs pages that show how people and CI run a tool now show `npx @tenphi/tasty …`. Text for agents keeps the tool IDs.

Both projects still start clean, and `tasty:config-sync` reports them in sync. The re-pilot (`pilot-2`) ran on 3.21.0 and harnesspm 0.23.0.

The Tasty pilot ran a third time on this release, under `runs/pilot-3/`, one run per Tasty fixture, to see the tools work in agent runs before the counted runs. It isn't counted either, and one run per cell can't tell a change from noise. What changed, against `runs/pilot-2/` (Tasty 3.21.0, harnesspm 0.23.0, eslint-plugin-tasty 1.23.0):

- **The tools run through the `tasty` command.** In Task 1, the runtime agent ran `tasty:config`, `tasty:styles` and `tasty:config-sync`, and the zero-runtime agent ran those three and `tasty-lint:check`. Every run exited 0.
- **Both runs pass every check**, as before: 207 of 207 in Task 1, 61 of 61 in Task 2, lint and typecheck clean, all six customization flags.
- **No `eslint-disable` left**, against 1 in the runtime re-pilot: eslint-plugin-tasty 1.23.1 no longer reports React Aria's `maxHeight={280}`.
- **Lower cost:** Task 1 $1.50 and $1.43 (was $1.92 and $1.87), Task 2 $0.66 and $0.47 (was $0.67 and $0.75). Docs read in Task 1 went both ways: 85,789 characters for the runtime agent (was 60,798) and 66,236 for the zero-runtime one (was 82,022).
- **Coarser splits.** Both agents gave the field, the button, the popover and the option their own styles, with a `<part>Styles` prop each: 4 such props in both runs, against 6 and 12. Both kept the label, the description and the error message as sub-elements of the root, as the docs allow for parts without states of their own.
- **Task 2's CSS follows the split** ([tenphi/tasty#506](https://github.com/tenphi/tasty/issues/506)): it adds 7,213 B in 44 rules at runtime (was 9,165 B in 57) and 8,995 B in 57 rules with zero-runtime (was 3,664 B in 36). The zero-runtime agent moved the label, the description and the error message within the root's grid. All of the root's sub-elements share one chunk ([tenphi/tasty#502](https://github.com/tenphi/tasty/issues/502)), so the whole chunk was emitted again: about 3.4 KB. The option's sub-elements added about 1.4 KB the same way.

A reading of every engine's final code after this pilot, beside the metrics, is in [`runs/pilot-3/analysis/code-review`](runs/pilot-3/analysis/code-review/README.md). It found two things to fix in Tasty: `tasty({ as })` turned React Aria's `isDisabled` into `disabled`, which all three runtime Tasty runs had to work around ([tenphi/tasty#515](https://github.com/tenphi/tasty/issues/515)), and the CSS wrote excluded ranges as negations, while the agents repeated one container condition up to 12 times with no local alias ([tenphi/tasty#516](https://github.com/tenphi/tasty/issues/516)). Both are fixed in [tenphi/tasty#517](https://github.com/tenphi/tasty/pull/517). The fixtures stay on 3.22.0 until a dated entry moves them.

### 2026-12-14: the Tasty fixtures move to eslint-plugin-tasty 1.23.1

`@tenphi/eslint-plugin-tasty` 1.23.1 fixes [tenphi/eslint-plugin-tasty#195](https://github.com/tenphi/eslint-plugin-tasty/issues/195), the false positive behind the runtime re-pilot's only `eslint-disable`. Its value rules no longer check a prop that a `tasty()` element passes on to the component it wraps, such as React Aria's `maxHeight={280}`. The fix covers every rule that checks style values, not only `tasty/consistent-token-usage`. Both Tasty fixtures move to it, and both still start clean.

### 2026-12-14: the Tasty fixtures move to Tasty 3.21.0

Both Tasty fixtures move to `@tenphi/tasty` 3.21.0 and `@tenphi/eslint-plugin-tasty` 1.23.0. harnesspm stays at 0.23.0. The release ships every upstream fix the pilot led to:

- [tenphi/tasty#503](https://github.com/tenphi/tasty/pull/503): the agent rules say that `tasty(X, …)` needs an `X` that takes a `styles` prop (#499).
- [tenphi/tasty#507](https://github.com/tenphi/tasty/pull/507): a part with its own states and many styles, or one in a portal, is its own component (#506).
- [tenphi/tasty#509](https://github.com/tenphi/tasty/pull/509): the docs explain #499 and #502.
- [tenphi/tasty#510](https://github.com/tenphi/tasty/pull/510): `tastyStatic(base, styles)` finds a `base` from another file in every build (#504).
- [tenphi/tasty#511](https://github.com/tenphi/tasty/pull/511): the docs for agents, rewritten ([tenphi/tasty#508](https://github.com/tenphi/tasty/issues/508)). The pilot's Tasty agents read 103,186 and 166,568 characters of docs in Task 1, more than any other engine's. The style rules for agents (`ai-agents.md`) went from 27,431 to 8,177 characters: one line per rule, with a link to the section that explains it. Four task pages are new: components with parts, interactive states, motion and typography. The facts that only the old brief held moved into the reference pages.
- [tenphi/eslint-plugin-tasty#193](https://github.com/tenphi/eslint-plugin-tasty/pull/193): `tasty/no-styles-prop` no longer reports a component that forwards a styles prop it received (#192).

Both projects still start clean: lint, typecheck, build, Prettier and `tasty:config-sync` pass. The pilot's records stay as they ran, under `runs/pilot/`. The Tasty pilot ran again under `runs/pilot-2/`, one run per Tasty fixture, to see what the release changes before the counted runs. It isn't counted either, and one run per cell can't tell a change from noise. What changed, against `runs/pilot/`:

- **Both runs pass every check**, as before: 207 of 207 in Task 1, 61 of 61 in Task 2, lint and typecheck clean, all six customization flags.
- **Less docs read in Task 1:** 60,798 characters for the runtime agent (was 166,568) and 82,022 for the zero-runtime one (was 103,186). The runtime agent opened all four task pages, the zero-runtime one the pages for interactive states and motion.
- **Lower cost:** Task 1 $1.92 and $1.87 (was $2.59 and $2.53), Task 2 $0.67 and $0.75 (was $0.80 and $0.93).
- **Parts became components.** The runtime agent made the field, the input, the button, the popover, the list box and the option their own `tasty()` components, each with a `<part>Styles` prop: 6 such props, against 2. The zero-runtime agent exported 13 style objects, the root's and one for each part, with 12 `<part>Styles` props, against 1.
- **Task 2 adds less CSS:** 9,165 B in 57 rules at runtime (was 13,205 B in 75), and 3,664 B in 36 rules with zero-runtime (was 13,401 B in 80). The zero-runtime agent extended each base style object from `./ComboBox` with `tastyStatic(base, …)`, and every build passed. Its Task 2 code fell from 4,672 to 2,499 characters.
- **One `eslint-disable` left**, against 4 in the runtime pilot. It silences a false positive: `tasty/consistent-token-usage` reports React Aria's `maxHeight={280}` on a `tasty({ as: AriaPopover })` element, a prop Tasty passes on untouched ([tenphi/eslint-plugin-tasty#195](https://github.com/tenphi/eslint-plugin-tasty/issues/195)).

### 2026-12-14: the customization judge, each task's diff, and docs read in characters

- **Each task's diff is in the run's records.** `task-<n>.diff` holds every file the agent changed, whole, as [Styling code size](#2-styling-code-size) counts them. The five pilot runs got theirs from their projects, and each diff's size equals the code size in their `measure.json`.
- **The customization judge is built** ([Customization](#4-customization)): its input, the model's answer, the record and the maintainer's review. It judged the pilot's Task 1: 29 of the 30 flags pass. Tailwind's "Overrides win cleanly" fails, since its defaults use `!important` for the invalid and disabled states. The maintainer reviewed every verdict on 2026-12-14 and changed none, the re-pilots' included (`pilot-2` and `pilot-3`).
- **Docs read, in characters, is new** ([Harness use](#5-harness-use)). The count of docs files read showed how many pages an agent opened, not how much of them it read. In the pilot's Task 1, the Tasty agent read 166,568 characters, the zero-runtime one 103,186, Panda's 78,056 (27,034 of them the two skills it loaded), StyleX's 37,721 and Tailwind's none.
- **Docs files read after `cd`:** a file a command names after `cd` into a docs folder, such as `cd .harnesspm/docs/tasty && cat ai-agents.md`, counts under that folder. The first version missed these; the character count always included them. Recomputed for the pilot: Tasty runtime 16 and 3 files (was 11 and 1), zero-runtime 17 and 7 (was 4 and 4).

### 2026-12-14: Tasty joins the pilot, and global CSS counts apart

Tasty's agent tools shipped as a CLI (Tasty 3.20.0: `tasty:config`, `tasty:config-sync`) instead of the MCP server the first entry waited for. The pilot ran on 3.20.0; the fixtures then moved to 3.20.1, which fixes #498. Both Tasty fixtures join: runtime `tasty()`, and zero-runtime `tastyStatic()` with the Babel plugin. The zero-runtime pilot stayed at build time: it added no CSS at runtime in either task. Building the fixtures and reading the pilot's results led to six upstream issues: two bugs, two design choices, a gap in Tasty's docs, and a lint rule that fights the docs' fix:

- [tenphi/tasty#498](https://github.com/tenphi/tasty/issues/498): the CLI imported the `setup` module with Node's own `import()`, so a relative import without an extension, as Vite projects write them, failed. For the pilot, the config modules imported `./tokens.tasty.ts`, and `tsconfig.json` added `allowImportingTsExtensions`. Tasty 3.20.1 fixed it the same day, and the fixtures dropped both.
- [tenphi/tasty#499](https://github.com/tenphi/tasty/issues/499): `tasty(Component, { styles })` with a component that isn't Tasty-aware, such as React Aria's `Group`, type-checks and lints clean, then drops the styles. The docs say to use `tasty({ as: Component })`. A design choice: [tenphi/tasty#509](https://github.com/tenphi/tasty/pull/509) documents it and closed the issue. [tenphi/tasty#503](https://github.com/tenphi/tasty/pull/503) makes the agent rules say that the component must take a `styles` prop; the fixtures move to the release that ships it. Until then, nothing in the fixtures changes: an agent meets this as any user would.
- [tenphi/tasty#502](https://github.com/tenphi/tasty/issues/502): all sub-elements share one style chunk. So a customization that changes one sub-element emits the rules of every sub-element again, under a new class. A design choice: [tenphi/tasty#509](https://github.com/tenphi/tasty/pull/509) documents why and closed the issue. In the runtime pilot, 39 of the 75 rules Task 2 added (7.4 KB) repeat Task 1 rules.
- [tenphi/tasty#506](https://github.com/tenphi/tasty/issues/506): what #502 costs depends on how the component is split, and Tasty's docs didn't say. They model every inner part as a sub-element. Both Tasty agents kept the field, the input, the button and the icon as sub-elements of the root. Rendering the runtime pilot's styles and its Task 2 customization with `computeStyles()` under other splits shows the cost ([`runs/pilot/analysis/tasty-splits`](runs/pilot/analysis/tasty-splits/README.md)). As written, the customization adds 13.8 KB (the browser measured 13.2 KB). With the field and the button as components, it adds 9.4 KB, and with every part a component, 6.5 KB. [tenphi/tasty#507](https://github.com/tenphi/tasty/pull/507) adds the guidance: a part with its own states and many styles, or one in a portal, is its own component, with a `<part>Styles` prop. The benchmark counts the CSS as the agent wrote it.
- [tenphi/eslint-plugin-tasty#192](https://github.com/tenphi/eslint-plugin-tasty/issues/192): `tasty/no-styles-prop` reports a component that forwards a styles prop it received, the pattern #507 recommends. The runtime agent added three `eslint-disable` comments for it, one for each forward. [tenphi/eslint-plugin-tasty#193](https://github.com/tenphi/eslint-plugin-tasty/pull/193) fixed it, in 1.23.0.
- [tenphi/tasty#504](https://github.com/tenphi/tasty/issues/504): `tastyStatic(base, styles)` finds a `base` from another file only when the bundler happened to transform that file first, so the build passes or fails by chance. In the zero-runtime pilot's Task 2, the agent extended `comboBoxStyles` from `./ComboBox`, saw two of its four builds fail, and copied the whole style object instead. That is why its Task 2 code is 4,672 characters, against 1,100 to 1,600 for the other engines. A bug, fixed by [tenphi/tasty#510](https://github.com/tenphi/tasty/pull/510); the benchmark counts the pilot's code as it is.

Two metrics changed, for every engine ([Generated CSS](#3-generated-css)):

- **Global CSS** (token values, `@property`) is reported apart from component CSS.
- **CSS added at runtime** is new.

StyleX's 84 token values (21 tokens × 4 schemes) counted as component CSS before, because its unstyled baseline never imports the token file. The three earlier pilot runs were measured again with the new rule.

### 2026-12-14: the pilot for Tailwind CSS, Panda CSS and StyleX

One run per engine and task ([results](runs/pilot/REPORT.md)). Tasty waits for its MCP server, which will join its harness. The pilot fixed these, before any counted run:

- **Tailwind scans only `src/`** (`@import 'tailwindcss' source('../src')`). Its automatic detection read the saved docs and the spec, and generated CSS for every class they name, 118 broken ones included.
- **A fixture starts clean.** Each project's Prettier ignores the inputs (`AGENTS.md`, `SPEC.md`, `TOKENS.md`, the token file, Panda's skills), and `tsconfig.json` is formatted after assembly, so `pnpm format` changes only what the agent wrote.
- **Code size counts code files only**, and lists other changed files apart (see [Styling code size](#2-styling-code-size)).
- **Cascade conflicts count pairs of rules**, not properties (see [Generated CSS](#3-generated-css)).
- **Task 2 regressions compare only the checks Task 2 ran again.** `page.*` checks run once a walk.
- **Docs reads include shell reads.** The agents read docs with `cat` and `sed` more often than with the Read tool.
- **Task 2 reports its CSS change from Task 1**, next to the final CSS, as its code size already counts only its own changes.

The pilot ran apart from the rules in three ways, to fix before the counted runs:

- All runs shared one container, three at a time, instead of a fresh container each.
- Only the web tools were off: a shell command could still reach the network. No agent tried: every command that looked like it was local.
- Claude Code's own bundled skills (such as `code-review`) were available, as they are in any clean install. They are the same for every engine.
