import { z } from 'zod';
import { pool } from '@/lib/db';
import { apiRun, apiJson, requireDesk, readJson, ApiError } from '@/lib/client-api';
import { cursorSchema, threadUpdateSchema } from '@/lib/chat-validation';
import { threadDetail } from '@/lib/client-threads';
type Props = { params: Promise<{ id: string }> };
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
