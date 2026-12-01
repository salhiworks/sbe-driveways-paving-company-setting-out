import { expect, test } from '@playwright/test';
import { PAGES } from './site';

// Search engines and visitors without JavaScript get complete pages.
test.use({ javaScriptEnabled: false });

test.describe('without JavaScript', () => {
  for (const path of PAGES) {
    test(`${path} is readable and linked`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('h1')).not.toBeEmpty();
      await expect(page.locator('header nav').first().getByRole('link', { name: 'Surfaces' })).toHaveCount(1);
      await expect(page.locator('footer')).toContainText('Privacy and your request');
      // Text, not an empty shell waiting for a script.
      expect((await page.locator('main').innerText()).length).toBeGreaterThan(200);
    });
  }

  test('the request page offers the phone and email instead of a form that cannot work', async ({ page }) => {
    await page.goto('/quote/');
    await expect(page.getByText('The request form needs JavaScript')).toBeVisible();
    // Any business's phone (a live build has its own, not the demo's).
    await expect(page.getByRole('link', { name: /^phone \(.+\)$/ })).toBeVisible();
    await expect(page.getByText('Loading the form…')).toBeHidden();
  });

  test('a service page carries its description, its quotation note, what it includes and its plan', async ({ page }) => {
    await page.goto('/services/tarmac/');
    await expect(page.getByRole('heading', { level: 1, name: 'Tarmac and asphalt' })).toBeVisible();
    await expect(page.getByText('Quoted after a visit').first()).toBeVisible();
    await expect(page.getByRole('heading', { name: 'What it includes' })).toBeVisible();
    await expect(page.getByText('The water planned to a border or a soakaway')).toBeVisible();
    await expect(page.getByRole('img', { name: /tarmac and asphalt on a typical front/i })).toBeVisible();
  });

  test('the Setting-Out still draws the default plan and reads it out, without its controls', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#setting-out svg.so-drawing')).toBeVisible();
    await expect(page.locator('.so-controls')).toBeHidden();
    await expect(page.locator('.so-card')).toContainText('Two cars, side by side');
    await expect(page.getByText('The plan shows a typical semi with two cars.')).toBeVisible();
    await expect(page.locator('.so-card').getByRole('link', { name: 'Start a request with this plan' })).toHaveAttribute('href', /\/quote\/\?service=block-paving/);
  });

  test('a project page shows every photograph of the project, described', async ({ page }) => {
    await page.goto('/projects/setts-laid-in-fans/');
    const photos = page.locator('img.project-cover, .project-cover img, .gallery img');
    await expect(photos.first()).toBeVisible();
    expect(await photos.count()).toBeGreaterThanOrEqual(1);
    for (const alt of await photos.evaluateAll((els) => els.map((e) => e.getAttribute('alt')))) expect(alt, 'every photograph is described').toBeTruthy();
  });

  test('the menu opens without JavaScript on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/');
    await page.locator('.nav-narrow summary').click();
    await expect(page.locator('.nav-narrow').getByRole('link', { name: 'Contact' })).toBeVisible();
  });
});
