export const runtime = 'nodejs';

export async function POST(request: Request) {
  const origin = process.env.SAVTECH_INQUIRY_ORIGIN || 'http://127.0.0.1:8081';
  const client = request.headers.get('x-real-ip') || request.headers.get('x-forwarded-for')?.split(',')[0].trim();
  const headers = new Headers({ 'content-type': request.headers.get('content-type') || '' });
  if (client) headers.set('x-savtech-client', client);
  try {
    const upstream = await fetch(new URL('/inquiries.php', origin), {
      method: 'POST', headers, body: request.body, duplex: 'half',
      redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(10000),
    } as RequestInit & { duplex: 'half' });
    if (upstream.headers.get('content-type')?.startsWith('application/json')) {
      return new Response(upstream.body, {
        status: upstream.status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
      });
    }
  } catch {
    // The form keeps the brief available if the backend cannot be reached.
  }
  return Response.json({ error: 'Unable to send the inquiry right now. Please try again later.' }, {
    status: 503, headers: { 'cache-control': 'no-store' },
  });
}
