import { Fingerprint, ScanLine, SquareTerminal, BookOpen, ArrowUpRight } from 'lucide-react';
import research from '@/content/research.json';
import { posts, profile } from '@/lib/content';
import { SecurityProjects } from './security-projects';
const icons = { identity: Fingerprint, applications: ScanLine, engineering: SquareTerminal };
export function ResearchSections() {
  const featured = research.writing.slugs.flatMap((slug) => {
    const post = posts.find((p) => p.slug === slug);
    return post ? [post] : [];
  });
  return (
    <div className="container app-theme supplemental-page research-page">
      <div className="page-heading">
        <span className="eyebrow">{research.eyebrow}</span>
        <h1>
          {research.heading}
          <br />
          <span className="accent">{research.accentHeading}</span>
        </h1>
        <p>{research.description}</p>
        <p className="research-role">
          {research.role} · Building{' '}
          <a className="startup-inline-link" href={profile.startup.url}>
            {profile.startup.name}
          </a>
        </p>
      </div>
      <section aria-labelledby="research-areas-heading">
        <h2 className="sr-only" id="research-areas-heading">
          Areas of research
        </h2>
        <div className="research-grid">
          {research.areas.map((area, i) => {
            const Icon = icons[area.icon as keyof typeof icons];
            return (
              <article className={`research-card tone-${i}`} key={area.id}>
                <div className="research-card-top">
                  <span className="work-icon">
                    <Icon size={24} strokeWidth={1.7} aria-hidden="true" />
                  </span>
                  <span className="category-label">{area.category}</span>
                </div>
                <h3>{area.title}</h3>
                <p>{area.description}</p>
                <ul className="tags research-tags" aria-label={`${area.title} topics`}>
                  {area.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </section>
      <section className="security-method section" aria-labelledby="research-method-heading">
        <p className="section-index">HOW I APPROACH THE WORK</p>
        <h2 id="research-method-heading">A finding needs evidence.</h2>
        <ol>
          <li>
            <span>01 / Map</span>
            <h3>Understand the surface</h3>
            <p>Identify assets, entry points, and trust boundaries within the agreed scope.</p>
          </li>
          <li>
            <span>02 / Test</span>
            <h3>Question the controls</h3>
            <p>
              Examine authentication, authorization, and how data moves through the application.
            </p>
          </li>
          <li>
            <span>03 / Validate</span>
            <h3>Check the impact</h3>
            <p>
              Reproduce behavior, keep useful evidence, and separate leads from confirmed
              weaknesses.
            </p>
          </li>
          <li>
            <span>04 / Remediate</span>
            <h3>Make findings useful</h3>
            <p>Explain the cause, recommend a practical fix, and retest the affected behavior.</p>
          </li>
        </ol>
      </section>
      <SecurityProjects context="research" />
      <section className="section" aria-labelledby="research-writing-heading">
        <div className="section-heading">
          <div>
            <span className="eyebrow">{research.writing.eyebrow}</span>
            <h2 id="research-writing-heading">
              {research.writing.heading}
              <span className="accent">.</span>
            </h2>
            <p>{research.writing.description}</p>
          </div>
          <a className="text-link" href={research.writing.href}>
            {research.writing.linkLabel}
            <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </div>
        <div className="writing-list">
          {featured.map((post) => (
            <a className="writing-row" key={post.slug} href={post.path}>
              <div className="writing-date">
                <BookOpen size={20} aria-hidden="true" />
                <time dateTime={post.date}>
                  {new Date(post.date).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    timeZone: 'Asia/Colombo',
                  })}
                </time>
              </div>
              <div className="writing-row-copy">
                <div className="writing-meta">
                  <span className="category-label">{post.category}</span>
                  <span>{post.readTime} min read</span>
                </div>
                <h3>{post.title}</h3>
                <p>{post.description}</p>
              </div>
              <span className="writing-arrow">
                <ArrowUpRight size={20} aria-hidden="true" />
              </span>
            </a>
          ))}
        </div>
      </section>
      <section className="research-tools" aria-labelledby="research-tools-heading">
        <div>
          <span className="eyebrow">{research.tools.eyebrow}</span>
          <h2 id="research-tools-heading">{research.tools.heading}</h2>
          <p>{research.tools.description}</p>
        </div>
        <a className="button" href={research.tools.href}>
          {research.tools.linkLabel}
          <ArrowUpRight size={17} aria-hidden="true" />
        </a>
      </section>
    </div>
  );
}
