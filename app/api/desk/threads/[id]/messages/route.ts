import { z } from 'zod';
import { pool } from '@/lib/db';
import { apiRun, apiJson, requireDesk, readJson, takeRate, ApiError } from '@/lib/client-api';
import { messageSchema } from '@/lib/chat-validation';
import { appendMessage } from '@/lib/client-threads';
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return apiRun(async () => {
    await requireDesk(request);
    const { id } = await params;
    const data = messageSchema.safeParse(await readJson(request));
    if (!z.uuid().safeParse(id).success || !data.success)
      throw new ApiError(400, 'Write a reply of 1–5,000 characters.');
    await takeRate(pool, 'desk-replies', 120, 60);
    return apiJson(
      { message: await appendMessage(id, 'admin', data.data.content, data.data.submissionId) },
      201,
    );
  });
}
