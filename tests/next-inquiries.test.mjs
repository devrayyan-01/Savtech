import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { test } from 'node:test';
import { POST } from '../app/api/inquiries/route.ts';

test('the form forwards to PHP and reports unavailable delivery honestly', async t => {
  const server = createServer(async (req, res) => {
    assert.equal(req.method, 'POST');
    assert.equal(req.url, '/inquiries.php');
    assert.equal(req.headers['x-savtech-client'], '192.0.2.31');
    let body = '';
    for await (const chunk of req) body += chunk;
    assert.equal(body, '{"brief":"test"}');
    res.writeHead(400, { 'content-type': 'application/json' });
    res.end('{"error":"Missing fields"}');
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const previous = process.env.SAVTECH_INQUIRY_ORIGIN;
  t.after(() => {
    if (server.listening) server.close();
    if (previous === undefined) delete process.env.SAVTECH_INQUIRY_ORIGIN;
    else process.env.SAVTECH_INQUIRY_ORIGIN = previous;
  });
  process.env.SAVTECH_INQUIRY_ORIGIN = 'http://127.0.0.1:' + server.address().port;
  const send = () => POST(new Request('http://localhost/api/inquiries', {
    method: 'POST', headers: { 'content-type': 'application/json', 'x-real-ip': '192.0.2.31' },
    body: '{"brief":"test"}',
  }));
  const invalid = await send();
  assert.equal(invalid.status, 400);
  assert.deepEqual(await invalid.json(), { error: 'Missing fields' });
  assert.equal(invalid.headers.get('cache-control'), 'no-store');
  await new Promise(resolve => server.close(resolve));
  assert.equal((await send()).status, 503);
});
