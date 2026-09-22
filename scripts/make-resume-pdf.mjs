import { chromium } from '@playwright/test';
import { withServer } from './with-server.mjs';

await withServer(4175, async (base) => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto(`${base}/resume.html`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.pdf({ path: 'PDFs/resume.pdf', format: 'Letter' });
  } finally {
    await browser.close();
  }
  console.log('wrote PDFs/resume.pdf');
});
