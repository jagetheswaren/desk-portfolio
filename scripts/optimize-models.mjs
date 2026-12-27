import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const inputDir = path.resolve(process.argv[2] ?? 'tmp_models');
const outputDir = path.resolve('public/models');

if (!fs.existsSync(inputDir)) {
  console.error(`Input directory not found: ${inputDir}`);
  process.exit(1);
}

fs.mkdirSync(outputDir, { recursive: true });

const files = fs.readdirSync(inputDir).filter((f) => f.toLowerCase().endsWith('.glb'));
if (files.length === 0) {
  console.log('No .glb files found in', inputDir);
  process.exit(0);
}

const bin = process.platform === 'win32'
  ? path.resolve('node_modules/.bin/gltf-transform.cmd')
  : path.resolve('node_modules/.bin/gltf-transform');

for (const file of files) {
  const src = path.join(inputDir, file);
  const dst = path.join(outputDir, file);

  // Verify GLB magic bytes ('glTF' = 0x67 0x6C 0x54 0x46)
  const fd = fs.openSync(src, 'r');
  const header = Buffer.alloc(4);
  fs.readSync(fd, header, 0, 4, 0);
  fs.closeSync(fd);
  if (header.toString('ascii') !== 'glTF') {
    console.warn(`SKIP ${file}: invalid GLB header (${header.toString('hex')})`);
    continue;
  }

  const beforeKB = fs.statSync(src).size / 1024;
  console.log(`Optimizing ${file} (${beforeKB.toFixed(1)} KB)...`);
  try {
    execFileSync(
      bin,
      ['optimize', src, dst, '--compress', 'draco', '--texture-size', '1024', '--texture-compress', 'webp'],
      { stdio: 'pipe', shell: process.platform === 'win32' },
    );
  } catch {
    // Fallback without webp if sharp isn't installed
    execFileSync(
      bin,
      ['optimize', src, dst, '--compress', 'draco', '--texture-size', '1024'],
      { stdio: 'inherit', shell: process.platform === 'win32' },
    );
  }

  const afterKB = fs.statSync(dst).size / 1024;
  const pct = beforeKB > 0 ? (((beforeKB - afterKB) / beforeKB) * 100).toFixed(1) : '0.0';
  console.log(`  -> ${file}: ${beforeKB.toFixed(1)} KB -> ${afterKB.toFixed(1)} KB (${pct}% saved)`);
}
