import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { POST } from '../app/api/inquiries/route.ts';

test('App Router inquiry endpoint validates, bounds, and stores private records', async t => {
  const directory = await mkdtemp(path.join(tmpdir(), 'savtech-next-inquiry-'));
  const previous = process.env.SAVTECH_INQUIRY_DIR;
  process.env.SAVTECH_INQUIRY_DIR = directory;
  t.after(async () => {
    if (previous === undefined) delete process.env.SAVTECH_INQUIRY_DIR;
    else process.env.SAVTECH_INQUIRY_DIR = previous;
    await rm(directory, { recursive: true, force: true });
  });
  const post = (body, type = 'application/json') => POST(new Request('http://localhost/api/inquiries', {
    method: 'POST', headers: { 'content-type': type, 'x-real-ip': '192.0.2.31' }, body: typeof body === 'string' ? body : JSON.stringify(body),
  }));
  assert.equal((await post({ name: '', email: 'bad', brief: '' })).status, 400);
  assert.equal((await post('{oops')).status, 400);
  assert.equal((await post({}, 'text/plain')).status, 415);
  assert.equal((await post({ name: 'Ada', email: 'ada@example.com', brief: 'x'.repeat(25000) })).status, 413);
  const result = await post({ name: '  Ada  ', email: 'ada@example.com', brief: '  Need an app  ' });
  assert.equal(result.status, 201);
  assert.deepEqual(await result.json(), { ok: true });
  const files = await readdir(directory);
  assert.equal(files.length, 1);
  const record = JSON.parse(await readFile(path.join(directory, files[0]), 'utf8'));
  assert.deepEqual({ name: record.name, email: record.email, brief: record.brief }, { name: 'Ada', email: 'ada@example.com', brief: 'Need an app' });
  assert.ok(record.receivedAt);
  assert.equal(record.reference, undefined);
  assert.equal(record.services, undefined);
  const productResult = await post({ name: 'Ada', email: 'ada@example.com', brief: 'Need purchase approvals', reference: 'Our ERP inspiration', services: ['Custom Software'] });
  assert.equal(productResult.status, 201);
  const productFiles = await readdir(directory);
  const productRecords = await Promise.all(productFiles.map(async file => JSON.parse(await readFile(path.join(directory, file), 'utf8'))));
  assert.ok(productRecords.some(item => item.reference === 'Our ERP inspiration' && item.services?.[0] === 'Custom Software' && item.brief === 'Need purchase approvals'));
  assert.equal((await post({ name: 'Ada', email: 'ada@example.com', brief: 'Need help', services: ['Unknown service'] })).status, 400);
  for (let n = 0; n < 3; n++) assert.equal((await post({ name: 'Ada', email: 'ada@example.com', brief: 'Need an app' })).status, 201);
  assert.equal((await post({ name: 'Ada', email: 'ada@example.com', brief: 'Need an app' })).status, 429);
  assert.equal((await readdir(directory)).length, 5);
});
