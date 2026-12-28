import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Generates responsive WebP delivery sets (640w / 1280w / 1920w) from raw masters
 * in public/assets/ using ffmpeg. Originals stay untouched in raw/.
 */
const JOBS = [
  {
    src: 'public/assets/portraits/raw/about-editorial.jpg',
    outDir: 'public/assets/portraits',
    base: 'about-editorial',
    widths: [640, 1280],
    quality: 84,
  },
  {
    src: 'public/assets/portraits/raw/work-mono.jpg',
    outDir: 'public/assets/portraits',
    base: 'work-mono',
    widths: [640, 1280],
    quality: 84,
  },
  {
    src: 'public/assets/hardware/raw/desk-setup.jpg',
    outDir: 'public/assets/hardware',
    base: 'desk-setup',
    widths: [640, 1280, 1920],
    quality: 84,
  },
];

for (const job of JOBS) {
  const srcPath = path.resolve(job.src);
  if (!fs.existsSync(srcPath)) {
    console.warn(`SKIP missing raw asset: ${job.src}`);
    continue;
  }
  fs.mkdirSync(path.resolve(job.outDir), { recursive: true });
  for (const w of job.widths) {
    const outPath = path.resolve(job.outDir, `${job.base}-${w}.webp`);
    execFileSync(
      'ffmpeg',
      ['-y', '-i', srcPath, '-vf', `scale='min(${w},iw)':-1`, '-quality', String(job.quality), outPath],
      { stdio: 'pipe' },
    );
    const kb = (fs.statSync(outPath).size / 1024).toFixed(1);
    console.log(`OK ${job.outDir}/${job.base}-${w}.webp (${kb} KB)`);
  }
}
