'use strict';
/**
 * Applies the A to Z Consultants logo over the original company logo/name regions listed in tools/brand.json.
 * Reads the untouched pages in source/pages-original/ and writes the branded pages to assets/pages/ and assets/thumbs/.
 * Nothing else on the pages is changed.   npm run brand
 */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const root = path.join(__dirname, '..');
const orig = path.join(root, 'source', 'pages-original');
const outPages = path.join(root, 'assets', 'pages');
const outThumbs = path.join(root, 'assets', 'thumbs');
const logoPath = path.join(root, 'assets', 'brand', 'a2z-logo.png');
const { regions } = require('./brand.json');

const GOLD = '#c9a24b';
const rect = (w, h, body) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${body}</svg>`);

async function sampleColor(img, r) {
  const top = Math.max(0, r.y - 14);
  const { channels } = await img.clone().extract({ left: r.x, top, width: r.w, height: 8 }).stats();
  return { r: Math.round(channels[0].mean), g: Math.round(channels[1].mean), b: Math.round(channels[2].mean) };
}

async function layers(img, r) {
  const pad = r.pad ?? 12;
  const out = [];
  if (r.style === 'plate') {
    out.push({ input: rect(r.w, r.h, `<rect x="2" y="2" width="${r.w - 4}" height="${r.h - 4}" rx="26" fill="#fff"/>`), left: r.x, top: r.y });
  } else if (r.style === 'ribbon') {
    out.push({ input: rect(r.w, r.h, `<rect x="3" y="3" width="${r.w - 6}" height="${r.h - 6}" rx="28" fill="#fff" stroke="${GOLD}" stroke-width="6"/><rect x="16" y="16" width="${r.w - 32}" height="${r.h - 32}" rx="20" fill="none" stroke="${GOLD}" stroke-width="2"/>`), left: r.x, top: r.y });
  } else {
    const c = r.fill ? { r: parseInt(r.fill.slice(1, 3), 16), g: parseInt(r.fill.slice(3, 5), 16), b: parseInt(r.fill.slice(5, 7), 16) } : await sampleColor(img, r);
    out.push({ input: await sharp({ create: { width: r.w, height: r.h, channels: 3, background: c } }).png().toBuffer(), left: r.x, top: r.y });
  }
  const maxW = r.w - 2 * pad;
  const maxH = r.logoH ? Math.min(r.logoH, r.h - 2 * pad) : r.h - 2 * pad;
  const logo = await sharp(logoPath).resize({ width: maxW, height: maxH, fit: 'inside' }).png().toBuffer();
  const lm = await sharp(logo).metadata();
  out.push({ input: logo, left: r.x + Math.round((r.w - lm.width) / 2), top: r.y + Math.round((r.h - lm.height) / 2) });
  return out;
}

(async () => {
  fs.mkdirSync(outPages, { recursive: true });
  fs.mkdirSync(outThumbs, { recursive: true });
  const files = fs.readdirSync(orig).filter((f) => /^page-\d+\.webp$/.test(f)).sort();
  for (const f of files) {
    const n = Number(f.match(/\d+/)[0]);
    const mine = regions.filter((r) => r.page === n);
    let img = sharp(path.join(orig, f));
    let buf = await img.png().toBuffer();
    if (mine.length) {
      const base = sharp(buf);
      const comps = [];
      for (const r of mine) comps.push(...(await layers(base, r)));
      buf = await sharp(buf).composite(comps).png().toBuffer();
    }
    await sharp(buf).webp({ quality: 92, effort: 5 }).toFile(path.join(outPages, f));
    await sharp(buf).resize({ width: 220 }).webp({ quality: 72 }).toFile(path.join(outThumbs, f));
    console.log(`page ${n}${mine.length ? `: branded (${mine.length} region${mine.length > 1 ? 's' : ''})` : ''}`);
  }
})().catch((e) => { console.error(e); process.exit(1); });
