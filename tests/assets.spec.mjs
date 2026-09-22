import { test, expect } from '@playwright/test';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { PAGES, PRIVATE, SITE } from './pages.mjs';

const FONTS = ['newsreader-latin-wght-normal.woff2', 'geist-latin-wght-normal.woff2', 'geist-mono-latin-wght-normal.woff2'];
const IMAGES = {
  LiveTracking: [640, 1280], LoginPage: [640, 1280], RecordingScreen: [640, 1280],
  SkeletonOverlay: [640, 1100], teleportalImage: [640, 1280], gradPic: [480, 960],
};
const OG = ['index', 'fitlens', 'enginuity', 'teleportal', 'homeserver', 'resume'];

test('fonts are self-hosted and small', () => {
  for (const f of FONTS) {
    expect(existsSync(`fonts/${f}`), f).toBe(true);
    expect(statSync(`fonts/${f}`).size, f).toBeLessThan(80_000);
  }
});

test('every image has WebP variants under 300 KB with real WebP headers', () => {
  for (const [name, widths] of Object.entries(IMAGES)) {
    for (const w of widths) {
      const path = `images/projects/${name}-${w}.webp`;
      expect(existsSync(path), path).toBe(true);
      expect(statSync(path).size, path).toBeLessThan(300_000);
      const head = readFileSync(path).subarray(0, 12);
      expect(head.toString('ascii', 0, 4) + head.toString('ascii', 8, 12), path).toBe('RIFFWEBP');
    }
  }
});

test('favicon is an SVG', () => {
  expect(existsSync('favicon.svg')).toBe(true);
  expect(readFileSync('favicon.svg', 'utf8')).toContain('<svg');
});

test('social cards are 1200x630 PNGs', () => {
  for (const slug of OG) {
    const path = `images/og/${slug}.png`;
    expect(existsSync(path), path).toBe(true);
    const b = readFileSync(path);
    expect([b.readUInt32BE(16), b.readUInt32BE(20)], path).toEqual([1200, 630]);
  }
});

const DIMS = {
  'LiveTracking-1280': [1280, 714], 'LiveTracking-640': [640, 357],
  'LoginPage-1280': [1280, 719], 'LoginPage-640': [640, 360],
  'RecordingScreen-1280': [1280, 721], 'RecordingScreen-640': [640, 360],
  'SkeletonOverlay-1100': [1100, 618], 'SkeletonOverlay-640': [640, 359],
  'teleportalImage-1280': [1280, 660], 'teleportalImage-640': [640, 330],
  'gradPic-960': [960, 1280], 'gradPic-480': [480, 640],
};
test('WebP variants have the exact dimensions later pages hard-code, and carry no EXIF', async () => {
  for (const [file, [w, h]] of Object.entries(DIMS)) {
    const meta = await sharp(`images/projects/${file}.webp`).metadata();
    expect(Math.abs(meta.width - w), `${file} width ${meta.width}`).toBeLessThanOrEqual(1);
    expect(Math.abs(meta.height - h), `${file} height ${meta.height}`).toBeLessThanOrEqual(1);
    expect(meta.exif, `${file} must carry no EXIF`).toBeUndefined();
  }
});

test('sitemap lists exactly the indexable pages', () => {
  const xml = readFileSync('sitemap.xml', 'utf8');
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const expected = PAGES.filter((p) => p.indexable !== false).map((p) => (p.file === 'index.html' ? `${SITE}/` : `${SITE}/${p.file}`));
  expect(locs.sort()).toEqual(expected.sort());
});

test('robots.txt allows crawling and points at the sitemap', () => {
  const txt = readFileSync('robots.txt', 'utf8');
  expect(txt).toContain('User-agent: *');
  expect(txt).toContain(`Sitemap: ${SITE}/sitemap.xml`);
});

// Everything in the repo is published by GitHub Pages, so scan it for private data.
function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (['node_modules', '.git', '.superpowers', 'test-results', 'playwright-report', '.lighthouse'].includes(e.name)) return [];
    const p = join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });
}

test('repo contains no private data and no private notes', () => {
  const files = walk('.');
  expect(files.filter((f) => /portfolio-content|Zone\.Identifier|:mshield/.test(f))).toEqual([]);
  const textual = files.filter((f) => /\.(html|css|js|mjs|md|xml|txt|json|svg)$/.test(f) && !f.endsWith('package-lock.json'));
  for (const f of textual) {
    const body = readFileSync(f, 'utf8');
    for (const [re, label] of PRIVATE) expect(re.test(body), `${f}: ${label}`).toBe(false);
  }
});
