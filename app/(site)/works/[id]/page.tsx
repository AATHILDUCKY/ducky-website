import Link from 'next/link';
import { notFound } from 'next/navigation';
import { z } from 'zod';
import { getWork, getWorkBySlug } from '@/lib/works';
import { redirect } from 'next/navigation';
import { WorkGallery } from '@/components/work-gallery';
import '../works.css';
export const dynamic = 'force-dynamic';
type Props = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const work = z.uuid().safeParse(id).success ? await getWork(id) : await getWorkBySlug(id);
  return work
    ? {
        title: work.title,
        description: work.description.slice(0, 180),
        alternates: { canonical: '/works/' + work.slug },
      }
    : {};
}
export default async function WorkDetail({ params }: Props) {
  const { id } = await params;
  const legacyId = z.uuid().safeParse(id).success;
  const work = legacyId ? await getWork(id) : await getWorkBySlug(id);
  if (!work) notFound();
  if (legacyId) redirect('/works/' + work.slug);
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
      {work.assets.length > 0 && <WorkGallery assets={work.assets} title={work.title} />}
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
