import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import { cookies, headers } from 'next/headers';
import { pool } from './db';
import type { Pool, PoolClient } from 'pg';
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');
export const newToken = () => randomBytes(32).toString('base64url');
import { adminCredentialVersion as credentialVersion } from './admin-credentials';
export { credentialVersion };
export function apiJson(value: unknown, status = 200) {
  return Response.json(value, {
    status,
    headers: { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' },
  });
}
export async function apiRun(run: () => Promise<Response>) {
  try {
    return await run();
  } catch (error) {
    if (error instanceof ApiError) return apiJson({ error: error.message }, error.status);
    console.error('Client API:', (error as Error).message);
    return apiJson({ error: 'The service is temporarily unavailable. Please try again.' }, 503);
  }
}
export async function readJson(request: Request, max = 16384) {
  if (!request.headers.get('content-type')?.includes('application/json'))
    throw new ApiError(415, 'Send JSON data.');
  if (Number(request.headers.get('content-length')) > max)
    throw new ApiError(413, 'This request is too large.');
  const reader = request.body?.getReader();
  if (!reader) throw new ApiError(400, 'Missing request data.');
  const chunks: Uint8Array[] = [];
  let length = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.length;
    if (length > max) {
      await reader.cancel();
      throw new ApiError(413, 'This request is too large.');
    }
    chunks.push(value);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new ApiError(400, 'Invalid JSON data.');
  }
}
export function requireOrigin(request: Request) {
  const origin = request.headers.get('origin');
  const url = new URL(request.url);
  const host = request.headers.get('host');
  const allowed = [
    url.origin,
    host ? `${url.protocol}//${host}` : '',
    process.env.SITE_URL ? new URL(process.env.SITE_URL).origin : '',
  ];
  if (!origin || !allowed.includes(origin))
    throw new ApiError(403, 'This request origin is not allowed.');
}
export async function takeRate(db: Pool | PoolClient, key: string, limit: number, seconds: number) {
  const result = await db.query(
    `INSERT INTO client_rate_limits(key) VALUES($1) ON CONFLICT(key) DO UPDATE SET attempts=CASE WHEN client_rate_limits.window_start<now()-$2*interval '1 second' THEN 1 ELSE client_rate_limits.attempts+1 END,window_start=CASE WHEN client_rate_limits.window_start<now()-$2*interval '1 second' THEN now() ELSE client_rate_limits.window_start END RETURNING attempts`,
    [key, seconds],
  );
  if (result.rows[0].attempts > limit)
    throw new ApiError(429, 'Too many requests. Please wait a moment and try again.');
  // Housekeeping stays bounded to the small expired-rate table.
  await db.query("DELETE FROM client_rate_limits WHERE window_start<now()-interval '2 days'");
}
export const guestCookie = 'ducky_chat';
export async function guest(db: Pool | PoolClient = pool) {
  const token = (await cookies()).get(guestCookie)?.value;
  if (!token || !/^[\w-]{43}$/.test(token)) return null;
  return (
    (
      await db.query(
        'SELECT id,name,email FROM chat_visitors WHERE token_hash=$1 AND expires_at>now()',
        [hashToken(token)],
      )
    ).rows[0] || null
  );
}
export async function requireGuest() {
  const visitor = await guest();
  if (!visitor) throw new ApiError(401, 'Enter your name and email to start chatting.');
  return visitor;
}
export async function ensureGuest(db: Pool | PoolClient, name: string, email: string) {
  const current = await guest(db);
  if (current?.email === email) return { id: current.id, token: null };
  const token = newToken();
  const row = (
    await db.query(
      "INSERT INTO chat_visitors(name,email,token_hash,expires_at) VALUES($1,$2,$3,now()+interval '30 days') RETURNING id",
      [name, email, hashToken(token)],
    )
  ).rows[0];
  return { id: row.id, token };
}
export async function setGuestCookie(token: string) {
  (await cookies()).set(guestCookie, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure:
      process.env.COOKIE_SECURE === 'true' ||
      (await headers()).get('origin')?.startsWith('https://') === true,
    path: '/',
    maxAge: 30 * 86400,
  });
}
export async function requireDesk(request: Request) {
  const auth = request.headers.get('authorization') || '';
  if (!/^Bearer [\w-]{43}$/.test(auth)) throw new ApiError(401, 'Sign in to Ducky Desk.');
  const token = auth.slice(7);
  const row = (
    await pool.query(
      'SELECT 1 FROM desk_sessions WHERE token_hash=$1 AND expires_at>now() AND credential_version=$2',
      [hashToken(token), credentialVersion()],
    )
  ).rowCount;
  if (!row) throw new ApiError(401, 'Your desktop session expired. Sign in again.');
  return hashToken(token);
}
