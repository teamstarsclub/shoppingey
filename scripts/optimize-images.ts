#!/usr/bin/env tsx
/**
 * Generates responsive WebP variants (*-480w.webp & *-800w.webp) for every
 * product image in src/assets/images/ while preserving original .jpg/.png files
 * for OpenGraph, Twitter Cards, Sitemap, and fallback browsers.
 */
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const IMAGES_DIR = path.join(ROOT_DIR, 'src', 'assets', 'images');

const SOURCE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png']);
const CONCURRENCY = 6;

interface VariantSpec {
  suffix: string;
  maxDimension: string;
  quality: string;
}

const VARIANTS: readonly VariantSpec[] = [
  { suffix: '-480w.webp', maxDimension: '480x360>', quality: '82' },
  { suffix: '-800w.webp', maxDimension: '800x600>', quality: '84' },
];

export function getImageStem(fileName: string): string {
  const ext = path.extname(fileName);
  return fileName.slice(0, fileName.length - ext.length);
}

async function detectImageMagickBin(): Promise<string | null> {
  for (const bin of ['magick', 'convert']) {
    try {
      await execFileAsync(bin, ['-version']);
      return bin;
    } catch {
      // Try next binary
    }
  }
  return null;
}

async function generateVariant(
  bin: string,
  sourcePath: string,
  targetPath: string,
  spec: VariantSpec
): Promise<void> {
  await execFileAsync(bin, [
    sourcePath,
    '-strip',
    '-resize',
    spec.maxDimension,
    '-quality',
    spec.quality,
    '-define',
    'webp:method=6',
    targetPath,
  ]);
}

async function main(): Promise<void> {
  const force = process.argv.includes('--force');
  const isCi = process.env.CI === 'true';
  const entries = fs.readdirSync(IMAGES_DIR, { withFileTypes: true });
  const sourceFiles = entries
    .filter((entry) => {
      if (!entry.isFile()) return false;
      const ext = path.extname(entry.name).toLowerCase();
      return SOURCE_EXTENSIONS.has(ext);
    })
    .map((entry) => entry.name)
    .sort();

  let imageMagickBin: string | null | undefined;
  let generatedCount = 0;
  let skippedCount = 0;
  let originalBytesTotal = 0;
  let webp480BytesTotal = 0;
  let webp800BytesTotal = 0;

  let cursor = 0;
  const workerCount = Math.min(CONCURRENCY, Math.max(1, sourceFiles.length));

  async function runWorker(): Promise<void> {
    while (cursor < sourceFiles.length) {
      const idx = cursor;
      cursor += 1;
      const fileName = sourceFiles[idx];
      const sourcePath = path.join(IMAGES_DIR, fileName);
      const sourceStat = fs.statSync(sourcePath);
      const stem = getImageStem(fileName);

      for (const spec of VARIANTS) {
        const targetPath = path.join(IMAGES_DIR, `${stem}${spec.suffix}`);
        const targetExists = fs.existsSync(targetPath);
        const targetStat = targetExists ? fs.statSync(targetPath) : null;
        const isMissingOrEmpty = !targetStat || targetStat.size === 0;
        const isStaleLocal = !isCi && targetStat !== null && targetStat.mtimeMs < sourceStat.mtimeMs;
        const needsBuild = force || isMissingOrEmpty || isStaleLocal;

        if (needsBuild) {
          if (imageMagickBin === undefined) {
            imageMagickBin = await detectImageMagickBin();
          }
          if (!imageMagickBin) {
            if (!isMissingOrEmpty) {
              skippedCount += 1;
              continue;
            }
            throw new Error(
              `Missing WebP variant (${path.basename(targetPath)}) and neither "magick" nor "convert" (ImageMagick) is installed.`
            );
          }
          await generateVariant(imageMagickBin, sourcePath, targetPath, spec);
          generatedCount += 1;
        } else {
          skippedCount += 1;
        }
      }
    }
  }

  await Promise.all(Array.from({ length: workerCount }, () => runWorker()));

  for (const fileName of sourceFiles) {
    const stem = getImageStem(fileName);
    originalBytesTotal += fs.statSync(path.join(IMAGES_DIR, fileName)).size;
    webp480BytesTotal += fs.statSync(path.join(IMAGES_DIR, `${stem}-480w.webp`)).size;
    webp800BytesTotal += fs.statSync(path.join(IMAGES_DIR, `${stem}-800w.webp`)).size;
  }

  const origMb = (originalBytesTotal / (1024 * 1024)).toFixed(2);
  const w800Mb = (webp800BytesTotal / (1024 * 1024)).toFixed(2);
  const w480Mb = (webp480BytesTotal / (1024 * 1024)).toFixed(2);
  const savings800 = (100 - (webp800BytesTotal / originalBytesTotal) * 100).toFixed(1);
  const savings480 = (100 - (webp480BytesTotal / originalBytesTotal) * 100).toFixed(1);

  console.log(
    `Processed ${sourceFiles.length} source images (${generatedCount} generated, ${skippedCount} up-to-date).`
  );
  console.log(
    `Total payload: Originals ${origMb} MB -> 800w WebP ${w800Mb} MB (-${savings800}%), 480w WebP ${w480Mb} MB (-${savings480}%).`
  );
}

main().catch((err) => {
  console.error('Image optimization failed:', err);
  process.exit(1);
});
