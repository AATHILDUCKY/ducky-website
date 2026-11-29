import { z } from 'zod';
import { pool } from '@/lib/db';
import { apiRun, apiJson, requireDesk, readJson, ApiError } from '@/lib/client-api';
import { readSchema } from '@/lib/chat-validation';
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return apiRun(async () => {
    await requireDesk(request);
    const { id } = await params;
    const data = readSchema.safeParse(await readJson(request));
    if (!z.uuid().safeParse(id).success || !data.success)
      throw new ApiError(400, 'Invalid acknowledgement.');
    await pool.query(
      'UPDATE client_alerts SET acknowledged_at=now() WHERE thread_id=$1 AND id<=$2 AND acknowledged_at IS NULL',
      [id, data.data.throughAlertId],
    );
    await pool.query(
      'UPDATE client_threads SET admin_seen_message_id=greatest(admin_seen_message_id,$2::bigint) WHERE id=$1',
      [id, data.data.throughMessageId],
    );
    return apiJson({ success: true });
  });
}
