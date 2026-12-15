import js from '@eslint/js';
import betterTailwindcss from 'eslint-plugin-better-tailwindcss';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig([
  globalIgnores(['dist', 'docs', 'screenshots', 'styled-system']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, tseslint.configs.recommended],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ['**/*.mjs'],
    extends: [js.configs.recommended],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    // The gallery page uses its own plain CSS classes, from gallery.css.
    ignores: ['src/App.tsx'],
    extends: [betterTailwindcss.configs.recommended],
    settings: { 'better-tailwindcss': { entryPoint: 'src/index.css' } },
  },
]);
