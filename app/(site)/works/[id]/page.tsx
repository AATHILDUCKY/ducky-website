import Link from 'next/link';
import { notFound } from 'next/navigation';
import { z } from 'zod';
import { getWork } from '@/lib/works';
import '../works.css';
export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) return {};
  const work = await getWork(id);
  return work
    ? {
        title: work.title,
        description: work.description.slice(0, 180),
        alternates: { canonical: '/works/' + id },
      }
    : {};
}
export default async function WorkDetail({ params }: Props) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const work = await getWork(id);
  if (!work) notFound();
  return (
    <article className="works-page works-detail">
      <Link className="text-link" href="/works">
        All works
      </Link>
      <header className="page-heading">
        <Link className="eyebrow" href={'/works?category=' + encodeURIComponent(work.category)}>
          {work.category}
        </Link>
        <h1>
          {work.title}
          <span className="accent">.</span>
        </h1>
        <p>{work.description}</p>
        <ul className="works-skills">
          {work.skills.map((skill) => (
            <li key={skill}>{skill}</li>
          ))}
        </ul>
      </header>
      {work.outcome && (
        <section className="works-outcome">
          <span className="eyebrow">THE WORK & THE RESULT</span>
          <p>{work.outcome}</p>
        </section>
      )}
      {work.assets.length > 0 && (
        <section className="works-gallery" aria-label="Project images and videos">
          {work.assets.map((asset) => (
            <figure key={asset.id}>
              {asset.mime === 'image/webp' ? (
                <a
                  href={'/work-media/' + asset.id}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={'Open full image: ' + (asset.alt || work.title)}
                >
                  <img
                    src={'/work-media/' + asset.id}
                    alt={asset.alt || work.title}
                    width={1600}
                    height={1000}
                    loading="lazy"
                    decoding="async"
                  />
                </a>
              ) : (
                <video
                  controls
                  playsInline
                  preload="metadata"
                  aria-label={asset.alt || asset.filename}
                >
                  <source src={'/work-media/' + asset.id} type={asset.mime} />
                  Your browser does not support this video.{' '}
                  <a href={'/work-media/' + asset.id}>Open video</a>
                </video>
              )}
              {asset.alt && <figcaption>{asset.alt}</figcaption>}
            </figure>
          ))}
        </section>
      )}
      {work.links.length > 0 && (
        <section className="works-external-links" aria-label="Project links">
          <h2>Explore the project</h2>
          <div>
            {work.links.map((link, index) => (
              <a
                key={index}
                href={link.url}
                className="button"
                {...(link.url.startsWith('http')
                  ? { target: '_blank', rel: 'noopener noreferrer' }
                  : {})}
              >
                {link.label}
                {link.url.startsWith('http') && (
                  <span className="sr-only"> (opens in a new tab)</span>
                )}
              </a>
            ))}
          </div>
        </section>
      )}
      <div className="works-invitation">
        <div>
          <h2>Have something similar in mind?</h2>
          <p>Let’s talk about what your project needs.</p>
        </div>
        <Link href="/contact" className="button button-primary">
          Discuss your project
        </Link>
      </div>
    </article>
  );
}
