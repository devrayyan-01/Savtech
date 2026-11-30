import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { once } from 'node:events';
import { test } from 'node:test';
import { createServer } from '../server.mjs';

async function fixture(t, options = {}) {
  const dir = await mkdtemp(path.join(tmpdir(), 'savtech-server-'));
  const server = createServer({ inquiryDir: path.join(dir, 'private'), ...options });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(async () => {
    await new Promise(resolve => server.close(resolve));
    await rm(dir, { recursive: true, force: true });
  });
  return { dir, base: `http://127.0.0.1:${server.address().port}` };
}

test('serves the public homepage and keeps private files unavailable', async t => {
  const { base } = await fixture(t);
  const home = await fetch(base);
  assert.equal(home.status, 200);
  assert.match(await home.text(), /<!doctype html/i);
  assert.equal((await fetch(`${base}/private/inquiries`)).status, 404);
  assert.equal((await fetch(`${base}/..%2fserver.mjs`)).status, 404);
});

test('valid inquiry creates a durable private record; invalid and oversized inputs do not', async t => {
  const { base, dir } = await fixture(t);
  const post = body => fetch(`${base}/api/inquiries`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  assert.equal((await post({ name: ' ', email: 'bad', brief: '' })).status, 400);
  assert.equal((await post({ name: 'A', email: 'a@example.com', brief: 'x'.repeat(9000) })).status, 413);
  const good = await post({ name: '  Ada  ', email: 'ada@example.com', brief: '  Need an app  ' });
  assert.equal(good.status, 201);
  assert.deepEqual(await good.json(), { ok: true });
  const files = await readdir(path.join(dir, 'private'));
  assert.equal(files.length, 1);
  const saved = JSON.parse(await readFile(path.join(dir, 'private', files[0]), 'utf8'));
  assert.deepEqual({ name: saved.name, email: saved.email, brief: saved.brief }, { name: 'Ada', email: 'ada@example.com', brief: 'Need an app' });
  assert.ok(saved.receivedAt);
});

test('plan route returns 503 without a server API key', async t => {
  const { base } = await fixture(t, { apiKey: '' });
  const response = await fetch(`${base}/api/plan`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ idea: 'A shop', answer: '' }) });
  assert.equal(response.status, 503);
});

test('plan route bounds upstream output and validates its response', async t => {
  const calls = [];
  const fetchImpl = async (_url, init) => {
    calls.push(JSON.parse(init.body));
    return new Response(JSON.stringify({ output: [{ content: [{ type: 'output_text', text: JSON.stringify({ services: ['E-commerce', 'UI/UX Design'], project: 'trivio', question: 'What should shoppers find first?', summary: 'A focused online store.' }) }] }] }), { status: 200 });
  };
  const { base } = await fixture(t, { apiKey: 'test-key', fetchImpl, planLimit: 1 });
  const post = () => fetch(`${base}/api/plan`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ idea: 'Build a shop', answer: '' }) });
  const first = await post();
  assert.equal(first.status, 200);
  assert.deepEqual(await first.json(), { services: ['E-commerce', 'UI/UX Design'], project: 'trivio', question: 'What should shoppers find first?', summary: 'A focused online store.' });
  assert.ok(calls[0].max_output_tokens <= 500);
  assert.equal((await post()).status, 429);
  assert.equal(calls.length, 1);
});

test('upstream failure gives the browser a recoverable planning error', async t => {
  const { base } = await fixture(t, { apiKey: 'test-key', fetchImpl: async () => { throw new Error('offline'); } });
  const response = await fetch(`${base}/api/plan`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ idea: 'An app', answer: '' }) });
  assert.equal(response.status, 502);
});
