import { z } from 'zod';
import { pool } from '@/lib/db';
import { apiRun, apiJson, requireDesk, readJson, ApiError, takeRate } from '@/lib/client-api';
import { cursorSchema, threadUpdateSchema, threadDeleteSchema } from '@/lib/chat-validation';
import { threadDetail } from '@/lib/client-threads';
type Props = { params: Promise<{ id: string }> };
export async function DELETE(request: Request, { params }: Props) {
  return apiRun(async () => {
    await requireDesk(request);
    const { id } = await params;
    const data = threadDeleteSchema.safeParse(await readJson(request, 1024));
    if (!z.uuid().safeParse(id).success || !data.success)
      throw new ApiError(400, 'Open the conversation again before deleting it.');
    await takeRate(pool, 'desk-delete', 30, 60);
    const db = await pool.connect();
    try {
      await db.query('BEGIN');
      const result = await db.query(
        'SELECT contact_id,updated_at=$2::timestamptz AS current FROM client_threads WHERE id=$1 FOR UPDATE',
        [id, data.data.revision],
      );
      if (!result.rowCount) throw new ApiError(404, 'Conversation not found.');
      if (!result.rows[0].current)
        throw new ApiError(
          409,
          'This conversation has new activity. Reopen it and review before deleting.',
        );
      // Messages and alerts cascade. Remove the source brief too, so setup cannot reimport it.
      await db.query('DELETE FROM client_threads WHERE id=$1', [id]);
      if (result.rows[0].contact_id)
        await db.query('DELETE FROM contact_requests WHERE id=$1', [result.rows[0].contact_id]);
      await db.query('COMMIT');
      return apiJson({ success: true });
    } catch (error) {
      await db.query('ROLLBACK');
      throw error;
    } finally {
      db.release();
    }
  });
}
export async function GET(request: Request, { params }: Props) {
  return apiRun(async () => {
    await requireDesk(request);
    const { id } = await params;
    const after = cursorSchema.safeParse(new URL(request.url).searchParams.get('after') || '0');
    const before = cursorSchema.safeParse(new URL(request.url).searchParams.get('before') || '0');
    if (!z.uuid().safeParse(id).success || !after.success || !before.success)
      throw new ApiError(400, 'Invalid conversation.');
    return apiJson(await threadDetail(id, after.data, undefined, before.data));
  });
}
export async function PATCH(request: Request, { params }: Props) {
  return apiRun(async () => {
    await requireDesk(request);
    const { id } = await params;
    const data = threadUpdateSchema.safeParse(await readJson(request));
    if (!z.uuid().safeParse(id).success || !data.success)
      throw new ApiError(400, 'Check the project state and note.');
    const db = await pool.connect();
    try {
      await db.query('BEGIN');
      const result = await db.query(
        'UPDATE client_threads SET state=$1,note=$2,updated_at=clock_timestamp() WHERE id=$3 AND updated_at=$4::timestamptz RETURNING contact_id,updated_at::text AS revision',
        [data.data.state, data.data.note, id, data.data.revision],
      );
      if (!result.rowCount)
        throw new ApiError(409, 'This conversation changed. Reload before saving.');
      if (result.rows[0].contact_id)
        await db.query(
          'UPDATE contact_requests SET status=$1,admin_note=$2,updated_at=clock_timestamp() WHERE id=$3',
          [
            (
              {
                inbox: 'new',
                queued: 'in_progress',
                active: 'in_progress',
                completed: 'resolved',
                archived: 'archived',
              } as const
            )[data.data.state],
            data.data.note.slice(0, 2000),
            result.rows[0].contact_id,
          ],
        );
      await db.query('COMMIT');
      return apiJson({ success: true, revision: result.rows[0].revision });
    } catch (error) {
      await db.query('ROLLBACK');
      throw error;
    } finally {
      db.release();
    }
  });
}
