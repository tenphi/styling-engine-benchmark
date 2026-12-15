import babel from '@rolldown/plugin-babel';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

import tastyConfig from './tasty-zero.config';

export default defineConfig({
  plugins: [
    react(),
    // Tasty at build time: each `tastyStatic()` call becomes class names, and
    // its CSS goes into `src/tasty.css`, which the build bundles.
    babel({
      plugins: [
        [
          '@tenphi/tasty/babel-plugin',
          { output: 'src/tasty.css', config: tastyConfig },
        ],
      ],
    }),
  ],
});
