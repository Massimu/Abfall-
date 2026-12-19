const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const html = read('index.html');

test('all inline and external scripts parse', () => {
  for (const match of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
    new vm.Script(match[1]);
  }
  for (const file of ['photo.js', 'photo-worker.js', 'smart-guide.js', 'sw.js']) {
    new vm.Script(read(file));
  }
});

test('photo candidates reference existing guide entries', () => {
  const data = JSON.parse(html.match(/const DATA=(\[[^\n]*\]);/)[1]);
  const candidates = vm.runInNewContext(read('photo-worker.js') + '\n;candidates', {self: {}});
  const ids = new Set(data.map(item => item.id));
  assert.ok(candidates.length >= 50);
  assert.equal(new Set(candidates.map(item => item[1])).size, candidates.length);
  for (const [id] of candidates) assert.ok(ids.has(id), 'Missing guide entry ' + id);
});

test('photo entry point and offline shell are connected', () => {
  assert.equal((html.match(/id="photoLaunch"/g) || []).length, 1);
  assert.ok(html.includes('src="./photo.js?v=20261219r4"'));
  const sw = read('sw.js');
  for (const name of ['index.html', 'photo.js', 'photo-worker.js', 'manifest.webmanifest']) {
    assert.ok(sw.includes('./' + name), 'Missing cache asset ' + name);
    assert.ok(fs.existsSync(path.join(root, name)));
  }
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.display, 'standalone');
  for (const icon of manifest.icons) assert.ok(fs.existsSync(path.join(root, icon.src)));
});

test('photo feature includes recovery and local processing', () => {
  const ui = read('photo.js');
  assert.ok(ui.includes('photoCancel'));
  assert.ok(ui.includes('worker.terminate()'));
  assert.ok(ui.includes('URL.revokeObjectURL'));
  assert.ok(ui.includes('photo-worker.js'));
  assert.ok(!ui.includes('fetch('));
});
