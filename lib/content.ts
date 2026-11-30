import fs from 'node:fs';
import path from 'node:path';
import profile from '@/content/site.json';
import posts from '@/content/posts.json';
import pages from '@/content/pages.json';
export { profile, posts, pages };
export function postContent(slug: string) {
  if (!posts.some((post) => post.slug === slug)) throw new Error('Unknown writeup');
  return fs.readFileSync(path.join(process.cwd(), 'content/posts', slug + '.md'), 'utf8');
}
