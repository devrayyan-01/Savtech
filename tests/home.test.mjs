import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const root = new URL('../public/', import.meta.url);

test('the homepage offers a project planner and four directly addressable portfolio entries', () => {
  const page = readFileSync(new URL('index.html', root), 'utf8');
  assert.equal((page.match(/class="entry"/g) || []).length, 4);
  assert.doesNotMatch(page, /Codex Efficiency Layer|data-filter="Engineering Tools"/);
  for (const id of ['project-form', 'sand', 'trivio', 'sav-live', 'erp', 'vision']) {
    assert.ok(page.includes('id="' + id + '"'), id);
  }
  for (const match of page.matchAll(/(?:src|href)="(assets\/[^"#]+)"/g)) {
    assert.ok(existsSync(new URL(match[1], root)), match[1]);
  }
});
