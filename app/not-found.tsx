import { ArrowUpRight } from 'lucide-react';

export default function NotFound() {
  return (
    <main id="main" className="container security-project-detail section">
      <p className="section-index">404 / PAGE NOT FOUND</p>
      <h1>Keep investigating.</h1>
      <p className="security-detail-lead">
        This page is unavailable. Explore my current security research, tools, and field notes.
      </p>
      <div className="security-detail-actions">
        <a className="button button-primary" href="/research">
          Security research <ArrowUpRight size={17} aria-hidden="true" />
        </a>
        <a className="text-link" href="/tools">
          Security tools <ArrowUpRight size={17} aria-hidden="true" />
        </a>
      </div>
    </main>
  );
}
