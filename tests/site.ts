// Shared by the tests: the website's addresses and small helpers.
import { expect, type Page } from '@playwright/test';

export const SERVICES = ['block-paving', 'resin-bound', 'tarmac', 'gravel', 'stone-and-setts', 'patios', 'paths-and-steps', 'drainage', 'repairs', 'drive-planning'];
export const PROJECTS = [
  'red-herringbone-at-forty-five-degrees',
  'setts-laid-in-fans',
  'a-sandstone-side-path',
  'clay-pavers-on-a-sand-bed',
  'blocks-set-to-a-string-line',
  'a-path-with-a-palisade-edge',
  'setts-in-rows',
  'grates-in-wet-paving',
];
export const PAGES = [
  '/',
  '/services/',
  ...SERVICES.map((s) => `/services/${s}/`),
  '/projects/',
  ...PROJECTS.map((p) => `/projects/${p}/`),
  '/about/',
  '/areas/',
  '/contact/',
  '/quote/',
  '/privacy/',
];
export const WIDTHS = [1440, 1280, 768, 390, 320];

/** Errors React or the page reports (a hydration mismatch shows here). */
export function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/Failed to load resource: the server responded with a status of 404/.test(m.text())) errors.push(m.text());
  });
  return errors;
}

/** How far the page scrolls sideways (0 = it fits). */
export const sideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/**
 * A plain, single-colour PNG — a synthetic test image, never a photograph. The
 * before/after test uploads two of these as an owner would upload a real pair
 * (the bundled demo has no before/after: no genuine matching stock pair exists).
 */
export async function solidPng(width: number, height: number, [r, g, b]: [number, number, number]): Promise<Buffer> {
  const zlib = await import('node:zlib');
  const row = Buffer.alloc(1 + width * 3);
  for (let x = 0; x < width; x++) row.set([r, g, b], 1 + x * 3);
  const raw = Buffer.concat(Array.from({ length: height }, () => row));
  const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (buf: Buffer) => { let c = 0xffffffff; for (const byte of buf) c = crcTable[(c ^ byte) & 0xff]! ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (type: string, data: Buffer) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(width, 0); ihdr.writeUInt32BE(height, 4); ihdr.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

/** The heading of a form step, once it is showing (WebKit can lose a click under load: wait for it before acting). */
export const stepHeading = (page: Page, name: RegExp) => expect(page.getByRole('heading', { level: 2, name })).toBeVisible();

/**
 * Press "Continue" and wait for the next step. Under a heavy load a click can
 * be lost (WebKit, Firefox): press again only when the form is provably still
 * on the same step.
 */
export async function next(page: Page, to: RegExp) {
  const heading = page.getByRole('heading', { level: 2, name: to });
  await page.getByRole('button', { name: 'Continue' }).click();
  try {
    await expect(heading).toBeVisible({ timeout: 8_000 });
  } catch {
    if (!(await heading.isVisible()) && (await page.getByRole('alert').count()) === 0) await page.getByRole('button', { name: 'Continue' }).click();
    await expect(heading).toBeVisible();
  }
}

/** The request form for a repair, filled in up to its last step ("Check and send"): the shortest way through. */
export async function repairToCheck(page: Page, { area = 'Prestbury', name = 'Rowan Example', email = 'rowan@cartway-visitor.example' } = {}) {
  await page.goto('/quote/?service=repairs', { waitUntil: 'networkidle' });
  await stepHeading(page, /The work/);
  await expect(page.getByRole('radio', { name: /Repairs and re-laying/ })).toBeChecked();
  await page.getByRole('checkbox', { name: 'Sunken or rocking blocks or slabs' }).check();
  await next(page, /The space/);
  await page.getByRole('group', { name: 'Where is the property?' }).getByLabel('Area or town').fill(area);
  await page.getByRole('radio', { name: 'A semi-detached house' }).check();
  await page.getByRole('checkbox', { name: /The front — the drive/ }).check();
  await next(page, /The surface/);
  await page.getByRole('radio', { name: 'Block paving', exact: true }).check();
  await next(page, /Ground and timing/);
  await page.getByRole('radio', { name: 'In the next two or three months' }).check();
  await next(page, /Your details/);
  await page.getByLabel('Your name').fill(name);
  await page.getByRole('textbox', { name: /^Email/ }).fill(email);
  await next(page, /Check and send/);
}
