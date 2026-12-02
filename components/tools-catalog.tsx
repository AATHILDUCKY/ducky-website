'use client';
import { useState } from 'react';
import { Search, KeyRound, Globe, SquareTerminal, Github, ArrowUpRight } from 'lucide-react';
import data from '@/content/tools.json';
const icons = { key: KeyRound, search: Search, terminal: SquareTerminal, globe: Globe };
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
      id="security-tools"
      aria-labelledby="tools-directory-heading"
    >
      <div className="tools-directory-heading">
        <div>
          <h2 id="tools-directory-heading">Choose the task. Inspect the code.</h2>
          <p>Reconnaissance, identity security, and client-side investigation.</p>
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
                  <h3>{t.title}</h3>
                </div>
              </div>
              <div className="tool-body">
                <p className="security-project-format">{t.format}</p>
                <p>{t.description}</p>
                <dl className="security-project-output">
                  <dt>Output</dt>
                  <dd>{t.output}</dd>
                </dl>
                <ul className="tool-tags" aria-label={`${t.title} topics`}>
                  {t.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
                <p className="tool-limitation">{t.limitation}</p>
                <div className="tool-links">
                  <a
                    className="button button-primary"
                    href={t.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View ${t.title} repository`}
                  >
                    View repository
                    <ArrowUpRight className="icon" aria-hidden="true" />
                  </a>
                  {t.evidence && (
                    <a
                      className="source-link"
                      href={t.evidence}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${t.title} implementation`}
                    >
                      <Github className="icon" aria-hidden="true" />
                      Read code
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
            Start with the repository documentation and code. These projects support investigation;
            automated results still need context, reproduction, and manual review.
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
