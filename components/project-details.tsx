import { ArrowUpRight, Github } from 'lucide-react';
import type tools from '@/content/tools.json';

export function ProjectDetails({ project }: { project: (typeof tools.items)[number] }) {
  return (
    <div className="container security-project-detail section">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <a href="/">Home</a>
        <span aria-hidden="true">/</span>
        <a href="/tools">Security tools</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{project.title}</span>
      </nav>
      <p className="section-index">{project.category} / PROJECT NOTES</p>
      <h1>{project.title}</h1>
      <p className="security-detail-lead">{project.description}</p>
      <p className="security-project-format">{project.format}</p>
      <div className="security-detail-actions">
        <a
          className="button button-primary"
          href={project.source}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Github size={18} aria-hidden="true" /> View repository{' '}
          <ArrowUpRight size={17} aria-hidden="true" />
        </a>
        <a className="text-link" href={project.evidence} target="_blank" rel="noopener noreferrer">
          Read implementation <ArrowUpRight size={17} aria-hidden="true" />
        </a>
      </div>
      <div className="security-detail-grid">
        <section>
          <p className="section-index">THE QUESTION</p>
          <h2>What I’m exploring</h2>
          <p>{project.question}</p>
        </section>
        <section>
          <p className="section-index">THE OUTPUT</p>
          <h2>What it produces</h2>
          <p>{project.output}</p>
        </section>
        <section>
          <p className="section-index">THE CONTEXT</p>
          <h2>Where judgment matters</h2>
          <p>{project.limitation}</p>
        </section>
      </div>
      <ul className="security-project-tags" aria-label="Project technologies and topics">
        {project.tags.map((tag) => (
          <li key={tag}>{tag}</li>
        ))}
      </ul>
      <p className="security-detail-footer">
        Explore <a href="/research">my research focus</a> or <a href="/tools">all security tools</a>
        .
      </p>
    </div>
  );
}
