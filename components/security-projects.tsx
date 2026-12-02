import { ArrowUpRight, Github, Search, SquareTerminal, KeyRound } from 'lucide-react';
import tools from '@/content/tools.json';

export function SecurityProjects({
  context,
  ids = ['reconforge', 'ducky-endpoints', 'recon-pipeline'],
}: {
  context: 'home' | 'research' | 'works';
  ids?: string[];
}) {
  const projects = tools.items.filter((item) => ids.includes(item.id));
  const headingId = `${context}-projects-heading`;
  return (
    <section
      className={`security-projects section ${context === 'home' ? 'container' : ''}`}
      aria-labelledby={headingId}
      id={context === 'home' ? 'home-tools' : `${context}-projects`}
      data-home-section={context === 'home' ? 'tools' : undefined}
    >
      <div className="security-section-heading">
        <div>
          <p className="section-index">
            <Github size={18} aria-hidden="true" /> SECURITY IN CODE
          </p>
          <h2 id={headingId}>
            {context === 'research'
              ? 'Questions turned into tools.'
              : 'Built for the investigation.'}
          </h2>
          <p>Source code, documented behavior, and evidence you can inspect.</p>
        </div>
        {context !== 'works' && (
          <a className="text-link" href="/tools">
            All security tools <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        )}
      </div>
      <div className="security-project-grid">
        {projects.map((project) => {
          const Icon =
            project.icon === 'key' ? KeyRound : project.icon === 'search' ? Search : SquareTerminal;
          return (
            <article className="security-project-card" key={project.id}>
              <div className="security-project-top">
                <span className="security-project-icon">
                  <Icon size={24} aria-hidden="true" />
                </span>
                <span>{project.category}</span>
              </div>
              <p className="security-project-format">{project.format}</p>
              <h3>{project.title}</h3>
              <p>{context === 'research' ? project.question : project.description}</p>
              <dl className="security-project-output">
                <dt>{context === 'research' ? 'Implementation' : 'Output'}</dt>
                <dd>{context === 'research' ? project.description : project.output}</dd>
              </dl>
              <ul className="security-project-tags" aria-label={`${project.title} topics`}>
                {project.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
              <div className="security-project-links">
                <a href={project.source} target="_blank" rel="noopener noreferrer">
                  <Github size={17} aria-hidden="true" /> Repository{' '}
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
                <a href={`/works/${project.id}`}>
                  Project notes <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
