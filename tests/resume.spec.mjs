import { test, expect } from '@playwright/test';
import { PRIVATE } from './pages.mjs';

test('résumé lists every role, project and school, with public contact details only', async ({ page }) => {
  await page.goto('/resume.html');
  const text = await page.locator('main').innerText();
  for (const s of ['Mysa Smart Thermostats', 'Lockheed Martin Canada', 'Enginuity Inc.', 'STEMWorld Educational Services', 'Quidi Vidi Brewery',
    'FitLens', 'Teleportal', 'Memorial University of Newfoundland', 'Holy Heart High School']) {
    expect(text, s).toContain(s);
  }
  expect(text).toContain('May 2023 – Sept 2026');
  for (const [re, label] of PRIVATE) expect(text, label).not.toMatch(re);
  const hrefs = await page.locator('.resume__contact a').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
  expect(hrefs).toEqual(['mailto:bachislett@mun.ca', 'https://www.linkedin.com/in/ben-chislett/', 'https://github.com/BChislett']);
});

test('the Résumé nav link is marked as the current page', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/resume.html');
  await expect(page.locator('#site-nav a[aria-current="page"]')).toHaveText('Résumé');
});

test('print: chrome is hidden, the PDF link is screen-only, and it fits two pages', async ({ page }) => {
  await page.goto('/resume.html');
  await expect(page.locator('.no-print a[href="PDFs/resume.pdf"]')).toBeVisible();
  await expect(page.locator('.no-print a[href="PDFs/resume.pdf"]')).toHaveAttribute('download', 'BenChislett-Resume.pdf');
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.site-header')).toBeHidden();
  await expect(page.locator('.site-footer')).toBeHidden();
  await expect(page.locator('.no-print a[href="PDFs/resume.pdf"]')).toBeHidden();
  const pdf = await page.pdf({ format: 'Letter' });
  const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
  expect(pages, `PDF pages: ${pages}`).toBeGreaterThanOrEqual(1);
  expect(pages, `PDF pages: ${pages}`).toBeLessThanOrEqual(2);
});
