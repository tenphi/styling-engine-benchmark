# Styling Engine Benchmark

How well do AI coding agents style a real component with each styling engine?

This benchmark gives an agent the same unstyled React Aria ComboBox and the same exact visual spec in four projects, one per engine: Tasty, Tailwind CSS, Panda CSS and StyleX. Each project is set up the way its engine recommends today, with every agent harness the engine ships (rules, docs, tools, lint and edit hooks). It then measures what the agent produced:

- the styling code it wrote
- the size and quality of the CSS that code generates
- how closely the result matches the spec
- how well the component can be customized afterwards
- what the agent spent to get there

🚧 Work in progress. The methodology is published before any results.

## Status

| Phase | What                                                                                                                  | State                                                                                              |
| ----- | --------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| 1     | Spec, task prompts, color tokens, unstyled fixture, plain-CSS reference, hidden checks, [methodology](METHODOLOGY.md) | ✅                                                                                                 |
| 2     | One fixture per engine with its full harness, and an expert reference port each                                       | ⏳ Tailwind CSS, Panda CSS and StyleX ready; Tasty waits for its MCP server; reference ports to do |
| 3     | Measuring tools: code size, generated CSS, harness use, cost                                                          | ⏳ All but the customization judge                                                                 |
| 4     | Pilot, then 5 runs per engine and task, and the report                                                                | ⏳ [Pilot](runs/pilot/REPORT.md) done for Tailwind CSS, Panda CSS and StyleX                       |

## Where to start

- [METHODOLOGY.md](METHODOLOGY.md): what is measured and how, fixed before the runs.
- [spec/SPEC.md](spec/SPEC.md): the ComboBox every agent styles.
- [spec/TASK-1.md](spec/TASK-1.md) and [spec/TASK-2.md](spec/TASK-2.md): the prompts.
- [AGENTS.md](AGENTS.md): the repository layout and commands, for contributors.
