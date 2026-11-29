import 'server-only';
import { pool } from './db';
import { ApiError } from './client-api';
import type { PoolClient } from 'pg';
export async function addContactThread(
  db: PoolClient,
  contactId: string,
  visitorId: string | null,
  data: { name: string; email: string; subject: string; message: string },
) {
  const thread = (
    await db.query(
      "INSERT INTO client_threads(visitor_id,contact_id,name,email,subject,source) VALUES($1,$2,$3,$4,$5,'contact') RETURNING id",
      [visitorId, contactId, data.name, data.email, data.subject],
    )
  ).rows[0];
  await db.query(
    "INSERT INTO client_messages(thread_id,sender,content,submission_id) VALUES($1,'visitor',$2,$3)",
    [thread.id, data.message, contactId],
  );
  await db.query("INSERT INTO client_alerts(thread_id,kind) VALUES($1,'contact')", [thread.id]);
  return thread.id as string;
}
export async function appendMessage(
  threadId: string,
  sender: 'visitor' | 'admin',
  content: string,
  submissionId: string,
  visitorId?: string,
) {
  const db = await pool.connect();
  try {
    await db.query('BEGIN');
    const thread = (
      await db.query('SELECT id,visitor_id FROM client_threads WHERE id=$1 FOR UPDATE', [threadId])
    ).rows[0];
    if (!thread || (visitorId && thread.visitor_id !== visitorId))
      throw new ApiError(404, 'Conversation not found.');
    const result = await db.query(
      'INSERT INTO client_messages(thread_id,sender,content,submission_id) VALUES($1,$2,$3,$4) ON CONFLICT(thread_id,submission_id) DO NOTHING RETURNING id::text,sender,content,created_at',
      [threadId, sender, content, submissionId],
    );
    if (result.rowCount) {
      await db.query('UPDATE client_threads SET updated_at=clock_timestamp() WHERE id=$1', [
        threadId,
      ]);
      if (sender === 'visitor')
        await db.query("INSERT INTO client_alerts(thread_id,kind) VALUES($1,'message')", [
          threadId,
        ]);
    }
    const message =
      result.rows[0] ||
      (
        await db.query(
          'SELECT id::text,sender,content,created_at FROM client_messages WHERE thread_id=$1 AND submission_id=$2',
          [threadId, submissionId],
        )
      ).rows[0];
    if (message.sender !== sender || message.content !== content)
      throw new ApiError(409, 'This message identifier was already used.');
    await db.query('COMMIT');
    return message;
  } catch (error) {
    await db.query('ROLLBACK');
    throw error;
  } finally {
    db.release();
  }
}
export async function threadDetail(id: string, after = '0', visitorId?: string, before = '0') {
  const thread = (
    await pool.query(
      `SELECT t.*,t.updated_at::text AS revision,c.project_type,c.budget,c.timeline,c.reference_url FROM client_threads t LEFT JOIN contact_requests c ON c.id=t.contact_id WHERE t.id=$1 ${visitorId ? 'AND t.visitor_id=$2' : ''}`,
      [id, ...(visitorId ? [visitorId] : [])],
    )
  ).rows[0];
  if (!thread) throw new ApiError(404, 'Conversation not found.');
  const latest = visitorId
    ? '0'
    : (
        await pool.query(
          'SELECT coalesce(max(id),0)::text AS id FROM client_alerts WHERE thread_id=$1 AND acknowledged_at IS NULL',
          [id],
        )
      ).rows[0].id;
  const initial = after === '0' || before !== '0';
  const messages = (
    await pool.query(
      initial
        ? 'SELECT * FROM (SELECT id::text,sender,content,created_at FROM client_messages WHERE thread_id=$1 AND ($2::bigint=0 OR id<$2::bigint) ORDER BY client_messages.id DESC LIMIT 100) m ORDER BY id::bigint'
        : 'SELECT id::text,sender,content,created_at FROM client_messages WHERE thread_id=$1 AND id>$2::bigint ORDER BY client_messages.id LIMIT 100',
      [id, initial ? before : after],
    )
  ).rows;
  // Internal notes and contact management fields never cross the guest boundary.
  return {
    thread: visitorId
      ? { id: thread.id, subject: thread.subject, state: thread.state, source: thread.source }
      : thread,
    messages,
    throughAlertId: !initial && messages.length === 100 ? '0' : latest,
    throughMessageId: messages.at(-1)?.id || after,
    hasMore: !initial && messages.length === 100,
    hasOlder: initial && messages.length === 100,
  };
}
