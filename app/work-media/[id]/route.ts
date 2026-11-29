import { pool } from '@/lib/db';
import { isAdmin } from '@/lib/auth';
import { parseByteRange } from '@/lib/works-validation';
import { z } from 'zod';
export const dynamic = 'force-dynamic';
async function serve(request: Request, id: string, head = false) {
  if (!z.uuid().safeParse(id).success) return new Response('Not found', { status: 404 });
  const asset = (
    await pool.query(
      'SELECT a.id,a.mime,a.ready,octet_length(a.data) AS size,w.status FROM portfolio_assets a JOIN portfolio_works w ON w.id=a.work_id WHERE a.id=$1',
      [id],
    )
  ).rows[0];
  if (!asset || ((asset.status !== 'published' || !asset.ready) && !(await isAdmin())))
    return new Response('Not found', { status: 404 });
  const etag = `"${id}"`;
  const headers = new Headers({
    'Content-Type': asset.mime,
    'Accept-Ranges': 'bytes',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control':
      asset.status === 'published' && asset.ready
        ? 'public, max-age=0, must-revalidate'
        : 'private, no-store',
    ETag: etag,
  });
  if (request.headers.get('if-none-match') === etag && !request.headers.has('range'))
    return new Response(null, { status: 304, headers });
  const range = parseByteRange(
    request.headers.get('if-range') && request.headers.get('if-range') !== etag
      ? null
      : request.headers.get('range'),
    asset.size,
  );
  if (range === 'invalid') {
    headers.set('Content-Range', `bytes */${asset.size}`);
    return new Response(null, { status: 416, headers });
  }
  const start = range?.start ?? 0,
    end = range?.end ?? asset.size - 1;
  headers.set('Content-Length', String(end - start + 1));
  if (range) headers.set('Content-Range', `bytes ${start}-${end}/${asset.size}`);
  if (head) return new Response(null, { status: range ? 206 : 200, headers });
  const bytes = (
    await pool.query(
      'SELECT substring(data FROM $2::integer FOR $3::integer) AS data FROM portfolio_assets WHERE id=$1',
      [id, start + 1, end - start + 1],
    )
  ).rows[0];
  return bytes
    ? new Response(new Uint8Array(bytes.data), { status: range ? 206 : 200, headers })
    : new Response('Not found', { status: 404 });
}
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return serve(request, (await params).id);
}
export async function HEAD(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return serve(request, (await params).id, true);
}
