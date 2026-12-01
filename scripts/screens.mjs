#!/usr/bin/env node
// Visual review (PRODUCTION-WORKFLOW §8): every page type at 1440, 1280, 768,
// 390 and 320 px, the request form step by step, the receipt and the demo
// dashboard, as compressed JPEGs. Against a served demo build:
//   npm run build:demo && node scripts/serve.mjs dist --port 4200 &
//   node scripts/screens.mjs <out-dir> [http://127.0.0.1:4200] [--admin-only] [--widths=1440,390]
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const out = path.resolve(args[0] ?? 'screens');
const base = args[1] ?? 'http://127.0.0.1:4200';
fs.mkdirSync(out, { recursive: true });
const only = process.argv.find((a) => a.startsWith('--widths='));
const WIDTHS = only ? only.slice(9).split(',').map(Number) : [1440, 1280, 768, 390, 320];
const PAGES = {
  home: '/',
  services: '/services/',
  service: '/services/block-paving/',
  'service-repairs': '/services/repairs/',
  projects: '/projects/',
  project: '/projects/setts-laid-in-fans/',
  about: '/about/',
  areas: '/areas/',
  contact: '/contact/',
  privacy: '/privacy/',
  notfound: '/no-such-page/',
};
// --only=home,areas: just those pages, without the form, the Cut Lines states or the dashboard.
const onlyArg = process.argv.find((a) => a.startsWith('--only='));
const ONLY = onlyArg ? onlyArg.slice(7).split(',') : null;
if (ONLY) for (const name of Object.keys(PAGES)) if (!ONLY.includes(name)) delete PAGES[name];
const sharp = (await import('sharp')).default;
const save = async (page, name, full = true) => {
  const buf = await page.screenshot({ fullPage: full, type: 'png', timeout: 180_000 });
  const meta = await sharp(buf).metadata();
  const w = Math.min(meta.width, 900);
  await sharp(buf).resize({ width: w }).jpeg({ quality: 58, mozjpeg: true }).toFile(path.join(out, `${name}.jpg`));
};
const browser = await chromium.launch();
const adminOnly = process.argv.includes('--admin-only');
for (const width of adminOnly ? [] : WIDTHS) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  page.setDefaultTimeout(180_000);
  for (const [name, url] of Object.entries(PAGES)) {
    await page.goto(base + url, { waitUntil: 'load', timeout: 180_000 });
    // Load the lazy photographs before a full-page capture.
    await page.evaluate(async () => {
      for (const img of document.querySelectorAll('img')) img.loading = 'eager';
      await Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; }))));
    });
    // Scroll through once so every photograph is decoded before the full-page capture.
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } window.scrollTo(0, 0); });
    await page.waitForTimeout(600);
    await save(page, `${name}-${width}`);
  }
  if (ONLY) { await page.close(); continue; }
  // The form, step by step (from the Setting-Out's link: block paving, two cars, a path and a border, a new kerb).
  await page.goto(base + '/quote/?service=block-paving&where=front&cars=two&size=40-80&uses=path%2Cplanting&kerb=new', { waitUntil: 'load', timeout: 180_000 });
  await page.getByRole('heading', { level: 2, name: /The work/ }).waitFor();
  await save(page, `quote-1-work-${width}`);
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('heading', { level: 2, name: /The space/ }).waitFor();
  await page.getByRole('group', { name: 'Where is the property?' }).getByLabel('Area or town').fill('Leckhampton');
  await page.getByRole('group', { name: 'Where is the property?' }).getByLabel(/Postcode district/).fill('GL53 0AB');
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('alert').waitFor();
  await save(page, `quote-2-space-error-${width}`);
  await page.getByRole('button', { name: 'Keep only GL53' }).click();
  await page.getByRole('radio', { name: 'A semi-detached house' }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('heading', { level: 2, name: /The surface/ }).waitFor();
  await page.getByRole('radio', { name: 'Clay pavers — brick-like' }).check();
  await page.getByRole('radio', { name: 'Herringbone' }).check();
  await save(page, `quote-3-surface-${width}`);
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('heading', { level: 2, name: /Ground and timing/ }).waitFor();
  await page.getByRole('radio', { name: 'Old concrete' }).check();
  await page.getByRole('checkbox', { name: 'It runs out onto the pavement' }).check();
  await page.getByRole('radio', { name: 'Ready for a quotation' }).check();
  await page.getByRole('radio', { name: 'In the spring or summer' }).check();
  await save(page, `quote-4-ground-${width}`);
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByLabel('Your name').fill('Rowan Example');
  await page.getByRole('textbox', { name: /^Email/ }).fill('rowan@cartway-visitor.example');
  await save(page, `quote-5-you-${width}`);
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('heading', { level: 2, name: /Check and send/ }).waitFor();
  await save(page, `quote-6-check-${width}`);
  await page.getByRole('button', { name: 'Send request' }).click();
  await page.locator('.receipt').waitFor();
  await save(page, `quote-7-receipt-${width}`);
  // The urgent notice (a repair: a hole has opened up).
  await page.goto(base + '/quote/?service=repairs', { waitUntil: 'load', timeout: 180_000 });
  await page.getByRole('heading', { level: 2, name: /The work/ }).waitFor();
  await page.getByRole('checkbox', { name: 'Sunken or rocking blocks or slabs' }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('heading', { level: 2, name: /The space/ }).waitFor();
  await page.getByRole('group', { name: 'Where is the property?' }).getByLabel('Area or town').fill('Prestbury');
  await page.getByRole('radio', { name: 'A semi-detached house' }).check();
  await page.getByRole('checkbox', { name: /The front — the drive/ }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('heading', { level: 2, name: /The surface/ }).waitFor();
  await page.getByRole('radio', { name: 'Block paving', exact: true }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('heading', { level: 2, name: /Ground and timing/ }).waitFor();
  await page.getByRole('radio', { name: 'A hole has opened up' }).check();
  await save(page, `quote-urgent-${width}`, false);
  await page.close();
}
// The Setting-Out in other states: a narrow front with two cars (one does not fit); deep, so they
// fit one behind the other; tarmac without a border (channel and soakaway); gravel; no cars.
for (const width of adminOnly || ONLY ? [] : [1440, 390]) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.goto(base + '/', { waitUntil: 'load', timeout: 180_000 });
  const so = page.locator('#setting-out');
  const choose = (group, option) => so.getByRole('group', { name: group }).getByRole('button', { name: option, exact: true }).click();
  const shot = async (name) => {
    await page.waitForTimeout(250);
    await sharp(await so.screenshot()).resize({ width: Math.min(width, 900) }).jpeg({ quality: 62, mozjpeg: true }).toFile(path.join(out, `setting-out-${name}-${width}.jpg`));
  };
  await shot('default');
  await choose('How wide is the front?', 'Narrow 5 m wide, a terrace');
  await shot('narrow-two-cars');
  await choose('How deep, house to pavement?', 'Deep 11 m from the house to the pavement');
  await shot('narrow-deep');
  await choose('How wide is the front?', 'Medium 8 m wide, a semi');
  await choose('The surface', 'Tarmac');
  await so.getByRole('button', { name: 'Keep a border' }).click();
  await shot('tarmac-no-border');
  await choose('The surface', 'Gravel in a grid');
  await choose('How many cars?', '3 cars');
  await choose('How wide is the front?', 'Wide 12 m wide, a detached house');
  await shot('wide-gravel-three');
  await page.close();
}
// The demo dashboard (the engine's), signed in.
for (const width of ONLY ? [] : [1440, 390]) {
  // Signed in at desktop width (the demo's sign-in button), then shown at this width.
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.setDefaultTimeout(180_000);
  await page.goto(base + '/admin/', { waitUntil: 'networkidle', timeout: 180_000 });
  await page.waitForTimeout(1500);
  await page.getByRole('button', { name: /sign in/i }).first().click();
  await page.getByRole('button', { name: 'Sign out' }).first().waitFor({ timeout: 180_000 });
  await page.setViewportSize({ width, height: 900 });
  await page.waitForTimeout(1500);
  await save(page, `admin-leads-${width}`, false);
  await page.goto(base + '/admin/#/website', { waitUntil: 'load' });
  await page.waitForTimeout(1200);
  await save(page, `admin-website-${width}`, false);
  await page.close();
}
await browser.close();
console.log(`screens in ${out}`);
