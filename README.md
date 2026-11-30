# A to Z Consultants: MM2H Programme 2026 flipbook

A standalone HTML flipbook (not a website): 16 pages, realistic 3D page turn ([StPageFlip](https://github.com/Nodlik/StPageFlip) 2.0.7, MIT), no framework, no external requests. Plain files that work on any static host, including cPanel.

Page-by-page comparison with the original Heyzine flipbook, and the list of details A to Z still needs to confirm: see [REPORT.md](REPORT.md).

## Features

- 3D page turn with hard covers; two-page spread on desktop and tablet, single page on phones
- Previous / next, first / last, page number box ("go to page"), page indicator
- Thumbnails panel with contents shortcuts
- Zoom in / out (100% to 300%) with drag to move around
- Fullscreen
- Keyboard: arrows, PageUp / PageDown, Home / End, `+` `-` `0` zoom, `F` fullscreen, `T` thumbnails, `Esc`
- Touch: swipe or drag the page corner
- Optional page-turn sound (off by default)
- PDF download button (`assets/a2z-mm2h-programme-2026.pdf`, vector, selectable text)
- `#page=7` in the address opens at page 7. `?embed=1` hides the header (for use inside another page)
- Pages are live HTML scaled to the screen, so text stays sharp at any zoom

## Run it on your computer

You need [Node.js](https://nodejs.org) only for the small local server (the flipbook itself needs no Node).

```powershell
node tools/serve.js
```

Open http://localhost:4300/ . Use the server rather than double-clicking `index.html`, because the PDF and page loading are tested over http.

## Change the content

The pages are in `src/pages.html` (one `<section class="pg" id="p01">…</section>` per page). Styles are in `css/flipbook.css`. After editing:

```powershell
node tools/assemble.js
```

This rebuilds `index.html`. Hard refresh the browser. If you change the text, also regenerate the PDF (see below).

Placeholders written as **[A2Z TO CONFIRM]** (pages 5 and 16) must be replaced with confirmed A to Z information, or deleted, before publishing. Search `src/pages.html` for `TO CONFIRM`.

## Regenerate the PDF

With the local server running, use Microsoft Edge or Chrome in headless mode:

```powershell
& "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --headless=new --disable-gpu --no-pdf-header-footer --virtual-time-budget=8000 "--print-to-pdf=assets\a2z-mm2h-programme-2026.pdf" "http://localhost:4300/?print=1"
```

`?print=1` stacks all 16 pages at their real size, which gives a 16-page vector PDF.

## Deploy to cPanel

1. Build the upload folder:

   ```powershell
   node tools/build.js
   ```

   This creates `dist/` containing only what the flipbook needs: `index.html`, `css/`, `js/`, `lib/`, `assets/` (about 6 MB, mostly the PDF).

2. In cPanel open **File Manager**, go to `public_html` (or a sub-folder such as `public_html/mm2h` to publish at `yourdomain.com/mm2h/`).
3. **Upload** the contents of `dist/` (or zip `dist/` on your computer, upload the zip, then **Extract**). `index.html` must end up directly in the target folder.
4. Open the address in a browser. Test page turning, the PDF button and a phone.

Notes:

- All paths are relative, so it works at the root or in any sub-folder.
- If the site is behind a cache or CDN, clear it after each upload.
- The PDF button needs the file `assets/a2z-mm2h-programme-2026.pdf` to be uploaded.
- Put it inside another page with `<iframe src="/mm2h/?embed=1" allowfullscreen style="width:100%;height:80vh;border:0"></iframe>` if you ever need to.

## Folder guide

| Path | Purpose |
|---|---|
| `index.html` | The flipbook (built from `src/`; this is the file to open) |
| `css/flipbook.css` | Viewer and page styles |
| `js/flipbook.js` | Viewer logic (page turn, toolbar, thumbnails, zoom, fullscreen, keyboard) |
| `lib/` | StPageFlip 2.0.7 and its MIT licence |
| `assets/brand/` | A to Z logo and favicon |
| `assets/fonts/` | Plus Jakarta Sans and Inter (self-hosted) |
| `assets/img/` | Page 2 photo, the six application-step photos and the landmark photo on page 16 (the last seven come from the original flipbook) |
| `assets/a2z-mm2h-programme-2026.pdf` | Downloadable PDF |
| `src/` | Page content (`pages.html`), page shell and icons. Development only |
| `tools/` | `assemble.js`, `build.js`, `serve.js`. Development only |
| `REPORT.md` | Content verification report |

