import { test, expect } from '@playwright/test';
import { PAGES } from './pages.mjs';

const bg = (page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);

test('follows the system colour scheme by default', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/404.html');
  const light = await bg(page);
  await page.emulateMedia({ colorScheme: 'dark' });
  expect(await bg(page)).not.toBe(light);
});

test('toggle cycles auto → light → dark → auto and the choice persists', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/404.html');
  const toggle = page.locator('.theme-toggle');
  const html = page.locator('html');
  await expect(toggle).toBeVisible();
  await expect(toggle).toHaveAttribute('data-state', 'system');
  await expect(toggle).toHaveAccessibleName(/auto/i);
  const auto = await bg(page);

  await toggle.click();
  await expect(html).toHaveAttribute('data-theme', 'light');
  await toggle.click();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  expect(await bg(page)).not.toBe(auto); // explicit dark beats system light

  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await expect(toggle).toHaveAttribute('data-state', 'dark');

  await toggle.click();
  expect(await html.getAttribute('data-theme')).toBeNull();
  await expect(toggle).toHaveAttribute('data-state', 'system');
});

test('a saved theme is applied on every page before scripts run', async ({ browser }) => {
  const ctx = await browser.newContext({ baseURL: 'http://localhost:4173' });
  await ctx.addInitScript(() => localStorage.setItem('theme', 'dark'));
  const page = await ctx.newPage();
  for (const p of PAGES) {
    await page.goto('/' + p.file, { waitUntil: 'domcontentloaded' });
    expect(await page.evaluate(() => document.documentElement.dataset.theme), p.file).toBe('dark');
  }
  await ctx.close();
});
