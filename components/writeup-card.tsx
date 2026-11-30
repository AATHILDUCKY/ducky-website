import { ArrowUpRight, ArrowRight } from 'lucide-react';
export type Writeup = {
  slug: string;
  path: string;
  title: string;
  image: string;
  description: string;
  date: string;
  category: string;
  readTime: number;
};
export function WriteupCard({ post }: { post: Writeup }) {
  return (
    <a className="blog-card" href={post.path}>
      <div className="writeup-thumbnail" data-tone="clay">
        <img src={post.image} alt="" width={1200} height={675} loading="lazy" decoding="async" />
      </div>
      <div className="blog-card-body">
        <div className="eyebrow">
          {post.category}
          <span>{post.readTime} min read</span>
        </div>
        <h2>
          {post.title}
          <ArrowUpRight size={20} aria-hidden="true" />
        </h2>
        <p>{post.description}</p>
        <div className="blog-card-bottom">
          <time dateTime={post.date}>
            {new Date(post.date).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              timeZone: 'Asia/Colombo',
            })}
          </time>
          <ArrowRight size={17} aria-hidden="true" />
        </div>
      </div>
    </a>
  );
}
