import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { SERVICES } from '../../../components/planner-services.js';

export const runtime = 'nodejs';

const BODY_LIMIT = 24 * 1024;
const WINDOW_MS = 10 * 60 * 1000;
const PER_CLIENT_LIMIT = 5;
const GLOBAL_LIMIT = 100;
const calls = new Map<string, { count: number; expires: number }>();

function response(status: number, value: Record<string, unknown>) {
  return Response.json(value, { status, headers: { 'cache-control': 'no-store' } });
}

function field(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return [...trimmed].length <= max ? trimmed : null;
}

async function readBody(request: Request) {
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') || ''))
    throw { status: 415, message: 'Send JSON.' };
  if (Number(request.headers.get('content-length')) > BODY_LIMIT)
    throw { status: 413, message: 'Request is too large.' };
  const reader = request.body?.getReader();
  if (!reader) throw { status: 400, message: 'Invalid JSON object.' };
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > BODY_LIMIT) throw { status: 413, message: 'Request is too large.' };
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  try {
    const data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks)));
    if (data && typeof data === 'object' && !Array.isArray(data)) return data;
  } catch { /* Invalid JSON is reported below. */ }
  throw { status: 400, message: 'Invalid JSON object.' };
}

function allow(key: string, limit: number, now: number) {
  const previous = calls.get(key);
  if (previous && previous.expires > now) {
    if (previous.count >= limit) return false;
    previous.count++;
    return true;
  }
  calls.set(key, { count: 1, expires: now + WINDOW_MS });
  return true;
}

export async function POST(request: Request) {
  try {
    const data = await readBody(request);
    const name = field(data.name, 120);
    const email = field(data.email, 254);
    const brief = field(data.brief, 4000);
    const reference = data.reference === undefined ? undefined : field(data.reference, 120);
    const services = data.services === undefined ? undefined : data.services;
    if (!name || !brief || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return response(400, { error: 'Enter your name, a valid email, and a project brief.' });
    if (reference === null || (services !== undefined && (!Array.isArray(services) || services.length > SERVICES.length || services.some(service => !SERVICES.includes(service)) || new Set(services).size !== services.length)))
      return response(400, { error: 'Invalid project reference or services.' });

    const now = Date.now();
    for (const [key, record] of calls) if (record.expires <= now) calls.delete(key);
    // The global ceiling still applies when a proxy does not provide a stable client address.
    const client = request.headers.get('x-real-ip') || request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    if (!allow('global', GLOBAL_LIMIT, now) || !allow(`client:${client}`, PER_CLIENT_LIMIT, now))
      return response(429, { error: 'Please try again later.' });

    const directory = path.resolve(process.env.SAVTECH_INQUIRY_DIR || path.join(process.cwd(), 'private', 'inquiries'));
    const publicDirectory = path.resolve(process.cwd(), 'public');
    if (directory === publicDirectory || directory.startsWith(publicDirectory + path.sep))
      throw new Error('Inquiry storage must be outside public assets.');
    await mkdir(directory, { recursive: true, mode: 0o700 });
    await writeFile(path.join(directory, `${now}-${randomUUID()}.json`), JSON.stringify({ name, email, brief, ...(reference ? { reference } : {}), ...(services ? { services } : {}), receivedAt: new Date(now).toISOString() }), { flag: 'wx', mode: 0o600 });
    return response(201, { ok: true });
  } catch (error) {
    const known = error as { status?: number; message?: string };
    return response(known.status || 500, { error: known.status ? known.message : 'Server error.' });
  }
}
