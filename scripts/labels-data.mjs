import { uniqueLabels, labelKey } from '../lib/labels.mjs';
export async function installLabels(db) {
  const categories = (
    await db.query(
      'SELECT category AS label FROM posts UNION ALL SELECT category FROM portfolio_works',
    )
  ).rows;
  const tags = (
    await db.query(
      'SELECT unnest(tags) AS label FROM posts UNION ALL SELECT unnest(skills) FROM portfolio_works',
    )
  ).rows;
  for (const [kind, values] of [
    [
      'category',
      [
        'Web development',
        'AI agents',
        'Security',
        'Video editing',
        'Security research',
        'Projects',
        'Development',
        'Notes',
        'Personal',
        ...categories.map((row) => row.label),
      ],
    ],
    ['tag', ['webdevelopment', 'SEO', 'CMS', 'AI video editing', ...tags.map((row) => row.label)]],
  ]) {
    const labels = uniqueLabels(values.filter((value) => typeof value === 'string')).filter(
      (label) => label.length <= 100,
    );
    await db.query(
      'INSERT INTO admin_labels(kind,key,label) SELECT $1,key,label FROM unnest($2::text[],$3::text[]) AS value(key,label) ON CONFLICT(kind,key) DO NOTHING',
      [kind, labels.map(labelKey), labels],
    );
  }
}
