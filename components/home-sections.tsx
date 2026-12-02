import { Fragment, createElement } from 'react';
import sections from '@/content/home-layout.json';
import { posts } from '@/lib/content';
import { ArrowRight, BookOpen, Clock3 } from 'lucide-react';
import { SecurityProjects } from './security-projects';
import tools from '@/content/tools.json';
function RecentWriteups() {
  return (
    <section
      className="section container home-writeups"
      data-home-section="writeups"
      id="home-writeups"
      aria-labelledby="home-writeups-heading"
    >
      <div className="section-header">
        <div>
          <p className="section-index">
            <BookOpen className="icon" aria-hidden="true" /> NOTES & WRITEUPS
          </p>
          <h2 className="section-title editorial-heading" id="home-writeups-heading">
            <span>Investigate. Document.</span>
            <span>Keep questioning.</span>
          </h2>
          <p className="section-description">
            Security research, practical experiments, and lessons worth sharing.
          </p>
        </div>
        <a className="button" href="/blog">
          Browse all writeups
        </a>
      </div>
      <div className="home-writeups-grid">
        {posts.slice(0, 3).map((p, i) => (
          <a className="home-writeup-card" href={p.path} key={p.slug}>
            <div className="writeup-thumbnail">
              <img src={p.image} width={1200} height={675} loading="lazy" alt="" />
            </div>
            <span className="home-writeup-number" aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </span>
            <div className="home-writeup-body">
              <div className="home-writeup-meta">
                <span>
                  <BookOpen size={16} aria-hidden="true" />
                  {p.category}
                </span>
                <span>
                  <Clock3 size={16} aria-hidden="true" />
                  {p.readTime} min read
                </span>
              </div>
              <h3>{p.title}</h3>
              <p>{p.description}</p>
              <div className="home-writeup-date">
                <time dateTime={p.date}>
                  {new Date(p.date).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                    timeZone: 'Asia/Colombo',
                  })}
                </time>
                <span>
                  Read writeup
                  <ArrowRight size={16} aria-hidden="true" />
                </span>
              </div>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
export function HomeSections() {
  return (
    <>
      {sections.map((section) => {
        if (section.key === 'tools') return <SecurityProjects context="home" key={section.key} />;
        if (section.key === 'highlights') {
          return (
            <section
              className="home-highlights"
              data-home-section="highlights"
              aria-label="Security focus"
              key={section.key}
            >
              <div className="container security-focus-strip">
                <div>
                  <strong>{tools.items.length} security projects</strong>
                  <span>Public source code to explore</span>
                </div>
                <div>
                  <strong>Web · API · Identity</strong>
                  <span>My core security focus</span>
                </div>
                <div>
                  <strong>Test → Validate → Remediate</strong>
                  <span>Evidence before conclusions</span>
                </div>
              </div>
            </section>
          );
        }
        const attrs = section.attributes as Record<string, unknown>;
        const { class: classes, style, ...rest } = attrs;
        return (
          <Fragment key={section.key}>
            {section.key === 'contact' && <RecentWriteups />}
            {createElement('section', {
              ...rest,
              className: Array.isArray(classes) ? classes.join(' ') : classes,
              dangerouslySetInnerHTML: { __html: section.html },
            })}
          </Fragment>
        );
      })}
    </>
  );
}
