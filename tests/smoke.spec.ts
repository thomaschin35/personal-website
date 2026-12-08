import { test, expect, type Page } from '@playwright/test';

const routes = ['/', '/projects', '/story', '/hobbies', '/projects/linkedin-learning'];

function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  return errors;
}

for (const route of routes) {
  test(`${route} loads without errors`, async ({ page }) => {
    const errors = trackErrors(page);
    const res = await page.goto(route);
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1').first()).toBeVisible();
    await page.waitForTimeout(500);
    expect(errors.filter((e) => !e.includes('i.ytimg.com'))).toEqual([]);
  });
}

test('404 page', async ({ page }) => {
  const res = await page.goto('/nope');
  expect(res?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: "This page doesn't exist." })).toBeVisible();
});

test('nav moves between pages and marks the current one', async ({ page }) => {
  await page.goto('/');
  for (const [href, label] of [['/projects', 'Projects'], ['/story', 'My story'], ['/hobbies', 'Hobbies'], ['/', 'Home']]) {
    await page.locator(`.nav a[href="${href}"]`).click();
    await expect(page).toHaveURL(new RegExp(`${href === '/' ? '/$' : href}`));
    await expect(page.locator('.nav [aria-current=page]')).toHaveAttribute('aria-label', label);
  }
});

test('theme persists across navigation and reload', async ({ page }) => {
  await page.goto('/');
  const html = page.locator('html');
  const start = await html.getAttribute('data-theme');
  await page.locator('.theme:visible').click();
  const flipped = start === 'dark' ? 'light' : 'dark';
  await expect(html).toHaveAttribute('data-theme', flipped);
  await page.locator('.nav a[href="/hobbies"]').click();
  await expect(html).toHaveAttribute('data-theme', flipped);
  await page.reload();
  await expect(html).toHaveAttribute('data-theme', flipped);
});

test('a project deep link opens that project', async ({ page }) => {
  await page.goto('/projects#midi');
  await expect(page.locator('#pjName')).toHaveText('Midi2Genre');
  await expect(page.locator('#pjLink')).toHaveAttribute('href', /streamlit\.app/);
});

test('Story counters reach the end of the route', async ({ page }) => {
  await page.goto('/story');
  await page.locator('#finale').scrollIntoViewIfNeeded();
  await page.evaluate(() => document.getElementById('finale')!.scrollIntoView({ block: 'center' }));
  await expect(page.locator('#sMoves')).toHaveText('8', { timeout: 5000 });
  await expect(page.locator('#sCountries')).toHaveText('5');
  await expect(page.locator('#sKm')).toHaveText('68,600');
});

test('footer contact links are present', async ({ page }) => {
  await page.goto('/hobbies');
  const foot = page.locator('footer nav');
  for (const name of ['Email', 'GitHub', 'LinkedIn', 'Instagram', 'Resume']) await expect(foot.getByRole('link', { name })).toBeVisible();
  await expect(foot.getByRole('link', { name: 'Resume' })).toHaveAttribute('href', '/resume.pdf');
});

test('a Figma prototype loads only when asked for', async ({ page }) => {
  await page.goto('/projects#linkedin');
  const box = page.locator('.pj-item[data-k=linkedin] .fg');
  await expect(box.locator('iframe')).toHaveCount(0);
  await box.getByRole('button', { name: 'Try the prototype' }).click();
  await expect(box.locator('iframe')).toHaveAttribute('src', /^https:\/\/embed\.figma\.com\/proto\/.*embed-host=/);
});
