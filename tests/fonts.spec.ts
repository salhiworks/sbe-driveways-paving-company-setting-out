// A late web font must not re-wrap the hero (Phase 07B). The metric-matched
// fallback faces (src/styles/index.css, measured by scripts/measure-fonts.mjs)
// keep the headline, the introduction and the buttons on the same lines
// whether Anybody and Host Grotesk have arrived or not. Measured where the
// fallback's local fonts exist (macOS, Windows).
import { expect, test, type Page } from '@playwright/test';

async function heroLines(page: Page) {
  return page.evaluate(() => {
    const lines = (sel: string) => {
      const el = document.querySelector<HTMLElement>(sel);
      if (!el) return -1;
      const lh = parseFloat(getComputedStyle(el).lineHeight);
      return Math.round(el.getBoundingClientRect().height / lh);
    };
    return { title: lines('.hero-title'), intro: lines('.hero-intro'), actions: Math.round(document.querySelector('.hero-actions')!.getBoundingClientRect().height) };
  });
}

for (const width of [1440, 390]) {
  test(`at ${width}px the hero keeps its lines when the web fonts are late`, async ({ browser, browserName }) => {
    test.skip(browserName !== 'chromium', 'the fallback sizes were measured in Chromium (scripts/measure-fonts.mjs)');
    const withFont = await browser.newPage({ viewport: { width, height: 900 } });
    await withFont.goto('/', { waitUntil: 'networkidle' });
    await withFont.evaluate(() => document.fonts.ready);
    const hasLocalFonts = await withFont.evaluate(() => {
      const w = (family: string) => {
        const s = document.createElement('span');
        s.textContent = 'Set out on paper before anything is dug.';
        Object.assign(s.style, { position: 'absolute', fontFamily: family, fontSize: '40px', whiteSpace: 'nowrap' });
        document.body.append(s);
        const width = s.getBoundingClientRect().width;
        s.remove();
        return width;
      };
      return ['Verdana', 'Arial'].every((f) => w(`'${f}', monospace`) !== w('monospace'));
    });
    test.skip(!hasLocalFonts, 'the local fallback fonts (Verdana, Arial) are not installed on this machine');
    const real = await heroLines(withFont);
    const noFont = await browser.newPage({ viewport: { width, height: 900 } });
    await noFont.route(/\.woff2?$/, (route) => route.abort());
    await noFont.goto('/', { waitUntil: 'networkidle' });
    expect(await noFont.evaluate(() => [...document.fonts].some((f) => /Anybody Variable|Host Grotesk Variable/.test(f.family) && f.status === 'loaded'))).toBe(false);
    const fallback = await heroLines(noFont);
    expect(fallback, `web font ${JSON.stringify(real)} / fallback ${JSON.stringify(fallback)}`).toEqual(real);
    await withFont.close();
    await noFont.close();
  });
}
