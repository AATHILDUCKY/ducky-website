import { isAdmin } from '@/lib/auth';
import { pool } from '@/lib/db';
import { compressImage } from '@/lib/images';
import { MAX_WORK_VIDEO_BYTES, videoMime } from '@/lib/works-validation';
import { z } from 'zod';
export const runtime = 'nodejs';
let processing = false;
export async function POST(request: Request) {
  if (!(await isAdmin()))
    return Response.json({ error: 'Sign in to upload project media.' }, { status: 401 });
  const origin = request.headers.get('origin');
  const url = new URL(request.url);
  const host = request.headers.get('host');
  const allowedOrigins = [
    url.origin,
    host ? `${url.protocol}//${host}` : '',
    process.env.SITE_URL ? new URL(process.env.SITE_URL).origin : '',
  ];
  if (!origin || !allowedOrigins.includes(origin))
    return Response.json({ error: 'Upload origin is not allowed.' }, { status: 403 });
  const max = MAX_WORK_VIDEO_BYTES + 512 * 1024;
  if (Number(request.headers.get('content-length')) > max)
    return Response.json(
      { error: 'Choose a video under 20 MB or an image under 10 MB.' },
      { status: 413 },
    );
  if (processing)
    return Response.json(
      { error: 'Another upload is processing. Try again in a moment.' },
      { status: 429 },
    );
  processing = true;
  try {
    const reader = request.body?.getReader();
    if (!reader) return Response.json({ error: 'Choose a file.' }, { status: 400 });
    const chunks: Uint8Array[] = [];
    let length = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.length;
      if (length > max) {
        await reader.cancel();
        return Response.json(
          { error: 'The upload exceeds the 20 MB video limit.' },
          { status: 413 },
        );
      }
      chunks.push(value);
    }
    const form = await new Request(request.url, {
      method: 'POST',
      headers: { 'content-type': request.headers.get('content-type') || '' },
      body: Buffer.concat(chunks),
    }).formData();
    const file = form.get('file'),
      id = form.get('workId');
    if (!(file instanceof File) || !file.size || !z.uuid().safeParse(id).success)
      return Response.json({ error: 'Choose a file and a valid project.' }, { status: 400 });
    if (file.size > MAX_WORK_VIDEO_BYTES)
      return Response.json({ error: 'Videos must be under 20 MB.' }, { status: 413 });
    let bytes = Buffer.from(await file.arrayBuffer());
    let mime: string = videoMime(bytes) || '';
    if (!mime) {
      if (file.type.startsWith('video/') || /\.(mp4|webm|mov|avi|mkv)$/i.test(file.name))
        return Response.json(
          { error: 'Upload a supported video with a valid container.' },
          { status: 400 },
        );
      if (file.size > 10 * 1024 * 1024)
        return Response.json({ error: 'Images must be under 10 MB.' }, { status: 413 });
      bytes = Buffer.from((await compressImage(bytes)).data);
      mime = 'image/webp';
    }
    const db = await pool.connect();
    try {
      await db.query('BEGIN');
      const work = await db.query('SELECT id FROM portfolio_works WHERE id=$1 FOR UPDATE', [id]);
      if (!work.rowCount) {
        await db.query('ROLLBACK');
        return Response.json({ error: 'This project no longer exists.' }, { status: 404 });
      }
      const count = (
        await db.query('SELECT count(*)::int AS count FROM portfolio_assets WHERE work_id=$1', [id])
      ).rows[0].count;
      if (count >= 12) {
        await db.query('ROLLBACK');
        return Response.json(
          {
            error:
              'A project can have up to 12 attachments. Save any removals before uploading more.',
          },
          { status: 400 },
        );
      }
      const asset = (
        await db.query(
          `INSERT INTO portfolio_assets(work_id,filename,mime,data,position) VALUES($1,$2,$3,$4,$5) RETURNING id,work_id,filename,mime,alt,position,octet_length(data) AS bytes`,
          [
            id,
            file.name.replace(/[\u0000-\u001f]/g, '').slice(0, 180) || 'attachment',
            mime,
            bytes,
            count,
          ],
        )
      ).rows[0];
      const updated = (
        await db.query(
          'UPDATE portfolio_works SET updated_at=clock_timestamp() WHERE id=$1 RETURNING updated_at',
          [id],
        )
      ).rows[0];
      await db.query('COMMIT');
      return Response.json(
        { asset, revision: new Date(updated.updated_at).toISOString() },
        { status: 201 },
      );
    } catch (error) {
      await db.query('ROLLBACK');
      throw error;
    } finally {
      db.release();
    }
  } catch (error) {
    console.error('Project upload:', (error as Error).message);
    return Response.json(
      {
        error:
          'Could not process this file. Use a valid image (under 10 MB) or video (under 20 MB).',
      },
      { status: 400 },
    );
  } finally {
    processing = false;
  }
}
