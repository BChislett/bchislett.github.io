import { test, expect } from '@playwright/test';

test('mobile: the menu opens with the keyboard and Escape closes it', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/404.html');
  const nav = page.locator('#site-nav');
  await expect(nav).toBeHidden();
  await page.locator('.menu-btn').focus();
  await page.keyboard.press('Enter');
  await expect(nav).toBeVisible();
  await expect(nav.getByRole('link', { name: 'Résumé' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(nav).toBeHidden();
});

test('desktop: nav is inline and the menu button is hidden', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/404.html');
  await expect(page.locator('.menu-btn')).toBeHidden();
  await expect(page.locator('#site-nav')).toBeVisible();
});

test('interactive controls are at least 44px tall', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/404.html');
  for (const sel of ['.menu-btn', '.theme-toggle', '.footer__grid a']) {
    for (const el of await page.locator(sel).all()) {
      const box = await el.boundingBox();
      expect(box.height, sel).toBeGreaterThanOrEqual(44);
    }
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const el of await page.locator('#site-nav a').all()) {
    expect((await el.boundingBox()).height).toBeGreaterThanOrEqual(44);
  }
});

test('forced-colours mode keeps controls outlined', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await page.goto('/404.html');
  const width = await page.locator('.button').evaluate((el) => getComputedStyle(el).borderTopWidth);
  expect(width).toBe('1px');
});

test('the skip link is the first tab stop and moves focus to main', async ({ page }) => {
  await page.goto('/404.html');
  await page.keyboard.press('Tab');
  const skip = page.locator('.skip-link');
  await expect(skip).toBeFocused();
  expect((await skip.boundingBox()).y).toBeGreaterThanOrEqual(0);
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
});

test('the 404 headline aligns with the header brand', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/404.html');
  const h = await page.locator('main h1').boundingBox();
  const b = await page.locator('.brand').boundingBox();
  expect(Math.abs(h.x - b.x)).toBeLessThanOrEqual(1);
});

test('the mobile menu stays reachable on very short viewports', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 320 });
  await page.goto('/404.html');
  await page.locator('.menu-btn').click();
  const nav = page.locator('#site-nav');
  const box = await nav.boundingBox();
  expect(box.y + box.height, 'menu bottom edge stays inside the viewport').toBeLessThanOrEqual(320);
  expect(await nav.evaluate((el) => el.scrollHeight > el.clientHeight), 'menu scrolls instead of overflowing').toBe(true);
  const link = nav.getByRole('link', { name: 'Résumé' });
  await link.scrollIntoViewIfNeeded();
  await expect(link).toBeInViewport();
});

test('in-page nav clicks do not throw without the Popover API', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => {
    delete HTMLElement.prototype.togglePopover;
    const matches = Element.prototype.matches;
    Element.prototype.matches = function (s) {
      if (s === ':popover-open') throw new SyntaxError('unsupported selector');
      return matches.call(this, s);
    };
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/index.html');
  await page.locator('#site-nav a[href="#work"]').click();
  expect(errors).toEqual([]);
});
