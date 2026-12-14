# AGENTS.md — styling-engine-benchmark

How to work on this benchmark. These instructions are for contributors. The agents under test never see this repository: each run gets a copy of one engine's fixture and nothing else (see [METHODOLOGY.md](METHODOLOGY.md)).

## What is where

| Path                 | What                                                                                                                                                                                                                                                                                     |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `METHODOLOGY.md`     | The pre-registered rules: inputs, engines, runs, metrics. Read it before changing anything below                                                                                                                                                                                         |
| `spec/`              | `SPEC.md`, the visual spec, and the two task prompts. `{{ENGINE}}` is replaced with the engine's name                                                                                                                                                                                    |
| `tokens/`            | The Glaze theme (`theme.ts`) and the script that writes `generated/`: `tokens.json` (every scheme), `tokens.css` and `TOKENS.md`, the list agents read                                                                                                                                   |
| `fixtures/base/`     | The unstyled ComboBox and the gallery page. A standalone project with its own lockfile: it is what every engine fixture starts from                                                                                                                                                      |
| `reference/`         | The plain-CSS reference port. It builds the base gallery with its own `ComboBox.tsx` and `CustomizedDemo.tsx`, and must pass every check                                                                                                                                                 |
| `checks/`            | The hidden checks: `run.ts` serves a built gallery and drives headless Chromium; `task1.ts` and `task2.ts` hold the checks; `page.ts`, `record.ts` and `values.ts` the helpers. `css-probe.ts` records the CSS a walk uses (`--css`), and `css-metrics.ts` turns it into the CSS metrics |
| `fixtures/shared/`   | What every engine project adds to the base: the `AGENTS.md` template, Prettier, the screenshot script                                                                                                                                                                                    |
| `fixtures/<engine>/` | One engine's overlay on base + shared: its setup, lint, harness and `fixture.json` (token file, docs folder, extra steps). Each has its own lockfile                                                                                                                                     |
| `scripts/`           | `fetch-docs.ts` saves each engine's official docs into `.cache/docs/`; `assemble.ts` builds a run's project; `run-agent.ts` runs the agent; `measure.ts` measures a run; `report.ts` writes the table                                                                                    |
| `runs/<label>/`      | Every run's records: prompts, transcripts, check results, CSS metrics, screenshots, `measure.json`, and `REPORT.md` for the label                                                                                                                                                        |

## Commands

| Command                                                                 | What                                                                                                                                                                    |
| ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm install`                                                          | Install the workspace (`tokens`, `reference`, `checks`). `fixtures/base` installs on its own: `pnpm -C fixtures/base install`                                           |
| `pnpm tokens`                                                           | Regenerate `tokens/generated/` from `tokens/theme.ts`                                                                                                                   |
| `pnpm reference:check`                                                  | Build the reference and run both tasks' checks on it. Every check must pass                                                                                             |
| `pnpm checks --dist <folder> --task 1\|2 [--out <file>]`                | Check any built gallery. Paths are relative to `checks/`. Results go to `checks/results/` by convention (git-ignored)                                                   |
| `pnpm typecheck`                                                        | Typecheck `checks/` and `reference/`                                                                                                                                    |
| `node scripts/fetch-docs.ts [engine…]`                                  | Save the engines' official docs into `.cache/docs/` (git-ignored), with a manifest of sources and hashes. `assemble.ts` copies them into each project                   |
| `node scripts/assemble.ts <engine> <folder> [--update-lock]`            | Build one engine's project: base, then shared, then the engine overlay, tokens, docs, install and a `fixture` commit. `--update-lock` writes the engine's lockfile back |
| `node scripts/run-agent.ts --engine <engine> --run <n> [--label pilot]` | Assemble a project in `/tmp/bench/`, run headless Claude Code on Task 1, then Task 2, with a clean home. Records go to `runs/<label>/<engine>/run-<n>/`                 |
| `node scripts/measure.ts --engine <engine> --run <n> [--label pilot]`   | Measure a recorded run: fresh builds of each task's commit, checks, CSS metrics against the `fixture` commit, code size, harness use, cost                              |
| `node scripts/report.ts [--label pilot]`                                | Write `runs/<label>/REPORT.md`: every metric, per engine and task, in one table                                                                                         |
| `pnpm format`                                                           | Prettier                                                                                                                                                                |

## Rules

- **The spec, the prompts and the checks change together.** A check tests only what `SPEC.md` or `TASK-2.md` states. After any change, `pnpm reference:check` passes in full.
- **A check must discriminate.** Run it on the unstyled base too (`pnpm -C fixtures/base build`, then `pnpm checks --dist ../fixtures/base/dist`): a check that passes there only guards what is already right. Say so in `METHODOLOGY.md` if the count changes.
- **Check what the user sees, not how it's done.** Measure layout and computed styles, never class names or a property an engine could set another way. Compare colors with the tolerance in `values.ts`.
- **After the pilot, the rules are frozen.** A change to the spec, the prompts, the checks or a metric then goes to [Changes](METHODOLOGY.md#changes) with its date and reason.
- **Tokens are generated.** Change `tokens/theme.ts` and run `pnpm tokens`; never edit `tokens/generated/` by hand.
- **Headless only.** Browsers run headless, here and in the checks.
- **A fixture starts clean.** An assembled project passes its own `pnpm lint`, `pnpm typecheck`, `pnpm build` and `prettier --check .` before any agent touches it, so every finding after a run is the agent's. Check it with `node scripts/assemble.ts <engine> build/<engine>` after any change to a fixture.
- **Run scripts with `env -u NODE_OPTIONS`** in a cloud container: its `NODE_OPTIONS` makes ESLint's worker warn.
