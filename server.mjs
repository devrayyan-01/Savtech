import http from 'node:http';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const services = ['Web Development', 'Mobile Apps', 'E-commerce', 'Branding & Growth Marketing', 'Custom Software', 'UI/UX Design', 'AI & Automation', 'Cloud & DevOps'];
const projectDescriptions = {
  trivio: 'self-hosted team project management with tasks, submissions, and reviews',
  'sav-live': 'live-chat platform and shared support inbox for website visitors and agents',
  erp: 'inventory and accounts system for pharmaceutical and surgical distributors',
  vision: 'local object detection from camera input with alerts and captured evidence',
  codex: 'developer tooling for evaluating AI-assisted development against a baseline',
};
const projects = Object.keys(projectDescriptions);
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.ttf': 'font/ttf' };
const bodyLimit = 24 * 1024;
const rateWindow = 600_000;

function json(res, status, value) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(JSON.stringify(value));
}

async function body(req) {
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || '')) throw { status: 415, message: 'Send JSON.' };
  if (Number(req.headers['content-length']) > bodyLimit) throw { status: 413, message: 'Request is too large.' };
  const chunks = [];
  let bytes = 0;
  for await (const chunk of req) {
    bytes += chunk.length;
    if (bytes > bodyLimit) throw { status: 413, message: 'Request is too large.' };
    chunks.push(chunk);
  }
  try {
    const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed;
  } catch { /* handled below */ }
  throw { status: 400, message: 'Invalid JSON object.' };
}

function field(value, max) {
  return typeof value === 'string' && [...value.trim()].length <= max ? value.trim() : null;
}

function allowCall(calls, ip, now, limit) {
  for (const [client, record] of calls) if (record.expires <= now) calls.delete(client);
  const record = calls.get(ip);
  if (record && record.count >= limit) return false;
  if (record) record.count++;
  else calls.set(ip, { count: 1, expires: now + rateWindow });
  return true;
}

export function createServer({ publicDir = path.join(root, 'public'), inquiryDir = path.join(root, 'private', 'inquiries'), apiKey = process.env.OPENAI_API_KEY, fetchImpl = fetch, planLimit = 5, inquiryLimit = 5, now = Date.now } = {}) {
  const planCalls = new Map();
  const inquiryCalls = new Map();
  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      if (req.method === 'POST' && url.pathname === '/api/inquiries') {
        const data = await body(req);
        const name = field(data.name, 120);
        const email = field(data.email, 254);
        const brief = field(data.brief, 4000);
        if (!name || !brief || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json(res, 400, { error: 'Enter your name, a valid email, and a project brief.' });
        if (!allowCall(inquiryCalls, req.socket.remoteAddress || 'unknown', now(), inquiryLimit)) return json(res, 429, { error: 'Please try again later.' });
        await mkdir(inquiryDir, { recursive: true });
        await writeFile(path.join(inquiryDir, `${Date.now()}-${randomUUID()}.json`), JSON.stringify({ name, email, brief, receivedAt: new Date().toISOString() }), { flag: 'wx', mode: 0o600 });
        return json(res, 201, { ok: true });
      }
      if (req.method === 'POST' && url.pathname === '/api/plan') {
        const data = await body(req);
        const idea = field(data.idea, 2000);
        const answer = field(data.answer, 1000);
        if (!idea || answer === null) return json(res, 400, { error: 'Enter a short idea and answer.' });
        if (!apiKey) return json(res, 503, { error: 'AI planning is unavailable.' });
        const ip = req.socket.remoteAddress || 'unknown';
        if (!allowCall(planCalls, ip, now(), planLimit)) return json(res, 429, { error: 'Please try again later.' });
        let upstream;
        try {
          upstream = await fetchImpl('https://api.openai.com/v1/responses', {
            method: 'POST',
            headers: { authorization: `Bearer ${apiKey}`, 'content-type': 'application/json' },
            body: JSON.stringify({ model: process.env.OPENAI_MODEL || 'gpt-4o-mini', max_output_tokens: 400, store: false, instructions: `You are a concise Savtech website consultant. Return only a JSON object with services (array of 1-3 exact labels from: ${services.join(', ')}), project (one matching slug from: ${Object.entries(projectDescriptions).map(([slug, description]) => `${slug} = ${description}`).join('; ')}; or null if none match), question (one useful follow-up question), summary (one concise sentence). Do not invent contact information or case study details.`, input: `Idea: ${idea}\nAnswer: ${answer}` }),
            signal: AbortSignal.timeout(10_000),
          });
        } catch { return json(res, 502, { error: 'AI planning is temporarily unavailable.' }); }
        if (!upstream.ok) return json(res, 502, { error: 'AI planning is temporarily unavailable.' });
        let result;
        try { result = await upstream.json(); } catch { return json(res, 502, { error: 'AI planning is temporarily unavailable.' }); }
        const outputText = result.output?.flatMap(item => item.content || []).find(item => item.type === 'output_text')?.text;
        let plan;
        try { plan = JSON.parse(outputText); } catch { /* invalid model output */ }
        if (!plan || !Array.isArray(plan.services) || plan.services.length < 1 || plan.services.length > 3 || !plan.services.every(item => services.includes(item)) || !(plan.project === null || projects.includes(plan.project)) || !field(plan.question, 300) || !field(plan.summary, 500)) return json(res, 502, { error: 'AI planning is temporarily unavailable.' });
        return json(res, 200, { services: plan.services, project: plan.project, question: plan.question, summary: plan.summary });
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') return json(res, 405, { error: 'Method not allowed.' });
      let pathname;
      try { pathname = decodeURIComponent(url.pathname); } catch { return json(res, 404, { error: 'Not found.' }); }
      if (pathname.includes('\\') || pathname.split('/').includes('..') || pathname.startsWith('/api/')) return json(res, 404, { error: 'Not found.' });
      const file = path.resolve(publicDir, `.${pathname === '/' ? '/index.html' : pathname}`);
      if (!file.startsWith(path.resolve(publicDir) + path.sep)) return json(res, 404, { error: 'Not found.' });
      let content;
      try { content = await readFile(file); } catch (error) {
        if (error.code === 'ENOENT' || error.code === 'EISDIR') return json(res, 404, { error: 'Not found.' });
        throw error;
      }
      res.writeHead(200, { 'content-type': mime[path.extname(file)] || 'application/octet-stream', 'x-content-type-options': 'nosniff' });
      res.end(req.method === 'HEAD' ? undefined : content);
    } catch (error) {
      if (!res.headersSent) json(res, error.status || 500, { error: error.status ? error.message : 'Server error.' });
      else res.end();
    }
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 3000);
  createServer().listen(port, '127.0.0.1', () => console.log(`Savtech preview: http://127.0.0.1:${port}`));
}
