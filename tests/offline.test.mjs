import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import vm from 'node:vm';
import { APP_VERSION } from '../js/version.js';

const prefix = 'personalfoodtracker-';
const current = prefix + APP_VERSION;
const scope = 'https://example.test/project/';
const source = await readFile('sw.js', 'utf8');

function worker() {
  const handlers = {};
  const removed = [];
  const files = [];
  const cache = {
    addAll: async items => files.push(...items.map(item => item.url)),
    add: async path => files.push(path),
    match: async () => 'offline',
    put: async path => files.push(path),
  };
  const caches = {
    open: async name => { assert.equal(name, current); return cache; },
    keys: async () => [current, prefix + '1.0', 'chroma-app-v1.4.0', 'unrelated'],
    delete: async key => removed.push(key),
  };
  const self = { registration: { scope }, clients: { claim() {} },
    addEventListener: (type, fn) => { handlers[type] = fn; } };
  vm.runInNewContext(source, {
    self, caches, URL, Request: class { constructor(url) { this.url = url; } },
    fetch: async () => ({ ok: true }),
  });
  const dispatch = (type, request) => {
    let result;
    const receive = promise => { result = promise; };
    handlers[type]({ waitUntil: receive, respondWith: receive, request });
    return result;
  };
  return { dispatch, files, removed };
}

test('Offline-Paket enthält vorhandene Dateien und das Startmodul', async () => {
  const { dispatch, files } = worker();
  await dispatch('install');
  assert.ok(files.includes('js/app.js') && files.includes('index.html'));
  await Promise.all(files.map(file => access(file)));
});

test('Nur veraltete eigene Caches löschen', async () => {
  const { dispatch, removed } = worker();
  await dispatch('activate');
  assert.deepEqual(removed, [prefix + '1.0']);
});

test('Nur eigene GET-Anfragen aus dem eigenen Cache laden', async () => {
  const { dispatch } = worker();
  const request = { method: 'GET', url: scope + 'index.html', mode: 'navigate' };
  assert.equal(await dispatch('fetch', request), 'offline');
  assert.equal(dispatch('fetch', { ...request, method: 'POST' }), undefined);
  assert.equal(dispatch('fetch', { ...request, url: 'https://example.test/other/' }), undefined);
  assert.equal(dispatch('fetch', { ...request, url: 'https://external.test/' }), undefined);
});
