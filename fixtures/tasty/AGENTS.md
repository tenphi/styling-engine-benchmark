## Tasty

- Tasty at runtime: `tasty()` components inject their CSS as they render. `src/tasty-setup.ts` calls `configure()`, and `src/main.tsx` imports it first.
- The color tokens are Tasty color tokens (`#field`), defined in `src/tokens.tasty.ts` and registered by `src/tasty-setup.ts`.
- `tasty.config.ts` lists the names the config defines, for the ESLint plugin and Tasty's tools.
- `pnpm lint` runs `@tenphi/eslint-plugin-tasty`.
- Tasty's rules, docs and tools come through harnesspm: see the block at the top of this file.
