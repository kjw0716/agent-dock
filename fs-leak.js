'use strict';
// Node 20 (Electron 33) leaks ~90 bytes of native memory on every successful fs.readFileSync(file, 'utf8') and
// fs.existsSync(file) on Windows. The dock polls dozens of files a second, which added up to ~1 GB a day.
// Reading a Buffer and accessSync do not leak, so both calls are routed through those. Load this before anything else.
const fs = require('fs');

const { readFileSync, accessSync } = fs;
const isUtf8 = (e) => typeof e === 'string' && /^utf-?8$/i.test(e);

function readFile(file, options) {
  const encoding = options && typeof options === 'object' ? options.encoding : options;
  if (!isUtf8(encoding)) return readFileSync.call(fs, file, options);
  const rest = typeof options === 'object' ? { ...options, encoding: null } : undefined;
  return readFileSync.call(fs, file, rest).toString('utf8');
}

function exists(file) {
  try {
    accessSync.call(fs, file);
    return true;
  } catch {
    return false;
  }
}

function install() {
  fs.readFileSync = readFile;
  fs.existsSync = exists;
}

module.exports = { install, readFile, exists };
