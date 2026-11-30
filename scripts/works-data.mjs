import { randomUUID } from 'node:crypto';
import { workSlug } from '../lib/work-slugs.mjs';

/** Give every project a readable, stable URL without exposing its UUID. */
export async function migrateWorkSlugs(db) {
  const rows = (await db.query('SELECT id,title,slug FROM portfolio_works ORDER BY created_at,id'))
    .rows;
  const used = new Set(rows.map((row) => row.slug).filter(Boolean));
  for (const row of rows) {
    if (row.slug) continue;
    const base = workSlug(row.title);
    let slug = base;
    let suffix = 2;
    while (used.has(slug)) slug = `${base}-${suffix++}`;
    await db.query('UPDATE portfolio_works SET slug=$1 WHERE id=$2', [slug, row.id]);
    used.add(slug);
  }
}

export async function migrateWorkCategories(db) {
  await db.query(
    "UPDATE portfolio_works SET categories=ARRAY[category]::text[] WHERE cardinality(categories)=0 AND category<>''",
  );
}
/** One-time import. Deleted portfolio projects never reappear on a later build. */
export async function installWorks(db) {
  await db.query("SELECT pg_advisory_xact_lock(hashtext('portfolio.import'))");
  if ((await db.query("SELECT 1 FROM settings WHERE key='portfolio.imported'")).rowCount) return;
  const found = await db.query(
    "SELECT value->'works'->'items' AS items FROM settings WHERE key='homepage'",
  );
  for (const [position, item] of (found.rows[0]?.items || []).entries()) {
    const id = randomUUID();
    await db.query(
      `INSERT INTO portfolio_works(id,title,category,description,outcome,skills,links,status,position) VALUES($1,$2,$3,$4,$5,$6,$7,'published',$8)`,
      [
        id,
        item.title,
        /security/i.test(item.category)
          ? 'Security'
          : /web/i.test(item.category)
            ? 'Web development'
            : /video/i.test(item.category)
              ? 'Video editing'
              : item.category,
        item.description,
        item.outcome,
        item.stack || [],
        JSON.stringify(
          item.href ? [{ label: item.linkLabel || 'View project', url: item.href }] : [],
        ),
        position,
      ],
    );
    if (/^\/media\/[0-9a-f-]{36}$/i.test(item.image || '')) {
      await db.query(
        `INSERT INTO portfolio_assets(work_id,filename,mime,alt,data,ready) SELECT $1,'project.webp','image/webp',$2,data,true FROM media WHERE id=$3`,
        [id, item.imageAlt || item.title, item.image.slice(7)],
      );
    }
  }
  await db.query(
    "INSERT INTO settings(key,value) VALUES('portfolio.imported','true') ON CONFLICT DO NOTHING",
  );
}
