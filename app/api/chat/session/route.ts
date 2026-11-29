import { cookies } from 'next/headers';
import { pool } from '@/lib/db';
import {
  apiRun,
  apiJson,
  requireOrigin,
  readJson,
  guest,
  ensureGuest,
  setGuestCookie,
  guestCookie,
  takeRate,
  hashToken,
  ApiError,
} from '@/lib/client-api';
import { guestSchema } from '@/lib/chat-validation';
async function state() {
  const visitor = await guest();
  if (!visitor) return { visitor: null, threads: [] };
  const threads = (
    await pool.query(
      'SELECT id,subject,state,source,updated_at FROM client_threads WHERE visitor_id=$1 ORDER BY updated_at DESC LIMIT 50',
      [visitor.id],
    )
  ).rows;
  return { visitor: { name: visitor.name, email: visitor.email }, threads };
}
export async function GET() {
  return apiRun(async () => apiJson(await state()));
}
export async function POST(request: Request) {
  return apiRun(async () => {
    requireOrigin(request);
    const parsed = guestSchema.safeParse(await readJson(request));
    if (!parsed.success) throw new ApiError(400, 'Enter your name and a valid email address.');
    if (await guest()) {
      const current = await state();
      if (current.threads.length) return apiJson(current);
    }
    await takeRate(pool, 'chat-create-global', 40, 3600);
    await takeRate(pool, 'chat-create-' + hashToken(parsed.data.email), 4, 3600);
    const db = await pool.connect();
    let token: string | null = null;
    try {
      await db.query('BEGIN');
      const visitor = await ensureGuest(db, parsed.data.name, parsed.data.email);
      token = visitor.token;
      const thread = (
        await db.query(
          "INSERT INTO client_threads(visitor_id,name,email,subject,source) VALUES($1,$2,$3,'A new conversation','chat') RETURNING id",
          [visitor.id, parsed.data.name, parsed.data.email],
        )
      ).rows[0];
      await db.query('COMMIT');
      if (token) await setGuestCookie(token);
      return apiJson({ ...(await state()), activeThreadId: thread.id }, 201);
    } catch (error) {
      await db.query('ROLLBACK');
      throw error;
    } finally {
      db.release();
    }
  });
}
export async function DELETE(request: Request) {
  return apiRun(async () => {
    requireOrigin(request);
    const token = (await cookies()).get(guestCookie)?.value;
    if (token)
      await pool.query('UPDATE chat_visitors SET expires_at=now() WHERE token_hash=$1', [
        hashToken(token),
      ]);
    (await cookies()).delete(guestCookie);
    return apiJson({ success: true });
  });
}
