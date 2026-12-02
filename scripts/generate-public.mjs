import fs from 'node:fs';
import crypto from 'node:crypto';
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const profile = read('content/site.json'),
  posts = read('content/posts.json'),
  pages = read('content/pages.json'),
  tools = read('content/tools.json');
fs.mkdirSync('public/data', { recursive: true });
fs.mkdirSync('public/markdown', { recursive: true });
for (const [name, data] of Object.entries({ site: profile, posts, pages, tools }))
  fs.writeFileSync(`public/data/${name}.json`, JSON.stringify(data, null, 2));
const publishedMarkdown = new Set(posts.map((post) => post.slug + '.md'));
for (const filename of fs.readdirSync('public/markdown')) {
  if (filename.endsWith('.md') && !publishedMarkdown.has(filename))
    fs.unlinkSync(`public/markdown/${filename}`);
}
for (const p of posts)
  fs.copyFileSync(`content/posts/${p.slug}.md`, `public/markdown/${p.slug}.md`);
const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const urls = [...pages, ...posts].map((p) => p.url);
fs.writeFileSync(
  'public/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>${esc(u)}</loc></url>`).join('')}</urlset>`,
);
fs.writeFileSync(
  'public/robots.txt',
  `User-agent: *\nAllow: /\nSitemap: ${profile.url}/sitemap.xml\n`,
);
fs.writeFileSync(
  'public/llms.txt',
  `# ${profile.name}\n\n${profile.description}\n\nCurrently: Security Engineer at Welford Systems.\n\nStartup: Founder of [${profile.startup.name}](${profile.startup.url}), my cybersecurity startup.\n\n## Public structured data\n- [Profile](${profile.url}/data/site.json)\n- [All published writeups](${profile.url}/data/posts.json)\n- [Pages](${profile.url}/data/pages.json)\n- [Security tools](${profile.url}/data/tools.json)\n- [Sitemap](${profile.url}/sitemap.xml)\n\n## Security projects\n${tools.items.map((tool) => `- [${tool.title}](${tool.source}): ${tool.description}`).join('\n')}\n\n## Full writeups in Markdown\n${posts.map((p) => `- [${p.title}](${profile.url}/markdown/${p.slug}.md) — canonical: ${p.url}`).join('\n')}\n\nRead-only public resources. No authentication or API key required. Cite canonical page URLs.\n`,
);
fs.writeFileSync(
  'public/llms-full.txt',
  `${profile.description}\n\n${posts.map((p) => `# ${p.title}\nCanonical: ${p.url}\n\n${fs.readFileSync(`content/posts/${p.slug}.md`, 'utf8')}`).join('\n\n')}`,
);
fs.writeFileSync(
  'public/feed.xml',
  `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${esc(profile.name)} — Writeups</title><link>${profile.url}</link><description>${esc(profile.description)}</description>${posts.map((p) => `<item><title>${esc(p.title)}</title><link>${p.url}</link><guid>${p.url}</guid><description>${esc(p.description)}</description>${p.date ? `<pubDate>${new Date(p.date).toUTCString()}</pubDate>` : ''}</item>`).join('')}</channel></rss>`,
);
