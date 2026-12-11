import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { products, services } from '../lib/catalog.ts';
import inquiryServices from '../lib/inquiry-services.json' with { type: 'json' };

test('six products have unique shareable routes and local images', () => {
  assert.deepEqual(products.map(item => item.slug), ['trivio', 'sav-live', 'erp', 'vision', 'candidate-sourcing', 'backlink-automation']);
  for (const product of products) {
    assert.ok(product.overview && product.detail && product.summary);
    assert.ok(product.stack.every(tool => typeof tool === 'string' && tool.length));
    assert.ok(product.stack.length >= 3 && new Set(product.stack).size === product.stack.length);
    assert.equal(product.workflow.length, 3);
    const {beforeSeconds, afterSeconds, weeklyVolume, savingLabel} = product.benefit;
    assert.ok(beforeSeconds > afterSeconds && afterSeconds > 0 && weeklyVolume > 0 && savingLabel);
    assert.ok(product.workflow.every(([heading, description]) => heading && description));
    assert.ok(existsSync(path.join(process.cwd(), 'public', product.image.slice(1))), product.image);
    if (product.lightImage) {
      assert.ok(existsSync(path.join(process.cwd(), 'public', product.lightImage.slice(1))), product.lightImage);
    }
    assert.ok(product.imageWidth > 0 && product.imageHeight > 0);
  }
});

test('all ten services can be requested through the inquiry form', () => {
  assert.equal(new Set(services.map(service => service.name)).size, 10);
  assert.deepEqual(services.map(service => service.name), inquiryServices);
  for (const service of services) assert.ok(service.description.length > 30);
});
