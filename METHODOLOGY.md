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

| Engine       | Version                   | Variant                                                                       |
| ------------ | ------------------------- | ----------------------------------------------------------------------------- |
| Tasty        | `@tenphi/tasty` 3.19.5    | Runtime: styles injected in the browser                                       |
| Tasty        | `@tenphi/tasty` 3.19.5    | Zero-runtime: `tastyStatic` and the Babel plugin, CSS extracted at build time |
| Tailwind CSS | `tailwindcss` 4.3.5       | `@tailwindcss/vite`                                                           |
| Panda CSS    | `@pandacss/dev` 2.7.0     | PostCSS, `styled-system` generated at build time                              |
| StyleX       | `@stylexjs/stylex` 0.19.2 | `@stylexjs/unplugin` for Vite                                                 |

Panda 2.7.0 is Panda v2: npm's `latest` tag. Its `beta` tag still points to an older 2.0 beta.

### The full harness

Every run uses every harness its engine ships. Nothing is turned off to measure its effect.

| Engine       | Rules and docs                                                    | Tools and hooks                                                        | Lint                                      | Companion packages                                                  |
| ------------ | ----------------------------------------------------------------- | ---------------------------------------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------- |
| Tasty        | harnesspm 0.23.0: Tasty's rules and docs, copied into the project | `tasty:styles`; the lint-on-edit hook of `@tenphi/eslint-plugin-tasty` | `@tenphi/eslint-plugin-tasty` 1.22.0      | —                                                                   |
| Tailwind CSS | The official docs, saved in the project                           | `prettier-plugin-tailwindcss` 0.8.1                                    | `eslint-plugin-better-tailwindcss` 4.12.0 | `tailwindcss-react-aria-components` 2.2.0, `clsx`, `tailwind-merge` |
| Panda CSS    | The official `llms.txt` docs, saved in the project                | `@pandacss/mcp` 2.7.0                                                  | `@pandacss/eslint-plugin` 2.7.0           | —                                                                   |
| StyleX       | The official LLM docs, saved in the project                       | —                                                                      | `@stylexjs/eslint-plugin` 0.19.2          | —                                                                   |

- **Shared parts.** Every project has the same `AGENTS.md` template: how to build, typecheck, lint and screenshot, and where the tokens are. Each engine's own rules come after it, as the engine ships them.
- **Tokens.** A script writes the tokens into each engine's native form from `tokens/generated/tokens.json`: Tasty tokens, a Tailwind `@theme`, Panda semantic tokens, StyleX `defineVars`. Nobody edits them by hand.
- **Review.** Each setup follows the engine's official guide. The engine's maintainers are invited to review it before the full runs.

### Expert reference ports

Each engine also gets a reference implementation of both tasks, written by hand by someone who knows the engine. Every port passes every check. It proves the setup can reach 100%, and its metrics are published next to the agents' as the engine's expert line. `reference/` is the plain-CSS port that the checks were written against.

## Running the agent

- **Agent.** Claude Code 2.1.346, headless (`claude -p --output-format stream-json`), with model Opus 5.5 at its default settings.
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

| Task | Checks                                                     | Unstyled base passes |
| ---- | ---------------------------------------------------------- | -------------------- |
| 1    | 207                                                        | 50 (24%)             |
| 2    | 61, plus Task 1's 206 again to catch regressions and leaks | 11 (18%)             |

The unstyled base already passes some checks, such as the popover's offset or a weight-400 label: these guard against breaking what is already right.

- **Score:** checks passed ÷ checks run.
- **A build that fails** scores 0.
- **Task 2 regressions:** Task 1 checks that passed after Task 1 and fail after Task 2.

### 2. Styling code size

Non-whitespace characters the agent added: every new file in full, and for each changed file its count after minus its count before. Lockfiles, generated folders such as Panda's `styled-system/`, and screenshots don't count. Task 1 covers the whole project, Task 2 only its own changes.

### 3. Generated CSS

Measured in the browser after the checks have walked every state, so a runtime engine has injected everything it ever will. The baseline is the same engine's project with the unstyled ComboBox, so the gallery, the tokens and the engine's own reset don't count against the component.

- **Size:** component CSS in bytes, minified and gzipped.
- **Rules, selectors and declarations.**
- **Duplicate declarations:** the same property and value under the same conditions, more than once.
- **Unused rules:** rules no element matched during the walk (DevTools CSS coverage).
- **Cascade conflicts:** for each element in each state, the properties that more than one matched rule sets (DevTools `CSS.getMatchedStylesForNode`). This counts selector intersections: rules that only work because they beat another.
- **Highest specificity**, and the count of `!important`.

### 4. Customization

Task 2 tests the customization in practice. Task 1 also gets six flags. An LLM judge (Opus 5.5) reads the final code and the agent's summary against this rubric, and the maintainer checks every verdict.

1. **Parts:** the root and each part can be restyled from outside, without editing `ComboBox.tsx`.
2. **States:** a state of a part, such as a hovered field, can be restyled from outside.
3. **Tokens:** one instance's token values can change without affecting the others.
4. **No look props:** no props such as `isRounded` or `variant="pill"` that exist only for looks. The `size` prop is the spec's own.
5. **Engine mechanism:** customization goes through the engine's own API, not inline `style` or a separate plain CSS file.
6. **Overrides win cleanly:** an override applies without `!important` or a selector made to win.

### 5. Harness use

- Lint-on-edit catches: hook runs that reported a problem.
- Tool calls by kind, including the engine's own tools and MCP servers.
- Docs files the agent read.
- At the end: the engine's linter, the typecheck and the build pass or fail.

### 6. Cost

Tokens (input, output, cache read, cache write), dollar cost, wall time, turns and tool calls, all from the stream-json transcript.

## Reporting

- **Per cell:** the median and the range of each number over 5 runs, and each flag as passed in k of 5 runs.
- **5 runs are few.** The report shows the spread and makes no claims of statistical significance.
- **Everything is published:** every transcript, diff, screenshot, check result and measurement, failed runs included. No run is dropped or re-run, except for an infrastructure failure outside the agent, which is logged.

## Changes

None yet.
