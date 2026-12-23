// Prüft das gepinnte Archiv und die lokal ausgelieferten Dateien, ohne Paketcode auszuführen.
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';

const pkg = JSON.parse(await readFile('package-lock.json')).packages['node_modules/zxing-wasm'];
assert.equal(pkg.resolved, `https://registry.npmjs.org/zxing-wasm/-/zxing-wasm-${pkg.version}.tgz`);
const response = await fetch(pkg.resolved, { redirect: 'error', signal: AbortSignal.timeout(30000) });
assert.ok(response.ok);
const input = Buffer.from(await response.arrayBuffer());
assert.equal('sha512-' + createHash('sha512').update(input).digest('base64'), pkg.integrity);
const tar = (...args) => execFileSync('tar', args, { input, maxBuffer: 8 * 1024 * 1024 });
for (const name of ['es/reader/index.js', 'es/share.js', 'reader/zxing_reader.wasm']) {
  const local = await readFile('vendor/zxing-wasm/' + name);
  const original = tar('-xzOf', '-', 'package/dist/' + name);
  assert.ok(original.equals(local), name);
  console.log(pkg.version, name, createHash('sha256').update(local).digest('hex'));
}
