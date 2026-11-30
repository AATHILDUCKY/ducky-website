'use client';
import { useState } from 'react';
import { Search, KeyRound, Box, Github, ArrowUpRight } from 'lucide-react';
import data from '@/content/tools.json';
const icons = { key: KeyRound, search: Search, cube: Box };
export function ToolsCatalog() {
  const [query, setQuery] = useState(''),
    [category, setCategory] = useState('All tools');
  const filtered = data.items.filter(
    (t) =>
      (category === 'All tools' || t.category === category) &&
      [t.title, t.description, t.category, ...t.tags]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const reset = () => {
    setQuery('');
    setCategory('All tools');
  };
  return (
    <section
      className="container page-content tools-directory"
      id="online-tools"
      aria-labelledby="tools-directory-heading"
    >
      <div className="tools-directory-heading">
        <div>
          <h2 id="tools-directory-heading">Find your next tool.</h2>
          <p>Focused utilities for security research and 3D design.</p>
        </div>
        <span className="tools-total">{data.items.length} tools</span>
      </div>
      <div className="tool-controls">
        <label className="search-box tool-search">
          <Search className="icon" aria-hidden="true" />
          <span className="sr-only">Search tools</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by tool, task, or keyword…"
            aria-controls="tool-results"
          />
        </label>
        <div className="tool-filter-row">
          <div
            className="project-filters tool-filters"
            role="group"
            aria-label="Filter tools by category"
          >
            {['All tools', ...new Set(data.items.map((t) => t.category))].map((c) => (
              <button
                type="button"
                key={c}
                aria-pressed={c === category}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <p className="project-count" role="status" aria-live="polite" aria-atomic="true">
            {filtered.length} {filtered.length === 1 ? 'tool' : 'tools'}
          </p>
        </div>
      </div>
      <div className="tool-grid" id="tool-results">
        {filtered.map((t) => {
          const Icon = icons[t.icon as keyof typeof icons];
          return (
            <article className="tool-card directory-tool-card" key={t.id} id={t.id}>
              <div className="directory-tool-top">
                <span className="expertise-icon">
                  <Icon className="icon" aria-hidden="true" />
                </span>
                <div className="directory-tool-heading">
                  <span className="tool-category">{t.category}</span>
                  <h2>{t.title}</h2>
                </div>
              </div>
              <div className="tool-body">
                <p>{t.description}</p>
                <ul className="tool-tags" aria-label={`${t.title} topics`}>
                  {t.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
                <a
                  className="tool-address"
                  href={t.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${t.title} website`}
                >
                  {t.href.replace(/^https?:\/\//, '')}
                  <ArrowUpRight className="icon" aria-hidden="true" />
                </a>
                <div className="tool-links">
                  <a
                    className="button button-primary"
                    href={t.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${t.title}`}
                  >
                    Open tool
                    <ArrowUpRight className="icon" aria-hidden="true" />
                  </a>
                  {t.source && (
                    <a
                      className="source-link"
                      href={t.source}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${t.title} source code`}
                    >
                      <Github className="icon" aria-hidden="true" />
                      Source
                    </a>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
      {!filtered.length && (
        <div className="tool-empty">
          <span className="expertise-icon">
            <Search className="icon" aria-hidden="true" />
          </span>
          <h2>No matching tools.</h2>
          <p>Try another keyword or choose a different category.</p>
        </div>
      )}
      {(query || category !== 'All tools') && (
        <button className="button project-more" type="button" onClick={reset}>
          Clear search & filters
        </button>
      )}
      <div className="page-note">
        <span className="expertise-icon">
          <Github className="icon" aria-hidden="true" />
        </span>
        <div>
          <h2>Built to be explored.</h2>
          <p>
            Explore the source behind these tools and discover more security and development
            projects.
          </p>
          <a className="text-link" href="https://github.com/AATHILDUCKY">
            Explore my GitHub
            <ArrowUpRight className="icon" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
