import { z } from 'zod';
import { pool } from '@/lib/db';
import {
  apiRun,
  apiJson,
  requireGuest,
  requireOrigin,
  readJson,
  takeRate,
  ApiError,
} from '@/lib/client-api';
import { cursorSchema, messageSchema } from '@/lib/chat-validation';
import { threadDetail, appendMessage } from '@/lib/client-threads';
type Props = { params: Promise<{ id: string }> };
export async function GET(request: Request, { params }: Props) {
  return apiRun(async () => {
    const visitor = await requireGuest();
    const { id } = await params;
    const after = cursorSchema.safeParse(new URL(request.url).searchParams.get('after') || '0');
    const before = cursorSchema.safeParse(new URL(request.url).searchParams.get('before') || '0');
    if (!z.uuid().safeParse(id).success || !after.success || !before.success)
      throw new ApiError(400, 'Invalid conversation request.');
    return apiJson(await threadDetail(id, after.data, visitor.id, before.data));
  });
}
export async function POST(request: Request, { params }: Props) {
  return apiRun(async () => {
    requireOrigin(request);
    const visitor = await requireGuest();
    const { id } = await params;
    const data = messageSchema.safeParse(await readJson(request));
    if (!z.uuid().safeParse(id).success || !data.success)
      throw new ApiError(400, 'Write a message of 1–5,000 characters.');
    await takeRate(pool, 'chat-message-' + visitor.id, 20, 60);
    await takeRate(pool, 'chat-message-global', 300, 900);
    return apiJson(
      {
        message: await appendMessage(
          id,
          'visitor',
          data.data.content,
          data.data.submissionId,
          visitor.id,
        ),
      },
      201,
    );
  });
}
