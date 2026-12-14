import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import '../../tokens/generated/tokens.css';
import '../../fixtures/base/src/gallery.css';
import { App } from '../../fixtures/base/src/App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
