import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { products, services } from '../lib/catalog.ts';

test('four verified systems have unique shareable routes and local images', () => {
  assert.deepEqual(products.map(item => item.slug), ['trivio', 'sav-live', 'erp', 'vision']);
  for (const product of products) {
    assert.ok(product.overview && product.detail && product.summary);
    assert.ok(product.stack.every(tool => typeof tool === 'string' && tool.length));
    assert.ok(product.stack.length >= 3 && new Set(product.stack).size === product.stack.length);
    assert.equal(product.workflow.length, 3);
    assert.ok(product.figures.length >= 2 && product.figureNote);
    assert.ok(product.figures.every(([value, label]) => /\d/.test(value) && label));
    assert.ok(product.workflow.every(([heading, description]) => heading && description));
    assert.ok(existsSync(path.join(process.cwd(), 'public', product.image.slice(1))), product.image);
    if (product.lightImage) {
      assert.ok(existsSync(path.join(process.cwd(), 'public', product.lightImage.slice(1))), product.lightImage);
    } else {
      assert.equal(product.dashboardData.entries.length, 4);
    }
  }
});

test('all eight service descriptions are present', () => {
  assert.equal(services.length, 8);
  assert.equal(new Set(services.map(service => service.name)).size, 8);
  for (const service of services) assert.ok(service.description.length > 30);
});
