import 'server-only';
import { unstable_cache } from 'next/cache';
import { pool } from './db';
import type { PortfolioWork } from './works-types';
const workSelect = (admin = false) =>
  `SELECT w.*, coalesce((SELECT jsonb_agg(jsonb_build_object('id',a.id,'work_id',a.work_id,'filename',a.filename,'mime',a.mime,'alt',a.alt,'position',a.position,'bytes',octet_length(a.data)) ORDER BY a.position,a.created_at,a.id) FROM portfolio_assets a WHERE a.work_id=w.id ${admin ? '' : 'AND a.ready'}),'[]'::jsonb) AS assets FROM portfolio_works w`;
function serialize(rows: PortfolioWork[]): PortfolioWork[] {
  return JSON.parse(JSON.stringify(rows));
}
export const getWorks = unstable_cache(
  async () =>
    serialize(
      (
        await pool.query(
          workSelect() + " WHERE w.status='published' ORDER BY w.position,w.created_at DESC,w.id",
        )
      ).rows,
    ),
  ['portfolio-works-v1'],
  { tags: ['works'], revalidate: 300 },
);
export async function getAdminWorks() {
  return serialize(
    (await pool.query(workSelect(true) + ' ORDER BY w.position,w.updated_at DESC,w.id')).rows,
  );
}
export async function getWork(id: string, admin = false) {
  return serialize(
    (
      await pool.query(
        workSelect(admin) + ` WHERE w.id=$1 ${admin ? '' : "AND w.status='published'"}`,
        [id],
      )
    ).rows,
  )[0];
}
export async function getWorkBySlug(slug: string, admin = false) {
  return serialize(
    (
      await pool.query(
        workSelect(admin) + ` WHERE w.slug=$1 ${admin ? '' : "AND w.status='published'"}`,
        [slug],
      )
    ).rows,
  )[0];
}
