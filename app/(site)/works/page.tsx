import { getWorks } from '@/lib/works';
import { WorksCatalog } from '@/components/works-catalog';
import './works.css';
export const metadata = {
  title: 'My works',
  description:
    'Explore websites, AI agents, security tools, and video projects by Aathil Ducky. Browse by category or search for the skills your project needs.',
  alternates: { canonical: '/works' },
};
export const dynamic = 'force-dynamic';
export default async function Works({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const [works, params] = await Promise.all([getWorks(), searchParams]);
  return (
    <div className="works-page">
      <header className="page-heading">
        <span className="eyebrow">SELECTED WORK / IDEAS INTO PRACTICE</span>
        <h1>
          My works<span className="accent">.</span>
        </h1>
        <p>
          Web experiences, useful tools, and creative work. Explore the projects, the thinking, and
          what went into making them.
        </p>
      </header>
      <WorksCatalog
        works={works}
        initialQuery={typeof params.q === 'string' ? params.q.slice(0, 200) : ''}
        initialCategory={typeof params.category === 'string' ? params.category.slice(0, 100) : ''}
      />
      <div className="works-invitation">
        <div>
          <span className="eyebrow">YOUR IDEA COULD BE NEXT</span>
          <h2>Let’s make something useful.</h2>
          <p>Tell me what you want to build, improve, or bring to life.</p>
        </div>
        <a href="/contact" className="button button-primary">
          Start a project
        </a>
      </div>
    </div>
  );
}
