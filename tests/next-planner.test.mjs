import assert from 'node:assert/strict';
import { test } from 'node:test';
import { recommend } from '../components/planner-recommend.ts';

test('local planner ranks service and related product from the project intent', () => {
  assert.equal(recommend('I need an online store for handmade products').services[0], 'E-commerce');
  assert.equal(recommend('Our support team loses customer conversations').project, 'sav-live');
  assert.equal(recommend('Build task boards to assign work').project, 'trivio');
  assert.equal(recommend('Developer tooling for coding workflows').project, null);
  assert.equal(recommend('Build a website').project, null);
  assert.match(recommend('Build a website', 'For local restaurants').summary, /For local restaurants/);
});
