'use strict';
/** Copies only the files the flipbook needs at runtime into dist/ (upload the contents of dist/ to any static host). */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const dist = path.join(root, 'dist');
const include = ['index.html', 'css', 'js', 'lib', 'assets'];

let files = 0, bytes = 0;
const copy = (from, to) => {
  const st = fs.statSync(from);
  if (st.isDirectory()) { fs.mkdirSync(to, { recursive: true }); fs.readdirSync(from).forEach((f) => copy(path.join(from, f), path.join(to, f))); return; }
  fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(from, to); files++; bytes += st.size;
};
include.forEach((p) => copy(path.join(root, p), path.join(dist, p)));
console.log(`dist/ ready: ${files} files, ${(bytes / 1048576).toFixed(1)} MB. Upload everything inside dist/ to your host.`);
