/**
 * Saves screenshots of the built gallery into `screenshots/`:
 *
 * - `page.png`: the whole page.
 * - `open.png`: the `selected` case with its list open.
 * - `open-custom.png`: the `custom-selected` case with its list open.
 *
 * `pnpm screenshot` builds first, then runs this script.
 */
import { mkdirSync } from 'node:fs';

import { chromium } from 'playwright';
import { preview } from 'vite';

const server = await preview({
  preview: { port: 0, open: false },
  logLevel: 'silent',
});
const url = server.resolvedUrls?.local[0];
if (!url) throw new Error('The preview server did not start.');

const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
  });
  await page.goto(url);
  await page.waitForSelector('[data-part="root"]');
  mkdirSync('screenshots', { recursive: true });
  await page.screenshot({ path: 'screenshots/page.png', fullPage: true });

  for (const [file, name] of [
    ['open.png', 'selected'],
    ['open-custom.png', 'custom-selected'],
  ]) {
    const section = page.locator(`[data-case="${name}"]`);
    await section.evaluate((element) => {
      element.scrollIntoView({ block: 'start' });
      element.ownerDocument.defaultView?.scrollBy(0, -16);
    });
    // Let the scroll settle: React Aria closes an open list on scroll.
    await page.waitForTimeout(100);
    await section.locator('[data-part="button"]').click();
    const popover = page.locator('[data-part="popover"]');
    await popover.waitFor();
    await page.mouse.move(1, 1);
    await page.waitForTimeout(400);
    const a = await section.boundingBox();
    const b = await popover.boundingBox();
    if (a && b) {
      const x = Math.max(0, Math.min(a.x, b.x) - 16);
      const y = Math.max(0, Math.min(a.y, b.y) - 16);
      await page.screenshot({
        path: `screenshots/${file}`,
        clip: {
          x,
          y,
          width: Math.max(a.x + a.width, b.x + b.width) + 16 - x,
          height: Math.max(a.y + a.height, b.y + b.height) + 16 - y,
        },
      });
    }
    await page.keyboard.press('Escape');
    await popover.waitFor({ state: 'detached' });
  }
  console.log(
    'Saved screenshots/page.png, screenshots/open.png and screenshots/open-custom.png',
  );
} finally {
  await browser.close();
  await new Promise((resolve) => server.httpServer.close(resolve));
}
