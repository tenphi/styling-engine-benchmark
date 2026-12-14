import { defineConfig } from '@pandacss/dev';

import { colors, conditions } from './tokens';

export default defineConfig({
  presets: ['@pandacss/preset-base', '@pandacss/preset-panda'],
  // Whether to use css reset
  preflight: true,

  // Where to look for your css declarations
  include: ['./src/**/*.{js,jsx,ts,tsx}'],

  // Files to exclude
  exclude: [],

  // Generates JSX utilities with options of React, Preact, Solid, Vue
  jsxFramework: 'react',

  // The output directory for your css system
  outdir: 'styled-system',

  conditions: {
    extend: conditions,
  },

  theme: {
    extend: {
      semanticTokens: { colors },
    },
  },
});
