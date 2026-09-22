import { test, expect } from '@playwright/test';
import { PAGES, PRIVATE } from './pages.mjs';

const FORBIDDEN = [
  ...PRIVATE,
  [/on[- ]?call/i, 'on-call mention (owner asked to remove it)'],
  [/\bpython\b/i, 'Python (not featured)'],
  [/\bms\s?sql|mssql|microsoft sql|sql server/i, 'SQL Server (MySQL only)'],
  [/\bML\b/, 'ML claim (abbreviation)'],
  [/machine learning|predictive/i, 'ML claim'],
  [/coming soon/i, '"coming soon" projects'],
  [/AI-driven/i, '"AI-driven" (reads as ML)'],
  [/(built|designed|developed|architected|wrote|implemented)\b[^.]{0,40}multi-?threaded/i, 'FitLens backend overclaim'],
  [/independently/i, 'solo-work wording'],
  [/\bunreal( engine)?\b|\bgodot\b|gamemaker|cryengine|unigine/i, 'other game engines'],
  [/radar|vessel/i, 'Lockheed specifics'],
  [/cloud[- ]backups?/i, 'cloud backups (the owner asked to drop every mention)'],
  [/backblaze|google drive|dropbox|onedrive|\brclone\b|\bs3\b|glacier/i, 'backup destination (the backups section is omitted)'],
  [/restore[sd]?[^.]{0,30}tested|tested[^.]{0,20}restore/i, 'restore test (the backups section is omitted)'],
];

for (const p of PAGES) {
  test(`${p.file}: honours the content rules`, async ({ page }) => {
    const res = await page.goto('/' + p.file);
    expect(res.status(), p.file).toBe(200);
    const html = await page.content();
    expect(html.length, `${p.file} looks empty`).toBeGreaterThan(1000);
    const mailtos = await page.$$eval('a[href^="mailto:"]', (as) => as.map((a) => a.getAttribute('href')));
    expect(new Set(mailtos), p.file).toEqual(new Set(['mailto:bachislett@mun.ca']));
    expect(html.replace(/bachislett@mun\.ca/g, ''), p.file).not.toMatch(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
    for (const [re, label] of FORBIDDEN) {
      expect(re.test(html), `${label} matched ${re}`).toBe(false);
    }
  });
}
