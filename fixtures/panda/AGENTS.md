## Panda CSS

This project uses Panda CSS. Use the official Panda skills (`panda-css`, `panda-css-theming`). Prefer css(), patterns, and recipes. Never invent token names or write Tailwind classes.

- Panda CSS v2 with `@pandacss/vite`. The config is `panda.config.ts`. `styled-system/` is generated: `pnpm prepare` regenerates it.
- The color tokens are semantic tokens, defined in `tokens.ts`.
- The Panda MCP server is set up in `.mcp.json`, and the Panda skills are in `.claude/skills/`.
- `pnpm lint` runs `@pandacss/eslint-plugin`.
- Panda's documentation is in `docs/panda/llms-full.txt`.
