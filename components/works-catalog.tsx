'use client';
import Link from 'next/link';
import { useMemo, useState, useDeferredValue } from 'react';
import { Search, X, Code2, ShieldCheck, Bot, Clapperboard, ImageIcon, Play } from 'lucide-react';
import type { PortfolioWork } from '@/lib/works-types';
import { workCategories } from '@/lib/works-categories';
import { searchWorks } from '@/lib/works-search';
export function WorksCatalog({
  works,
  initialQuery = '',
  initialCategory = '',
}: {
  works: PortfolioWork[];
  initialQuery?: string;
  initialCategory?: string;
}) {
  const [query, setQuery] = useState(initialQuery),
    [category, setCategory] = useState(initialCategory);
  const deferred = useDeferredValue(query);
  const categories = useMemo(
    () =>
      Array.from(
        new Set([
          ...workCategories,
          ...works.flatMap((work) => (work.categories?.length ? work.categories : [work.category])),
        ]),
      ).sort((a, b) => a.localeCompare(b)),
    [works],
  );
  const filtered = useMemo(
    () => searchWorks(works, deferred, category),
    [works, deferred, category],
  );
  function reset() {
    setQuery('');
    setCategory('');
  }
  return (
    <div className="works-catalog">
      <div className="works-toolbar">
        <div className="works-search">
          <Search size={19} aria-hidden="true" />
          <input
            type="search"
            maxLength={200}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search projects, skills, or keywords…"
            aria-label="Search my works"
          />
          {query && (
            <button type="button" aria-label="Clear search" onClick={() => setQuery('')}>
              <X size={17} />
            </button>
          )}
        </div>
        <span className="works-result-count" role="status" aria-live="polite">
          {filtered.length} {filtered.length === 1 ? 'project' : 'projects'}
        </span>
      </div>
      <div className="works-categories" role="group" aria-label="Filter works by category">
        <button type="button" aria-pressed={!category} onClick={() => setCategory('')}>
          All works <span>{works.length}</span>
        </button>
        {categories.map((value) => (
          <button
            type="button"
            key={value}
            aria-pressed={category === value}
            onClick={() => setCategory(value)}
          >
            {value}
            <span>
              {
                works.filter((work) =>
                  (work.categories?.length ? work.categories : [work.category]).includes(value),
                ).length
              }
            </span>
          </button>
        ))}
      </div>
      {!works.length ? (
        <div className="works-empty">
          <Code2 size={34} />
          <h2>New work is on its way.</h2>
          <p>Have a project in mind? Let’s talk about what you need.</p>
          <Link href="/contact" className="button button-primary">
            Start a project
          </Link>
        </div>
      ) : !filtered.length ? (
        <div className="works-empty">
          <Search size={32} />
          <h2>No projects found.</h2>
          <p>Try another keyword or browse all categories.</p>
          <button className="button" type="button" onClick={reset}>
            Clear filters
          </button>
        </div>
      ) : (
        <div className="works-project-grid">
          {filtered.map((work) => {
            const cover = work.assets.find((asset) => asset.mime === 'image/webp'),
              videos = work.assets.filter((asset) => asset.mime.startsWith('video/')).length;
            const Icon = /security/i.test(work.category)
              ? ShieldCheck
              : /ai|agent/i.test(work.category)
                ? Bot
                : /video/i.test(work.category)
                  ? Clapperboard
                  : Code2;
            return (
              <article className="works-project-card" key={work.id}>
                <Link
                  href={'/works/' + work.slug}
                  className="works-project-preview"
                  aria-label={'View ' + work.title}
                >
                  {cover ? (
                    <img
                      src={'/work-media/' + cover.id}
                      alt={cover.alt || work.title}
                      width={720}
                      height={440}
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <div className="works-project-placeholder" aria-hidden="true">
                      <Icon size={64} strokeWidth={1} />
                      <span>{work.category}</span>
                    </div>
                  )}
                  <div className="works-media-count">
                    {work.assets.filter((asset) => asset.mime === 'image/webp').length > 0 && (
                      <span>
                        <ImageIcon size={13} />
                        {work.assets.filter((asset) => asset.mime === 'image/webp').length}
                      </span>
                    )}
                    {videos > 0 && (
                      <span>
                        <Play size={13} />
                        {videos}
                      </span>
                    )}
                  </div>
                </Link>
                <div className="works-project-copy">
                  <span className="eyebrow">{work.category}</span>
                  <h2>
                    <Link href={'/works/' + work.slug}>{work.title}</Link>
                  </h2>
                  <p>{work.description}</p>
                  <ul className="works-skills">
                    {work.skills.slice(0, 5).map((skill) => (
                      <li key={skill}>{skill}</li>
                    ))}
                  </ul>
                  <Link href={'/works/' + work.slug} className="works-project-link">
                    View project
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
