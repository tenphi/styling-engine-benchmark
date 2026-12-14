# AGENTS.md

A React app with one component: a ComboBox built on React Aria Components, styled with {{ENGINE}}.

## Files

| File                     | What                                                                             |
| ------------------------ | -------------------------------------------------------------------------------- |
| `src/ComboBox.tsx`       | The ComboBox                                                                     |
| `src/App.tsx`            | A gallery that renders the ComboBox in every state, one `data-case` section each |
| `src/CustomizedDemo.tsx` | A customized ComboBox, shown in the gallery's `custom-*` cases                   |
| `SPEC.md`                | How the ComboBox looks                                                           |
| `TOKENS.md`              | The color tokens                                                                 |

## Commands

| Command           | What                                                                               |
| ----------------- | ---------------------------------------------------------------------------------- |
| `pnpm dev`        | Start the dev server                                                               |
| `pnpm build`      | Build the app                                                                      |
| `pnpm typecheck`  | Check types                                                                        |
| `pnpm lint`       | Lint                                                                               |
| `pnpm format`     | Format with Prettier                                                               |
| `pnpm screenshot` | Build, then save screenshots of the page and of two open lists into `screenshots/` |

The dependencies are installed. There is no network access.
