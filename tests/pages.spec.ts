import { expect, test } from '@playwright/test';
import { collectErrors, solidPng, PAGES, sideways, WIDTHS } from './site';

test.describe('every page', () => {
  for (const path of PAGES) {
    test(`${path} — one h1, no errors, every image described, nothing sideways`, async ({ page }) => {
      const errors = collectErrors(page);
      const response = await page.goto(path, { waitUntil: 'networkidle' });
      expect(response?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('main')).toBeVisible();
      // Every image has an alternative text attribute (empty only when a link or caption already names it).
      expect(await page.locator('img:not([alt])').count()).toBe(0);
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 900 });
        expect(await sideways(page), `${path} at ${width}px`).toBeLessThanOrEqual(0);
      }
      expect(errors).toEqual([]);
    });
  }
});

test('a built page is drawn once: when nothing changed since the build, its live refresh changes nothing', async ({ page }) => {
  test.skip(!!process.env.CARTWAY_URL, 'a live build may have been published to since its last build');
  for (const path of ['/', '/projects/setts-laid-in-fans/', '/services/resin-bound/', '/quote/']) {
    await page.goto(path);
    await expect(page.locator('html')).toHaveAttribute('data-live-data', 'unchanged');
  }
});

test('an unknown address answers 404 with a "Page not found" page and the way back', async ({ page }) => {
  const errors = collectErrors(page);
  const response = await page.goto('/no-such-page/', { waitUntil: 'networkidle' });
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Home' }).first()).toBeVisible();
  expect(errors).toEqual([]);
});

test('the header menu works on a phone, and the current page is marked', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/about/');
  const menu = page.locator('.nav-narrow summary');
  await expect(menu).toBeVisible();
  await menu.click();
  const about = page.locator('.nav-narrow').getByRole('link', { name: 'About', exact: true });
  await expect(about).toHaveAttribute('aria-current', 'page');
  await page.locator('.nav-narrow').getByRole('link', { name: 'Surfaces' }).click();
  await expect(page).toHaveURL(/\/services\/$/);
});

test('the hero draws a plan of a front garden, with the paving shown as a detail', async ({ page }) => {
  await page.goto('/');
  const plan = page.getByRole('img', { name: /A plan of a front garden, seen from above/ });
  await expect(plan).toBeVisible();
  await expect(page.locator('.hp-detail img')).toHaveAttribute('alt', /herringbone/);
  await expect(page.locator('.hero-plan figcaption')).toContainText('not to scale');
});

test('the services are a drawing’s key: drive surfaces on a board, the rest as rows, each with its swatch and page', async ({ page }) => {
  await page.goto('/');
  const key = page.locator('.services-section .service-key');
  await expect(key.getByRole('region', { name: 'Surfaces for a drive' }).locator('.service-card')).toHaveCount(5);
  await expect(key.getByRole('region', { name: 'Around the house' }).locator('.service-row')).toHaveCount(2);
  await expect(key.getByRole('region', { name: 'Underneath and after' }).locator('.service-row')).toHaveCount(2);
  await expect(key.getByRole('region', { name: 'Not decided yet' }).locator('.service-row')).toHaveCount(1);
  await expect(key.locator('.swatch')).toHaveCount(10);
  await expect(key.getByRole('region', { name: 'Surfaces for a drive' })).toContainText('The rain drains through');
  await key.getByRole('link', { name: /Gravel drives/ }).click();
  await expect(page).toHaveURL(/\/services\/gravel\/$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Gravel drives' })).toBeVisible();
});

test('the home page says what is checked before anything is dug, and that it is not an emergency line', async ({ page }) => {
  await page.goto('/');
  const checks = page.locator('section.checks');
  await expect(checks.getByRole('heading', { level: 2, name: 'Before anything is dug' })).toBeVisible();
  for (const title of ['Front gardens and the 5 m² rule', 'The kerb is the council’s', 'Below the damp-proof course', 'What runs underneath', 'Listed houses and conservation areas', 'Trees and their roots']) await expect(checks.getByRole('heading', { level: 3, name: title })).toBeVisible();
  await expect(checks).toContainText('150 mm below the damp-proof course');
  await expect(checks).toContainText('Gloucestershire County Council');
  await expect(checks.getByRole('note')).toContainText('call the water company');
  await expect(checks.getByRole('note')).toContainText('0800 111 999');
});

test('a drive surface’s page shows it on the plan, with its rain and the planning rule, and links to the Setting-Out', async ({ page }) => {
  await page.goto('/services/resin-bound/');
  const plan = page.locator('.service-plan');
  await expect(plan.getByRole('img', { name: /resin-bound surfaces on a typical front/i })).toBeVisible();
  await expect(plan).toContainText('as long as the base drains too');
  await plan.getByRole('link', { name: 'Set out your own front' }).click();
  await expect(page).toHaveURL(/\/\?surface=resin#setting-out$/);
  await expect(page.locator('#setting-out').getByRole('button', { name: 'Resin-bound' })).toHaveAttribute('aria-pressed', 'true');
  // Services that are not a surface have no plan.
  await page.goto('/services/repairs/');
  await expect(page.locator('.service-plan')).toHaveCount(0);
});

test('examples: filtering by service, and the demonstration label on every example', async ({ page }) => {
  await page.goto('/projects/', { waitUntil: 'networkidle' });
  const count = await page.locator('.project-tile').count();
  expect(count).toBeGreaterThan(1);
  await page.getByRole('button', { name: 'Natural stone and setts', exact: true }).click();
  const setts = await page.locator('.project-tile').count();
  expect(setts).toBeGreaterThan(0);
  expect(setts).toBeLessThan(count);
  await expect(page.getByRole('status')).toHaveText(`${setts} ${setts === 1 ? 'example' : 'examples'} shown`);
  await page.getByRole('button', { name: 'All', exact: true }).click();
  await expect(page.locator('.project-tile')).toHaveCount(count);
  await page.locator('.project-tile-link').first().click();
  await expect(page.getByText("Demonstration example — stock photographs, not this business's own work.")).toBeVisible();
});

test('before and after: an owner pairs two photos, and visitors get a slider that works with the keyboard', async ({ page }) => {
  test.skip(!!process.env.CARTWAY_URL, 'uses the demo dashboard');
  // The bundled demo has no before/after (no genuine matching stock pair exists), so the owner adds
  // one in the demo dashboard — with two plain synthetic images, never unrelated photographs.
  await page.goto('/admin/');
  await page.getByRole('button', { name: /sign in/i }).first().click();
  await page.getByRole('button', { name: 'Sign out' }).first().waitFor();
  await page.goto('/admin/#/projects');
  await page.getByRole('link', { name: /Setts in rows/ }).first().click();
  await page.locator('#sbe-photos input[type=file]').setInputFiles([
    { name: 'before.png', mimeType: 'image/png', buffer: await solidPng(640, 427, [168, 150, 132]) },
    { name: 'after.png', mimeType: 'image/png', buffer: await solidPng(640, 427, [61, 75, 88]) },
  ]);
  for (const [n, role] of [[2, 'Before'], [3, 'After']] as const) {
    await page.getByLabel(`Describe photo ${n}`).fill(`Test image ${role.toLowerCase()}`);
    await page.locator('#sbe-photos .sbe-image-card').nth(n - 1).getByLabel('Shows').selectOption({ label: role });
  }
  await page.getByRole('button', { name: 'Save photos' }).click();
  await expect(page.getByText('Photos saved')).toBeVisible();
  await page.goto('/projects/setts-in-rows/', { waitUntil: 'networkidle' });
  const slider = page.getByRole('slider', { name: /Compare before and after/ });
  await expect(slider).toHaveValue('50');
  await slider.focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(slider).toHaveValue('52');
  await expect(slider).toHaveAttribute('aria-valuetext', '52% before, 48% after');
  const clip = await page.locator('.before-after-before').evaluate((el) => getComputedStyle(el).clipPath);
  expect(clip).toContain('48%');
});

test('the demo is never indexed and says it is a demo on every page', async ({ page, request }) => {
  test.skip(!!process.env.CARTWAY_URL, 'a live build is indexable by design (checked by the live rehearsal)');
  for (const path of ['/', '/services/block-paving/', '/quote/']) {
    await page.goto(path);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
    await expect(page.getByRole('note').first()).toContainText('Demo website');
  }
  expect((await request.get('/sitemap.xml')).status()).toBe(404);
  expect(await (await request.get('/robots.txt')).text()).toContain('Disallow: /');
});

test('an address without its final slash is sent to the page with it', async ({ request }) => {
  test.skip(!!process.env.CARTWAY_URL, 'the local server answers like Hostinger; a live host is checked by the rehearsal');
  const response = await request.get('/services', { maxRedirects: 0 });
  expect(response.status()).toBe(301);
  expect(response.headers()['location']).toBe('/services/');
});
