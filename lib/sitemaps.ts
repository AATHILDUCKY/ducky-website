import 'server-only';
import { unstable_cache } from 'next/cache';
import { pool, siteUrl } from './db';
import { publicPaths, SITEMAP_SHARD_SIZE, sitemapUrls } from './sitemap-xml';
export const getSitemapFiles = unstable_cache(
  async () => {
    const works = await pool.query(
      "SELECT max(updated_at) AS modified FROM portfolio_works WHERE status='published' HAVING count(*)>0",
    );
    const blog = await pool.query(
      `SELECT ((sitemap_id-1)/${SITEMAP_SHARD_SIZE})::text AS bucket,max(updated_at) AS modified FROM posts WHERE status='published' AND published_at<=now() GROUP BY bucket ORDER BY bucket`,
    );
    return [
      { file: 'pages.xml', modified: null },
      ...works.rows.map((row) => ({
        file: 'works.xml',
        modified: new Date(row.modified).toISOString(),
      })),
      ...blog.rows.map((row) => ({
        file: `blog-${row.bucket}.xml`,
        modified: new Date(row.modified).toISOString(),
      })),
    ];
  },
  ['sitemap-manifest-v6-works'],
  { tags: ['sitemaps', 'content'], revalidate: 300 },
);
// Cache shard responses at the HTTP layer; origin always reads current publication state.
export async function getSitemapXml(file: string): Promise<string | null> {
  const base = siteUrl();
  if (file === 'pages.xml') return sitemapUrls(publicPaths.map((path) => ({ url: base + path })));
  if (file === 'works.xml') {
    const works = await pool.query(
      "SELECT slug,updated_at FROM portfolio_works WHERE status='published' AND slug<>'' ORDER BY position,created_at DESC,id",
    );
    return works.rows.length
      ? sitemapUrls(
          works.rows.map((work) => ({
            url: base + '/works/' + work.slug,
            modified: work.updated_at,
          })),
        )
      : null;
  }
  const match = /^(blog)-(\d{1,9})\.xml$/.exec(file);
  if (!match) return null;
  const start = Number(match[2]) * SITEMAP_SHARD_SIZE + 1;
  const end = start + SITEMAP_SHARD_SIZE;
  if (match[1] === 'blog') {
    const result = await pool.query(
      "SELECT slug,updated_at,cover_id FROM posts WHERE sitemap_id >= $1 AND sitemap_id < $2 AND status='published' AND published_at<=now() ORDER BY sitemap_id",
      [start, end],
    );
    return result.rows.length
      ? sitemapUrls(
          result.rows.map((row) => ({
            url: `${base}/blog/${row.slug}`,
            modified: row.updated_at,
            images: row.cover_id ? [`${base}/media/${row.cover_id}`] : [],
          })),
        )
      : null;
  }
  return null;
}
