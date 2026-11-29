'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Search, ImageIcon, Film, Plus } from 'lucide-react';
import type { PortfolioWork } from '@/lib/works-types';
import { searchWorks } from '@/lib/works-search';
import { createWork } from '@/app/admin/works/actions';
export function WorksAdmin({ works }: { works: PortfolioWork[] }) {
  const [query, setQuery] = useState(''),
    [category, setCategory] = useState(''),
    [status, setStatus] = useState('');
  const filtered = useMemo(
    () => searchWorks(works, query, category).filter((work) => !status || work.status === status),
    [works, query, category, status],
  );
  const categories = Array.from(new Set(works.map((work) => work.category))).sort();
  return (
    <>
      <div className="work-admin-filters">
        <label>
          <Search size={18} />
          <input
            type="search"
            aria-label="Search your works"
            placeholder="Find a project…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <select
          aria-label="Filter by category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">All categories</option>
          {categories.map((value) => (
            <option key={value}>{value}</option>
          ))}
        </select>
        <select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All statuses</option>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
        </select>
      </div>
      <p className="work-editor-help" role="status">
        {filtered.length} {filtered.length === 1 ? 'project' : 'projects'}
      </p>
      {filtered.length ? (
        <div className="work-admin-grid">
          {filtered.map((work) => {
            const cover = work.assets.find((asset) => asset.mime === 'image/webp');
            return (
              <Link className="work-admin-card" key={work.id} href={'/admin/works/' + work.id}>
                <div className="work-admin-cover">
                  {cover ? (
                    <img src={'/work-media/' + cover.id} alt="" loading="lazy" />
                  ) : (
                    <ImageIcon size={32} />
                  )}
                  <span className={'status-badge ' + work.status}>{work.status}</span>
                </div>
                <div>
                  <span className="eyebrow">{work.category}</span>
                  <h2>{work.title}</h2>
                  <p>
                    {work.description || 'Add a description to tell the story behind this work.'}
                  </p>
                  <small>
                    <ImageIcon size={14} />{' '}
                    {work.assets.filter((a) => a.mime === 'image/webp').length} images{' '}
                    <Film size={14} />{' '}
                    {work.assets.filter((a) => a.mime.startsWith('video/')).length} videos
                  </small>
                  <span className="work-admin-edit">Edit project</span>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="empty-state">
          <h2>{works.length ? 'No matching projects.' : 'Your next project belongs here.'}</h2>
          <p>
            {works.length
              ? 'Try a different search or filter.'
              : 'Add your work, upload a few visuals, and publish when ready.'}
          </p>
          {!works.length && (
            <form action={createWork}>
              <button className="button button-dark">
                <Plus size={16} />
                Add your first project
              </button>
            </form>
          )}
        </div>
      )}
    </>
  );
}
