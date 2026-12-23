'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { readFile, exists } = require('../fs-leak');

test('the replacements behave like the fs calls they stand in for', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dock-fs-'));
  try {
    const file = path.join(dir, '文件.txt');
    const none = path.join(dir, 'none');
    fs.writeFileSync(file, '\ufeff你好 🙂\r\n');
    for (const o of ['utf8', 'utf-8', 'UTF8', { encoding: 'utf8' }, { encoding: 'utf8', flag: 'r' }, 'latin1', undefined, null]) assert.deepStrictEqual(readFile(file, o), fs.readFileSync(file, o));
    assert.throws(() => readFile(none, 'utf8'), { code: 'ENOENT' });
    for (const p of [file, dir, none, '', undefined]) assert.strictEqual(exists(p), fs.existsSync(p));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('the main process and the statistics worker load it before anything that reads files', () => {
  for (const f of ['main.js', 'usage-worker.js']) {
    const src = fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
    const first = /require\('\.\/([^']+)'\)/.exec(src);
    assert.strictEqual(first && first[1], 'fs-leak', f);
  }
});
