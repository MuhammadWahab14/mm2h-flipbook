# MM2H Flipbook: Malaysia My Second Home (MM2H) Programme 2026

A standalone HTML flipbook (no website around it): 18 pages, realistic 3D page turn (StPageFlip), thumbnails, zoom, fullscreen, keyboard and touch support. Branded with the A to Z Consultants logo.

## Run it locally

```
node tools/serve.js          # then open http://localhost:4100/
```

Opening `index.html` straight from the folder also works in most browsers; a local server is the most reliable.

## Upload to hosting

```
node tools/build.js          # copies only what is needed into dist/
```

Upload everything inside `dist/` to any static host (cPanel `public_html`, GitHub Pages, Netlify...). It uses relative paths, so it also works from a sub-folder. No server code or database is needed.

## What is in it

| Path | Purpose |
| --- | --- |
| `index.html`, `css/flipbook.css`, `js/flipbook.js` | The viewer |
| `lib/page-flip.browser.js` | StPageFlip 2.0.7 (MIT licence, see `lib/page-flip.LICENSE`) |
| `assets/pages/` | The 18 pages (1906 x 2695 WebP), A to Z logo applied |
| `assets/thumbs/` | Thumbnails |
| `assets/brand/`, `assets/fonts/` | A to Z logo, favicon, Plus Jakarta Sans and Inter |
| `source/` | Development only: the original PDF and untouched originals of the pages (not uploaded) |
| `tools/` | Development only: page rendering, branding and packaging scripts |

## Controls

Arrow keys or the side arrows turn pages; Home/End go to the first/last page; type a page number in the toolbar to jump; **T** thumbnails; **+ / -** zoom (drag to move around when zoomed); **F** fullscreen. The speaker button turns on an optional page-turn sound (off by default). `#page=7` in the address opens at page 7.

## Branding

The A to Z logo replaces the original company logo on pages 1, 2, 6, 16, 17 and 18. The regions are listed in `tools/brand.json`. To adjust one, edit it and run:

```
npm install        # first time only (build tools)
npm run brand
```

Everything else on the pages is exactly as in the original document, including text that mentions the original company, its licence certificate (page 6), its portal address and contact details (pages 17 and 18). Those are part of the original content and were deliberately not altered.

## Rebuilding the pages from the PDF (only if the PDF changes)

Put the PDF at `source/brochure.pdf`, run `node tools/serve.js`, open `http://localhost:4100/tools/render.html` (PDF.js renders each page and the browser saves them as WebP), place the files as `source/pages-original/page-01.webp` ... `page-18.webp`, then `npm run brand`.
