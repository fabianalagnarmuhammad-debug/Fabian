import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import PptxGenJS from 'pptxgenjs';
import { getPortfolioDeckContent } from '../src/data/portfolioDeckData.ts';
import type { Language } from '../src/data/localizedContent.ts';
import {
  renderDynamicDeckToPptx,
  type PptxImageResolver,
} from '../src/utils/generatePortfolioPptx.ts';

const PUBLIC_DIR = path.resolve(process.cwd(), 'public');
const CACHE_DIR = '/tmp/pptx-portfolio-assets';
fs.mkdirSync(CACHE_DIR, { recursive: true });

const nodeImageResolver: PptxImageResolver = async (webPath, opts) => {
  if (!webPath) return null;
  if (webPath.startsWith('data:image/')) {
    return { data: webPath };
  }

  const rel = webPath.replace(/^\/+/, '');
  const srcPath = path.join(PUBLIC_DIR, rel);
  if (!fs.existsSync(srcPath)) {
    throw new Error(`Missing image asset: ${srcPath}`);
  }

  const ext = path.extname(srcPath).toLowerCase();
  const isPng = ext === '.png';
  const maxDim = opts?.maxDim ?? 1280;
  const keepPng = opts?.preservePng ?? isPng;
  const outExt = keepPng ? '.png' : '.jpg';
  const safeBase = rel.replace(/[^a-zA-Z0-9_-]/g, '_');
  const cropTag =
    opts?.cropRatio && opts.cropRatio > 0
      ? `_cr${Math.round(opts.cropRatio * 100)}_fy${Math.round((opts.focusY ?? 0.5) * 100)}`
      : '';
  const outPath = path.join(CACHE_DIR, `${safeBase}_${maxDim}${cropTag}${outExt}`);

  if (!fs.existsSync(outPath)) {
    const args = [srcPath, '-auto-orient', '-strip'];

    if (opts?.cropRatio && opts.cropRatio > 0) {
      const dimsOut = execFileSync(
        'convert',
        [srcPath, '-auto-orient', '-format', '%w %h', 'info:'],
        { encoding: 'utf8' }
      ).trim();
      const [natW, natH] = dimsOut.split(/\s+/).map(Number);
      if (natW > 0 && natH > 0) {
        const imgRatio = natW / natH;
        let sw = natW;
        let sh = natH;
        let sx = 0;
        let sy = 0;
        if (imgRatio > opts.cropRatio) {
          sw = Math.round(natH * opts.cropRatio);
          sx = Math.round((natW - sw) / 2);
        } else {
          sh = Math.round(natW / opts.cropRatio);
          const focusY = opts.focusY ?? 0.5;
          sy = Math.max(0, Math.min(natH - sh, Math.round((natH - sh) * focusY)));
        }
        args.push('-crop', `${sw}x${sh}+${sx}+${sy}`, '+repage');
      }
    }

    args.push('-resize', `${maxDim}x${maxDim}>`);
    if (!keepPng) {
      args.push('-quality', '86');
    }
    args.push(outPath);
    execFileSync('convert', args);
  }

  return { path: outPath };
};

async function buildDeckForLang(lang: Language) {
  const deck = getPortfolioDeckContent(lang);
  const pptx = new PptxGenJS();

  await renderDynamicDeckToPptx(pptx, deck, nodeImageResolver);

  const outFile = path.join(PUBLIC_DIR, 'assets', 'aistudio', deck.pptxDownloadName);
  await pptx.writeFile({ fileName: outFile });
  const sizeMb = (fs.statSync(outFile).size / (1024 * 1024)).toFixed(2);
  console.log(`${lang.toUpperCase()} PPTX rebuilt -> ${outFile} (${sizeMb} MB, ${deck.slides.length} slides)`);
}

async function main() {
  await buildDeckForLang('id');
  await buildDeckForLang('en');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
