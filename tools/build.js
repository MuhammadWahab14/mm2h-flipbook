'use strict';
/**
 * Builds the upload-ready folder dist/ (what goes to cPanel public_html).
 *   node tools/build.js
 * Re-assembles index.html from src/, then copies only the files the flipbook needs.
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const root = path.join(__dirname, '..');
const dist = path.join(root, 'dist');

execFileSync(process.execPath, [path.join(__dirname, 'assemble.js')], { stdio: 'inherit' });

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

const include = ['index.html', 'css', 'js', 'lib', 'assets'];
for (const item of include) {
  fs.cpSync(path.join(root, item), path.join(dist, item), { recursive: true });
}

let files = 0;
let bytes = 0;
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else { files += 1; bytes += fs.statSync(p).size; }
  }
})(dist);
console.log(`dist/ ready: ${files} files, ${(bytes / 1024 / 1024).toFixed(1)} MB`);
