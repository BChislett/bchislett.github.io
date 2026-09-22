import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import { PAGES } from '../tests/pages.mjs';
import { withServer } from './with-server.mjs';

// chrome-launcher hands Chrome a Windows-style profile path on WSL, which breaks a Linux Chromium; give it a real one.
const profile = mkdtempSync(join(tmpdir(), 'lh-'));
let failed = false;
await withServer(4174, async (base) => {
  for (const p of PAGES.filter((page) => page.indexable !== false)) {
    const run = spawnSync(
      'npx',
      ['lighthouse', `${base}/${p.file}`, '--quiet', '--output=json', '--output-path=stdout',
        '--form-factor=mobile', '--only-categories=performance,accessibility,best-practices,seo',
        `--chrome-flags=--headless=new --no-sandbox --user-data-dir=${profile}`],
      { env: { CHROME_PATH: chromium.executablePath(), ...process.env }, encoding: 'utf8', maxBuffer: 1 << 27 },
    );
    if (run.status !== 0) { console.error(p.file, 'lighthouse failed:', run.stderr.slice(0, 400)); failed = true; continue; }
    const cats = JSON.parse(run.stdout).categories;
    const row = Object.entries(cats).map(([k, v]) => `${k} ${Math.round(v.score * 100)}`).join(' | ');
    const low = Object.values(cats).some((c) => c.score < 0.95);
    console.log(`${low ? 'BELOW 95' : 'ok      '}  ${p.file.padEnd(16)} ${row}`);
    if (low) failed = true;
  }
});
rmSync(profile, { recursive: true, force: true });
process.exit(failed ? 1 : 0);
