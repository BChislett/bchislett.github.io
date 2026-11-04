import { copyFileSync, mkdirSync } from 'node:fs';
import sharp from 'sharp';

mkdirSync('fonts', { recursive: true });
for (const [pkg, file] of [
  ['newsreader', 'newsreader-latin-wght-normal.woff2'],
  ['geist', 'geist-latin-wght-normal.woff2'],
  ['geist-mono', 'geist-mono-latin-wght-normal.woff2'],
]) {
  copyFileSync(`node_modules/@fontsource-variable/${pkg}/files/${file}`, `fonts/${file}`);
}

const JOBS = [
  { src: 'LiveTracking.png', widths: [640, 1280] },
  { src: 'LoginPage.png', widths: [640, 1280] },
  { src: 'RecordingScreen.png', widths: [640, 1280] },
  { src: 'SkeletonOverlay.png', widths: [640, 1100] },
  { src: 'teleportalImage.png', widths: [640, 1280] },
  { src: 'gradPic.jpg', widths: [480, 960], quality: 78 },
  { src: 'HonkHour.png', widths: [640, 1216] },
  { src: 'LoafLords.png', widths: [640, 1280] },
  { src: 'StoryPipeline.jpg', widths: [640, 1280], quality: 78 },
  { src: 'TravelProject.png', widths: [640, 1090] },
  { src: 'StockDashboard.png', widths: [640, 1280] },
];

for (const { src, widths, quality = 80 } of JOBS) {
  const name = src.replace(/\.\w+$/, '');
  for (const width of widths) {
    // .rotate() bakes in EXIF orientation; sharp drops all other metadata by default.
    const info = await sharp(`images/projects/${src}`)
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality })
      .toFile(`images/projects/${name}-${width}.webp`);
    console.log(`${name}-${width}.webp  ${info.width}x${info.height}  ${(info.size / 1024).toFixed(0)} KB`);
  }
}
