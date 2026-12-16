// Loads every server function the way Vercel does. `npm test` passes --no-experimental-require-module
// because Vercel's loader cannot require() an ES module, while Node on its own can.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { createRequire } from 'node:module';

const API = new URL('../api/', import.meta.url);

test('runs under the same module rules as Vercel', () => {
  assert.equal(process.features.require_module, false);
});

test('every package the functions require can be loaded with require()', () => {
  const require = createRequire(import.meta.url);
  assert.equal(typeof require('sanitize-html'), 'function');
});

for (const file of readdirSync(API).filter(name => name.endsWith('.mjs'))) {
  test(`api/${file} loads and exports a handler`, async () => {
    const { default: handler } = await import(new URL(file, API));
    assert.equal(typeof handler, 'function');
  });
}
