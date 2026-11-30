'use client';
import { useState } from 'react';
import { Search } from 'lucide-react';
import { WriteupCard, type Writeup } from './writeup-card';
export function BlogCatalog({ posts }: { posts: Writeup[] }) {
  const [category, setCategory] = useState('All writeups'),
    [query, setQuery] = useState('');
  const categories = ['All writeups', ...new Set(posts.map((p) => p.category))];
  const filtered = posts.filter(
    (p) =>
      (category === 'All writeups' || p.category === category) &&
      `${p.title} ${p.description} ${p.category}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <div className="filter-bar writeups-filters">
        <div className="filter-pills" role="group" aria-label="Filter writeups by category">
          {categories.map((c) => (
            <button
              type="button"
              key={c}
              className={category === c ? 'selected' : ''}
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <label className="search-box">
          <Search size={16} aria-hidden="true" />
          <span className="sr-only">Search writeups</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search writeups…"
          />
        </label>
      </div>
      <div className="sr-only" role="status">
        {filtered.length} writeups found
      </div>
      <div className="blog-grid">
        {filtered.map((p) => (
          <WriteupCard key={p.slug} post={p} />
        ))}
      </div>
      {!filtered.length && (
        <p className="empty-results">
          No writeups match your search. Try another topic or category.
        </p>
      )}
    </>
  );
}
