# Styling Engine Benchmark

How well do AI coding agents style a real component with each styling engine?

This benchmark gives an agent the same unstyled React Aria ComboBox and the same exact visual spec in five projects, one per engine: Tasty (at runtime and zero-runtime), Tailwind CSS, Panda CSS and StyleX. Each project is set up the way its engine recommends today, with every agent harness the engine ships (rules, docs, tools, lint and edit hooks). It then measures what the agent produced:

- the styling code it wrote
- the size and quality of the CSS that code generates
- how closely the result matches the spec
- how well the component can be customized afterwards
- what the agent spent to get there

## Results

**[RESULTS.md](RESULTS.md)** has the comparison table and what it means. In short, from 30 runs of Opus and Sonnet in Claude Code (3 per engine and model):

- **Spec conformance:** Tasty passed every check in all 6 Opus runs, in both variants; Panda in 2 of 3, StyleX in 1 of 3, Tailwind in none. Sonnet passed every check in 1 run of 15, a Tasty one.
- **CSS quality:** Tasty's state maps compile to selectors that exclude one another, so its CSS has no rules competing for the same property (one exception in 12 zero-runtime tasks). Tailwind's has 33 to 62 such pairs of rules (medians), Panda's 20 to 42, StyleX's 1 to 11.
- **Customization:** no Tasty customization needed a hand-written state guard; 12 of 18 in the other engines did.
- **Costs:** Tasty's CSS is the largest in raw bytes, runtime Tasty injects about 22 KB, agents read the most docs for it, and it is not the cheapest to run.

The results come before the 5 counted runs per engine and model the methodology plans, and Tasty's author maintains this benchmark: [RESULTS.md](RESULTS.md#what-these-results-cant-tell) says what that means.

## Status

| Phase | What                                                                                                                  | State                                                                                                                                                                           |
| ----- | --------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1     | Spec, task prompts, color tokens, unstyled fixture, plain-CSS reference, hidden checks, [methodology](METHODOLOGY.md) | ✅                                                                                                                                                                              |
| 2     | One fixture per engine with its full harness, and an expert reference port each                                       | ⏳ All five ready; reference ports to do                                                                                                                                        |
| 3     | Measuring tools: code size, generated CSS, harness use, cost, the customization judge                                 | ✅ The judge's verdicts await the maintainer's review                                                                                                                           |
| 4     | Pilot, comparison rounds, then 5 runs per engine and task, and the report                                             | ⏳ [Pilot](runs/pilot/REPORT.md), [compare-1](runs/compare-1/REPORT.md) and [compare-2](runs/compare-2/REPORT.md) done, [results](RESULTS.md) published; the counted runs to do |

## Where to start

- [RESULTS.md](RESULTS.md): the comparison, and what the checks don't show.
- [METHODOLOGY.md](METHODOLOGY.md): what is measured and how, fixed before the runs.
- [spec/SPEC.md](spec/SPEC.md): the ComboBox every agent styles.
- [spec/TASK-1.md](spec/TASK-1.md) and [spec/TASK-2.md](spec/TASK-2.md): the prompts.
- [AGENTS.md](AGENTS.md): the repository layout and commands, for contributors.
