import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { PAGES, WIDTHS, THEME_BOOTSTRAP } from './pages.mjs';

const HASH = 'sha256-' + createHash('sha256').update(THEME_BOOTSTRAP).digest('base64');

function watch(page) {
  const seen = { errors: [], bad: [], foreign: [] };
  page.on('console', (m) => { if (m.type() === 'error') seen.errors.push(m.text()); });
  page.on('pageerror', (e) => seen.errors.push(String(e)));
  page.on('response', (r) => { if (r.status() >= 400) seen.bad.push(`${r.status()} ${r.url()}`); });
  page.on('request', (r) => {
    const u = new URL(r.url());
    if (u.protocol !== 'data:' && u.hostname !== 'localhost') seen.foreign.push(r.url());
  });
  return seen;
}

for (const p of PAGES) {
  const indexable = p.indexable !== false;

  test.describe(p.file, () => {
    test('head metadata', async ({ page }) => {
      await page.goto('/' + p.file);
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      const title = await page.title();
      expect(title.length).toBeGreaterThan(10);
      expect(title.length).toBeLessThan(70);
      await expect(page.locator('meta[name="description"]')).toHaveCount(1);
      await expect(page.locator('meta[name="theme-color"]')).toHaveCount(2);
      await expect(page.locator('link[rel="icon"]')).toHaveCount(1);
      if (indexable) {
        for (const sel of ['link[rel="canonical"]', 'meta[property="og:title"]', 'meta[property="og:image"]', 'meta[name="twitter:card"]']) {
          await expect(page.locator(sel), sel).toHaveCount(1);
        }
      } else {
        await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(1);
      }
    });

    test('CSP is present and covers the only inline script', async ({ page }) => {
      await page.goto('/' + p.file);
      const csp = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');
      expect(csp).toContain(`script-src 'self' '${HASH}'`);
      expect(csp).toContain("default-src 'none'");
      expect(csp).toContain("connect-src 'self'"); // without it Lighthouse cannot fetch /robots.txt and SEO drops to 92
      const inline = await page.$$eval('script:not([src]):not([type])', (els) => els.map((e) => e.textContent));
      expect(inline).toEqual([THEME_BOOTSTRAP]);
    });

    test('one stylesheet, no inline styles, JS under 5 KB gzipped', async ({ page }) => {
      await page.goto('/' + p.file);
      await expect(page.locator('link[rel="stylesheet"]')).toHaveCount(1);
      await expect(page.locator('style')).toHaveCount(0);
      await expect(page.locator('[style]')).toHaveCount(0);
      const srcs = await page.$$eval('script[src]', (els) => els.map((e) => new URL(e.src).pathname));
      const total = srcs.reduce((n, s) => n + gzipSync(readFileSync('.' + s)).length, 0);
      expect(total, `gzipped JS bytes: ${total}`).toBeLessThanOrEqual(5120);
    });

    test('loads cleanly: no console errors, failed requests, or third parties', async ({ page }) => {
      const seen = watch(page);
      await page.goto('/' + p.file);
      await page.evaluate(() => Promise.all([...document.images].map((img) => { img.loading = 'eager'; return img.decode().catch(() => {}); })));
      await page.waitForLoadState('networkidle');
      expect(seen.errors).toEqual([]);
      expect(seen.bad).toEqual([]);
      expect(seen.foreign).toEqual([]);
    });

    for (const width of WIDTHS) {
      test(`no horizontal scroll at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        const res = await page.goto('/' + p.file);
        expect(res.status(), p.file).toBe(200);
        const { scrollWidth, innerWidth } = await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth }));
        expect(scrollWidth).toBeLessThanOrEqual(innerWidth);
      });
    }

    for (const scheme of ['light', 'dark']) {
      test(`axe: zero violations (${scheme})`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
        await page.goto('/' + p.file);
        const { violations } = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
          .analyze();
        expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
      });
    }

    test('readable with JavaScript disabled', async ({ browser }) => {
      const ctx = await browser.newContext({ javaScriptEnabled: false });
      try {
        const page = await ctx.newPage();
        const res = await page.goto('http://localhost:4173/' + p.file);
        expect(res.status(), p.file).toBe(200);
        await expect(page.locator('h1').first()).toBeVisible();
        await expect(page.locator('h1').first()).toContainText(p.h1);
        expect((await page.locator('main').innerText()).length).toBeGreaterThan(80);
        await expect(page.locator('.theme-toggle')).toHaveCount(1);
        await expect(page.locator('.theme-toggle')).toBeHidden();
      } finally {
        await ctx.close();
      }
    });

    test('internal links and anchors resolve; external links use rel=noopener', async ({ page }) => {
      await page.goto('/' + p.file);
      const links = await page.$$eval('a[href]', (as) => as.map((a) => ({ href: a.getAttribute('href'), rel: a.getAttribute('rel') || '' })));
      for (const { href, rel } of links) {
        if (href.startsWith('mailto:')) continue;
        if (/^https?:/.test(href)) { expect(rel, href).toContain('noopener'); continue; }
        const url = new URL(href, page.url());
        const res = await page.request.get(url.origin + url.pathname);
        expect(res.status(), href).toBe(200);
        if (url.hash) expect(await res.text(), href).toContain(`id="${decodeURIComponent(url.hash.slice(1))}"`);
      }
    });

    test('images have alt, width, height and decode', async ({ page }) => {
      await page.goto('/' + p.file);
      const imgs = await page.$$eval('img', (els) => els.map((i) => ({ src: i.getAttribute('src'), alt: i.getAttribute('alt'), w: i.getAttribute('width'), h: i.getAttribute('height') })));
      for (const i of imgs) {
        expect(i.alt, `${i.src} alt`).not.toBeNull();
        expect(i.w && i.h, `${i.src} width/height`).toBeTruthy();
      }
      await page.evaluate(() => Promise.all([...document.images].map((img) => { img.loading = 'eager'; return img.decode(); })));
    });
  });
}
