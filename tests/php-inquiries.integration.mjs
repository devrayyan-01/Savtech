import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import { test } from 'node:test';
import { POST } from '../app/api/inquiries/route.ts';

const docker = (...args) => execFileSync('docker', args, { encoding: 'utf8' }).trim();

test('PHP validates, limits and persists inquiries through the website endpoint', async t => {
  const container = docker('run', '--detach', '--rm', '--publish', '127.0.0.1::80',
    '--tmpfs', '/var/lib/savtech/inquiries:uid=1000,gid=1000,mode=0700', 'savtech-inquiries:latest');
  const previous = process.env.SAVTECH_INQUIRY_ORIGIN;
  t.after(() => {
    docker('stop', container);
    if (previous === undefined) delete process.env.SAVTECH_INQUIRY_ORIGIN;
    else process.env.SAVTECH_INQUIRY_ORIGIN = previous;
  });
  const origin = 'http://' + docker('port', container, '80/tcp');
  process.env.SAVTECH_INQUIRY_ORIGIN = origin;
  for (let attempt = 0; attempt < 30; attempt++) {
    const ready = await fetch(origin + '/inquiries.php').catch(() => null);
    if (ready?.status === 405) break;
    await sleep(200);
  }
  const records = () => JSON.parse(docker('exec', '--user', 'www-data', container, 'php', '-r',
    'echo json_encode(array_map(fn($f) => json_decode(file_get_contents($f)), glob(getenv("SAVTECH_INQUIRY_DIR")."/*.json")));'));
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
  const files = records();
  assert.equal(files.length, 1);
  const record = files[0];
  assert.deepEqual({ name: record.name, email: record.email, brief: record.brief }, { name: 'Ada', email: 'ada@example.com', brief: 'Need an app' });
  assert.ok(record.receivedAt);
  assert.equal(record.reference, undefined);
  assert.equal(record.services, undefined);
  const productResult = await post({ name: 'Ada', email: 'ada@example.com', brief: 'Need purchase approvals', reference: 'Our ERP inspiration', services: ['Custom Software'] });
  assert.equal(productResult.status, 201);
  const productRecords = records();
  assert.ok(productRecords.some(item => item.reference === 'Our ERP inspiration' && item.services?.[0] === 'Custom Software' && item.brief === 'Need purchase approvals'));
  assert.equal((await post({ name: 'Ada', email: 'ada@example.com', brief: 'Need help', services: ['Unknown service'] })).status, 400);
  for (let n = 0; n < 3; n++) assert.equal((await post({ name: 'Ada', email: 'ada@example.com', brief: 'Need an app' })).status, 201);
  assert.equal((await post({ name: 'Ada', email: 'ada@example.com', brief: 'Need an app' })).status, 429);
  assert.equal(records().length, 5);
});
