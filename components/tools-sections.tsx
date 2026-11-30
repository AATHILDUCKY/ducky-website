import data from '@/content/tools.json';
import { ToolsCatalog } from './tools-catalog';
export function ToolsSections() {
  return (
    <>
      <section className="container page-intro" aria-labelledby="tools-heading">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <a href="/">Home</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Tools</span>
        </nav>
        <p className="section-index">{data.eyebrow}</p>
        <div className="page-intro-grid">
          <h1 className="page-title" id="tools-heading">
            {data.heading}
            <br />
            {data.accentHeading}
          </h1>
          <p className="page-lead">{data.description}</p>
        </div>
      </section>
      <ToolsCatalog />
      <section className="container next-step" aria-labelledby="tools-contact-heading">
        <div>
          <p className="section-index">LET’S CONNECT</p>
          <h2 id="tools-contact-heading">Have a security question?</h2>
          <p>
            I’m currently a Security Engineer at Welford Systems. Get in touch about security
            research, practical tooling, or collaboration.
          </p>
        </div>
        <a className="button button-primary" href="/contact">
          Get in touch
        </a>
      </section>
    </>
  );
}
