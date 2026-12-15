// The app's Tasty config for build time: the Babel plugin in `vite.config.ts`
// loads it, and Tasty's tools load it through `setup` in `tasty.config.ts`.
import type { TastyZeroConfig } from '@tenphi/tasty/babel-plugin';

import { colorTokens } from './src/tokens.tasty';

export default {
  states: {
    '@dark': '@media(prefers-color-scheme: dark)',
    '@high-contrast': '@media(prefers-contrast: more)',
  },
  tokens: colorTokens,
} satisfies TastyZeroConfig;
