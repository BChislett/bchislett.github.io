import { test, expect } from '@playwright/test';

test('hero states the positioning and offers the right links', async ({ page }) => {
  await page.goto('/index.html');
  await expect(page.locator('h1')).toHaveText('I connect hardware, data, and software into systems people actually use.');
  await expect(page.locator('.hero .eyebrow')).toContainText('Available immediately');
  await expect(page.locator('.hero__sub')).toHaveText('Data pipelines · Full-stack TypeScript · Real-time & embedded integration · AI-assisted development');
  await expect(page.locator('.hero .button')).toHaveAttribute('href', '#work');
  const hrefs = await page.locator('.hero .link-row a').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
  expect(hrefs).toEqual([
    'mailto:bachislett@mun.ca',
    'https://github.com/BChislett',
    'https://www.linkedin.com/in/ben-chislett/',
    'resume.html',
  ]);
  await expect(page.locator('.signal-art')).toHaveAttribute('aria-hidden', 'true');
});

test('featured work: FitLens leads, then Enginuity, Teleportal, then the home server', async ({ page }) => {
  await page.goto('/index.html');
  const titles = page.locator('#work .card__title a');
  await expect(titles).toHaveCount(4);
  expect(await titles.evaluateAll((as) => as.map((a) => a.getAttribute('href')))).toEqual(['fitlens.html', 'enginuity.html', 'teleportal.html', 'homeserver.html']);
  await expect(titles.nth(0)).toContainText('FitLens');
  await expect(page.locator('#work .card--lead.card--fitlens')).toHaveCount(1);
  await expect(page.locator('#work .card--homeserver')).toHaveCount(1);
  await expect(page.locator('#work .card--fitlens img')).toHaveAttribute('alt', /Real-Time Tracking and Feedback/);
  for (const card of await page.locator('#work .card').all()) {
    await expect(card.locator('.chips li').first()).toBeVisible();
  }
});

test('"How I work" has four callouts', async ({ page }) => {
  await page.goto('/index.html');
  await expect(page.locator('#how .callout')).toHaveCount(4);
});

test('reveal animation is off under prefers-reduced-motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/index.html');
  const names = await page.locator('.reveal').evaluateAll((els) => els.map((e) => getComputedStyle(e).animationName));
  expect(names.length).toBeGreaterThan(0);
  expect(new Set(names)).toEqual(new Set(['none']));
});

test('mobile: choosing a menu link closes the menu and jumps to the section', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/index.html');
  await page.locator('.menu-btn').click();
  const nav = page.locator('#site-nav');
  await expect(nav).toBeVisible();
  await nav.getByRole('link', { name: 'Work' }).click();
  await expect(nav).toBeHidden();
  await expect(page).toHaveURL(/#work$/);
});

test('sections appear in order', async ({ page }) => {
  await page.goto('/index.html');
  const ids = await page.locator('main section[id]').evaluateAll((els) => els.map((e) => e.id));
  expect(ids).toEqual(['work', 'side', 'how', 'experience', 'about', 'skills', 'education', 'contact']);
});

test('experience: four roles, newest first, highlights collapsed by default', async ({ page }) => {
  await page.goto('/index.html');
  const orgs = await page.locator('#experience .role h3').allTextContents();
  expect(orgs).toEqual(['Mysa Smart Thermostats', 'Lockheed Martin Canada', 'Enginuity Inc.', 'STEMWorld Educational Services']);
  await expect(page.locator('#experience .role details')).toHaveCount(4);
  await expect(page.locator('#experience .role details[open]')).toHaveCount(0);
  await expect(page.locator('#experience .role time').first()).toHaveAttribute('datetime', /2024/);
});

test('STEMWorld credits a partner and never reads as solo work', async ({ page }) => {
  await page.goto('/index.html');
  const role = page.locator('#experience .role').nth(3);
  await expect(role).toContainText('partner');
  await expect(role).toContainText('end to end');
});

test('about: quick facts and portrait', async ({ page }) => {
  await page.goto('/index.html');
  await expect(page.locator('#about .facts dt')).toHaveText(['Location', 'Degree', 'Languages', 'Availability', 'Looking for']);
  await expect(page.locator('#about img')).toHaveAttribute('alt', 'Portrait of Ben Chislett');
});

test('skills: six groups, and no meaningless percentage bars', async ({ page }) => {
  await page.goto('/index.html');
  await expect(page.locator('#skills .skill-group')).toHaveCount(6);
  expect(await page.locator('#skills').innerText()).not.toMatch(/\d+\s?%/);
});

test('education lists both schools', async ({ page }) => {
  await page.goto('/index.html');
  const text = await page.locator('#education').innerText();
  expect(text).toContain('Memorial University of Newfoundland');
  expect(text).toContain('Holy Heart High School');
  expect(text).toContain('French Immersion');
});

test('contact shows email, LinkedIn and GitHub only', async ({ page }) => {
  await page.goto('/index.html');
  const hrefs = await page.locator('#contact a').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
  expect(hrefs).toEqual(['mailto:bachislett@mun.ca', 'https://www.linkedin.com/in/ben-chislett/', 'https://github.com/BChislett']);
});

test('desktop nav marks the section in view', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/index.html');
  await page.evaluate(() => document.getElementById('skills').scrollIntoView());
  await expect(page.locator('#site-nav a[href="#skills"]')).toHaveAttribute('aria-current', 'true');
});

test('at 1440 the three smaller cards share one row under the lead card', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/index.html');
  const tops = await page.locator('#work .card-slot:not(.card-slot--lead)').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top + scrollY)));
  expect(tops.length).toBe(3);
  expect(new Set(tops).size).toBe(1);
});

test('at 768 the fourth card spans the row instead of sitting alone in a half-width column', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 768, height: 900 });
  await page.goto('/index.html');
  const w = await page.locator('#work .card-slot').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().width)));
  expect(w.length).toBe(4);
  expect(w[3]).toBe(w[0]); // same width as the full-width lead
});

test('desktop nav marks the last section at the bottom of the page', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/index.html');
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await expect(page.locator('#site-nav a[href="#contact"]')).toHaveAttribute('aria-current', 'true');
  await expect(page.locator('#site-nav a[aria-current]')).toHaveCount(1);
});
