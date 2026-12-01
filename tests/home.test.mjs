import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const root = new URL('../public/', import.meta.url);

test('the homepage offers a project planner and five directly addressable portfolio entries', () => {
  const page = readFileSync(new URL('index.html', root), 'utf8');
  for (const id of ['project-form', 'sand', 'trivio', 'sav-live', 'erp', 'vision', 'codex']) {
    assert.ok(page.includes('id="' + id + '"'), id);
  }
  for (const match of page.matchAll(/(?:src|href)="(assets\/[^"#]+)"/g)) {
    assert.ok(existsSync(new URL(match[1], root)), match[1]);
  }
});
