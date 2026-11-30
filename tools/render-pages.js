'use strict';
/**
 * Renders every page of source/brochure.pdf to WebP (assets/pages/page-NN.webp, plus small thumbs in assets/thumbs/).
 * Pages in this PDF are full-page raster images, so rendering at the native image resolution loses nothing.
 *   npm run pages
 */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const root = path.join(__dirname, '..');
const pdfPath = path.join(root, 'source', 'brochure.pdf');
const pagesDir = path.join(root, 'assets', 'pages');
const thumbsDir = path.join(root, 'assets', 'thumbs');

(async () => {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const { createCanvas } = require('@napi-rs/canvas');
  fs.mkdirSync(pagesDir, { recursive: true });
  fs.mkdirSync(thumbsDir, { recursive: true });

  const doc = await pdfjs.getDocument({ data: new Uint8Array(fs.readFileSync(pdfPath)), useSystemFonts: true, isEvalSupported: false }).promise;
  const meta = { pages: doc.numPages, sizes: [] };

  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n);
    const base = page.getViewport({ scale: 1 });

    // find the largest embedded raster so the render scale matches the source image
    const ops = await page.getOperatorList();
    let native = 0;
    for (let i = 0; i < ops.fnArray.length; i++) {
      if (ops.fnArray[i] === pdfjs.OPS.paintImageXObject) {
        const name = ops.argsArray[i][0];
        const img = await new Promise((res) => { try { page.objs.get(name, res); } catch { res(null); } });
        if (img && img.width) native = Math.max(native, img.width);
      }
    }
    const scale = Math.min(Math.max(native ? native / base.width : 3, 2), 4);
    const vp = page.getViewport({ scale });
    const canvas = createCanvas(Math.round(vp.width), Math.round(vp.height));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport: vp }).promise;

    const png = canvas.toBuffer('image/png');
    const name = `page-${String(n).padStart(2, '0')}.webp`;
    await sharp(png).webp({ quality: 90, effort: 5 }).toFile(path.join(pagesDir, name));
    await sharp(png).resize({ width: 220 }).webp({ quality: 72 }).toFile(path.join(thumbsDir, name));
    meta.sizes.push({ n, w: canvas.width, h: canvas.height, pt: [Math.round(base.width), Math.round(base.height)], native });
    console.log(`page ${n}: ${canvas.width}x${canvas.height} (native image ${native || 'n/a'}px, scale ${scale.toFixed(2)})`);
  }
  fs.writeFileSync(path.join(root, 'source', 'pages.json'), JSON.stringify(meta, null, 1));
  console.log(`done: ${doc.numPages} pages`);
})().catch((e) => { console.error(e); process.exit(1); });
