import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { next, PAGES, stepHeading } from './site';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const scan = async (page: Page) => (await new AxeBuilder({ page }).withTags(TAGS).analyze()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(', ')}`);

for (const path of [...PAGES, '/no-such-page/']) {
  test(`axe: ${path}`, async ({ page }) => {
    await page.goto(path, { waitUntil: 'networkidle' });
    expect(await scan(page)).toEqual([]);
  });
}

test('axe: states of the Setting-Out', async ({ context, browserName }) => {
  // Firefox 159 (Playwright's build) crashes the page when axe-core runs after the Setting-Out has
  // re-rendered — any choice, by mouse or keyboard, even one that changes nothing; reproduced 5/5, and
  // neither removing its live region nor its drawing avoids it. The same choices WITHOUT axe pass in
  // Firefox (settingout.spec.ts) and axe on every page passes in Firefox: the collection's documented
  // test-tool crash (TESTING.md), not a visitor-facing one. Kept in Chromium and WebKit.
  test.skip(browserName === 'firefox', 'Firefox crashes when axe-core runs after the page re-renders (test tooling, documented in TESTING.md)');
  // Each state in a fresh tab, set up before the scan.
  const states: Array<Array<[string, string]>> = [
    [['How wide is the front?', 'Narrow 5 m wide, a terrace']],
    [['The surface', 'Tarmac']],
    [['How wide is the front?', 'Narrow 5 m wide, a terrace'], ['How deep, house to pavement?', 'Deep 11 m from the house to the pavement']],
    [['The surface', 'Gravel in a grid'], ['How many cars?', '3 cars']],
    [['How many cars?', 'None']],
  ];
  for (const state of states) {
    const page = await context.newPage();
    await page.goto('/', { waitUntil: 'networkidle' });
    const so = page.locator('#setting-out');
    for (const [group, option] of state) await so.getByRole('group', { name: group }).getByRole('button', { name: option, exact: true }).click();
    if (state.some(([, o]) => o === 'Tarmac')) await so.getByRole('button', { name: 'Keep a border' }).click();
    expect(await scan(page), state.map(([, o]) => o).join(' + ')).toEqual([]);
    await page.close();
  }
});

test('axe: the request form, step by step, with errors showing, the urgent notice, and the receipt', async ({ page, browserName }) => {
  test.setTimeout(150_000);
  // Firefox 159 (Playwright's build) crashes the page when the form moves to its next step after axe-core
  // has run on it (Phase 07B: reproduced 4/4; the same steps WITHOUT axe pass in Firefox, and axe on every
  // page passes in Firefox). A test-tool crash, not a visitor-facing one: kept in Chromium and WebKit.
  test.skip(browserName === 'firefox', 'Firefox crashes after axe-core runs mid-form (test tooling, documented in TESTING.md)');
  await page.goto('/quote/?service=repairs', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Continue' }).click(); // errors shown
  expect(await scan(page)).toEqual([]);
  await page.getByRole('checkbox', { name: 'Weeds or moss in the joints' }).check();
  await next(page, /The space/);
  await page.getByRole('group', { name: 'Where is the property?' }).getByLabel(/Postcode district/).fill('GL51 6AB');
  await expect(page.getByRole('button', { name: 'Keep only GL51' })).toBeVisible();
  await page.getByRole('button', { name: 'Continue' }).click(); // errors on this step
  expect(await scan(page)).toEqual([]);
  await page.getByRole('group', { name: 'Where is the property?' }).getByLabel('Area or town').fill('Up Hatherley');
  await page.getByRole('radio', { name: 'A detached house' }).check();
  await page.getByRole('checkbox', { name: /The front — the drive/ }).check();
  await next(page, /The surface/);
  await page.getByRole('radio', { name: 'Tarmac', exact: true }).check();
  await next(page, /Ground and timing/);
  await page.getByRole('radio', { name: 'A hole has opened up' }).check();
  await page.getByRole('radio', { name: 'As soon as it can be arranged' }).check();
  await expect(page.locator('.notice--urgent')).toBeVisible();
  expect(await scan(page)).toEqual([]);
  await next(page, /Your details/);
  await page.getByLabel('Your name').fill('Alex Example');
  await page.getByRole('textbox', { name: /^Phone/ }).fill('07700 900177');
  await next(page, /Check and send/);
  expect(await scan(page)).toEqual([]);
  await page.getByRole('button', { name: 'Send request' }).click();
  await expect(page.locator('.receipt')).toBeVisible();
  expect(await scan(page)).toEqual([]);
});

test('keyboard: the skip link leads to the content and focus is always visible', async ({ page, browserName }) => {
  // Safari moves focus to links only with Option+Tab (its default setting).
  const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.keyboard.press(tab);
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press(tab);
    const outline = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return 'none';
      const s = getComputedStyle(el);
      return s.outlineStyle === 'none' || s.outlineWidth === '0px' ? 'none' : s.outlineStyle;
    });
    expect(outline).not.toBe('none');
  }
});

test('reduced motion: no transition runs', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/');
  const duration = await page.locator('.link-arrow').first().evaluate((el) => getComputedStyle(el, '::after').transitionDuration);
  expect(duration).toBe('0s');
  const button = await page.locator('.so-button').first().evaluate((el) => getComputedStyle(el).transitionDuration);
  expect(button).toBe('0s');
  // Nothing on the website animates on its own, with or without reduced motion.
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  await context.close();
});

test('touch targets: links and buttons in the header, the Setting-Out, the form and the footer are at least 44 px high', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of ['/', '/quote/', '/projects/setts-laid-in-fans/', '/services/tarmac/']) {
    await page.goto(path, { waitUntil: 'networkidle' });
    const small = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('header a, header summary, main button, main .choice, main .link-arrow, .so-card a, footer .footer-base a, footer .footer-list a, .crumbs a')]
        .filter((el) => el.offsetParent !== null)
        .filter((el) => el.getBoundingClientRect().height < 44)
        .map((el) => `${el.tagName.toLowerCase()}.${el.className}: ${Math.round(el.getBoundingClientRect().height)}px "${el.textContent?.trim().slice(0, 30)}"`),
    );
    expect(small, path).toEqual([]);
  }
});
