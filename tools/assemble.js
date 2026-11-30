'use strict';
/** Builds index.html from src/shell.html + src/sprite.svg.html + src/pages.html.   node tools/assemble.js */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const html = read('src/shell.html').replace('<!--SPRITE-->', read('src/sprite.svg.html')).replace('<!--PAGES-->', read('src/pages.html'));
fs.writeFileSync(path.join(root, 'index.html'), html);
const pages = (html.match(/<section class="pg\b/g) || []).length;
console.log(`index.html written: ${pages} pages, ${(html.length / 1024).toFixed(0)} KB`);
