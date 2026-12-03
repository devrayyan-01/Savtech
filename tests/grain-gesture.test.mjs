import assert from 'node:assert/strict';
import test from 'node:test';
import { cutStrength } from '../lib/grain-gesture.ts';

const sample = (curve, count = 15) => Array.from({length: count}, (_, i) => {
  const [x,y] = curve(i);
  return {x,y,t:i * 8};
});

test('only a quick, directional pass cuts the grains', () => {
  assert.ok(cutStrength(sample(i => [i * 11, i * 4 + Math.sin(i)])) > .8);
  assert.equal(cutStrength(sample(i => [i * 3, i])), 0);
  assert.equal(cutStrength(sample(i => [60 * Math.cos(i * .16), 60 * Math.sin(i * .16)])), 0);
  assert.equal(cutStrength(sample(i => [i > 7 ? (14-i)*14 : i*14, 0])), 0);
  assert.equal(cutStrength([{x:0,y:0,t:0},{x:120,y:0,t:250}]), 0);
});
