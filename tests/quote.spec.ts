import { expect, test, type Page } from '@playwright/test';
import { collectErrors, next, repairToCheck, stepHeading } from './site';

async function openForm(page: Page, query = '') {
  await page.goto('/quote/' + query, { waitUntil: 'networkidle' });
  await stepHeading(page, /The work/);
}
const place = (page: Page) => page.getByRole('group', { name: 'Where is the property?' });

test('a block-paved drive from the first step to a receipt: six steps, a review, and a receipt that says it is a demo', async ({ page }) => {
  const errors = collectErrors(page);
  await openForm(page);
  await expect(page.getByRole('listitem').filter({ hasText: 'The work' }).first()).toHaveAttribute('aria-current', 'step');
  await page.getByRole('radio', { name: /Block paving/ }).check();
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(page.getByRole('heading', { level: 2, name: /The space/ })).toBeFocused();
  await expect(page.getByText('An area and a postcode district only')).toBeVisible();
  await place(page).getByLabel('Area or town').fill('Leckhampton');
  await place(page).getByLabel(/Postcode district/).fill('GL53');
  await page.getByRole('radio', { name: 'A semi-detached house' }).check();
  await page.getByRole('checkbox', { name: /The front — the drive/ }).check();
  await page.getByRole('radio', { name: /About 20 to 40 m²/ }).check();
  await page.getByRole('radio', { name: 'Two', exact: true }).check();
  await page.getByRole('checkbox', { name: 'A path to the front door' }).check();
  await page.getByRole('checkbox', { name: 'A duct for a future car charger' }).check();
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(page.getByRole('heading', { level: 2, name: /The surface/ })).toBeFocused();
  await page.getByRole('radio', { name: 'Clay pavers — brick-like' }).check();
  await page.getByRole('radio', { name: 'Herringbone' }).check();
  await page.getByRole('button', { name: 'Continue' }).click();

  await expect(page.getByRole('heading', { level: 2, name: /Ground and timing/ })).toBeFocused();
  await page.getByRole('radio', { name: 'Old concrete' }).check();
  await page.getByRole('radio', { name: 'No — it would need a new one' }).check();
  await page.getByRole('checkbox', { name: 'It runs out onto the pavement' }).check();
  await page.getByRole('radio', { name: 'Ready for a quotation' }).check();
  await page.getByRole('radio', { name: 'In the spring or summer' }).check();
  await page.getByLabel(/Anything else we should know/).fill('A manhole cover near the front door.');
  await next(page, /Your details/);

  await page.getByLabel('Your name').fill('Rowan Example');
  await page.getByRole('textbox', { name: /^Email/ }).fill('rowan@cartway-visitor.example');
  await page.getByRole('radio', { name: 'Email', exact: true }).check();
  await next(page, /Check and send/);

  const review = page.locator('.review');
  for (const words of ['Block paving', 'Leckhampton, GL53', 'A semi-detached house', 'About 20 to 40 m²', 'A duct for a future car charger', 'Clay pavers — brick-like', 'Herringbone', 'No — it would need a new one', 'It runs out onto the pavement']) await expect(review).toContainText(words);
  await expect(page.getByText('This asks for a visit and a quotation — it is not a booking.')).toBeVisible();
  await page.getByRole('button', { name: 'Send request' }).click();

  const receipt = page.locator('.receipt');
  await expect(receipt).toBeFocused();
  await expect(receipt).toContainText('Demo request recorded');
  await expect(receipt).toContainText('Demo request — it was not sent to anyone.');
  await expect(receipt.locator('.receipt-reference')).not.toBeEmpty();
  await expect(receipt).toContainText('Nothing is booked unless you accept the quotation.');
  await page.getByRole('button', { name: 'Start another request' }).click();
  await stepHeading(page, /The work/);
  expect(errors).toEqual([]);
});

test('a step cannot be skipped: the problems are listed, linked and the first one focused', async ({ page }) => {
  await openForm(page);
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('alert')).toContainText('Choose a service.');
  await expect(page.getByRole('radio', { name: /Block paving/ })).toBeFocused();
  await page.getByRole('radio', { name: /Paths, steps and edging/ }).check();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('alert')).toContainText('Which parts? This is required.');
  await expect(page.getByRole('group', { name: 'Which parts?' })).toHaveAttribute('aria-describedby', /error/);
});

test('a hole that has opened up brings the urgent notice: keep away, the water company or the council, gas 0800 111 999', async ({ page }) => {
  await repairToCheck(page);
  await page.getByRole('button', { name: /Change\s*ground and timing/ }).click();
  await stepHeading(page, /Ground and timing/);
  await expect(page.locator('.notice--urgent')).toHaveCount(0);
  await page.getByRole('radio', { name: 'A hole has opened up' }).check();
  const notice = page.locator('.notice--urgent');
  await expect(notice).toContainText('This form is not an emergency line.');
  await expect(notice).toContainText('call the water company');
  await expect(notice).toContainText('0800 111 999');
  await page.getByRole('radio', { name: 'No — it has happened slowly' }).check();
  await expect(notice).toHaveCount(0);
});

test('the form asks what a paving contractor needs — never a street address, codes, when the home is empty, or bank details', async ({ page }) => {
  await openForm(page, '?service=drive-planning');
  await page.getByRole('button', { name: 'Continue' }).click();
  await stepHeading(page, /The space/);
  await expect(page.locator('input[autocomplete="street-address"]')).toHaveCount(0);
  await expect(page.getByLabel(/^Address/)).toHaveCount(0);
  const words = (await page.locator('form').innerText()).toLowerCase();
  for (const never of ['house number', 'alarm', 'key safe', 'when you are away', 'sort code', 'account number', 'card number', 'deposit', 'price list']) expect(words, never).not.toContain(never);
  await expect(page.getByText('no street address until you decide to go ahead')).toBeVisible();
});

test('a full postcode gets a gentle offer to keep only the district', async ({ page }) => {
  await openForm(page, '?service=gravel');
  await page.getByRole('button', { name: 'Continue' }).click();
  await stepHeading(page, /The space/);
  const postcode = place(page).getByLabel(/Postcode district/);
  await postcode.fill('gl52 3ab');
  await page.getByRole('button', { name: 'Keep only GL52' }).click();
  await expect(postcode).toHaveValue('GL52');
  await expect(page.getByRole('button', { name: /Keep only/ })).toHaveCount(0);
});

test('the questions follow the service: a patio asks how the materials get in, not how many cars', async ({ page }) => {
  await openForm(page, '?service=patios');
  await page.getByRole('button', { name: 'Continue' }).click();
  await stepHeading(page, /The space/);
  await expect(page.getByRole('group', { name: 'How many cars should it take?' })).toHaveCount(0);
  await expect(page.getByRole('group', { name: 'What kind of house?' })).toBeVisible();
  await page.getByRole('radio', { name: 'A terraced house' }).check();
  await page.getByRole('radio', { name: 'Flat, or nearly' }).check();
  await place(page).getByLabel('Area or town').fill('Winchcombe');
  await next(page, /The surface/);
  await expect(page.getByRole('group', { name: 'Which stone?' })).toBeVisible();
  await next(page, /Ground and timing/);
  await expect(page.getByRole('group', { name: 'How would the materials get in?' })).toBeVisible();
  await expect(page.getByRole('group', { name: 'Can a car cross the pavement now?' })).toHaveCount(0);
});

test('contact details: an email or a phone is needed, and a chosen reply method needs its detail', async ({ page }) => {
  await repairToCheck(page);
  await page.getByRole('button', { name: /Change\s*your details/ }).click();
  await page.getByRole('textbox', { name: /^Email/ }).fill('');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('alert')).toContainText('Enter an email address or a phone number.');
  await page.getByRole('radio', { name: 'Phone call', exact: true }).check();
  await page.getByRole('textbox', { name: /^Email/ }).fill('sam@cartway-visitor.example');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('alert')).toContainText('Add your phone number, or choose another way to contact you.');
  await page.getByRole('textbox', { name: /^Phone/ }).fill('07700 900199');
  await next(page, /Check and send/);
  await page.getByRole('button', { name: /Change\s*the work/ }).click();
  await expect(page.getByRole('heading', { level: 2, name: /The work/ })).toBeFocused();
});

test('the done steps can be revisited from the chainage ruler', async ({ page }) => {
  await repairToCheck(page);
  await page.getByRole('button', { name: /The space.*change/ }).click();
  await expect(page.getByRole('heading', { level: 2, name: /The space/ })).toBeFocused();
  await expect(place(page).getByLabel('Area or town')).toHaveValue('Prestbury');
});

test('while the business pauses requests, the form gives way to the phone and email', async ({ page }) => {
  test.skip(!!process.env.CARTWAY_URL, 'uses the demo dashboard');
  await page.goto('/admin/');
  await page.getByRole('button', { name: /sign in/i }).first().click();
  await page.getByRole('button', { name: 'Sign out' }).first().waitFor();
  await page.goto('/admin/#/settings/inquiries');
  const toggle = page.getByRole('switch', { name: 'Take requests online' });
  await expect(toggle).toBeChecked();
  await toggle.click();
  await expect(toggle).not.toBeChecked();
  await page.locator('form').filter({ has: toggle }).getByRole('button', { name: /^Save/ }).click();
  await expect(page.getByRole('status').or(page.getByRole('alert')).filter({ hasText: /saved/i }).first()).toBeVisible();
  await page.goto('/quote/', { waitUntil: 'networkidle' });
  await expect(page.getByRole('heading', { name: 'Online requests are paused' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-live-data', 'updated');
  await expect(page.locator('.quote-main').getByRole('link', { name: '07700 900142' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Continue' })).toHaveCount(0);
});
