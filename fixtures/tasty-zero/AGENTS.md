## Tasty

- Tasty at build time (zero-runtime): style with `tastyStatic()` from `@tenphi/tasty/static`. The Babel plugin in `vite.config.ts` turns each call into class names and writes their CSS into `src/tasty.css`, which the build bundles. Nothing styles the page at runtime: don't use `tasty()` or Tasty's other runtime functions.
- The color tokens are Tasty color tokens (`#field`), defined in `src/tokens.tasty.ts` and registered by `tasty-zero.config.ts`, the config the Babel plugin loads.
- `tasty.config.ts` lists the names the config defines, for the ESLint plugin and Tasty's tools.
- `pnpm lint` runs `@tenphi/eslint-plugin-tasty`.
- Tasty's rules, docs and tools come through harnesspm: see the block at the top of this file.
