# Styling Engine Benchmark

How well do AI coding agents style a real component with each styling engine?

This benchmark gives an agent the same unstyled React Aria ComboBox and the same exact visual spec in four projects, one per engine: Tasty, Tailwind CSS, Panda CSS and StyleX. Each project is set up the way its engine recommends today, with every agent harness the engine ships (rules, docs, tools, lint and edit hooks). It then measures what the agent produced:

- the styling code it wrote
- the size and quality of the CSS that code generates
- how closely the result matches the spec
- how well the component can be customized afterwards
- what the agent spent to get there

🚧 Work in progress. The methodology is published before any results.
