// The names the app's Tasty config defines, for the ESLint plugin and the
// editor. `setup` is the module that default-exports the config: Tasty's tools
// load it.
import type { TastyValidationConfig } from '@tenphi/eslint-plugin-tasty';
import type { TastyExtensionConfig } from '@tenphi/tasty';

import { colorTokens } from './src/tokens.tasty';

export default {
  setup: './tasty-zero.config.ts',
  tokens: Object.keys(colorTokens),
  states: ['@dark', '@high-contrast'],
} satisfies TastyExtensionConfig & TastyValidationConfig;
