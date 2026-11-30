'use server';
import { randomUUID } from 'node:crypto';
import { redirect } from 'next/navigation';
import { updateTag, revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { pool } from '@/lib/db';
import { getWork } from '@/lib/works';
import { workSchema } from '@/lib/works-validation';
import { z } from 'zod';
import { rememberLabels } from '@/lib/admin-labels';
export async function createWork() {
  await requireAdmin();
  const id = randomUUID();
  await pool.query('INSERT INTO portfolio_works(id) VALUES($1)', [id]);
  redirect('/admin/works/' + id);
}
export async function saveWork(raw: unknown) {
  await requireAdmin();
  const parsed = workSchema.safeParse(raw);
  if (!parsed.success)
    return { error: parsed.error.issues.map((issue) => issue.message).join(' ') };
  const data = parsed.data;
  if (new Set(data.assets.map((asset) => asset.id)).size !== data.assets.length)
    return { error: 'Each attachment must be unique.' };
  const db = await pool.connect();
  try {
    await db.query('BEGIN');
    const row = (
      await db.query('SELECT updated_at FROM portfolio_works WHERE id=$1 FOR UPDATE', [data.id])
    ).rows[0];
    if (!row) {
      await db.query('ROLLBACK');
      return { error: 'This project no longer exists.' };
    }
    if (new Date(row.updated_at).toISOString() !== data.revision) {
      await db.query('ROLLBACK');
      return {
        error:
          'This project changed in another tab. Reload before saving to keep the latest changes.',
      };
    }
    const ids = data.assets.map((asset) => asset.id);
    const owned = await db.query(
      'SELECT id FROM portfolio_assets WHERE work_id=$1 AND id=ANY($2::uuid[])',
      [data.id, ids],
    );
    if (owned.rowCount !== ids.length) {
      await db.query('ROLLBACK');
      return { error: 'An attachment is missing. Reload the project and try again.' };
    }
    [data.category] = await rememberLabels(db, 'category', [data.category]);
    data.skills = await rememberLabels(db, 'tag', data.skills);
    await db.query('DELETE FROM portfolio_assets WHERE work_id=$1 AND NOT(id=ANY($2::uuid[]))', [
      data.id,
      ids,
    ]);
    for (const [index, asset] of data.assets.entries())
      await db.query(
        'UPDATE portfolio_assets SET alt=$1,position=$2,ready=true WHERE id=$3 AND work_id=$4',
        [asset.alt, index, asset.id, data.id],
      );
    await db.query(
      'UPDATE portfolio_works SET title=$1,category=$2,description=$3,outcome=$4,skills=$5,links=$6,status=$7,position=$8,updated_at=clock_timestamp() WHERE id=$9',
      [
        data.title,
        data.category,
        data.description,
        data.outcome,
        data.skills,
        JSON.stringify(data.links),
        data.status,
        data.position,
        data.id,
      ],
    );
    await db.query('COMMIT');
  } catch (error) {
    await db.query('ROLLBACK');
    console.error('Save project:', (error as Error).message);
    return { error: 'Could not save your project. Please try again.' };
  } finally {
    db.release();
  }
  updateTag('works');
  updateTag('sitemaps');
  revalidatePath('/works');
  revalidatePath('/works/' + data.id);
  revalidatePath('/admin/works');
  revalidatePath('/admin', 'layout');
  return { success: true, work: await getWork(data.id, true) };
}
export async function deleteWork(id: string) {
  await requireAdmin();
  if (!z.uuid().safeParse(id).success) return { error: 'Invalid project.' };
  await pool.query('DELETE FROM portfolio_works WHERE id=$1', [id]);
  updateTag('works');
  updateTag('sitemaps');
  revalidatePath('/works');
  revalidatePath('/works/' + id);
  revalidatePath('/admin/works');
  return { success: true };
}
