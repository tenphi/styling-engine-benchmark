// The app's Tasty config. `src/main.tsx` imports it before anything renders,
// and Tasty's tools load it through `setup` in `tasty.config.ts`.
import { configure } from '@tenphi/tasty';

import { colorTokens } from './tokens.tasty.ts';

configure({
  states: {
    '@dark': '@media(prefers-color-scheme: dark)',
    '@high-contrast': '@media(prefers-contrast: more)',
  },
  tokens: colorTokens,
});
