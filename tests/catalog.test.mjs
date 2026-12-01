import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { products, services } from '../lib/catalog.ts';

test('four verified systems have unique shareable routes and local images', () => {
  assert.deepEqual(products.map(item => item.slug), ['trivio', 'sav-live', 'erp', 'vision']);
  for (const product of products) {
    assert.deepEqual(Object.keys(product), ['slug', 'name', 'category', 'summary', 'image', 'caption', 'detail']);
    for (const value of Object.values(product)) assert.equal(typeof value, 'string');
    assert.ok(existsSync(path.join(process.cwd(), 'public', product.image.slice(1))), product.image);
  }
});

test('all eight service descriptions are present', () => {
  assert.equal(services.length, 8);
  assert.equal(new Set(services.map(service => service.name)).size, 8);
  for (const service of services) assert.ok(service.description.length > 30);
});
