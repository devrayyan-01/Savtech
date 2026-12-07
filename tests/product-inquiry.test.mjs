import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatProjectBrief } from '../components/product-inquiry.ts';

test('the exported brief preserves an edited reference and the visitor business need', () => {
  const draft = formatProjectBrief({ brief: 'We need purchase approvals for two warehouses.', reference: 'Our ERP inspiration', services: ['Custom Software'] });
  assert.match(draft, /We need purchase approvals for two warehouses\./);
  assert.match(draft, /Inspired by: Our ERP inspiration/);
  assert.match(draft, /Selected services: Custom Software/);
});
