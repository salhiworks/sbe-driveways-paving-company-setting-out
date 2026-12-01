// The Setting-Out: the plan redraws from the visitor's choices, says honestly
// when cars do not fit, where the rain goes and what England's rule means for
// it, and opens the request with its answers — once, only where the service
// asks, only with options it offers.
import { expect, test, type Page } from '@playwright/test';
import { stepHeading } from './site';

const so = (page: Page) => page.locator('#setting-out');
const choose = (page: Page, group: string | RegExp, option: string) => so(page).getByRole('group', { name: group }).getByRole('button', { name: option, exact: true }).click();
const card = (page: Page) => so(page).locator('.so-card');
const drawing = (page: Page) => so(page).getByRole('img', { name: /The Setting-Out: your front/ });

test('the default plan: a semi with two cars side by side, a path, a border, block paving falling to the border', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await expect(card(page).getByRole('heading', { name: 'A front about 8 m wide and 6 m deep' })).toBeVisible();
  await expect(card(page)).toContainText('Two cars, side by side');
  await expect(card(page)).toContainText('About 42 m² of hard surface');
  await expect(card(page)).toContainText('towards the border, and soaks away there');
  await expect(card(page)).toContainText('needs no planning permission under England’s rule');
  await expect(card(page)).toContainText('A new dropped kerb');
  await expect(drawing(page)).toBeVisible();
  await expect(so(page).locator('.so-bay')).toHaveCount(2);
});

test('cars that do not fit are said so — and fit one behind the other on a deeper front', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await choose(page, 'How wide is the front?', 'Narrow 5 m wide, a terrace');
  await expect(so(page).locator('.so-bay')).toHaveCount(1);
  await expect(so(page).locator('.so-warning')).toContainText('1 car does not fit');
  await expect(card(page).locator('.so-readout-warning')).toContainText('Only one of the two cars fit');
  await choose(page, 'How deep, house to pavement?', 'Deep 11 m from the house to the pavement');
  await expect(so(page).locator('.so-bay')).toHaveCount(2);
  await expect(so(page).locator('.so-warning')).toHaveCount(0);
  await expect(card(page)).toContainText('Two cars, one behind the other');
});

test('the rain follows the surface: through it, to the border, or to a channel and a soakaway', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await choose(page, 'The surface', 'Gravel in a grid');
  await expect(card(page)).toContainText('Soaks through the surface');
  await expect(card(page)).toContainText('A permeable surface of any size needs no planning permission');
  await expect(so(page).locator('.so-soak')).not.toHaveCount(0);
  await choose(page, 'The surface', 'Resin-bound');
  await expect(card(page)).toContainText('as long as the base drains too');
  await choose(page, 'The surface', 'Tarmac');
  await so(page).getByRole('button', { name: 'Keep a border' }).click();
  await expect(so(page).getByRole('button', { name: 'Keep a border' })).toHaveAttribute('aria-pressed', 'false');
  await expect(card(page)).toContainText('Falls to a channel drain across the front, piped to a soakaway');
  await expect(card(page)).toContainText('would need planning permission');
  await expect(so(page).locator('.so-soakaway')).toHaveCount(1);
  await choose(page, 'The surface', 'Not decided');
  await expect(card(page)).toContainText('choose one to see where the rain goes');
});

test('the kerb: a new, wider or existing crossing — and none to ask about without cars', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await choose(page, /The kerb/, 'Already there');
  await expect(card(page)).toContainText('Uses the dropped kerb already there');
  await choose(page, /The kerb/, 'No pavement');
  await expect(card(page)).toContainText('a private road or lane');
  await choose(page, 'How many cars?', 'None');
  await expect(so(page).getByRole('group', { name: /The kerb/ })).toHaveCount(0);
  await expect(card(page)).toContainText('No car crossing needed');
});

test('“Start a request with this plan” opens the form with the plan’s answers, applied once', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await choose(page, 'The surface', 'Permeable blocks');
  const link = so(page).getByRole('link', { name: 'Start a request with this plan' });
  await expect(link).toHaveAttribute('href', /quote\/\?service=block-paving&where=front&cars=two&size=40-80&uses=path%2Cplanting&kerb=new&block=permeable$/);
  await link.click();
  await stepHeading(page, /The work/);
  await expect(page.getByRole('radio', { name: /Block paving/ })).toBeChecked();
  await expect(page.getByText('Some answers come from your setting-out')).toBeVisible();
  await page.getByRole('button', { name: 'Continue' }).click();
  await stepHeading(page, /The space/);
  await expect(page.getByRole('checkbox', { name: /The front — the drive/ })).toBeChecked();
  await expect(page.getByRole('radio', { name: 'Two', exact: true })).toBeChecked();
  await expect(page.getByRole('radio', { name: /About 40 to 80 m²/ })).toBeChecked();
  await expect(page.getByRole('checkbox', { name: 'A path to the front door' })).toBeChecked();
  await expect(page.getByRole('checkbox', { name: 'Keep a border or some planting' })).toBeChecked();
  await expect(page.getByRole('checkbox', { name: 'Room to turn round' })).not.toBeChecked();
  // A changed answer stays changed: the plan's answers are applied once, not on every render.
  await page.getByRole('radio', { name: 'Three or more' }).check();
  await page.getByRole('radio', { name: 'A semi-detached house' }).check();
  await page.getByRole('group', { name: 'Where is the property?' }).getByLabel('Area or town').fill('Charlton Kings');
  await page.getByRole('button', { name: 'Continue' }).click();
  await stepHeading(page, /The surface/);
  await expect(page.getByRole('radio', { name: /Permeable blocks/ })).toBeChecked();
  await page.getByRole('button', { name: 'Back' }).click();
  await stepHeading(page, /The space/);
  await expect(page.getByRole('radio', { name: 'Three or more' })).toBeChecked();
});

test('answers the service does not ask, or options it does not offer, are ignored', async ({ page }) => {
  // Patios asks the size but not the cars, the kerb or the uses; "size=huge" is no option.
  await page.goto('/quote/?service=patios&cars=two&kerb=new&uses=path&size=20-40', { waitUntil: 'networkidle' });
  await stepHeading(page, /The work/);
  await expect(page.getByRole('radio', { name: /Patios/ })).toBeChecked();
  await page.getByRole('button', { name: 'Continue' }).click();
  await stepHeading(page, /The space/);
  await expect(page.getByRole('radio', { name: /About 20 to 40 m²/ })).toBeChecked();
  await expect(page.getByRole('group', { name: 'How many cars should it take?' })).toHaveCount(0);
  await page.goto('/quote/?service=gravel&size=huge&cars=seven', { waitUntil: 'networkidle' });
  await stepHeading(page, /The work/);
  await expect(page.getByText('Some answers come from your setting-out')).toHaveCount(0);
});

test('the controls work from the keyboard, and the card is announced', async ({ page, browserName }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const gravel = so(page).getByRole('button', { name: 'Gravel in a grid' });
  await gravel.focus();
  await page.keyboard.press(browserName === 'webkit' ? 'Space' : 'Enter');
  await expect(gravel).toHaveAttribute('aria-pressed', 'true');
  await expect(so(page).locator('[aria-live="polite"]')).toContainText('Surface: gravel in a grid.');
  const outline = await gravel.evaluate((el) => getComputedStyle(el).outlineStyle);
  expect(outline).not.toBe('none');
});

test('nothing is stored: choosing writes nothing to the browser, and a reload starts from the default plan', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const stored = () => page.evaluate(() => JSON.stringify([Object.entries(localStorage), Object.entries(sessionStorage), document.cookie]));
  const before = await stored();
  await choose(page, 'The surface', 'Tarmac');
  await choose(page, 'How many cars?', '3 cars');
  expect(await stored()).toBe(before);
  await page.reload({ waitUntil: 'networkidle' });
  await expect(so(page).getByRole('button', { name: 'Block paving', exact: true })).toHaveAttribute('aria-pressed', 'true');
});
