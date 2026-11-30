import 'server-only';
import type { PoolClient } from 'pg';
import { pool } from './db';
import { requireAdmin } from './auth';
import { labelKey, uniqueLabels } from './labels.mjs';
export type LabelLibrary = { categories: string[]; tags: string[] };
export async function getAdminLabels(): Promise<LabelLibrary> {
  await requireAdmin();
  const rows = (await pool.query('SELECT kind,label FROM admin_labels ORDER BY lower(label),label'))
    .rows;
  return {
    categories: rows.filter((row) => row.kind === 'category').map((row) => row.label),
    tags: rows.filter((row) => row.kind === 'tag').map((row) => row.label),
  };
}
/** Runs within the same transaction as the content save. The first spelling wins. */
export async function rememberLabels(
  db: PoolClient,
  kind: 'category' | 'tag',
  values: string[],
): Promise<string[]> {
  const labels: string[] = uniqueLabels(values);
  if (!labels.length) return [];
  const keys = labels.map(labelKey);
  await db.query(
    'INSERT INTO admin_labels(kind,key,label) SELECT $1,key,label FROM unnest($2::text[],$3::text[]) AS value(key,label) ON CONFLICT(kind,key) DO NOTHING',
    [kind, keys, labels],
  );
  const rows = (
    await db.query('SELECT key,label FROM admin_labels WHERE kind=$1 AND key=ANY($2::text[])', [
      kind,
      keys,
    ])
  ).rows;
  const canonical = new Map(rows.map((row) => [row.key, row.label]));
  return keys.map((key) => canonical.get(key) as string);
}
