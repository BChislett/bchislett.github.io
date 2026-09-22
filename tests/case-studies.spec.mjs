import { test, expect } from '@playwright/test';

// nav = expected hrefs of .cs-nav a, in order.
const STUDIES = [
  { file: 'fitlens.html', name: 'FitLens', vt: 'fitlens-media', card: '.card--fitlens', nav: ['index.html#work', 'enginuity.html'] },
  { file: 'enginuity.html', name: 'Apple-sorting data pipeline', vt: 'enginuity-media', card: '.card--enginuity', nav: ['fitlens.html', 'teleportal.html'] },
  { file: 'teleportal.html', name: 'Teleportal', vt: 'teleportal-media', card: '.card--teleportal', nav: ['enginuity.html', 'homeserver.html'] },
  { file: 'homeserver.html', name: 'Self-hosted home server', vt: 'homeserver-media', card: '.card--homeserver', nav: ['teleportal.html', 'index.html#work'], diagram: false },
];

for (const s of STUDIES) {
  test.describe(`${s.file} template`, () => {
    test('hero, meta row and contents list', async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto('/' + s.file);
      await expect(page.locator('.cs-hero h1')).toHaveText(s.name);
      await expect(page.locator('.cs-hero .meta dt')).toHaveText(['Role', 'Timeline', 'Team', 'Tech']);
      await expect(page.locator('.toc')).toBeVisible();
      const hrefs = await page.locator('.toc a').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
      expect(hrefs.length).toBeGreaterThanOrEqual(5);
      for (const h of hrefs) await expect(page.locator(`.cs-body section${h}`), h).toHaveCount(1);
    });

    test('contents list is hidden on small screens', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 800 });
      await page.goto('/' + s.file);
      await expect(page.locator('.toc')).toBeHidden();
    });

    test('every diagram has a title, a description, a text equivalent and keyboard scrolling', async ({ page }) => {
      test.skip(s.diagram === false, 'this page has no diagram');
      await page.goto('/' + s.file);
      const figs = page.locator('figure:has(.diagram)');
      expect(await figs.count()).toBeGreaterThan(0);
      for (const fig of await figs.all()) {
        await expect(fig.locator('.diagram')).toHaveAttribute('tabindex', '0');
        await expect(fig.locator('svg')).toHaveAttribute('role', 'img');
        expect((await fig.locator('svg title').textContent()).trim().length).toBeGreaterThan(5);
        expect((await fig.locator('svg desc').textContent()).trim().length).toBeGreaterThan(30);
        expect((await fig.locator('figcaption').textContent()).trim().length).toBeGreaterThan(40);
      }
    });

    test('the home card and the hero share a view-transition name', async ({ page }) => {
      await page.goto('/' + s.file);
      const hero = await page.locator('.cs-hero__media').evaluate((el) => getComputedStyle(el).viewTransitionName);
      await page.goto('/index.html');
      const card = await page.locator(`${s.card} .card__media`).evaluate((el) => getComputedStyle(el).viewTransitionName);
      expect(hero).toBe(s.vt);
      expect(card).toBe(s.vt);
    });

    test('back and next links', async ({ page }) => {
      await page.goto('/' + s.file);
      const hrefs = await page.locator('.cs-nav a').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
      expect(hrefs).toEqual(s.nav);
    });
  });
}

test('FitLens: ownership, architecture and honest limits', async ({ page }) => {
  await page.goto('/fitlens.html');
  const text = await page.locator('main').innerText();
  expect(text).toContain('Orbbec Femto Mega');
  expect(text).toContain('Azure Kinect SDK');
  expect(text).toContain('named pipe');
  expect(text).toContain('shared team effort');
  expect(text).toMatch(/squats only/i);
  const ids = await page.locator('.cs-body > section').evaluateAll((els) => els.map((e) => e.id));
  expect(ids).toEqual(['overview', 'role', 'architecture', 'decisions', 'dual-boot', 'results', 'screens']);
  await expect(page.locator('a[href="PDFs/REVISIONS%20FitLens%20-%20Final%20Presentation.pdf"]')).toHaveCount(1);
  await expect(page.locator('a[href*="Final_Report"]')).toHaveCount(0); // that PDF is not in the repo
  await expect(page.locator('#decisions .callout h3').nth(1)).toHaveText('Carry confidence with every angle.');
  expect(await page.locator('#decisions .callout').nth(1).innerText()).not.toMatch(/interface/i);
  expect(await page.locator('#decisions .callout').nth(1).innerText()).not.toMatch(/always|reliab/i);
  await expect(page.locator('.cs-hero img')).toHaveAttribute('alt', /Real-Time Tracking and Feedback/);
});

test('Enginuity: pipeline, race condition, barcode decision, no invented numbers', async ({ page }) => {
  await page.goto('/enginuity.html');
  const ids = await page.locator('.cs-body > section').evaluateAll((els) => els.map((e) => e.id));
  expect(ids).toEqual(['overview', 'role', 'pipeline', 'race', 'barcodes', 'dashboard', 'collaboration', 'context']);
  const text = await page.locator('main').innerText();
  for (const word of ['Node-RED', 'MySQL', 'Power BI', 'serialized', 'manual-entry']) expect(text).toContain(word);
  expect(text).not.toMatch(/\d+\s?%/);
  expect(text).not.toMatch(/\b\d[\d,]*\s+(records|bins|apples|scans)\b/i);
  await expect(page.locator('#race h2')).toHaveText('The race condition');
  await expect(page.locator('#barcodes h2')).toHaveText('Barcodes, with a fallback');
  await expect(page.locator('#pipeline figcaption')).toContainText('write race');
});

test('Teleportal: three transforms, limits, and VR labelled as analysis only', async ({ page }) => {
  await page.goto('/teleportal.html');
  const ids = await page.locator('.cs-body > section').evaluateAll((els) => els.map((e) => e.id));
  expect(ids).toEqual(['overview', 'gameplay', 'teleport', 'architecture', 'limits', 'vr']);
  await expect(page.locator('#teleport figure:has(.diagram)')).toHaveCount(3);
  await expect(page.locator('#teleport h3')).toHaveText(['Position', 'Rotation', 'Velocity']);
  await expect(page.locator('#architecture .chip')).toHaveText(['Game World', 'Level System', 'Player System', 'Portal System']);
  const text = await page.locator('main').innerText();
  expect(text).toContain('team of three');
  for (const s of ['Ben Andrews', 'Malcolm Hollett', 'story and game progression', 'portal physics']) expect(text, s).toContain(s);
  await expect(page.locator('.cs-hero .meta dd').nth(2)).toHaveText('Ben Chislett, Ben Andrews, Malcolm Hollett');
  expect(text).toMatch(/placeholder/i);
  expect(text).not.toMatch(/\bI (led|owned|designed|architected)\b/);
  await expect(page.locator('#vr h2')).toContainText('not built');
});

test('Home server: sections, glance table and services are all there', async ({ page }) => {
  await page.goto('/homeserver.html');
  const ids = await page.locator('.cs-body > section').evaluateAll((els) => els.map((e) => e.id));
  expect(ids).toEqual(['overview', 'glance', 'storage', 'services', 'managed', 'learned', 'stack', 'remote']);
  await expect(page.locator('#glance .facts dt')).toHaveText(['Operating system', 'Hardware', 'Storage', 'Health', 'Load', 'Remote access']);
  await expect(page.locator('#services .facts dt')).toHaveText(['Immich', 'Pi-hole', 'Tailscale', 'code-server', 'Dockge', 'Gotify', 'Ollama', 'n8n']);
  const text = await page.locator('main').innerText();
  for (const s of ['TrueNAS Community Edition', 'ZFS', 'Docker Compose', 'Dell', 'non-root', 'restart: unless-stopped', 'mirror']) expect(text, s).toContain(s);
  await expect(page.locator('#remote')).toContainText('Tailscale');
  await expect(page.locator('#remote')).toContainText('Nothing on the server is published to the public internet');
  await expect(page.locator('#remote')).toContainText('two-factor authentication');
  await expect(page.locator('#learned li')).toHaveCount(3);
  await expect(page.locator('#overview')).toContainText('I built it because I wanted absolute control, privacy, and centralized management over my digital life');
  expect(text).not.toMatch(/cloud[- ]backups?|backups (go|are sent|run)|backup (destination|schedule)/i); // the backups section and cloud mentions are omitted
});
