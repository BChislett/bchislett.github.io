import { chromium } from '@playwright/test';
import { mkdirSync, readFileSync } from 'node:fs';

const b64 = (f) => readFileSync(`fonts/${f}`).toString('base64');
const CARDS = [
  { slug: 'index', eyebrow: 'Ben Chislett · Computer engineer', title: 'Hardware, data, and software connected into systems people use.' },
  { slug: 'fitlens', eyebrow: 'Case study · Capstone', title: 'FitLens: real-time exercise form tracking' },
  { slug: 'enginuity', eyebrow: 'Case study · Co-op', title: 'A real-time data pipeline for an apple-sorting facility' },
  { slug: 'teleportal', eyebrow: 'Case study · Game', title: 'Teleportal: portals that preserve momentum' },
  { slug: 'homeserver', eyebrow: 'Personal project', title: 'Self-hosted home server: TrueNAS, ZFS and Docker Compose' },
  { slug: 'resume', eyebrow: 'Ben Chislett', title: 'Résumé: computer engineer, available immediately' },
];

const html = ({ eyebrow, title }) => `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:N;src:url(data:font/woff2;base64,${b64('newsreader-latin-wght-normal.woff2')});font-weight:200 800}
@font-face{font-family:M;src:url(data:font/woff2;base64,${b64('geist-mono-latin-wght-normal.woff2')});font-weight:100 900}
html,body{margin:0;width:1200px;height:630px;background:#0e1116;color:#f4efe6}
body{box-sizing:border-box;padding:72px 80px;display:flex;flex-direction:column;justify-content:space-between;border-left:14px solid #f3b641}
.e{font:500 26px M;letter-spacing:.08em;text-transform:uppercase;color:#f3b641}
.t{font:650 76px/1.08 N;letter-spacing:-.02em;max-width:980px}
.u{font:400 26px M;color:#9aa3b2}
</style><div class="e">${eyebrow}</div><div class="t">${title}</div><div class="u">bchislett.github.io</div>`;

mkdirSync('images/og', { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const card of CARDS) {
  await page.setContent(html(card));
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `images/og/${card.slug}.png` });
  console.log('wrote images/og/' + card.slug + '.png');
}
await browser.close();
