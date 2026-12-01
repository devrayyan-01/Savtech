import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm, mkdir, writeFile } from 'node:fs/promises';
import http from 'node:http';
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
  assert.equal((await post({ name: 'A', email: 'a@example.com', brief: 'x'.repeat(25000) })).status, 413);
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

test('stores a maximum length multilingual brief even when UTF-8 bytes split across chunks', async t => {
  const { base, dir } = await fixture(t);
  const payload = Buffer.from(JSON.stringify({ name: 'امان', email: 'aman@example.com', brief: '🙂'.repeat(4000) }));
  const split = payload.indexOf(Buffer.from('🙂')) + 1;
  const response = await new Promise((resolve, reject) => {
    const request = http.request(`${base}/api/inquiries`, { method: 'POST', headers: { 'content-type': 'application/json', 'transfer-encoding': 'chunked' } }, result => {
      let raw = '';
      result.on('data', chunk => raw += chunk);
      result.on('end', () => resolve({ status: result.statusCode, raw }));
    });
    request.on('error', reject);
    request.write(payload.subarray(0, split));
    request.end(payload.subarray(split));
  });
  assert.equal(response.status, 201, response.raw);
  const [file] = await readdir(path.join(dir, 'private'));
  const stored = JSON.parse(await readFile(path.join(dir, 'private', file), 'utf8'));
  assert.equal(stored.brief, '🙂'.repeat(4000));
});

test('limits inquiries per client then accepts another after the window', async t => {
  let time = 0;
  const { base, dir } = await fixture(t, { inquiryLimit: 1, now: () => time });
  const post = () => fetch(`${base}/api/inquiries`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: 'Ada', email: 'ada@example.com', brief: 'A project' }) });
  assert.equal((await post()).status, 201);
  assert.equal((await post()).status, 429);
  assert.equal((await readdir(path.join(dir, 'private'))).length, 1);
  time = 600_001;
  assert.equal((await post()).status, 201);
  assert.equal((await readdir(path.join(dir, 'private'))).length, 2);
});

test('serves TrueType fonts with the correct MIME type', async t => {
  const dir = await mkdtemp(path.join(tmpdir(), 'savtech-font-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, 'demo.ttf'), 'font');
  const { base } = await fixture(t, { publicDir: dir });
  const response = await fetch(`${base}/demo.ttf`);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-type'), 'font/ttf');
});

test('planner instructions identify the example projects by their real purpose', async t => {
  let instructions = '';
  const fetchImpl = async (_url, init) => {
    instructions = JSON.parse(init.body).instructions;
    return new Response(JSON.stringify({ output: [{ content: [{ type: 'output_text', text: JSON.stringify({ services: ['Custom Software'], project: 'trivio', question: 'Who uses it?', summary: 'A workflow tool.' }) }] }] }), { status: 200 });
  };
  const { base } = await fixture(t, { apiKey: 'test-key', fetchImpl });
  await fetch(`${base}/api/plan`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ idea: 'A team board', answer: '' }) });
  assert.match(instructions, /trivio[^\n]*project management/i);
  assert.match(instructions, /sav-live[^\n]*live.chat/i);
  assert.match(instructions, /erp[^\n]*inventory/i);
  assert.match(instructions, /vision[^\n]*object detection/i);
  assert.doesNotMatch(instructions, /codex[^\n]*developer/i);
});
