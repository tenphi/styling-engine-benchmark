import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import type { Plugin } from 'vite';

const HERE = dirname(fileURLToPath(import.meta.url));
const BASE_SRC = resolve(HERE, '../fixtures/base/src');
const OWN_SRC = resolve(HERE, 'src');

/**
 * The reference runs the base fixture's gallery with its own ComboBox and
 * CustomizedDemo, as a styled copy of the fixture would.
 */
function useOwnComponents(): Plugin {
  const own = new Set(['./ComboBox', './CustomizedDemo']);
  return {
    name: 'reference-components',
    enforce: 'pre',
    resolveId(source, importer) {
      if (importer?.startsWith(BASE_SRC) && own.has(source)) {
        return join(OWN_SRC, `${source.slice(2)}.tsx`);
      }
      return null;
    },
  };
}

export default defineConfig({
  plugins: [useOwnComponents(), react()],
  resolve: {
    dedupe: ['react', 'react-dom', 'react-aria-components'],
  },
  server: {
    fs: { allow: [resolve(HERE, '..')] },
  },
});
